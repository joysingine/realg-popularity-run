/* ===================== REAL-G TOUCH / MOBILE ===================== */
(function(){
const coarse=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window&&navigator.maxTouchPoints>0);
const MOB=coarse||Math.min(screen.width,screen.height)<820;
window.IS_TOUCH=MOB;
const runOnly=()=>MOB||innerWidth<760;   // small screens: running only, no walking

/* ---------- tilt steering (phone tilt) ---------- */
let tiltOn=false,tx=0,ty=0,base=null,tbtn=null;
const dz=v=>{v=Math.max(-1,Math.min(1,v));return Math.abs(v)<.25?0:v};
function onOri(e){
  if(e.gamma==null||e.beta==null)return;
  const a=(screen.orientation&&typeof screen.orientation.angle==='number')?screen.orientation.angle:(window.orientation||0);
  const A=((a%360)+360)%360;let x,y;
  if(A===90){x=e.beta;y=-e.gamma}else if(A===270){x=-e.beta;y=e.gamma}else if(A===180){x=-e.gamma;y=-e.beta}else{x=e.gamma;y=e.beta}
  if(!base||base.a!==A){base={x,y,a:A};tx=ty=0;return}
  tx=dz((x-base.x)/22);ty=dz((y-base.y)/22)}
async function setTilt(on){
  if(on){
    try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
      const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted')return}}catch(e){return}
    if(typeof DeviceOrientationEvent==='undefined')return;
    base=null;removeEventListener('deviceorientation',onOri);addEventListener('deviceorientation',onOri);tiltOn=true;
  }else{removeEventListener('deviceorientation',onOri);tiltOn=false;tx=ty=0;base=null}
  if(tbtn)tbtn.classList.toggle('on',tiltOn)}

/* ---------- camInput: arrows/touch/tilt, always RUN on small screens ---------- */
const _ci=window.camInput;
window.camInput=function(){
  let r=_ci();
  if(tiltOn&&!r[0]&&!r[1]&&(tx||ty)){
    const dx=Math.sin(V3.az),dz2=-Math.cos(V3.az);
    r=[tx*(-dz2)-ty*dx, tx*dx-ty*dz2]}
  if(runOnly()&&(r[0]||r[1]))window.RUNF=true;
  return r};

if(!MOB)return;

/* ---------- hide the keyboard hints ---------- */
{const _u=update;update=function(dt){hintT=100;_u(dt)}}

/* ---------- styles + DOM ---------- */
const st=document.createElement('style');
st.textContent=`
html,body{overscroll-behavior:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
canvas#g{width:100vw!important;height:100dvh!important;touch-action:none}
#tc{position:fixed;inset:0;pointer-events:none;z-index:4;display:none;touch-action:none;-webkit-user-select:none;user-select:none}
.tb{position:absolute;pointer-events:auto;box-sizing:border-box;border-radius:50%;background:rgba(20,16,8,.5);border:.6vmin solid rgba(255,210,26,.85);color:#fff;display:flex;align-items:center;justify-content:center;font:italic 900 3.4vmin 'Trebuchet MS',Arial,sans-serif;text-align:center;touch-action:none;-webkit-tap-highlight-color:transparent;text-shadow:0 0 4px #000}
.tb.dn,.tb.on{background:rgba(255,210,26,.85);color:#111;text-shadow:none}
.ar{width:16vmin;height:16vmin;border-radius:3vmin;font-size:7vmin}
#rot{position:fixed;inset:0;z-index:9;display:none;flex-direction:column;align-items:center;justify-content:center;background:#1a1208;color:#ffe14a;font:italic 900 7vw Impact,'Arial Black',sans-serif;text-align:center;letter-spacing:1px}
#rot small{font:italic 700 4vw 'Trebuchet MS',Arial;color:#fff;margin-top:2vw}`;
document.head.appendChild(st);

const tc=document.createElement('div');tc.id='tc';
const rot=document.createElement('div');rot.id='rot';rot.innerHTML='\u{1F4F1}<br>Rotate your phone sideways<small>Real-G plays in landscape</small>';
document.body.appendChild(tc);document.body.appendChild(rot);

function mk(label,css,cls){const b=document.createElement('div');b.className='tb'+(cls?' '+cls:'');b.textContent=label;b.style.cssText=css;tc.appendChild(b);return b}
function hold(b,k){ // arrow: held key
  const dn=e=>{e.preventDefault();keys[k]=true;b.classList.add('dn')},up=e=>{e.preventDefault();keys[k]=false;b.classList.remove('dn')};
  b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);b.addEventListener('contextmenu',e=>e.preventDefault())}
function tap(b,fn){
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('dn');fn()});
  const up=e=>{e.preventDefault();b.classList.remove('dn')};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);b.addEventListener('contextmenu',e=>e.preventDefault())}

// arrow pad (left)
const P='left:calc(3vmin + env(safe-area-inset-left,0px));bottom:calc(3vmin + env(safe-area-inset-bottom,0px));';
const dpad=document.createElement('div');dpad.style.cssText='position:absolute;pointer-events:none;width:48vmin;height:48vmin;'+P;tc.appendChild(dpad);
function ar(label,css,k){const b=document.createElement('div');b.className='tb ar';b.textContent=label;b.style.cssText=css;dpad.appendChild(b);hold(b,k)}
ar('\u25B2','left:16vmin;top:0','arrowup');
ar('\u25BC','left:16vmin;bottom:0','arrowdown');
ar('\u25C0','left:0;top:16vmin','arrowleft');
ar('\u25B6','right:0;top:16vmin','arrowright');

// action buttons (right)
const R='right:calc(RVmin + env(safe-area-inset-right,0px));bottom:calc(BVmin + env(safe-area-inset-bottom,0px));';
const pos=(r,b,s)=>R.replace('RV',r).replace('BV',b)+'width:'+s+'vmin;height:'+s+'vmin;';
tap(mk('JUMP',pos(4,4,24),''),()=>onKey(' '));
tap(mk('FLIP',pos(30,6,15),''),()=>onKey('f'));
tap(mk('DASH',pos(4,30,15),''),()=>onKey('shift'));
tap(mk('SLIDE',pos(22,25,14),''),()=>onKey('c'));
// top buttons
const T=(r)=>'top:calc(2vmin + env(safe-area-inset-top,0px));right:calc('+r+'vmin + env(safe-area-inset-right,0px));width:10vmin;height:10vmin;font-size:2.6vmin;';
tap(mk('II',T(2),''),()=>onKey('p'));
tap(mk('VIEW',T(14),''),()=>onKey('v'));
tbtn=mk('TILT',T(26),'');
tap(tbtn,()=>{if(tiltOn&&base===null)return;setTilt(!tiltOn)});
// (tapping TILT while on turns it off; turn it on again to recentre)

/* ---------- drag on the game to orbit the camera ---------- */
{let id=null,lx=0,ly=0;
 cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||state!=='play'||id!==null)return;id=e.pointerId;lx=e.clientX;ly=e.clientY});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;V3.az+=(e.clientX-lx)*.006;V3.tPit=clamp(V3.tPit+(e.clientY-ly)*.004,.15,1.5);V3.pit=V3.tPit;lx=e.clientX;ly=e.clientY});
 const end=e=>{if(e.pointerId===id)id=null};
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}

/* ---------- landscape, fullscreen, tilt on first tap ---------- */
let started=false;
function firstTap(){
  if(started)return;started=true;
  try{const el=document.documentElement,p=(el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el);
    Promise.resolve(p).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}
  try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}
  setTilt(true)}
addEventListener('click',firstTap);addEventListener('touchend',firstTap);
addEventListener('orientationchange',()=>{base=null});

/* ---------- show / hide ---------- */
let rotPaused=false;
function sync(){
  const portrait=innerHeight>innerWidth;
  rot.style.display=portrait?'flex':'none';
  tc.style.display=(state==='play'&&!portrait)?'block':'none';
  if(portrait&&state==='play'&&!paused){paused=true;rotPaused=true}
  else if(!portrait&&rotPaused){rotPaused=false;paused=false}}
setInterval(sync,150);addEventListener('resize',sync);sync();
})();
