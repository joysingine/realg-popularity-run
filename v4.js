/* ===================== REAL-G v4 ===================== */
(function(){
const VIEWS4=[['Follow',.62,720],['Close-up',.32,300],['Top-down',1.25,1150],['Low hero',.17,400],['Wide',.78,1550]];
const RINGS=[['None',null],['Gold','#ffd21a'],['Cyan','#33e0ff'],['Pink','#ff5ac8'],['Lime','#7dff3a']];
let CFG={sfx:true,music:true,view:0,ring:0,speed:1};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('rg4_cfg')||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('rg4_cfg',JSON.stringify(CFG))}catch(e){}};
let LB=[];try{LB=JSON.parse(localStorage.getItem('rg4_lb')||'[]');if(!Array.isArray(LB))LB=[]}catch(e){LB=[]}
const saveLB=()=>{try{localStorage.setItem('rg4_lb',JSON.stringify(LB))}catch(e){}};

/* ---------- sound (all synthesised, no files) ---------- */
let AC=null,master=null,musicG=null,noiseBuf=null;
function ac(){
  if(!AC){try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain();master.gain.value=.85;master.connect(AC.destination);
    const n=AC.sampleRate;noiseBuf=AC.createBuffer(1,n,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    musicG=AC.createGain();musicG.gain.value=CFG.music?.18:0;musicG.connect(master);startMusic();
  }catch(e){AC=null}}
  if(AC&&AC.state==='suspended')AC.resume();
  return AC}
function tone(f0,f1,dur,type,vol,delay){
  if(!CFG.sfx||!ac())return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.2,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.03)}
function noise(dur,vol,f0,f1,delay,type){
  if(!CFG.sfx||!ac())return;const t=AC.currentTime+(delay||0),s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;fl.type=type||'lowpass';fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(fl);fl.connect(g);g.connect(master);s.start(t,Math.random()*.4);s.stop(t+dur+.02)}
const sfx={
  jump(){tone(260,560,.16,'square',.11)},
  flip(){tone(420,980,.26,'triangle',.16);noise(.3,.12,900,3500,0,'bandpass');tone(700,1250,.12,'sine',.1,.13)},
  land(){noise(.14,.22,1000,120);tone(120,55,.14,'sine',.25)},
  crown(){tone(988,988,.07,'square',.1);tone(1319,1319,.22,'square',.1,.07)},
  power(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.1,'triangle',.16,i*.06))},
  shield(){tone(300,900,.4,'sine',.18);noise(.4,.1,500,4000,0,'bandpass')},
  off(){tone(700,200,.3,'sine',.14)},
  hit(){noise(.28,.34,2800,180);tone(190,60,.28,'sawtooth',.18)},
  die(){tone(440,60,1.1,'sawtooth',.22);noise(.9,.28,1600,90)},
  dash(){noise(.35,.2,500,4500,0,'bandpass')},
  slide(){noise(.45,.14,1600,300)},
  step(){noise(.05,.07+Math.random()*.04,1300+Math.random()*500,400)},
  ui(){tone(700,950,.07,'square',.09)},
  sonic(){tone(300,1600,.35,'sawtooth',.13);noise(.3,.1,800,6000,0,'bandpass')}
};
function mnote(f,t,d,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(musicG);o.start(t);o.stop(t+d+.05)}
function mhat(t){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(f);f.connect(g);g.connect(musicG);s.start(t);s.stop(t+.06)}
function startMusic(){
  const beat=60/108,bass=[55,55,65.41,73.42,55,55,82.41,73.42],sc=[220,246.9,293.7,329.6,392,440,493.9,587.3];let nextT=AC.currentTime+.3,step=0;
  setInterval(()=>{if(!AC||!CFG.music||AC.state!=='running')return;if(nextT<AC.currentTime)nextT=AC.currentTime+.1;
    while(nextT<AC.currentTime+.4){const t=nextT,s=step%16;
      if(s%2===0)mnote(bass[(s>>1)%8],t,beat*.8,'triangle',.9);else mhat(t);
      if(s%4===0)mnote(sc[(Math.random()*sc.length)|0],t,beat*.9,'sine',.35);
      else if(Math.random()<.22)mnote(sc[(Math.random()*sc.length)|0]*2,t,beat*.4,'square',.1);
      nextT+=beat/2;step++}},100)}
const setMusic=()=>{if(musicG)musicG.gain.value=CFG.music?.18:0};
addEventListener('keydown',()=>{ac()},{passive:true});
addEventListener('mousedown',()=>{ac()},{passive:true});

/* ---------- controls: WASD walk, arrows run ---------- */
window.RUNF=false;window.SPDMUL=1;window.G_ALPHA=1;
window.camInput=function(){
  const L=keys['arrowleft'],Rt=keys['arrowright'],U=keys['arrowup'],D=keys['arrowdown'];
  const sx=(keys['d']||Rt?1:0)-(keys['a']||L?1:0),sy=(keys['s']||D?1:0)-(keys['w']||U?1:0);
  window.RUNF=!!(L||Rt||U||D);
  const dx=Math.sin(V3.az),dz=-Math.cos(V3.az);
  return[sx*(-dz)-sy*dx, sx*dx-sy*dz]};

/* ---------- jump once = up, jump again in the air = backflip ---------- */
{const _dj=doJump;doJump=function(){
  if(PL.z<=0&&PL.flipT<=0){_dj();PL.jc=1;sfx.jump()}
  else if(PL.jc===1&&PL.flipT<=0&&PL.z>0){PL.jc=2;PL.flipT=.8;PL.vz=Math.max(PL.vz,0)+330;PL.air=0;trick(3,420,5);sfx.flip()}}}
{const _df=doFlip;doFlip=function(){if(PL.flipT<=0&&PL.z<=0){_df();PL.jc=2;sfx.flip()}}}
{const _dd=doDash;doDash=function(){const ok=PL.dashCD<=0;_dd();if(ok)sfx.dash()}}
{const _ds=doSlide;doSlide=function(){const ok=PL.slideCD<=0&&PL.sp>60&&PL.z<=0;_ds();if(ok)sfx.slide()}}

/* ---------- endless village: tile the world, mirrored so roads join up ---------- */
{const _res=resolve;resolve=function(e,r){
  const ti=Math.floor(e.x/4000),tj=Math.floor(e.y/4000),mx=ti&1,mz=tj&1;
  const l={x:mx?(ti+1)*4000-e.x:e.x-ti*4000,y:mz?(tj+1)*4000-e.y:e.y-tj*4000};
  const h=_res(l,r);
  e.x=mx?(ti+1)*4000-l.x:ti*4000+l.x;e.y=mz?(tj+1)*4000-l.y:tj*4000+l.y;return h}}

/* ---------- power-ups ---------- */
const PU={
  fruit:{n:'SONIC FRUIT',dur:8,c:'#27b4ff',e:'\u{1F347}'},
  cloak:{n:'INVISIBLE!',dur:10,c:'#b36bff',e:'\u{1F9E5}'},
  shield:{n:'FORCE FIELD',dur:10,c:'#3cf0a8',e:'\u{1F6E1}\uFE0F'}};
const PKEYS=['fruit','cloak','shield'];
const ACT={fruit:0,cloak:0,shield:0},PUP=[];
function spawnPU(p){const r=randFree(300,1700,18);p.x=r[0];p.y=r[1];p.k=PKEYS[(Math.random()*3)|0];p.ph=Math.random()*6;p.hide=0}
function activate(k){
  const d=PU[k];ACT[k]=d.dur;pop(d.n+'!',PL.x,PL.y,d.c,32);
  if(k==='fruit')sfx.sonic();else if(k==='shield')sfx.shield();else sfx.power();
  if(k==='cloak')for(const q of NPCS)if(q.st===3){q.st=0;q.mv=true;q.a=Math.random()*6.283;q.t=2.5}}
function recordScore(){
  LB.push({a:Math.floor(PL.best||0),t:Math.floor(PL.t||0)});LB.sort((a,b)=>b.a-a.a);LB=LB.slice(0,5);saveLB()}

{const _u=update;update=function(dt){
  const wasDead=PL.dead,pz=PL.z,ph0=Math.floor(PL.ph*2),h0=PL.hurtT;
  if(!wasDead){
    for(const k in ACT)ACT[k]=Math.max(0,ACT[k]-dt);
    window.SPDMUL=(ACT.fruit>0?1.65:1)*(CFG.speed||1);
    if(ACT.shield>0||ACT.cloak>0)PL.inv=Math.max(PL.inv,.35);
    if(ACT.cloak>0)for(const q of NPCS)if(q.st===2)q.seen=1;
    window.G_ALPHA=ACT.cloak>0?(ACT.cloak<2?.35+.4*Math.abs(Math.sin(time*14)):.3):1}
  _u(dt);
  if(PL.dead){if(!wasDead){window.G_ALPHA=1;window.SPDMUL=1;sfx.die();recordScore()}return}
  if(ACT.cloak>0)for(const q of NPCS)if(q.st===3){q.st=0;q.mv=true;q.a=Math.random()*6.283;q.t=2.5}
  if(pz>0&&PL.z<=0)sfx.land();
  if(PL.z<=0&&PL.vz===0)PL.jc=0;
  if(PL.z<=0&&PL.sp>25&&Math.floor(PL.ph*2)!==ph0)sfx.step();
  if(PL.hurtT>.5&&h0<.3)sfx.hit();
  for(const p of PICK){if(p.hide>8.5&&!p._s){p._s=1;sfx.crown()}else if(p.hide<=0)p._s=0}
  if(ACT.fruit>0&&PL.sp>60)puff(PL.x,PL.y,1,0);
  // endless world: recycle things left far behind
  for(const p of PICK)if(p.hide<=0&&Math.hypot(p.x-PL.x,p.y-PL.y)>2400){const r=randFree(300,1800,18);p.x=r[0];p.y=r[1]}
  for(const q of NPCS)if(q.st===0&&Math.hypot(q.x-PL.x,q.y-PL.y)>2600){const r=randFree(1100,1700,12);q.x=r[0];q.y=r[1]}
  // power-up pickups
  for(const p of PUP){
    if(p.hide>0){p.hide-=dt;if(p.hide<=0)spawnPU(p);continue}
    const d=Math.hypot(p.x-PL.x,p.y-PL.y);
    if(d>2400){const r=randFree(600,1800,18);p.x=r[0];p.y=r[1]}
    else if(d<42){activate(p.k);p.hide=14}}
}}
{const _sg=startGame;startGame=function(){
  _sg();PL.jc=0;for(const k in ACT)ACT[k]=0;window.SPDMUL=1;window.G_ALPHA=1;
  PUP.length=0;for(let i=0;i<9;i++){const p={};spawnPU(p);PUP.push(p)}
  const v=VIEWS4[CFG.view]||VIEWS4[0];V3.view=CFG.view;V3.tPit=v[1];V3.tDist=v[2];V3.pit=v[1];V3.dist=v[2];
  cv.style.cursor='grab';PANEL=0}}

/* ---------- overlay: power-ups, shield, glows, ring ---------- */
{const _ov=V3.overlay;V3.overlay=function(){
  _ov();const g=ctx;g.setTransform(1,0,0,1,0,0);
  const rc=RINGS[CFG.ring]&&RINGS[CFG.ring][1];
  if(rc&&!PL.dead){let ok=true,w=0;g.beginPath();
    for(let i=0;i<=28;i++){const a=i/28*6.2832,s=V3.proj(PL.x+Math.cos(a)*30,1.5,PL.y+Math.sin(a)*30);if(!s){ok=false;break}if(i===0)g.moveTo(s.x,s.y);else g.lineTo(s.x,s.y);w=s.k}
    if(ok){g.strokeStyle=rc;g.globalAlpha=.85;g.lineWidth=Math.max(2,4*w);g.stroke();g.globalAlpha=1}}
  for(const p of PUP){
    if(p.hide>0)continue;const d=PU[p.k],s=V3.proj(p.x,38+Math.sin(time*3+p.ph)*5,p.y);
    if(!s||s.x<-120||s.x>CW+120||s.y<-120||s.y>CH+120)continue;
    const r=26*s.k;
    g.globalCompositeOperation='lighter';
    const q=g.createRadialGradient(s.x,s.y,0,s.x,s.y,r*2.2);q.addColorStop(0,d.c+'aa');q.addColorStop(1,d.c+'00');g.fillStyle=q;g.fillRect(s.x-r*2.2,s.y-r*2.2,r*4.4,r*4.4);
    g.globalCompositeOperation='source-over';
    g.beginPath();g.arc(s.x,s.y,r,0,7);g.fillStyle='rgba(10,10,20,.72)';g.fill();g.lineWidth=Math.max(2,3*s.k);g.strokeStyle=d.c;g.stroke();
    g.font=Math.max(10,r*1.15)+'px "Segoe UI Emoji","Apple Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(d.e,s.x,s.y+r*.05);g.textBaseline='alphabetic'}
  if(PL.dead)return;
  const ps=V3.proj(PL.x,36+PL.z*.6,PL.y);
  if(ps){
    if(ACT.fruit>0){const r=70*ps.k;g.globalCompositeOperation='lighter';const q=g.createRadialGradient(ps.x,ps.y,0,ps.x,ps.y,r);q.addColorStop(0,'rgba(40,170,255,.32)');q.addColorStop(1,'rgba(40,170,255,0)');g.fillStyle=q;g.fillRect(ps.x-r,ps.y-r,r*2,r*2);g.globalCompositeOperation='source-over'}
    if(ACT.cloak>0){const r=60*ps.k;g.globalCompositeOperation='lighter';const q=g.createRadialGradient(ps.x,ps.y,0,ps.x,ps.y,r);q.addColorStop(0,'rgba(180,110,255,.2)');q.addColorStop(1,'rgba(180,110,255,0)');g.fillStyle=q;g.fillRect(ps.x-r,ps.y-r,r*2,r*2);g.globalCompositeOperation='source-over'}
    if(ACT.shield>0){const fl=ACT.shield<2.5?(Math.sin(time*18)>0?1:.35):1,r=62*ps.k;
      const q=g.createRadialGradient(ps.x,ps.y,r*.55,ps.x,ps.y,r);q.addColorStop(0,'rgba(60,240,168,0)');q.addColorStop(.85,'rgba(60,240,168,'+(.28*fl)+')');q.addColorStop(1,'rgba(200,255,235,'+(.7*fl)+')');
      g.fillStyle=q;g.beginPath();g.arc(ps.x,ps.y,r,0,7);g.fill()}}
}}

/* ---------- HUD: active power-up bars ---------- */
{const _dh=drawHUD;drawHUD=function(){
  _dh();if(PL.dead)return;
  const hs=CH/941;ctx.setTransform(hs,0,0,hs,0,0);let y=250;
  for(const k of PKEYS){if(ACT[k]<=0)continue;const d=PU[k];
    ctx.fillStyle='rgba(12,12,12,.88)';rrect(ctx,22,y,300,44,10);ctx.fill();ctx.strokeStyle=d.c;ctx.lineWidth=2;ctx.stroke();
    ctx.font='26px "Segoe UI Emoji","Apple Color Emoji",sans-serif';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(d.e,32,y+33);
    ctx.fillStyle='rgba(255,255,255,.12)';rrect(ctx,92,y+12,212,20,10);ctx.fill();
    ctx.fillStyle=d.c;rrect(ctx,92,y+12,Math.max(20,212*ACT[k]/d.dur),20,10);ctx.fill();y+=52}
  ctx.setTransform(1,0,0,1,0,0)}}

/* ---------- cover screen: the real cover image with working buttons ---------- */
const COVER=new Image();COVER.src='@@COVER@@';
let HOVER=null,PANEL=0,PBTN=[];
const BTN=[{id:'play',x:262,y:498,w:668,h:216,r:40},{id:'set',cx:122,cy:812,r:68},{id:'lb',cx:318,cy:812,r:68},{id:'cu',cx:515,cy:812,r:68}];
const hitB=(b,x,y)=>b.cx!==undefined?Math.hypot(x-b.cx,y-b.cy)<=b.r:(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
const coverXf=()=>{const sc=Math.min(CW/1671,CH/941);return{sc,ox:(CW-1671*sc)/2,oy:(CH-941*sc)/2}};
function dpos(e){const f=coverXf(),px=e.clientX*CW/innerWidth,py=e.clientY*CH/innerHeight;return[(px-f.ox)/f.sc,(py-f.oy)/f.sc]}
function pbtn(x,y,w,h,label,on,fn,fs){
  rrect(ctx,x,y,w,h,16);ctx.fillStyle=on?'#ffd21a':'#2b2418';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=on?'#fff':'#6b5a2e';ctx.stroke();
  ctx.font='italic 800 '+(fs||26)+'px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.fillStyle=on?'#111':'#fff';ctx.fillText(label,x+w/2,y+h/2+9);
  PBTN.push({x,y,w,h,fn})}
function drawPanel(){
  PBTN=[];const g=ctx,px=435,py=140,pw=800,ph=660;
  g.fillStyle='rgba(0,0,0,.66)';g.fillRect(-3000,-3000,8000,8000);
  rrect(g,px,py,pw,ph,36);g.fillStyle='#14110c';g.fill();g.lineWidth=8;g.strokeStyle='#ffd21a';g.stroke();
  g.textAlign='center';g.font='italic 900 64px Impact,"Arial Black",sans-serif';
  txt(g,{set:'SETTINGS',lb:'LEADERBOARD',cu:'CUSTOMIZE'}[PANEL],835,py+88,'#ffd21a','#000',10);
  const lab=(s,y)=>{g.textAlign='left';g.font='italic 800 32px "Trebuchet MS",Arial';g.fillStyle='#fff';g.fillText(s,px+45,y)};
  if(PANEL==='set'){
    lab('Sound effects',py+150);pbtn(px+565,py+108,190,62,CFG.sfx?'ON':'OFF',CFG.sfx,()=>{CFG.sfx=!CFG.sfx;saveCfg()});
    lab('Music',py+225);pbtn(px+565,py+183,190,62,CFG.music?'ON':'OFF',CFG.music,()=>{CFG.music=!CFG.music;saveCfg();setMusic()});
    lab('Fullscreen',py+300);pbtn(px+565,py+258,190,62,'TOGGLE',false,()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}});
    lab('Leaderboard',py+375);pbtn(px+565,py+333,190,62,'CLEAR',false,()=>{LB=[];saveLB()});
    lab('Game speed (1.0x = normal)',py+450);
    pbtn(px+470,py+408,70,62,'-',false,()=>{CFG.speed=Math.max(.6,Math.round(((CFG.speed||1)-.1)*10)/10);saveCfg()},34);
    pbtn(px+685,py+408,70,62,'+',false,()=>{CFG.speed=Math.min(1.6,Math.round(((CFG.speed||1)+.1)*10)/10);saveCfg()},34);
    g.textAlign='center';g.font='italic 900 34px "Trebuchet MS",Arial';g.fillStyle='#ffd21a';g.fillText((CFG.speed||1).toFixed(1)+'x',px+612,py+450);
    g.textAlign='center';g.font='italic 700 22px "Trebuchet MS",Arial';g.fillStyle='#ddd';
    g.fillText('Walk: W A S D   \u2022   Run: Arrow keys   \u2022   Jump: SPACE (again in the air = backflip)',835,py+510);
  }else if(PANEL==='lb'){
    g.textAlign='center';
    if(!LB.length){g.font='italic 800 34px "Trebuchet MS",Arial';g.fillStyle='#fff';g.fillText('No runs yet. Hit PLAY!',835,py+280)}
    else LB.forEach((e,i)=>{g.textAlign='left';g.font='italic 900 40px "Trebuchet MS",Arial';g.fillStyle=i===0?'#ffd21a':'#fff';g.fillText((i+1)+'.   '+e.a+' Aura   \u2022   '+e.t+'s',px+120,py+190+i*72)});
  }else if(PANEL==='cu'){
    lab('Camera view',py+150);
    VIEWS4.forEach((v,i)=>pbtn(px+26+i*152,py+175,140,58,v[0],CFG.view===i,()=>{CFG.view=i;saveCfg()},20));
    lab('Aura ring under Real G',py+320);
    RINGS.forEach((r,i)=>pbtn(px+26+i*152,py+345,140,58,r[0],CFG.ring===i,()=>{CFG.ring=i;saveCfg()},22));
    g.textAlign='center';g.font='italic 700 22px "Trebuchet MS",Arial';g.fillStyle='#ddd';g.fillText('Applied when you press PLAY',835,py+460);
  }
  pbtn(735,py+ph-90,200,60,'CLOSE',true,()=>{PANEL=0})}
{const _dt=drawTitle;drawTitle=function(t){
  if(!(COVER.complete&&COVER.naturalWidth)){_dt(t);return}
  const f=coverXf();
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,CW,CH);
  {const bs=Math.max(CW/1671,CH/941);ctx.setTransform(bs,0,0,bs,(CW-1671*bs)/2,(CH-941*bs)/2);ctx.drawImage(COVER,0,0,1671,941);ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,CW,CH)}
ctx.setTransform(f.sc,0,0,f.sc,f.ox,f.oy);ctx.drawImage(COVER,0,0,1671,941);
  const pu=.5+.5*Math.sin(t*3.5);
  
  if(HOVER&&HOVER!=='play'&&!PANEL){const b=BTN.find(x=>x.id===HOVER);ctx.lineWidth=9;ctx.strokeStyle='rgba(255,255,255,.9)';
    if(b.cx!==undefined){ctx.beginPath();ctx.arc(b.cx,b.cy,b.r+4,0,7);ctx.stroke()}else{rrect(ctx,b.x-4,b.y-4,b.w+8,b.h+8,b.r);ctx.stroke()}}
  ctx.font='italic 800 30px "Trebuchet MS",Arial';ctx.textAlign='center';ctx.globalAlpha=.65+.35*Math.sin(t*4);ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle='#000';
  ctx.strokeText((window.IS_TOUCH?'Tap PLAY to start':'Press ENTER or SPACE to play'),700,925);ctx.fillStyle='#fff';ctx.fillText((window.IS_TOUCH?'Tap PLAY to start':'Press ENTER or SPACE to play'),700,925);ctx.globalAlpha=1;
  if(PANEL)drawPanel()}}
cv.addEventListener('mousemove',e=>{if(state!=='title')return;const p=dpos(e);let h=null;if(!PANEL)for(const b of BTN)if(hitB(b,p[0],p[1]))h=b.id;HOVER=h;
  let over=!!h;if(PANEL)for(const b of PBTN)if(p[0]>=b.x&&p[0]<=b.x+b.w&&p[1]>=b.y&&p[1]<=b.y+b.h)over=true;cv.style.cursor=over?'pointer':'default'});
cv.addEventListener('click',e=>{
  if(state!=='title')return;ac();const p=dpos(e),x=p[0],y=p[1];
  if(PANEL){for(const b of PBTN)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){sfx.ui();b.fn();return}
    if(x<435||x>1235||y<140||y>800){PANEL=0;sfx.ui()}return}
  for(const b of BTN)if(hitB(b,x,y)){sfx.ui();if(b.id==='play')startGame();else PANEL=b.id;return}});
{const _ok=onKey;onKey=function(k){
  if(state==='title'&&PANEL){if(k==='escape'||k==='enter'||k===' ')PANEL=0;return}
  _ok(k)}}
/* ---------- real sprint cycle: long strides, high knees, forward lean, pumping arms ---------- */
{const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},PI=Math.PI,TAU=PI*2;
 const gaitS=ph=>{ph=((ph%1)+1)%1;const f=RG.foot(-.065);
   if(ph<.4){const s=ph/.4;f.z=.27-.54*s;f.p=s<.2?-.35*(1-sm(s/.2)):s>.7?.7*sm((s-.7)/.3):0}
   else{const s=(ph-.4)/.6;f.z=-.27+.54*sm(s);f.y=.2*Math.sin(PI*Math.pow(s,.85));f.p=s<.55?.7-1.05*sm(s/.55):-.35}
   return f};
 RG.C.sprint=u=>{const P=RG.base(),c=Math.cos(TAU*u),s=Math.sin(TAU*u),b=Math.cos(2*TAU*u);
   P.yaw=0;P.feet=[gaitS(u+.5),gaitS(u)];
   P.pel=[.012*s,-.03-.03*b,0];P.hy=-.16*c;P.hr=.04*s;
   P.tr=[.32+.03*b,.3*c,-.05*s];P.head=[-.2,-.3*c,0];
   P.arms=[0,1].map(sd=>{const g=sd?1:-1,k=(sd?-1:1)*c;
     return[N3([g*.12,-.55-.2*k,.95*k]),N3([g*.1,.1+.4*k,.55+.45*k])]});
   P.face=[.45,0,.2,1,1];return P}}
{const _u2=update;update=function(dt){_u2(dt);if(!PL.dead&&PL.z<=0&&PL.sp>170)PL.ph+=dt*1.3}}
window.__v4={ACT,PUP,PU,CFG,activate,get LB(){return LB},get PANEL(){return PANEL}};
})();
