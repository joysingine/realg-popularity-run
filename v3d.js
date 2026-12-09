/* ===================== REAL-G 3D WORLD ===================== */
(function(){
const V3={ready:false,fail:'',az:0,pit:.62,dist:720,tPit:.62,tDist:720,view:0,toast:null,lt:0};
window.V3=V3;
const VIEWS=[['Follow',.62,720],['Close-up',.32,300],['Top-down',1.25,1150],['Low hero',.17,400],['Wide',.78,1550]];
const FOV=.9,LDIR=(()=>{const a=[.5,-.85,.4],l=Math.hypot(a[0],a[1],a[2]);return a.map(v=>v/l)})();
const C=h=>{const c=hx(h);return[c[0]/255,c[1]/255,c[2]/255]};
const sh=(c,k)=>[Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k)];
const hv=(a,b,c)=>{const x=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return x-Math.floor(x)};

/* ---------- camera input ---------- */
window.camInput=function(){
  const sx=(keys['d']||keys['arrowright']?1:0)-(keys['a']||keys['arrowleft']?1:0),sy=(keys['s']||keys['arrowdown']?1:0)-(keys['w']||keys['arrowup']?1:0);
  const dx=Math.sin(V3.az),dz=-Math.cos(V3.az);
  return[sx*(-dz)-sy*dx, sx*dx-sy*dz]};

/* ---------- matrices ---------- */
const m4={
  persp(f,a,n,fa){const t=1/Math.tan(f/2),nf=1/(n-fa);return new Float32Array([t/a,0,0,0, 0,t,0,0, 0,0,(fa+n)*nf,-1, 0,0,2*fa*n*nf,0])},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
  look(e,t,u){let f=[t[0]-e[0],t[1]-e[1],t[2]-e[2]];let l=Math.hypot(...f);f=f.map(v=>v/l);
    let r=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];l=Math.hypot(...r);r=r.map(v=>v/l);
    const w=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
    const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    return{M:new Float32Array([r[0],w[0],-f[0],0, r[1],w[1],-f[1],0, r[2],w[2],-f[2],0, -d(r,e),-d(w,e),d(f,e),1]),f,r,u:w}}
};

/* ---------- geometry sinks ---------- */
class Sink{constructor(d){this.d=d;this.nv=0;this.ni=0;if(d){this.V=new Float32Array(10*130000);this.I=new Uint32Array(420000)}else{this.V=[];this.I=[]}}
  v(x,y,z,nx,ny,nz,c,m){const i=this.nv++;if(this.d){const V=this.V,o=i*10;V[o]=x;V[o+1]=y;V[o+2]=z;V[o+3]=nx;V[o+4]=ny;V[o+5]=nz;V[o+6]=c[0];V[o+7]=c[1];V[o+8]=c[2];V[o+9]=m}else this.V.push(x,y,z,nx,ny,nz,c[0],c[1],c[2],m);return i}
  t(a,b,c){if(this.d){const I=this.I,o=this.ni;I[o]=a;I[o+1]=b;I[o+2]=c}else this.I.push(a,b,c);this.ni+=3}}
function quadN(s,a,b,c,d,n,col,m){const i=s.v(a[0],a[1],a[2],n[0],n[1],n[2],col,m);s.v(b[0],b[1],b[2],n[0],n[1],n[2],col,m);s.v(c[0],c[1],c[2],n[0],n[1],n[2],col,m);s.v(d[0],d[1],d[2],n[0],n[1],n[2],col,m);s.t(i,i+1,i+2);s.t(i,i+2,i+3)}
function nrm(a,b,c){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(n[0],n[1],n[2])||1;return[n[0]/l,n[1]/l,n[2]/l]}
function quadH(s,a,b,c,d,col,m,hint){let n=nrm(a,b,d);if(n[0]*hint[0]+n[1]*hint[1]+n[2]*hint[2]<0)n=[-n[0],-n[1],-n[2]];quadN(s,a,b,c,d,n,col,m)}
function tri(s,a,b,c,n,col,m){const i=s.v(a[0],a[1],a[2],n[0],n[1],n[2],col,m);s.v(b[0],b[1],b[2],n[0],n[1],n[2],col,m);s.v(c[0],c[1],c[2],n[0],n[1],n[2],col,m);s.t(i,i+1,i+2)}
function box(s,cx,y0,cz,w,h,d,col,m,ry){const c=Math.cos(ry||0),sn=Math.sin(ry||0),hw=w/2,hd=d/2,y1=y0+h;
  const P=(lx,y,lz)=>[cx+lx*c-lz*sn,y,cz+lx*sn+lz*c],N=(nx,ny,nz)=>[nx*c-nz*sn,ny,nx*sn+nz*c];
  quadN(s,P(-hw,y1,-hd),P(hw,y1,-hd),P(hw,y1,hd),P(-hw,y1,hd),N(0,1,0),col,m);
  quadN(s,P(-hw,y0,hd),P(hw,y0,hd),P(hw,y1,hd),P(-hw,y1,hd),N(0,0,1),col,m);
  quadN(s,P(hw,y0,-hd),P(-hw,y0,-hd),P(-hw,y1,-hd),P(hw,y1,-hd),N(0,0,-1),col,m);
  quadN(s,P(hw,y0,hd),P(hw,y0,-hd),P(hw,y1,-hd),P(hw,y1,hd),N(1,0,0),col,m);
  quadN(s,P(-hw,y0,-hd),P(-hw,y0,hd),P(-hw,y1,hd),P(-hw,y1,-hd),N(-1,0,0),col,m)}
function sph(s,cx,cy,cz,rx,ry,rz,la,lo,col,m,jit,seed,shade){const b=s.nv;
  for(let i=0;i<=la;i++){const th=i/la*Math.PI,st=Math.sin(th),ct=Math.cos(th);
    for(let k=0;k<=lo;k++){const ph=k/lo*6.2832,nx=st*Math.cos(ph),nz=st*Math.sin(ph);
      const j=jit?1+(hv(i,k%lo,seed||1)-.5)*jit:1,kk=shade?(.84+.22*(ct*.5+.5)+(hv(k%lo,i,seed||2)-.5)*.1):1;
      s.v(cx+nx*rx*j,cy+ct*ry*j,cz+nz*rz*j,nx,ct,nz,[col[0]*kk,col[1]*kk,col[2]*kk],m)}}
  for(let i=0;i<la;i++)for(let k=0;k<lo;k++){const a=b+i*(lo+1)+k,c=a+lo+1;s.t(a,c,a+1);s.t(a+1,c,c+1)}}
function tube(s,a,b,r0,r1,seg,col,m,capA,capB){
  let wx=b[0]-a[0],wy=b[1]-a[1],wz=b[2]-a[2];const L=Math.hypot(wx,wy,wz)||1e-4;wx/=L;wy/=L;wz/=L;
  const upv=Math.abs(wy)<.9;const h0=upv?0:1,h1=upv?1:0;
  let ux=-wz*h1,uy=wz*h0,uz=wx*h1-wy*h0;const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
  const vx=wy*uz-wz*uy,vy=wz*ux-wx*uz,vz=wx*uy-wy*ux,sl=(r0-r1)/L,base=s.nv;
  for(let k=0;k<seg;k++){const an=k/seg*6.2832,c=Math.cos(an),sn=Math.sin(an),dx=c*ux+sn*vx,dy=c*uy+sn*vy,dz=c*uz+sn*vz;
    let nx=dx+wx*sl,ny=dy+wy*sl,nz=dz+wz*sl;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
    s.v(a[0]+dx*r0,a[1]+dy*r0,a[2]+dz*r0,nx,ny,nz,col,m);s.v(b[0]+dx*r1,b[1]+dy*r1,b[2]+dz*r1,nx,ny,nz,col,m)}
  for(let k=0;k<seg;k++){const k2=(k+1)%seg,a0=base+k*2,b0=base+k2*2;s.t(a0,a0+1,b0);s.t(b0,a0+1,b0+1)}
  const cap=(p,r,sg)=>{const ci=s.v(p[0],p[1],p[2],wx*sg,wy*sg,wz*sg,col,m),r0i=s.nv;
    for(let k=0;k<seg;k++){const an=k/seg*6.2832,c=Math.cos(an),sn=Math.sin(an);s.v(p[0]+(c*ux+sn*vx)*r,p[1]+(c*uy+sn*vy)*r,p[2]+(c*uz+sn*vz)*r,wx*sg,wy*sg,wz*sg,col,m)}
    for(let k=0;k<seg;k++)s.t(ci,r0i+k,r0i+(k+1)%seg)};
  if(capA)cap(a,r0,-1);if(capB)cap(b,r1,1)}

/* ---------- static world chunks ---------- */
const chunks=new Map(),always=new Sink(false);
function SK(x,z){const i=Math.floor(x/450),j=Math.floor(z/450),k=i*1000+j;let c=chunks.get(k);if(!c){c={sk:new Sink(false),cx:(i+.5)*450,cz:(j+.5)*450};chunks.set(k,c)}return c.sk}

/* ---------- asset builders ---------- */
function bHouse(s,o,x,yf,seed){
  const w=o.w,d=o.d,wh=o.wh,rh=o.rh,ov=o.ov||14,z=yf-d*.45,wall=C(o.wall),rc=C(o.rc),dark=C('#4a2d18'),bm=o.brick?2:6,e=5+wh,rg=e+rh,hxx=w/2+ov,hz=d/2+ov,mat=o.roof==='metal'?3:1;
  box(s,x,0,z,w+8,5,d+8,sh(wall,.62),6);
  box(s,x,5,z,w,wh,d,wall,bm);
  quadH(s,[x-hxx,e-3,z+hz],[x+hxx,e-3,z+hz],[x+hxx,rg,z],[x-hxx,rg,z],rc,mat,[0,1,1]);
  quadH(s,[x+hxx,e-3,z-hz],[x-hxx,e-3,z-hz],[x-hxx,rg,z],[x+hxx,rg,z],rc,mat,[0,1,-1]);
  quadH(s,[x-hxx,e-3.5,z+hz],[x+hxx,e-3.5,z+hz],[x+hxx,e-3.5,z-hz],[x-hxx,e-3.5,z-hz],sh(rc,.45),6,[0,-1,0]);
  for(const g of[-1,1])tri(s,[x+g*w/2,e,z+d/2],[x+g*w/2,e,z-d/2],[x+g*w/2,rg-1,z],[g,0,0],sh(wall,.9),bm);
  tube(s,[x-hxx,rg+1,z],[x+hxx,rg+1,z],o.roof==='metal'?3:5.5,o.roof==='metal'?3:5.5,7,sh(rc,.8),mat,1,1);
  box(s,x,e-8,z+hz-1,2*hxx,7,3,sh(rc,.78),mat);box(s,x,e-8,z-hz+1,2*hxx,7,3,sh(rc,.78),mat);
  const dxp=x+(o.dx||0)*.4;
  box(s,dxp,5,z+d/2+.3,28,40,2,sh(dark,1.2),4);box(s,dxp,5,z+d/2+1.5,22,36,1.6,C('#6b4423'),4);
  for(const g of[-5,0,5])box(s,dxp+g,5,z+d/2+2.4,.9,36,.6,sh(dark,.8),4);
  sph(s,dxp+7,22,z+d/2+3.2,1.6,1.6,1.6,4,5,C('#e0b030'),10,0,1);
  box(s,dxp,0,z+d/2+6,34,3,12,sh(wall,.8),6);
  for(const g of[-1,1]){const wx=x+g*w*.3;if(Math.abs(wx-dxp)<32)continue;const wy=5+wh*.45;
    box(s,wx,wy,z+d/2+.3,24,22,2.5,dark,4);box(s,wx,wy+2.5,z+d/2+1.6,18,16,1,C('#6a96b4'),9);
    box(s,wx,wy+2.5,z+d/2+2.3,1.6,16,.8,dark,4);box(s,wx,wy+10,z+d/2+2.3,18,1.6,.8,dark,4);
    box(s,wx,wy-3,z+d/2+2,28,3,6,sh(wall,1.15),6);
    box(s,wx-15,wy,z+d/2+1.6,7,22,1.6,sh(rc,.9),4);box(s,wx+15,wy,z+d/2+1.6,7,22,1.6,sh(rc,.9),4)}
  box(s,x+w/2+.3,5+wh*.45,z,2.5,20,20,dark,4);box(s,x+w/2+1.5,5+wh*.45+2,z,1,16,16,C('#6a96b4'),9);
  if(o.chim){box(s,x+w*.25,e,z-d*.12,14,rh+26,14,C('#8a4a3a'),2);box(s,x+w*.25,e+rh+24,z-d*.12,18,4,18,C('#6a3a2a'),6)}}
function bStall(s,c1,c2,x,yf,seed){
  const rn=mulberry(seed),zc=yf-12,wood=C('#8a5a30'),dk=C('#5a3a1c'),A=C(c1),B=C(c2);
  box(s,x,0,zc,140,20,24,wood,4);for(let i=0;i<6;i++)box(s,x-60+i*24,2,zc+12.4,2,16,1,dk,4);
  box(s,x,20,zc,146,3,28,sh(wood,1.1),4);
  box(s,x,23,zc+12,146,5,2,wood,4);box(s,x,23,zc-12,146,5,2,wood,4);box(s,x-72,23,zc,2,5,24,wood,4);box(s,x+72,23,zc,2,5,24,wood,4);
  const cols=['#d0242a','#f08a1a','#7a2a8a','#f2d02a','#7ac43a','#e0442a'];
  for(let g=0;g<5;g++){const fc=C(cols[Math.floor(rn()*cols.length)]),gx=x-56+g*28;
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)sph(s,gx+(i-1.5)*6.2+(rn()-.5)*1.5,26,zc+(j-1)*7+(rn()-.5)*1.5,3.4,3.4,3.4,4,5,fc,0,.12,rn()*9,1);
    for(let i=0;i<3;i++)sph(s,gx+(i-1)*6.2,30,zc+(rn()-.5)*6,3.2,3.2,3.2,4,5,fc,0,.1,rn()*9,1)}
  const zf=yf+14,zb=zc-24,yh=92,yl=72,x0=x-80,n=10,wS=160/n;
  for(const px of[-74,74]){tube(s,[x+px,0,zf-6],[x+px,yl+2,zf-6],2.4,2.4,5,wood,4,1,1);tube(s,[x+px,0,zb+4],[x+px,yh+2,zb+4],2.4,2.4,5,wood,4,1,1)}
  for(let i=0;i<n;i++){const col=i%2?B:A,xa=x0+i*wS,xb=xa+wS;
    quadH(s,[xa,yl,zf],[xb,yl,zf],[xb,yh,zb],[xa,yh,zb],col,0,[0,1,.6]);
    quadH(s,[xa,yl-.8,zf],[xb,yl-.8,zf],[xb,yh-.8,zb],[xa,yh-.8,zb],sh(col,.65),0,[0,-1,-.6]);
    tri(s,[xa,yl,zf],[xb,yl,zf],[(xa+xb)/2,yl-9,zf],[0,0,1],col,0)}
  box(s,x-90,0,zc,16,16,16,wood,4,.2);box(s,x-90,16,zc,13,3,13,sh(wood,1.2),4,.2);
  sph(s,x+90,8,zc,10,9,10,6,8,C('#cdb88a'),0,.2,seed,1)}
function bTree(s,x,yf,v,rn){
  const pal=[['#4d9a26','#78bb36'],['#6e9f2a','#98c23c'],['#3f8f2a','#62b23c']][v%3],bark=C('#5a3d24'),lean=(rn()-.5)*14,h=88+rn()*22;
  tube(s,[x,0,yf],[x+lean,h,yf],9,5.5,7,bark,4,0,0);tube(s,[x,0,yf],[x,16,yf],14,9,7,bark,4,0,0);
  for(let i=0;i<3;i++){const a=i*2.1+rn(),bx=x+lean+Math.cos(a)*26,bz=yf+Math.sin(a)*26;tube(s,[x+lean,h-12,yf],[bx,h+14,bz],3.2,2,5,bark,4,0,0)}
  const cols=[C(pal[0]),C(pal[1])],cy=h+30;
  for(let i=0;i<6;i++){const a=i/6*6.283+rn()*.6,r=i?rn()*28+10:0,rad=(i?24:34)+rn()*12;
    sph(s,x+lean+Math.cos(a)*r,cy+(i?(rn()-.2)*28:12),yf+Math.sin(a)*r*.9,rad,rad*.82,rad*.95,7,9,cols[i%2],5,.3,rn()*9,1)}}
function frond(s,b,ang,len,w,c0,c1,drop){const dx=Math.cos(ang),dz=Math.sin(ang),px=-dz,pz=dx,N=6,pts=[];
  for(let i=0;i<=N;i++){const t=i/N;pts.push([b[0]+dx*len*t,b[1]+len*(.5*Math.sin(t*2.2)-drop*t*t),b[2]+dz*len*t,w*(1-.78*t*t),t])}
  for(let i=0;i<N;i++){const a=pts[i],c=pts[i+1],col=[c0[0]+(c1[0]-c0[0])*a[4],c0[1]+(c1[1]-c0[1])*a[4],c0[2]+(c1[2]-c0[2])*a[4]];
    quadH(s,[a[0]-px*a[3],a[1],a[2]-pz*a[3]],[a[0]+px*a[3],a[1],a[2]+pz*a[3]],[c[0]+px*c[3],c[1],c[2]+pz*c[3]],[c[0]-px*c[3],c[1],c[2]-pz*c[3]],col,8,[0,1,0])}}
function bPalm(s,x,yf,rn){
  const dir=rn()*6.283,bx=Math.cos(dir)*30,bz=Math.sin(dir)*30,H=165+rn()*30,N=8;let prev=[x,0,yf];
  for(let i=1;i<=N;i++){const t=i/N,p=[x+bx*t*t,H*t,yf+bz*t*t];tube(s,prev,p,7.6-3.2*(i-1)/N,7.6-3.2*i/N,6,i%2?C('#8a7050'):C('#7a6244'),4,0,0);prev=p}
  const top=prev;
  for(let i=0;i<11;i++)frond(s,top,i/11*6.283+rn()*.3,62+rn()*22,9,C('#2f6a1a'),C('#6aa826'),.8+rn()*.5);
  for(let i=0;i<3;i++)sph(s,top[0]+Math.cos(i*2.1)*5,top[1]-5,top[2]+Math.sin(i*2.1)*5,4.5,4.5,4.5,5,6,C('#5a3a20'),0,0,1,1)}
function bBanana(s,x,yf,rn){
  tube(s,[x,0,yf],[x,52,yf],6.5,4.5,6,C('#7ca83a'),0,0,0);
  for(let i=0;i<6;i++)frond(s,[x,52,yf],i/6*6.283+rn()*.4,56+rn()*14,15,C('#3f8a22'),C('#7ab83a'),.9);
  for(let i=0;i<4;i++)sph(s,x+Math.cos(i*1.6)*5,40,yf+Math.sin(i*1.6)*5+4,2.6,8,2.6,5,6,C('#f2d02a'),0,0,1,1)}
function bBush(s,x,yf,col,rn){const c=C(col[1]),c2=C(col[0]);for(let i=0;i<3;i++)sph(s,x+(i-1)*11,10,yf-8+(rn()-.5)*6,13+rn()*4,10+rn()*3,12,6,8,i%2?c:c2,5,.3,rn()*9,1)}
function bWell(s,x,yf){const zc=yf-12,st=C('#a89878'),wood=C('#6b4423');
  tube(s,[x,0,zc],[x,30,zc],36,34,18,st,2,0,1);tube(s,[x,30,zc],[x,35,zc],38,38,18,sh(st,1.1),6,1,1);
  tube(s,[x,29,zc],[x,29.5,zc],30,30,14,C('#2a5a7a'),9,0,1);
  for(const g of[-1,1]){box(s,x+g*34,0,zc,6,86,6,wood,4)}
  tube(s,[x-36,72,zc],[x+36,72,zc],2.6,2.6,6,wood,4,1,1);
  quadH(s,[x-46,76,zc+30],[x+46,76,zc+30],[x+46,102,zc],[x-46,102,zc],C('#c99a3e'),1,[0,1,1]);quadH(s,[x+46,76,zc-30],[x-46,76,zc-30],[x-46,102,zc],[x+46,102,zc],C('#c99a3e'),1,[0,1,-1]);
  for(const g of[-1,1])tri(s,[x+g*40,78,zc+24],[x+g*40,78,zc-24],[x+g*40,100,zc],[g,0,0],C('#8a5a30'),4);
  tube(s,[x,72,zc],[x,50,zc],.8,.8,4,C('#caa070'),0,0,0);tube(s,[x,50,zc],[x,42,zc],6,5,8,C('#7a5030'),4,1,1)}
function bTower(s,x,yf){const zc=yf-14,rust=C('#7a4a2a'),dk=C('#4a3626'),legs=[[-40,-16],[40,-16],[-40,16],[40,16]];
  for(const[lx,lz]of legs){tube(s,[x+lx,0,zc+lz],[x+lx*.78,188,zc+lz*.7],4.5,3.5,6,dk,3,1,0)}
  for(const hh of[55,115,170]){const k=1-hh/188*.22;for(const[a,b]of[[0,1],[2,3],[0,2],[1,3]])tube(s,[x+legs[a][0]*k,hh,zc+legs[a][1]*(1-hh/188*.3)],[x+legs[b][0]*k,hh,zc+legs[b][1]*(1-hh/188*.3)],2,2,4,dk,3,0,0)}
  tube(s,[x-40,0,zc+16],[x+31,115,zc+11],1.6,1.6,4,dk,3,0,0);tube(s,[x+40,0,zc+16],[x-31,115,zc+11],1.6,1.6,4,dk,3,0,0);
  tube(s,[x-31,115,zc+11],[x+24,170,zc+11],1.6,1.6,4,dk,3,0,0);tube(s,[x+31,115,zc+11],[x-24,170,zc+11],1.6,1.6,4,dk,3,0,0);
  box(s,x,186,zc,104,4,72,sh(rust,.8),4);
  tube(s,[x,190,zc],[x,258,zc],46,46,22,C('#8a5a34'),4,0,1);
  for(const hh of[196,224,252])tube(s,[x,hh,zc],[x,hh+3,zc],47.2,47.2,22,C('#3a2a1c'),3,0,0);
  tube(s,[x,258,zc],[x,292,zc],52,3,22,rust,3,1,0);
  box(s,x+54,0,zc+8,3,170,3,dk,3);box(s,x+60,0,zc+8,3,170,3,dk,3);for(let h=8;h<170;h+=14)box(s,x+57,h,zc+8,8,2,2,dk,3)}
function bWheel(s,x,y,z,r,col){const N=12;for(let i=0;i<N;i++){const a=i/N*6.283,b=(i+1)/N*6.283;tube(s,[x,y+Math.cos(a)*r,z+Math.sin(a)*r],[x,y+Math.cos(b)*r,z+Math.sin(b)*r],2.2,2.2,4,col,4,0,0)}
  for(let i=0;i<4;i++){const a=i/4*3.1416;tube(s,[x,y+Math.cos(a)*r,z+Math.sin(a)*r],[x,y-Math.cos(a)*r,z-Math.sin(a)*r],1.2,1.2,4,col,4,0,0)}tube(s,[x-3,y,z],[x+3,y,z],3,3,6,sh(col,.6),4,1,1)}
function bCart(s,x,yf,rn){const zc=yf-22,wd=C('#9a6a3a');
  box(s,x,18,zc,90,5,40,wd,4);box(s,x,23,zc+19,90,10,2.5,sh(wd,.85),4);box(s,x,23,zc-19,90,10,2.5,sh(wd,.85),4);box(s,x-44,23,zc,2.5,10,40,sh(wd,.85),4);
  bWheel(s,x-26,17,zc,17,C('#5a3a1c'));
  const wz=zc+24;
  tube(s,[x-26-2,17,zc+22],[x-26+8,17,zc+22],3,3,6,C('#3a2410'),4,1,1);
  tube(s,[x+44,20,zc-12],[x+104,26,zc-12],2.4,2.4,5,wd,4,1,1);tube(s,[x+44,20,zc+12],[x+104,26,zc+12],2.4,2.4,5,wd,4,1,1);
  for(let i=0;i<3;i++)sph(s,x-26+i*22,34,zc+(rn()-.5)*10,12,13,11,5,7,C('#cdb88a'),0,.2,i+3,1)}
function bBarrel(s,x,yf){const w=C('#8a5a30'),zc=yf-4;tube(s,[x,0,zc],[x,17,zc],11,13.5,12,w,4,1,0);tube(s,[x,17,zc],[x,34,zc],13.5,11,12,w,4,0,1);
  for(const h of[6,17,28])tube(s,[x,h,zc],[x,h+2.5,zc],h===17?14.2:12.2,h===17?14.2:12.2,12,C('#3a3a3e'),3,0,0)}
function bCrate(s,x,yf,rn){const zc=yf-5,w=C('#c79a5f'),d=sh(w,.65),ry=(rn()-.5)*.5;box(s,x,0,zc,26,24,26,w,4,ry);for(const[gx,gz]of[[-12,-12],[12,-12],[-12,12],[12,12]])box(s,x+gx*Math.cos(ry)-gz*Math.sin(ry),0,zc+gx*Math.sin(ry)+gz*Math.cos(ry),3,25,3,d,4,ry)}
function bSack(s,x,yf,rn){sph(s,x,14,yf-6,13,15,12,6,8,C('#cdb88a'),0,.2,rn()*9,1);tube(s,[x,27,yf-6],[x,34,yf-6],4,1.5,5,C('#a8946a'),0,0,0)}
function bFenceH(s,x,yf){const w=C('#7a5228');box(s,x,0,yf-4,5,34,5,w,4);box(s,x,13,yf-4,66,4,3,w,4);box(s,x,25,yf-4,66,4,3,w,4)}
function bFenceV(s,x,yf){const w=C('#7a5228');box(s,x,0,yf-2,5,36,5,w,4);box(s,x,13,yf-30,3,4,58,w,4);box(s,x,25,yf-30,3,4,58,w,4)}
function bCrop(s,x,yf,t,rn){
  if(t===1){const lc=C('#5aa82a');tube(s,[x,0,yf-6],[x,60,yf-6],2.2,1.5,5,C('#7ab83a'),0,0,0);
    for(let i=0;i<5;i++)frond(s,[x,14+i*9,yf-6],i*1.3+rn(),22,4.5,C('#3f8a22'),C('#7ab83a'),1);
    sph(s,x+2,42,yf-6,3.6,9,3.6,5,6,C('#f2c82a'),0,0,1,1);sph(s,x+2,44,yf-6,4.4,11,4.4,5,6,C('#7ab83a'),0,0,1,0)}
  else{sph(s,x,6,yf-8,8.5,7,8.5,6,7,C('#5aa83a'),5,.12,rn()*9,1);for(let i=0;i<3;i++){const a=i*2.1+rn();sph(s,x+Math.cos(a)*7,3.5,yf-8+Math.sin(a)*7,6,3,5,4,6,C('#3f8a2a'),8,.1,i,1)}}}
function bCrown(s,x,y,z,rot,sc){const g=C('#f2b81a'),g2=C('#ffd860');
  tube(s,[x,y,z],[x,y+6*sc,z],10*sc,10*sc,10,g,10,0,0);tube(s,[x,y,z],[x,y+6*sc,z],9.2*sc,9.2*sc,10,sh(g,.7),10,0,0);
  for(let i=0;i<5;i++){const a=rot+i/5*6.283,px=x+Math.cos(a)*9*sc,pz=z+Math.sin(a)*9*sc;tube(s,[px,y+6*sc,pz],[px,y+(i%2?15:18)*sc,pz],3.4*sc,0,4,g2,10,0,0);sph(s,px,y+(i%2?15:18)*sc,pz,1.8*sc,1.8*sc,1.8*sc,3,4,[.9,.1,.15],0,0,1,0)}}

/* ---------- people (3D stick figures) ---------- */
function person(s,x,z,fh,ph,sc,mode,face,eyeCol){
  const sf=Math.sin(fh),cf=Math.cos(fh),P=(lx,ly,lz)=>[x+(cf*lx+sf*lz)*sc,ly*sc,z+(-sf*lx+cf*lz)*sc];
  const sw=Math.sin(ph),run=mode===1||mode===3,bk=[.03,.03,.036],lean=run?3:0;
  for(const sd of[1,-1]){const lz=12*sw*sd*(run?1:.6),fy=Math.max(0,-sw*sd)*(run?9:3);
    const hip=P(sd*2.5,27,0),knee=P(sd*3.2,14+fy*.35,lz*.5+(run?4:0)),foot=P(sd*3.4,fy+2,lz);
    tube(s,hip,knee,2.7,2.3,5,bk,7,0,0);tube(s,knee,foot,2.3,2,5,bk,7,0,0);tube(s,foot,P(sd*3.4,fy+2,lz+6.5),2.9,2.5,5,bk,7,1,1);
    const sho=P(sd*4.6,41,lean*.4);let el,ha;
    if(mode===2){el=P(sd*13,48,3);ha=P(sd*17,64+Math.sin(ph*1.5+sd)*5,4)}
    else if(mode===3){el=P(sd*7.5,38,14);ha=P(sd*5.5,40+Math.sin(ph*2+sd)*2.5,27)}
    else{const h=-12*sw*sd*(run?1:.6);el=P(sd*5.6,33,h*.5);ha=P(sd*3.8,27-(run?4:0),h)}
    tube(s,sho,el,2.2,1.9,5,bk,7,0,0);tube(s,el,ha,1.9,1.6,5,bk,7,0,1);sph(s,ha[0],ha[1],ha[2],2.2*sc,2.2*sc,2.2*sc,4,5,bk,7,0,1,0)}
  tube(s,P(0,27,0),P(0,43,lean),3,3.2,6,bk,7,1,1);
  const hc=P(0,53,1.5+lean);sph(s,hc[0],hc[1],hc[2],10.5*sc,10.5*sc,10.5*sc,8,10,bk,7,0,1,0);
  if(face){const w=[.96,.96,.96],ec=eyeCol||w;
    for(const sd of[-1,1]){const e=P(sd*4,55,10.2+lean);sph(s,e[0],e[1],e[2],2.3*sc,2.9*sc,1.5*sc,4,6,ec,0,0,1,0)}
    if(mode===3){const a=P(-4,50.5,10.6+lean),b=P(4,50.5,10.6+lean);tube(s,a,b,.9*sc,.9*sc,4,w,0,0,0)}
    else{const a=P(-4.4,51,10+lean),m2=P(0,48.6,10.9+lean),b=P(4.4,51,10+lean);tube(s,a,m2,.9*sc,.9*sc,4,w,0,0,0);tube(s,m2,b,.9*sc,.9*sc,4,w,0,0,0)}}}

/* ---------- GL ---------- */
let gc=null,gl=null,PRG=null,SKY=null,U={},SU={},dyn=null,dynVAO=null,gndVAO=null,bbVAO=null,bbV=new Float32Array(40),bbI=new Uint32Array([0,1,2,0,2,3]),emptyVAO=null,gTex=null,cTex=null,alwaysM=null,chunkM=[];
const VS=`#version 300 es
in vec3 aP;in vec3 aN;in vec3 aC;in float aM;
uniform mat4 uVP;uniform vec3 uL;uniform float uSh;
out vec3 vN;out vec3 vC;out vec3 vW;out float vM;
void main(){vec3 p=aP;if(uSh>.5){float s=(.5-p.y)/uL.y;p=p+uL*s;}vW=p;vN=aN;vC=aC;vM=aM;gl_Position=uVP*vec4(p,1.);}`;
const FS=`#version 300 es
precision highp float;
in vec3 vN;in vec3 vC;in vec3 vW;in float vM;
uniform vec3 uL;uniform float uSh;uniform vec3 uCam;uniform int uMd;uniform sampler2D uGT;uniform sampler2D uCT;uniform vec3 uFlash;
out vec4 o;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 fogc(float d,vec3 c){float f=1.-exp(-pow(d*.00036,1.5));return mix(c,vec3(.93,.78,.58),clamp(f,0.,.94));}
void main(){
  if(uSh>.5){o=vec4(.14,.06,.01,.4);return;}
  float d=length(vW-uCam);vec3 V=normalize(uCam-vW);
  if(uMd==3){float r=length(vN.xy);if(r>1.)discard;o=vec4(.1,.04,0.,.5*(1.-r*r));return;}
  if(uMd==2){vec4 t=texture(uCT,vN.xy);if(t.a<.06)discard;vec3 c=t.rgb+uFlash;o=vec4(fogc(d,c),t.a);return;}
  vec3 N=normalize(vN);vec3 base=vC;float m=vM;
  if(m>7.5&&m<8.5&&dot(N,-V)>0.)N=-N;
  float nz=vn(vW*.6);
  if(uMd==1){
    base=texture(uGT,vW.xz/4000.).rgb;
    float g1=vn(vec3(vW.x*.35,0.,vW.z*.35)),g2=vn(vec3(vW.x*1.7,0.,vW.z*1.7)),g3=h3(floor(vec3(vW.x*3.,0.,vW.z*3.)));
    base*=.86+.2*g1+.12*(g2-.5)+.08*(g3-.5);
    N=normalize(vec3((g2-.5)*.5,1.,(vn(vec3(vW.x*1.7+31.,0.,vW.z*1.7))-.5)*.5));
  }else if(m<.5){base*=.9+.2*nz;}
  else if(m<1.5){float s=vn(vec3(vW.x*.7,vW.y*2.2,vW.z*.7));base*=.7+.5*s;}
  else if(m<2.5){float u=vW.x+vW.z,v=vW.y;float row=floor(v/9.);float of=mod(row,2.)*11.;float line=step(fract((u+of)/22.),.07)+step(fract(v/9.),.09);base*=(1.-.28*min(line,1.))*(.85+.25*nz);}
  else if(m<3.5){float w=.5+.5*sin((vW.x+vW.z)*1.6);base*=(.8+.2*w)*(.9+.15*nz);}
  else if(m<4.5){float w=vn(vec3(vW.x*.12,vW.y*1.5,vW.z*.12));base*=.75+.35*w;}
  else if(m<5.5){base*=.62+.7*vn(vW*.35)+.15*(h3(floor(vW*1.2))-.5);}
  else if(m<6.5){base*=.8+.35*nz;}
  else if(m>7.5&&m<8.5){base*=.8+.4*vn(vW*.5);}
  float dif=max(dot(N,-uL),0.);float hemi=N.y*.5+.5;
  vec3 amb=mix(vec3(.36,.27,.2),vec3(.55,.62,.78),hemi);
  vec3 col=base*(amb*.95+vec3(1.25,1.05,.82)*dif);
  vec3 Rf=reflect(uL,N);
  if(m>6.5&&m<7.5){col+=vec3(.9)*pow(max(dot(Rf,V),0.),24.)*.7+vec3(.15,.2,.3)*pow(1.-max(dot(N,V),0.),3.);}
  if(m>8.5&&m<9.5){col+=vec3(1.,.95,.85)*pow(max(dot(Rf,V),0.),30.)*.8+vec3(.1,.16,.22);}
  if(m>9.5){col=col*1.15+base*.25+vec3(1.,.85,.4)*pow(max(dot(Rf,V),0.),16.)*.9;}
  if(uMd==0)col*=mix(.72,1.,smoothstep(0.,16.,vW.y));
  col=fogc(d,col);col=pow(col,vec3(.93));
  o=vec4(col,1.);}`;
const SVS=`#version 300 es
out vec2 vP;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vP=p*2.-1.;gl_Position=vec4(vP,.999,1.);}`;
const SFS=`#version 300 es
precision highp float;in vec2 vP;uniform vec3 uR,uU,uF,uSun;uniform vec2 uT;out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 r=normalize(uF+uR*vP.x*uT.x+uU*vP.y*uT.y);float t=clamp(r.y,0.,1.);
  vec3 c=mix(vec3(.96,.8,.58),vec3(.28,.55,.9),pow(t,.55));
  float sd=max(dot(r,uSun),0.);c+=vec3(1.,.8,.5)*pow(sd,40.)*.6+vec3(1.,.9,.7)*pow(sd,400.);
  if(r.y>.02){vec2 q=r.xz/(r.y+.15)*1.6;float cl=n2(q*1.2)*.6+n2(q*2.7)*.3+n2(q*6.)*.1;cl=smoothstep(.52,.78,cl);c=mix(c,vec3(1.),cl*.85*smoothstep(.02,.25,r.y));}
  o=vec4(c,1.);}`;
function prog(vs,fs){const mk=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error('shader: '+gl.getShaderInfoLog(s));return s};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'aP');gl.bindAttribLocation(p,1,'aN');gl.bindAttribLocation(p,2,'aC');gl.bindAttribLocation(p,3,'aM');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(p));return p}
function mkVAO(V,I,dynamic){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,V,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
  for(const[l,n,o]of[[0,3,0],[1,3,12],[2,3,24],[3,1,36]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o)}
  return{vao,vb,ib,n:I.length}}
function sinkVAO(sk){return mkVAO(new Float32Array(sk.V),new Uint32Array(sk.I),false)}

/* ---------- init: build the whole 3D village ---------- */
V3.init=function(){
  try{
    gc=document.createElement('canvas');gc.width=CW;gc.height=CH;V3.cv=gc;
    gl=gc.getContext('webgl2',{antialias:true,stencil:true,alpha:false});
    if(!gl)throw new Error('WebGL2 is not available in this browser');
    PRG=prog(VS,FS);SKY=prog(SVS,SFS);
    for(const n of['uVP','uL','uSh','uCam','uMd','uGT','uCT','uFlash'])U[n]=gl.getUniformLocation(PRG,n);
    for(const n of['uR','uU','uF','uT','uSun'])SU[n]=gl.getUniformLocation(SKY,n);
    const rn=mulberry(4242);
    for(const o of S){const s=o.s,k=s.k;if(!k)continue;const x=o.x,y=o.y,sk=SK(x,y);
      switch(k){
        case'tree':bTree(sk,x,y,s.v,rn);break;
        case'palm':bPalm(sk,x,y,rn);break;
        case'banana':bBanana(sk,x,y,rn);break;
        case'bush':bBush(sk,x,y,s.c,rn);break;
        case'house':bHouse(sk,s.o,x,y,s.seed);break;
        case'stall':bStall(sk,s.c[0],s.c[1],x,y,s.seed);break;
        case'well':bWell(sk,x,y);break;
        case'tower':bTower(sk,x,y);break;
        case'cart':bCart(sk,x,y,rn);break;
        case'barrel':bBarrel(sk,x,y);break;
        case'crate':bCrate(sk,x,y,rn);break;
        case'sack':bSack(sk,x,y,rn);break;
        case'fenceH':bFenceH(sk,x,y);break;
        case'fenceV':bFenceV(sk,x,y);break;
        case'crop':bCrop(sk,x,y,s.t,rn);break}}
    // grass tufts and stones
    for(let i=0;i<1700;i++){const x=120+rn()*3760,z=120+rn()*3760;if(roadDist(x,z)<55)continue;const sk=SK(x,z),g=C(rn()<.5?'#5f9f2a':'#8aa83a');
      for(let b=0;b<4;b++){const a=rn()*6.283,hh=8+rn()*9,bx=Math.cos(a)*3,bz=Math.sin(a)*3;tri(sk,[x+bx-1.4,0,z+bz],[x+bx+1.4,0,z+bz],[x+bx+Math.cos(a)*3,hh,z+bz+Math.sin(a)*3],[Math.cos(a+1.57),.3,Math.sin(a+1.57)],g,8)}}
    for(let i=0;i<220;i++){const x=100+rn()*3800,z=100+rn()*3800;if(roadDist(x,z)<30)continue;sph(SK(x,z),x,1.5,z,3+rn()*4,2+rn()*2.5,3+rn()*4,5,6,sh(C('#b09a82'),.8+rn()*.3),6,.3,rn()*9,1)}
    // outer land + hills
    const oc=C('#b9803f');const q=(a,b,c,d)=>quadN(always,[a,-.3,b],[c,-.3,b],[c,-.3,d],[a,-.3,d],[0,1,0],oc,6);
    q(-5000,-5000,0,9000);q(4000,-5000,9000,9000);q(0,-5000,4000,0);q(0,4000,4000,9000);
    for(let i=0;i<44;i++){const a=i/44*6.283+rn()*.1,r=3350+rn()*500,rx=420+rn()*420;sph(always,2000+Math.cos(a)*r,-40,2000+Math.sin(a)*r,rx,110+rn()*190,rx*.8,6,10,C(rn()<.5?'#6f8a3a':'#a07a46'),6,.25,rn()*9,1)}
    alwaysM=sinkVAO(always);
    for(const c of chunks.values()){if(c.sk.nv)chunkM.push({cx:c.cx,cz:c.cz,m:sinkVAO(c.sk)})}
    // ground
    const gv=new Float32Array([0,0,0, 0,1,0, 1,1,1, 0, 4000,0,0, 0,1,0, 1,1,1, 0, 4000,0,4000, 0,1,0, 1,1,1, 0, 0,0,4000, 0,1,0, 1,1,1, 0]);
    gndVAO=mkVAO(gv,new Uint32Array([0,2,1,0,3,2]),false);
    gTex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,GC);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const ax=gl.getExtension('EXT_texture_filter_anisotropic');if(ax)gl.texParameterf(gl.TEXTURE_2D,ax.TEXTURE_MAX_ANISOTROPY_EXT,8);
    cTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,cTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1200,900,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    dyn=new Sink(true);dynVAO=mkVAO(dyn.V,dyn.I,true);
    bbVAO=mkVAO(bbV,bbI,true);emptyVAO=gl.createVertexArray();
    V3.ready=true;
  }catch(e){V3.fail=String(e&&e.message||e)}
};

/* ---------- projection ---------- */
V3.VP=null;
V3.proj=function(x,y,z){const m=V3.VP;if(!m)return null;const w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<5)return null;
  const cx=(m[0]*x+m[4]*y+m[8]*z+m[12])/w,cy=(m[1]*x+m[5]*y+m[9]*z+m[13])/w;return{x:(cx*.5+.5)*CW,y:(1-(cy*.5+.5))*CH,k:CH/(2*Math.tan(FOV/2)*w)}};

/* ---------- Real G sprite (+ arms & hands) ---------- */
function handsToSprite(){try{
  if(!G3.mvp||!G3.wr||!G3.fd)return;
  const m=G3.mvp,W=G3.w,Hh=G3.h,x=sg;
  const pr=p=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5*W+W/2,(1-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w)*.5*Hh]};
  const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nr=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
  let T=handsToSprite.T;
  if(!T){T=[[0,0,0],[.03,.03,.012],[.055,.065,.022],[.07,.095,.03],[.078,.12,.035]];
    const xs=[.032,.011,-.011,-.03],my=[.13,.135,.128,.115],ln=[[.055,.035,.03],[.06,.038,.032],[.055,.035,.03],[.045,.028,.025]];
    for(let j=0;j<4;j++){let y=my[j];T.push([xs[j],y,.004]);for(let k=0;k<3;k++){y+=ln[j][k];T.push([xs[j]*(1+.1*(k+1)),y,.004+.012*(k+1)])}}
    T=T.map(t=>[t[0]*.7,t[1]*.85,t[2]*.7]);handsToSprite.T=T}
  const chains=[[0,1,2,3,4],[0,5,6,7,8],[0,9,10,11,12],[0,13,14,15,16],[0,17,18,19,20]];
  for(let sd=0;sd<2;sd++){
    let wr=G3.wr[sd],sc=p=>p,elb=null;
    if(G3.sh&&G3.el){const s=G3.sh[sd],up=Math.max(0,Math.min(1,(wr[1]-s[1]+.1)/.4)),LFt=1.1,LF=(G3.lfs=G3.lfs||[1.1,1.1],G3.lfs[sd]+=(LFt-G3.lfs[sd])*.15);
      sc=p=>[s[0]+(p[0]-s[0])*LF,s[1]+(p[1]-s[1])*LF,s[2]+(p[2]-s[2])*LF];wr=sc(wr);
      const Eo=sc(G3.el[sd]),L=.2076*LF;{const rx=wr[0]-s[0],ry=wr[1]-s[1],rz=wr[2]-s[2],rl=Math.hypot(rx,ry,rz),mx=2*L-.002;if(rl>mx){const k=mx/rl;wr=[s[0]+rx*k,s[1]+ry*k,s[2]+rz*k]}}const dv=[wr[0]-s[0],wr[1]-s[1],wr[2]-s[2]],D0=Math.hypot(dv[0],dv[1],dv[2])||1e-4,Dd=Math.min(D0,2*L-.002),dh=dv.map(v=>v/D0),ah=Dd/2,hh=Math.sqrt(Math.max(L*L-ah*ah,0));
      let po=[Eo[0]-s[0],Eo[1]-s[1],Eo[2]-s[2]],pd=po[0]*dh[0]+po[1]*dh[1]+po[2]*dh[2];po=[po[0]-pd*dh[0],po[1]-pd*dh[1],po[2]-pd*dh[2]];
      if(Math.hypot(po[0],po[1],po[2])<.01){po=[0,-1,-.3];pd=po[0]*dh[0]+po[1]*dh[1]+po[2]*dh[2];po=[po[0]-pd*dh[0],po[1]-pd*dh[1],po[2]-pd*dh[2]]}
      const pl=Math.hypot(po[0],po[1],po[2])||1;elb=[s[0]+dh[0]*ah+po[0]/pl*hh,s[1]+dh[1]*ah+po[1]/pl*hh,s[2]+dh[2]*ah+po[2]/pl*hh];
      const A=pr(G3.sh[sd]),B=pr(elb),Cc=pr(wr),A2=pr([G3.sh[sd][0]+.1,G3.sh[sd][1],G3.sh[sd][2]]),ua=Math.hypot(A2[0]-A[0],A2[1]-A[1])/.1,aw=Math.max(6,.022*ua);
      x.save();x.lineCap='round';x.lineJoin='round';
      for(const pass of[0,1]){x.strokeStyle=pass?'#111':'#fff';x.lineWidth=pass?aw:aw+4;x.beginPath();x.moveTo(A[0],A[1]);x.lineTo((A[0]+B[0])/2,(A[1]+B[1])/2);x.quadraticCurveTo(B[0],B[1],(B[0]+Cc[0])/2,(B[1]+Cc[1])/2);x.lineTo(Cc[0],Cc[1]);x.stroke()}
      x.restore()}
    const a=nr(G3.fd[sd]);let s2=[-a[2]*a[0],-a[2]*a[1],1-a[2]*a[2]];
    if(Math.hypot(s2[0],s2[1],s2[2])<.2)s2=[1-a[0]*a[0],-a[0]*a[1],-a[0]*a[2]];
    s2=nr(s2);let n=nr(cr(s2,a));if(n[0]*(sd?-1:1)<0)n=n.map(v=>-v);
    const pts=T.map(t=>[wr[0]+s2[0]*t[0]+a[0]*t[1]+n[0]*t[2],wr[1]+s2[1]*t[0]+a[1]*t[1]+n[1]*t[2],wr[2]+s2[2]*t[0]+a[2]*t[1]+n[2]*t[2]]);
    const q=pts.map(pr),p0=pr(wr),p1=pr([wr[0]+.1,wr[1],wr[2]]),u=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])/.1,lw=Math.max(5,.026*u);
    x.save();x.lineCap='round';x.lineJoin='round';
    for(const pass of[0,1]){x.strokeStyle=pass?'#111':'#fff';x.lineWidth=pass?lw:lw+4;
      for(const c of chains){x.beginPath();x.moveTo(q[c[0]][0],q[c[0]][1]);for(let i=1;i<c.length-1;i++){const a1=q[c[i]],b1=q[c[i+1]];x.quadraticCurveTo(a1[0],a1[1],(a1[0]+b1[0])/2,(a1[1]+b1[1])/2)}const e=q[c[c.length-1]];x.lineTo(e[0],e[1]);x.stroke()}}
    x.restore()}
}catch(e){}}
renderG=function(P,yaw,pitch,roll){
  const r=RG.rig(P);
  G3.render({ty:.44,roll:roll||0,pitch:pitch||0,yaw:yaw,sx:1,sy:1,zoom:.55,arms:P.arms,face:P.face&&P.face.length>=11?P.face:FACE,head:P.head||[0,0,0],rig:r});
  const m=G3.mvpR,w=G3.w,hh=G3.h;
  const W4=p=>m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];
  const pr=p=>[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/W4(p)*.5*w+w/2,(1-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/W4(p))*.5*hh];
  sg.clearRect(0,0,w,hh);
  const a8=pr([0,-.8,0]),a9=pr([0,-.9,0]),unit=Math.hypot(a8[0]-a9[0],a8[1]-a9[1])*10,aw=Math.max(7,.029*unit);
  const order=[0,1].sort((a,b)=>W4(r.legs[b][1])-W4(r.legs[a][1]));
  sg.save();sg.lineCap='round';sg.lineJoin='round';
  for(const sd of order){const[A,B,Cc]=r.legs[sd].map(pr);for(const pass of[0,1]){sg.strokeStyle=pass?'#111':'#fff';sg.lineWidth=pass?aw:aw+4.5;sg.beginPath();sg.moveTo(A[0],A[1]);sg.arcTo(B[0],B[1],Cc[0],Cc[1],aw*3);sg.lineTo(Cc[0],Cc[1]);sg.stroke()}}
  sg.restore();sg.drawImage(G3.glc,0,0);handsToSprite();
  return{o:pr([0,-.9,.03]),unit}};

/* ---------- gameplay: chasers, touch damage, death ---------- */
Object.assign(PL,{hp:100,dead:false,deadT:0,hurtT:0,inv:0,t:0,lastHit:-99,chaseT:6});
function die(){PL.dead=true;PL.deadT=0;PL.hp=0;PL.best=Math.floor(PL.aura);
  for(const q of NPCS)if(q.st===2||q.st===3){q.st=0;q.mv=true;q.a=Math.atan2(q.y-PL.y,q.x-PL.x);q.t=4;q.seen=1}
  PL.aura=0;PL.shown=0;PL.followers=0}
function hit(q){
  PL.inv=.9;PL.hurtT=.55;PL.lastHit=PL.t;PL.hp-=14;
  const ax=PL.x-q.x,ay=PL.y-q.y,al=Math.hypot(ax,ay)||1;PL.x+=ax/al*16;PL.y+=ay/al*16;PL.vx+=ax/al*380;PL.vy+=ay/al*380;
  const loss=Math.max(3,Math.floor(PL.aura*.25));PL.aura=Math.max(0,PL.aura-loss);PL.shown=Math.min(PL.shown,PL.aura+loss*.5);
  pop('-'+loss+' Aura',PL.x,PL.y,'#ff4a3a',28);
  const n=Math.max(1,Math.ceil(PL.followers*.22));let lost=0;
  const fol=NPCS.filter(o=>o.st===2).sort((a,b)=>Math.hypot(b.x-PL.x,b.y-PL.y)-Math.hypot(a.x-PL.x,a.y-PL.y));
  for(const o of fol){if(lost>=n)break;o.st=0;o.mv=true;o.t=3;o.a=Math.atan2(o.y-PL.y,o.x-PL.x);o.seen=1;lost++}
  if(lost)pop('-'+lost+' Followers',PL.x,PL.y,'#ff9a3a',24);
  q.st=0;q.mv=true;q.a=Math.atan2(-ay,-ax);q.t=3;q.seen=1;
  if(PL.hp<=0)die()}
{const _upd=update;
update=function(dt){
  if(PL.dead){time+=dt;PL.deadT+=dt;for(const p of POP){p.t+=dt}for(let i=POP.length-1;i>=0;i--)if(POP[i].t>1.6)POP.splice(i,1);return}
  PL.t+=dt;PL.hurtT=Math.max(0,PL.hurtT-dt);PL.inv=Math.max(0,PL.inv-dt);
  _upd(dt);
  let chs=0;for(const q of NPCS)if(q.st===3)chs++;
  const cap=5+Math.min(21,Math.floor(PL.t/12));
  for(const q of NPCS){if(q.st===2&&!q.seen){q.seen=1;if(chs<cap+6&&R()<.4){q.st=3;q.cs=rr(0,40);q.vx=q.vy=0;chs++;pop('!',q.x,q.y,'#ff3a2a',34)}}}
  PL.chaseT-=dt;if(PL.chaseT<=0){PL.chaseT=Math.max(3.5,10-PL.t/18);if(chs<cap&&NPCS.length<290){const p=randFree(650,950,12),q=spawnNPC(p[0],p[1]);q.st=3;q.seen=1;q.cs=rr(0,40)}}
  for(const q of NPCS){if(q.st!==3)continue;
    const dx=PL.x-q.x,dy=PL.y-q.y,d=Math.hypot(dx,dy)||1,spd=Math.min(215,125+PL.t*1.1+(q.cs||0)),k=Math.min(1,dt*6);
    q.vx+=(dx/d*spd-q.vx)*k;q.vy+=(dy/d*spd-q.vy)*k;q.x+=q.vx*dt;q.y+=q.vy*dt;resolve(q,11);q.sp=Math.hypot(q.vx,q.vy);q.ph+=q.sp*dt*.1;
    if(d>1800){const p=randFree(500,800,12);q.x=p[0];q.y=p[1]}
    if(d<30&&PL.inv<=0&&PL.z<30){hit(q);if(PL.dead)break}}
  if(PL.t-PL.lastHit>9&&PL.hp<100)PL.hp=Math.min(100,PL.hp+dt*1.2);
};}
{const _sg=startGame;startGame=function(){_sg();Object.assign(PL,{hp:100,dead:false,deadT:0,hurtT:0,inv:0,t:0,lastHit:-99,chaseT:6});for(const q of NPCS)q.seen=0}}
{const _ok=onKey;onKey=function(k){
  if(state==='play'){
    if(PL.dead){if((k==='enter'||k===' ')&&PL.deadT>1.2)startGame();return}
    if(k==='v'){V3.view=(V3.view+1)%VIEWS.length;const v=VIEWS[V3.view];V3.tPit=v[1];V3.tDist=v[2];V3.toast={t:2,txt:'View: '+v[0]};return}
    if(k==='r'){V3.az=0;V3.toast={t:1.5,txt:'Camera reset'};return}
    if(k==='g'){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}return}}
  _ok(k)}}
/* mouse: drag to orbit, wheel to zoom */
{let drag=null;
 cv.addEventListener('mousedown',e=>{if(state!=='play')return;drag={x:e.clientX,y:e.clientY};cv.style.cursor='grabbing'});
 addEventListener('mouseup',()=>{drag=null;cv.style.cursor='grab'});
 addEventListener('mousemove',e=>{if(!drag)return;V3.az+=(e.clientX-drag.x)*.006;V3.tPit=clamp(V3.tPit+(e.clientY-drag.y)*.004,.15,1.5);V3.pit=V3.tPit;drag.x=e.clientX;drag.y=e.clientY});
 cv.addEventListener('wheel',e=>{e.preventDefault();if(state!=='play')return;V3.tDist=clamp(V3.tDist*Math.exp(e.deltaY*.0012),200,1900)},{passive:false});
 cv.addEventListener('contextmenu',e=>e.preventDefault());}

/* ---------- per-frame render ---------- */
V3.frame=function(){
  const now=performance.now(),dt=Math.min(.05,(now-(V3.lt||now))/1000);V3.lt=now;
  if(gc.width!==CW||gc.height!==CH){gc.width=CW;gc.height=CH}
  if(keys['q'])V3.az-=1.7*dt;if(keys['e'])V3.az+=1.7*dt;
  V3.pit+=(V3.tPit-V3.pit)*Math.min(1,dt*5);V3.dist+=(V3.tDist-V3.dist)*Math.min(1,dt*5);
  if(V3.toast)V3.toast.t-=dt;
  const dxz=[Math.sin(V3.az),-Math.cos(V3.az)],cp=Math.cos(V3.pit),sp=Math.sin(V3.pit),shk=PL.hurtT>0?Math.sin(now*.09)*PL.hurtT*14:0;
  const T=[cam.x,52+PL.z*.5,cam.y],E=[T[0]-dxz[0]*V3.dist*cp+shk,T[1]+V3.dist*sp,T[2]-dxz[1]*V3.dist*cp+shk];
  const L=m4.look(E,T,[0,1,0]),VP=m4.mul(m4.persp(FOV,CW/CH,8,9500),L.M);V3.VP=VP;
  gl.viewport(0,0,CW,CH);gl.clearColor(.93,.78,.58,1);gl.clearStencil(0);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);
  // sky
  gl.disable(gl.DEPTH_TEST);gl.useProgram(SKY);gl.uniform3fv(SU.uR,L.r);gl.uniform3fv(SU.uU,L.u);gl.uniform3fv(SU.uF,L.f);gl.uniform2f(SU.uT,Math.tan(FOV/2)*CW/CH,Math.tan(FOV/2));gl.uniform3f(SU.uSun,-LDIR[0],-LDIR[1],-LDIR[2]);
  gl.bindVertexArray(emptyVAO);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.useProgram(PRG);gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3fv(U.uL,LDIR);gl.uniform3fv(U.uCam,E);gl.uniform1i(U.uGT,0);gl.uniform1i(U.uCT,1);gl.uniform3f(U.uFlash,0,0,0);gl.uniform1f(U.uSh,0);
  // ground
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gTex);gl.uniform1i(U.uMd,1);gl.bindVertexArray(gndVAO.vao);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0);
  gl.uniform1i(U.uMd,0);gl.bindVertexArray(alwaysM.vao);gl.drawElements(gl.TRIANGLES,alwaysM.n,gl.UNSIGNED_INT,0);
  const vis=[];for(const c of chunkM){if(Math.hypot(c.cx-T[0],c.cz-T[2])<2900)vis.push(c)}
  for(const c of vis){gl.bindVertexArray(c.m.vao);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0)}
  // dynamic: people + crowns
  dyn.nv=0;dyn.ni=0;
  for(const p of PICK){if(p.hide>0)continue;if(Math.hypot(p.x-T[0],p.y-T[2])>1900)continue;bCrown(dyn,p.x,24+Math.sin(time*3+p.ph)*4,p.y,time*1.6+p.ph,1.25)}
  for(const q of NPCS){if(dyn.nv>112000)break;const dx=q.x-T[0],dz=q.y-T[2];if(dx*dx+dz*dz>1800*1800)continue;
    const tx=PL.x-q.x,tz=PL.y-q.y;let tg;
    if(q.st===3||q.st===1)tg=Math.atan2(tx,tz);else if(Math.hypot(q.vx||0,q.vy||0)>8)tg=Math.atan2(q.vx,q.vy);else tg=q.st===2?Math.atan2(tx,tz):(q.fh||0);
    if(q.fh===undefined)q.fh=tg;let da=tg-q.fh;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;q.fh+=da*.2;
    const mode=q.st===3?3:q.st===1?2:q.st===2?1:(q.mv?1:0);
    person(dyn,q.x,q.y,q.fh,q.ph,q.sc,mode,q.st>0,q.st===3?[1,.1,.08]:null)}
  gl.bindVertexArray(dynVAO.vao);gl.bindBuffer(gl.ARRAY_BUFFER,dynVAO.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,dyn.V,0,dyn.nv*10);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,dynVAO.ib);gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,dyn.I,0,dyn.ni);
  gl.drawElements(gl.TRIANGLES,dyn.ni,gl.UNSIGNED_INT,0);
  // planar shadows (stencil keeps overlapping shadows from doubling up)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);
  gl.uniform1f(U.uSh,1);
  for(const c of vis){if(Math.hypot(c.cx-T[0],c.cz-T[2])>1900)continue;gl.bindVertexArray(c.m.vao);gl.drawElements(gl.TRIANGLES,c.m.n,gl.UNSIGNED_INT,0)}
  gl.bindVertexArray(dynVAO.vao);gl.drawElements(gl.TRIANGLES,dyn.ni,gl.UNSIGNED_INT,0);
  gl.uniform1f(U.uSh,0);gl.disable(gl.STENCIL_TEST);
  // Real G: blob shadow then standing figure
  const jz=PL.z,ease=PL.dead?clamp(PL.deadT/.7,0,1):0;
  const bs=30*(1-Math.min(.4,jz/260)),bv=new Float32Array([PL.x-bs,.8,PL.y-bs,-1,-1,0,1,1,1,0, PL.x+bs,.8,PL.y-bs,1,-1,0,1,1,1,0, PL.x+bs,.8,PL.y+bs,1,1,0,1,1,1,0, PL.x-bs,.8,PL.y+bs,-1,1,0,1,1,1,0]);
  gl.uniform1i(U.uMd,3);gl.bindVertexArray(bbVAO.vao);gl.bindBuffer(gl.ARRAY_BUFFER,bbVAO.vb);gl.bufferData(gl.ARRAY_BUFFER,bv,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0);
  gl.depthMask(true);
  const pp=playerPose();let yaw=pp.yaw;if(PL.flipT>0)yaw=Math.atan2(PL.hx,PL.hy);yaw+=V3.az;
  let pitch=pp.pitch+(V3.pit-.62)*.45,roll=0;if(PL.dead)roll=-1.5*ease*ease;
  renderG(pp.P,yaw,pitch,roll);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,cTex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,SPR);
  const H=130,sc=H/(AN.unit*1.8),x0=-AN.o[0]*sc,x1=(1200-AN.o[0])*sc,yT=AN.o[1]*sc,yB=-(900-AN.o[1])*sc;
  const Fy=jz-H*.5*ease,Ru=L.r,Uu=[L.u[0]*.6,L.u[1]*.6+.4,L.u[2]*.6];const ul=Math.hypot(Uu[0],Uu[1],Uu[2]);const Up=[Uu[0]/ul,Uu[1]/ul,Uu[2]/ul];
  const cr=(xo,yo)=>[PL.x+Ru[0]*xo+Up[0]*yo,Fy+Ru[1]*xo+Up[1]*yo,PL.y+Ru[2]*xo+Up[2]*yo];
  const c0=cr(x0,yT),c1=cr(x1,yT),c2=cr(x1,yB),c3=cr(x0,yB),cs=[[c0,0,0],[c1,1,0],[c2,1,1],[c3,0,1]];
  for(let i=0;i<4;i++){const o=i*10;bbV[o]=cs[i][0][0];bbV[o+1]=cs[i][0][1];bbV[o+2]=cs[i][0][2];bbV[o+3]=cs[i][1];bbV[o+4]=cs[i][2];bbV[o+5]=0;bbV[o+6]=1;bbV[o+7]=1;bbV[o+8]=1;bbV[o+9]=0}
  const fl=PL.hurtT>0?Math.min(.55,PL.hurtT):0;gl.uniform3f(U.uFlash,fl,fl*.1,fl*.1);
  gl.uniform1i(U.uMd,2);gl.bindVertexArray(bbVAO.vao);gl.bindBuffer(gl.ARRAY_BUFFER,bbVAO.vb);gl.bufferData(gl.ARRAY_BUFFER,bbV,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_INT,0);
  gl.disable(gl.BLEND);
};

/* ---------- overlay: glows, dust, floating text ---------- */
V3.overlay=function(){
  const g=ctx;g.setTransform(1,0,0,1,0,0);
  g.globalCompositeOperation='lighter';
  for(const p of PICK){if(p.hide>0)continue;const s=V3.proj(p.x,36+Math.sin(time*3+p.ph)*4,p.y);if(!s||s.x<-80||s.x>CW+80||s.y<-80||s.y>CH+80)continue;
    const r=34*s.k,q=g.createRadialGradient(s.x,s.y,0,s.x,s.y,r);q.addColorStop(0,'rgba(255,210,70,.55)');q.addColorStop(1,'rgba(255,190,40,0)');g.fillStyle=q;g.fillRect(s.x-r,s.y-r,r*2,r*2)}
  g.globalCompositeOperation='source-over';
  for(const p of PART){const a=1-p.t/p.life,s=V3.proj(p.x,4+p.t*26,p.y);if(!s)continue;g.fillStyle='rgba(236,208,160,'+(.5*a)+')';g.beginPath();g.arc(s.x,s.y,p.r*(1+p.t)*s.k,0,7);g.fill()}
  g.textAlign='center';g.lineJoin='round';
  for(const p of POP){if(p.ox===undefined){p.ox=p.x;p.oy=p.y+40*p.t}
    const base=p.txt==='!'?85:(/Follow/.test(p.txt)?215:(Math.hypot(p.ox-PL.x,p.oy-PL.y)<8&&/Aura/.test(p.txt)?175:(p.txt.startsWith('Be')?140:50)));
    const s=V3.proj(p.ox,base+p.t*38,p.oy);if(!s)continue;const a=clamp(1.4-p.t,0,1),sc=1+Math.max(0,.4-p.t)*1.2,fs=p.sz*sc*(CH/900);
    g.font='italic 900 '+fs+'px Impact,"Arial Black",sans-serif';g.lineWidth=6*(CH/900);g.strokeStyle='rgba(20,10,0,'+a+')';g.strokeText(p.txt,s.x,s.y);g.fillStyle=p.c;g.globalAlpha=a;g.fillText(p.txt,s.x,s.y);g.globalAlpha=1}
};
drawWorld=function(){
  V3.frame();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(V3.cv,0,0,CW,CH);V3.overlay()};

/* ---------- HUD additions ---------- */
{const _h=drawHUD;drawHUD=function(){_h();
  const hs=CH/941;ctx.setTransform(hs,0,0,hs,0,0);const vw=CW/hs;
  ctx.fillStyle='rgba(12,12,12,.88)';rrect(ctx,22,196,300,44,10);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=2;ctx.stroke();
  const f=clamp(PL.hp/100,0,1);ctx.fillStyle='rgba(255,255,255,.12)';rrect(ctx,92,208,212,20,10);ctx.fill();
  ctx.fillStyle=f>.5?'#46d04a':f>.25?'#f0b020':'#e02a2a';if(f>0){rrect(ctx,92,208,Math.max(14,212*f),20,10);ctx.fill()}
  ctx.textAlign='left';ctx.font='italic 800 24px "Trebuchet MS",Arial,sans-serif';ctx.fillStyle='#fff';ctx.fillText('LIFE',36,226);
  if(V3.toast&&V3.toast.t>0){ctx.globalAlpha=clamp(V3.toast.t,0,1);ctx.font='italic 900 34px Impact,"Arial Black"';ctx.textAlign='center';txt(ctx,V3.toast.txt,vw/2,190,'#ffd21a','#000',7);ctx.globalAlpha=1}
  if(PL.hurtT>0){const q=ctx.createRadialGradient(vw/2,470,200,vw/2,470,vw*.6);q.addColorStop(0,'rgba(220,0,0,0)');q.addColorStop(1,'rgba(220,0,0,'+Math.min(.6,PL.hurtT*1.4)+')');ctx.fillStyle=q;ctx.fillRect(0,0,vw,941)}
  if(PL.hp<30&&!PL.dead){const a=.15+.1*Math.sin(time*8);const q=ctx.createRadialGradient(vw/2,470,300,vw/2,470,vw*.62);q.addColorStop(0,'rgba(200,0,0,0)');q.addColorStop(1,'rgba(200,0,0,'+a+')');ctx.fillStyle=q;ctx.fillRect(0,0,vw,941)}
  if(PL.dead){const a=clamp(PL.deadT/1,0,.82);ctx.fillStyle='rgba(0,0,0,'+a+')';ctx.fillRect(0,0,vw,941);
    if(PL.deadT>.5){ctx.globalAlpha=clamp((PL.deadT-.5)*2,0,1);ctx.textAlign='center';ctx.font='italic 900 150px Impact,"Arial Black"';txt(ctx,'YOU DIED',vw/2,400,'#e02a2a','#000',20);
      ctx.font='italic 800 40px "Trebuchet MS",Arial';txt(ctx,'Your Aura and your fans are gone.',vw/2,480,'#fff','#000',7);
      ctx.font='italic 800 34px "Trebuchet MS",Arial';txt(ctx,'Best Aura: '+(PL.best||0)+'   •   Survived: '+Math.floor(PL.t)+'s',vw/2,540,'#ffd21a','#000',7);
      if(PL.deadT>1.2){ctx.font='italic 800 32px "Trebuchet MS",Arial';txt(ctx,(window.IS_TOUCH?'Tap JUMP to try again':'Press ENTER to try again'),vw/2,610,'#fff','#000',6)}ctx.globalAlpha=1}}
}}

/* ---------- tag sprites so the 3D builder knows what each one is ---------- */
{const tg=(name,fn)=>{const o=window[name];window[name]=function(){const s=o.apply(this,arguments);fn(s,arguments);return s}};
tg('makeTree',(s,a)=>{s.k='tree';s.v=a[0]});tg('makePalm',s=>{s.k='palm'});tg('makeBanana',s=>{s.k='banana'});tg('makeBush',(s,a)=>{s.k='bush';s.c=a[0]});
tg('makeHouse',(s,a)=>{s.k='house';s.o=a[0];s.seed=a[1]});tg('makeStall',(s,a)=>{s.k='stall';s.c=[a[0],a[1]];s.seed=a[2]});
tg('makeWell',s=>{s.k='well'});tg('makeTower',s=>{s.k='tower'});tg('makeCart',s=>{s.k='cart'});tg('makeBarrel',s=>{s.k='barrel'});tg('makeCrate',s=>{s.k='crate'});tg('makeSack',s=>{s.k='sack'});
tg('makeFenceH',s=>{s.k='fenceH'});tg('makeFenceV',s=>{s.k='fenceV'});tg('makeCrop',(s,a)=>{s.k='crop';s.t=a[0]})}
})();
