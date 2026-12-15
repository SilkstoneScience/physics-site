/* Interactive page: animations/apparent-brightness.html (styles: css/apparent-brightness.css) */
{
const SIG=5.67e-8,RSUN=6.96e8,LSUN=3.83e26,AU=1.50e11,LY=9.46e15;
const $=id=>document.getElementById('ab-'+id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

const fmt=(x,sf=3)=>{
  if(!isFinite(x))return '–';
  if(x===0)return '0';
  let e=Math.floor(Math.log10(Math.abs(x)));
  if(e>=-2&&e<=3)return String(Number(x.toPrecision(sf)));
  let m=(x/10**e).toPrecision(sf);
  if(Math.abs(+m)>=10){e++;m=(x/10**e).toPrecision(sf)}
  return m+' × 10<sup>'+(e<0?'−'+(-e):e)+'</sup>';
};
const logMap=(v,a,b)=>Math.exp(Math.log(a)+v/1000*(Math.log(b)-Math.log(a)));
const logInv=(x,a,b)=>Math.round(1000*(Math.log(x)-Math.log(a))/(Math.log(b)-Math.log(a)));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

function kRGB(T){
  const t=T/100;let r,g,b;
  if(t<=66){r=255;g=99.4708025861*Math.log(t)-161.1195681661;b=t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307}
  else{r=329.698727446*Math.pow(t-60,-0.1332047592);g=288.1221695283*Math.pow(t-60,-0.0755148492);b=255}
  const c=v=>clamp(Math.round(v),0,255);
  return [c(r),c(g),c(b)];
}
const STAR=[255,214,140];
const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a})`;

function fit(c,ratio,minH,maxH){
  const w=c.clientWidth;
  const h=clamp(Math.round(w*ratio),minH,maxH);
  const dpr=window.devicePixelRatio||1;
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){
    c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.height=h+'px';
  }
  const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  return {x,w,h};
}

/* ---------- Part 1: main animation ---------- */
const main=$('main');
let mode='shells',playing=!reduce,d=1,shells=[],spawn=0,flash=0,geo={};
const dots=Array.from({length:260},()=>({t:Math.random()*4.2,a:Math.random()*2-1,b:Math.random()*2-1}));

const caps={
  shells:'Each ring is the same pulse of energy leaving the star. As it travels outwards the energy is shared over a sphere of area 4πd², so the ring fades as 1/d². A detector of fixed size at distance d catches a fraction a/4πd² of the star\'s power.',
  grid:'Light that passes through one square at d₀ covers 4 equal squares at 2d₀, 9 at 3d₀ and 16 at 4d₀. A detector the size of one square catches 1/d² as much light. The dots thin out in the same way.'
};

function updateReadout(){
  const a=d*d;
  $('dOut').textContent=d.toFixed(2)+' d₀';
  $('aOut').textContent=a.toFixed(2)+' × A₀';
  $('bOut').textContent=(1/a).toFixed(3)+' × b₀';
  $('bBar').style.width=(100/a)+'%';
  const n=Math.round(d);
  const whole=Math.abs(d-n)<0.005;
  $('say').textContent=d<1.005
    ?'At the reference distance d₀ the detector receives b₀. Move it further away.'
    :whole
      ?`At ${n}d₀ the same power is spread over ${n*n} times the area, so the detector receives 1/${n*n} of b₀.`
      :`At ${d.toFixed(2)}d₀ the light is spread over ${a.toFixed(2)} times the area, so b is 1/${a.toFixed(2)} of b₀.`;
}

function drawShells(x,w,h,dt){
  const sx=Math.max(36,w*0.07),sy=h/2,U=(w-sx-34)/4.25;
  geo={x0:sx,U};
  // axis and reference spheres
  x.strokeStyle='rgba(255,255,255,0.16)';x.lineWidth=1;x.setLineDash([4,6]);
  for(let n=1;n<=4;n++){x.beginPath();x.arc(sx,sy,n*U,0,Math.PI*2);x.stroke()}
  x.setLineDash([]);
  x.beginPath();x.moveTo(sx,sy);x.lineTo(w-10,sy);x.strokeStyle='rgba(255,255,255,0.25)';x.stroke();
  x.fillStyle='#aeb8cc';x.font='13px system-ui,sans-serif';x.textAlign='center';
  for(let n=1;n<=4;n++){
    const px=sx+n*U;
    x.beginPath();x.moveTo(px,sy-5);x.lineTo(px,sy+5);x.stroke();
    x.fillText((n===1?'':n)+'d₀',px,sy+22);
    x.fillText('area ×'+(n*n),px,sy+38);
  }
  // shells
  spawn+=dt;
  if(spawn>0.45){spawn=0;shells.push({r:4})}
  const speed=U*1.05,dx=d*U;
  for(const s of shells){
    const r0=s.r;s.r+=speed*dt;
    if(r0<dx&&s.r>=dx)flash=1/(d*d);
    const al=Math.min(1,(U*0.9/s.r)**2);
    x.beginPath();x.arc(sx,sy,s.r,0,Math.PI*2);x.strokeStyle=rgba(STAR,al);x.lineWidth=3;x.stroke();
  }
  shells=shells.filter(s=>s.r<Math.hypot(w,h));
  if(!playing&&shells.length===0){for(let i=1;i<10;i++)shells.push({r:i*speed*0.45})}
  // star
  const g=x.createRadialGradient(sx,sy,0,sx,sy,26);
  g.addColorStop(0,'#fff');g.addColorStop(0.35,rgba(STAR,0.95));g.addColorStop(1,rgba(STAR,0));
  x.fillStyle=g;x.beginPath();x.arc(sx,sy,26,0,Math.PI*2);x.fill();
  x.fillStyle='#e9edf6';x.textAlign='left';x.fillText('star, luminosity L',sx-8,sy-34);
  // detector
  flash*=Math.exp(-dt*5);
  const steady=1/(d*d);
  const px=sx+dx;
  if(flash>0.02){
    const gg=x.createRadialGradient(px,sy,0,px,sy,40);
    gg.addColorStop(0,rgba(STAR,0.55*flash));gg.addColorStop(1,rgba(STAR,0));
    x.fillStyle=gg;x.beginPath();x.arc(px,sy,40,0,Math.PI*2);x.fill();
  }
  x.fillStyle=rgba(STAR,0.25+0.75*Math.max(flash,playing?0:steady));
  x.strokeStyle='#7aaeff';x.lineWidth=2;
  x.fillRect(px-5,sy-18,10,36);x.strokeRect(px-5,sy-18,10,36);
  x.fillStyle='#e9edf6';x.textAlign='center';x.fillText('detector',px,sy-28);
  geo.det=px;
}

function drawGrid(x,w,h,dt){
  const H=0.32,ox=34,oy=h/2;
  const U=Math.min((w-ox-30)/(4.25+0.55*4*H),(h-30)/(2*4*H*1.3));
  geo={x0:ox,U};
  const P=(X,Y,Z)=>[ox+X*U+Z*U*0.55,oy-Y*U+Z*U*0.3];
  const line=(a,b)=>{x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()};
  const sq=(X,Y0,Y1,Z0,Z1)=>{x.beginPath();x.moveTo(...P(X,Y0,Z0));x.lineTo(...P(X,Y1,Z0));x.lineTo(...P(X,Y1,Z1));x.lineTo(...P(X,Y0,Z1));x.closePath()};
  // rays
  x.strokeStyle='rgba(255,255,255,0.3)';x.lineWidth=1;
  const L=4.25;
  for(const [sy,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])line(P(0,0,0),P(L,sy*H*L,sz*H*L));
  // squares, far to near
  x.font='13px system-ui,sans-serif';x.textAlign='center';
  for(let n=4;n>=1;n--){
    const s=H*n;
    sq(n,-s,s,-s,s);x.fillStyle='rgba(122,174,255,0.06)';x.fill();
    x.strokeStyle='rgba(233,237,246,0.75)';x.lineWidth=1.2;x.stroke();
    x.strokeStyle='rgba(233,237,246,0.35)';x.lineWidth=1;
    for(let k=1;k<n;k++){
      const c=-s+k*2*H;
      line(P(n,c,-s),P(n,c,s));line(P(n,-s,c),P(n,s,c));
    }
    const lab=P(n,-s,s);
    x.fillStyle='#aeb8cc';
    x.fillText((n===1?'':n)+'d₀',lab[0],Math.min(h-24,lab[1]+18));
    x.fillText(n*n+(n===1?' square':' squares'),lab[0],Math.min(h-8,lab[1]+34));
  }
  // detector square at d
  sq(d,-H,H,-H,H);x.fillStyle='rgba(122,174,255,0.28)';x.fill();x.strokeStyle='#7aaeff';x.lineWidth=2.5;x.stroke();
  const top=P(d,H,-H);x.fillStyle='#e9edf6';x.fillText('detector',top[0],top[1]-8);
  // dots
  for(const p of dots){
    p.t+=0.55*dt;if(p.t>L){p.t-=L;p.a=Math.random()*2-1;p.b=Math.random()*2-1}
    const q=P(p.t,p.a*H*p.t,p.b*H*p.t);
    const inside=Math.abs(p.t-d)<0.12&&Math.abs(p.a*p.t)<=1&&Math.abs(p.b*p.t)<=1;
    x.fillStyle=inside?'#ffffff':rgba(STAR,0.9);
    x.beginPath();x.arc(q[0],q[1],inside?2.6:1.7,0,Math.PI*2);x.fill();
  }
  // source
  const g=x.createRadialGradient(ox,oy,0,ox,oy,22);
  g.addColorStop(0,'#fff');g.addColorStop(0.35,rgba(STAR,0.95));g.addColorStop(1,rgba(STAR,0));
  x.fillStyle=g;x.beginPath();x.arc(ox,oy,22,0,Math.PI*2);x.fill();
  geo.det=P(d,0,0)[0];
}

let last=performance.now();
function loop(now){
  const dt=playing?Math.min(0.05,(now-last)/1000):0;last=now;
  const {x,w,h}=fit(main,0.56,300,560);
  x.clearRect(0,0,w,h);
  if(mode==='shells')drawShells(x,w,h,dt);else drawGrid(x,w,h,dt);
  requestAnimationFrame(loop);
}

function setMode(m){
  mode=m;$('mShells').setAttribute('aria-pressed',m==='shells');$('mGrid').setAttribute('aria-pressed',m==='grid');
  $('cap').textContent=caps[m];
}
$('mShells').addEventListener('click',()=>setMode('shells'));
$('mGrid').addEventListener('click',()=>setMode('grid'));
function setPlay(p){playing=p;$('play').textContent=p?'Pause':'Play';$('play').setAttribute('aria-pressed',!p)}
$('play').addEventListener('click',()=>setPlay(!playing));
$('dist').addEventListener('input',e=>{d=+e.target.value;updateReadout()});

let drag=false;
function fromPointer(e){
  const r=main.getBoundingClientRect();
  d=clamp(((e.clientX-r.left)-geo.x0)/geo.U,1,4);
  $('dist').value=d;updateReadout();
}
main.addEventListener('pointerdown',e=>{drag=true;main.setPointerCapture(e.pointerId);fromPointer(e)});
main.addEventListener('pointermove',e=>{if(drag)fromPointer(e)});
main.addEventListener('pointerup',()=>{drag=false});
main.addEventListener('pointercancel',()=>{drag=false});

setMode('shells');setPlay(playing);updateReadout();requestAnimationFrame(loop);

/* ---------- Part 2: calculator ---------- */
const R0=0.05,R1=1000,D0=AU,D1=5000*LY;
const stars=[
  {n:'Sun, seen from Earth',R:1,T:5800,d:AU},
  {n:'Proxima Centauri',R:0.154,T:3040,d:4.25*LY},
  {n:'Sirius A',R:1.71,T:9940,d:8.6*LY},
  {n:'Vega',R:2.5,T:9600,d:25*LY},
  {n:'Betelgeuse',R:760,T:3600,d:550*LY}
];
$('presets').innerHTML=stars.map((s,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${s.n}</button>`).join('');
const calc={R:1,T:5800,d:AU};
function distText(m){
  return m<0.01*LY?fmt(m/AU)+' AU':fmt(m/LY)+' ly';
}
function setCalc(s){
  calc.R=s.R;calc.T=s.T;calc.d=s.d;
  $('rS').value=logInv(s.R,R0,R1);$('tS').value=s.T;$('dS').value=logInv(s.d,D0,D1);
  drawCalc();
}
function pressPreset(i){for(const b of $('presets').children)b.setAttribute('aria-pressed',+b.dataset.i===i)}
$('presets').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;pressPreset(i);setCalc(stars[i])});
for(const id of ['rS','tS','dS'])$(id).addEventListener('input',()=>{
  calc.R=logMap(+$('rS').value,R0,R1);calc.T=+$('tS').value;calc.d=logMap(+$('dS').value,D0,D1);
  pressPreset(-1);drawCalc();
});
function drawCalc(){
  const Rm=calc.R*RSUN,T=calc.T,dm=calc.d;
  const L=SIG*4*Math.PI*Rm*Rm*T**4,b=L/(4*Math.PI*dm*dm);
  $('rO').innerHTML=fmt(calc.R)+' R☉';
  $('tO').textContent=Math.round(T)+' K';
  $('dO').innerHTML=distText(dm);
  $('lSub').innerHTML=`= 5.67 × 10<sup>−8</sup> × 4π × (${fmt(Rm)} m)² × (${Math.round(T)} K)⁴`;
  $('lRes').innerHTML=`L = ${fmt(L)} W (${fmt(L/LSUN)} L☉)`;
  $('bSub').innerHTML=`= ${fmt(L)} W ÷ (4π × (${fmt(dm)} m)²)`;
  $('bRes').innerHTML=`b = ${fmt(b)} W m<sup>−2</sup>`;
  const sun=SIG*RSUN*RSUN*5800**4/(AU*AU);
  const rr=b/sun;
  $('cmp').innerHTML=Math.abs(Math.log10(rr))<0.002
    ?'This is the Sun seen from Earth. Satellites measure about 1.36 × 10<sup>3</sup> W m<sup>−2</sup>; the small difference comes from rounding the Sun\'s temperature to 5800 K.'
    :`That is ${fmt(rr)} times the Sun's apparent brightness at Earth (${fmt(sun)} W m<sup>−2</sup>).`;
  const c=kRGB(T),size=clamp(16+28*Math.log10(calc.R/R0),14,140);
  const disc=$('disc');disc.style.width=disc.style.height=size+'px';
  disc.style.background=`radial-gradient(circle at 45% 40%,#fff 0%,${rgba(c,1)} 45%,${rgba(c,0.85)} 100%)`;
  disc.style.boxShadow=`0 0 ${size*0.35}px ${rgba(c,0.6)}`;
}
setCalc(stars[0]);

/* ---------- Part 3: two stars ---------- */
const LA=0.001,LB=1e5,DA=1,DB=5000;
const pair={A:{L:1,d:10},B:{L:100,d:50}};
const sky=$('sky');
const bg=Array.from({length:70},(_,i)=>({x:((i*73)%100)/100,y:((i*37+11)%100)/100,s:0.4+((i*13)%10)/12}));
function pairSync(){
  $('aL').value=logInv(pair.A.L,LA,LB);$('aD').value=logInv(pair.A.d,DA,DB);
  $('bL').value=logInv(pair.B.L,LA,LB);$('bD').value=logInv(pair.B.d,DA,DB);
}
for(const k of ['A','B']){
  const lo=k.toLowerCase();
  $(lo+'L').addEventListener('input',e=>{pair[k].L=logMap(+e.target.value,LA,LB);$('mNote').textContent='';drawPair()});
  $(lo+'D').addEventListener('input',e=>{pair[k].d=logMap(+e.target.value,DA,DB);$('mNote').textContent='';drawPair()});
}
const bOf=s=>s.L*LSUN/(4*Math.PI*(s.d*LY)**2);
function drawPair(){
  const bA=bOf(pair.A),bB=bOf(pair.B);
  for(const [k,b] of [['A',bA],['B',bB]]){
    const lo=k.toLowerCase();
    $(lo+'Lo').innerHTML=fmt(pair[k].L)+' L☉';
    $(lo+'Do').innerHTML=fmt(pair[k].d)+' ly';
    $(lo+'B').innerHTML='b = '+fmt(b)+' W m<sup>−2</sup>';
  }
  const r=bA/bB;
  $('verdict').textContent=Math.abs(Math.log10(r))<0.005
    ?'They look equally bright, even though their luminosities and distances differ.'
    :r>1?`Star A looks ${fmt(r)} times as bright as star B.`
       :`Star B looks ${fmt(1/r)} times as bright as star A.`;
  const {x,w,h}=fit(sky,0.62,180,420);
  x.fillStyle='#03050b';x.fillRect(0,0,w,h);
  for(const p of bg){x.fillStyle=`rgba(220,228,255,${0.18*p.s})`;x.beginPath();x.arc(p.x*w,p.y*h,p.s,0,Math.PI*2);x.fill()}
  const ref=2.5e-8;
  const draw=(b,cx,label)=>{
    const m=-2.5*Math.log10(b/ref);
    const rad=clamp(2+(7-m)*1.1,1,18),al=clamp((9-m)/9,0.12,1);
    const g=x.createRadialGradient(cx,h*0.45,0,cx,h*0.45,rad*2.6);
    g.addColorStop(0,`rgba(255,255,255,${al})`);g.addColorStop(0.3,`rgba(255,236,200,${al*0.8})`);g.addColorStop(1,'rgba(255,236,200,0)');
    x.fillStyle=g;x.beginPath();x.arc(cx,h*0.45,rad*2.6,0,Math.PI*2);x.fill();
    x.fillStyle='#aeb8cc';x.font='14px system-ui,sans-serif';x.textAlign='center';x.fillText(label,cx,h*0.45+52);
  };
  draw(bA,w*0.3,'Star A');draw(bB,w*0.7,'Star B');
  x.fillStyle='#7b859a';x.font='12px system-ui,sans-serif';x.textAlign='left';x.fillText('How they look in the sky',10,h-10);
}
$('match').addEventListener('click',()=>{
  const nd=pair.A.d*Math.sqrt(pair.B.L/pair.A.L);
  if(nd<DA||nd>DB){$('mNote').innerHTML=`Star B would need to be ${fmt(nd)} ly away, outside the slider range.`;return}
  pair.B.d=nd;pairSync();drawPair();
  $('mNote').innerHTML=`d<sub>B</sub> = d<sub>A</sub> √(L<sub>B</sub>/L<sub>A</sub>) = ${fmt(nd)} ly`;
});
pairSync();drawPair();
const ro=new ResizeObserver(()=>drawPair());ro.observe(sky.parentElement);
}
