const $=s=>document.querySelector(s);
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(apple){
  document.documentElement.classList.add('apple-device');
  $('.actions').prepend($('#iphone'));
  $('.spec').textContent='Safari · Home Screen';
  $('#apple-help').open=true;
  $('#droid-help').open=false;
}
const still=matchMedia('(prefers-reduced-motion: reduce)');
let paused=still.matches,active=0;
const slides=['home','train','voice'],dots=[...document.querySelectorAll('.switch button')];
function change(i,dir=1){
  active=(i+slides.length)%slides.length;
  dots.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===active)));
  $('#fallback').src=slides[active]+'.png';
  $('#fallback').alt='KINETIQ '+dots[active].ariaLabel+' screen';
  window.preview?.setScreen(active,dir);
}
dots.forEach((b,i)=>b.onclick=()=>{if(i!==active)change(i,i>active?1:-1)});
const stage=$('#device');
let down;
stage.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointercancel',()=>down=null);
stage.addEventListener('pointerup',e=>{
  if(!down)return;
  const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
  if(Math.abs(dy)>Math.abs(dx)+8)return;
  const dir=dx>18?-1:1;change(active+dir,dir);
});
stage.addEventListener('dragstart',e=>e.preventDefault());
function state(){
  window.motionOff=paused||document.hidden||!!$('dialog[open]')||!inView;
  document.body.classList.toggle('paused',paused);
  $('#motion').ariaLabel=paused?'Play motion':'Pause motion';
  $('#motion path').setAttribute('d',paused?'M5 3 17 10 5 17Z':'M5 4h3v12H5zm7 0h3v12h-3z');
  window.preview?.invalidate();
}
let inView=true;
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;state()}).observe($('.hero'));
$('#motion').onclick=()=>{paused=!paused;state()};
still.addEventListener('change',()=>{paused=still.matches;state()});
document.addEventListener('visibilitychange',state);
state();
document.querySelectorAll('[data-modal]').forEach(button=>button.onclick=()=>{
  const modal=document.getElementById(button.dataset.modal);
  modal.showModal();state();
  if(modal.id==='film')$('video').play().catch(()=>{});
});
document.querySelectorAll('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d){const t=d.getBoundingClientRect();if(e.clientX<t.left||e.clientX>t.right||e.clientY<t.top||e.clientY>t.bottom)d.close()}});
  d.addEventListener('close',()=>{state();if(d.id==='film')$('video').pause()});
});
$('#copy').onclick=async()=>{
  const url='https://cool-guy1234.github.io/kinetiq/';
  try{await navigator.clipboard.writeText(url);$('#copy').textContent="Link copied";setTimeout(()=>$('#copy').textContent='Copy page link',1800)}
  catch{window.prompt('Copy this link',url)}
};
$('#apk').onclick=()=>$('#notice').innerHTML='Find the APK in Downloads. <a href="#install">Installation help</a>';
window.screenIndex=()=>active;

// A fan of accelerating light trails follows a shared curve behind the handset.
const paths=$('#trails'),ctx=paths.getContext('2d');
function paint(){
  const w=paths.clientWidth,h=paths.clientHeight,ratio=Math.min(1.7,devicePixelRatio);
  paths.width=w*ratio;paths.height=h*ratio;ctx.scale(ratio,ratio);
  let seed=53;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mobile=w<=800;
  const cx=mobile?w*.49:w*.728,cy=mobile?h*.74:h*.51;
  const u=mobile?Math.max(w/770,.58):Math.min(1.5,Math.max(.74,w/1450)),v=mobile?h/1390:h/890;
  ctx.translate(cx,cy);ctx.scale(u,v);
  function glow(x,y,r,color){
    let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  ctx.globalCompositeOperation='lighter';
  glow(25,-94,421,'#6552e55c');glow(230,100,330,'#586e251a');
  function stream(i,color){
    const z=i*2-1;
    ctx.beginPath();
    if(color===1){
      ctx.moveTo(-1230,500+z*100);ctx.bezierCurveTo(-565,265-65*z,-375,400-30*z,38,45+z*64);
      ctx.bezierCurveTo(320,-196+z*82,480,-310+z*43,870,-274-z*135)
    }else{
      ctx.moveTo(-810,634+i*95);ctx.bezierCurveTo(-460,210+z*120,-188,140+z*105,80,166+z*35);
      ctx.bezierCurveTo(370,194+z*14,518,55-i*156,870,-438-i*100)
    }
  }
  for(const band of [0,1]){
    let gradient=ctx.createLinearGradient(-820,0,530,0);
    gradient.addColorStop(0,'transparent');gradient.addColorStop(.22,band?'#6145da18':'#99ff5111');gradient.addColorStop(.47,band?'#7055fb':'#adff4c');gradient.addColorStop(.75,band?'#8d61ff':'#a5ff19');gradient.addColorStop(1,band?'#4b28d9':'#deff7d');
    ctx.strokeStyle=gradient;
    for(let k=0;k<135;k++){
      let q=rand(),m=rand(),y=Math.pow(q,3)*Math.sign(rand()-.5);
      stream(.5+y,band);ctx.globalAlpha=(.015+Math.pow(m,6)*.24)*(1-.72*q);ctx.lineWidth=rand()*1.2+.25;ctx.stroke()
    }
    for(const d of [-.38,.17,.46]){
      stream(.5+d,band);
      for(const l of [68,28,11,4,1.3]){
        ctx.lineWidth=l;ctx.globalAlpha=(d>.3?.65:1)*(.95/Math.pow(l,.93));ctx.stroke();
      }
    }
  }
  for(let i=0;i<1250;i++){
    const x=(rand()-.5)*1130,y=(rand()-.5)*950;
    ctx.fillStyle=rand()<.4?'#c5ff69':'#c6bcff';ctx.globalAlpha=Math.pow(rand(),2)*.66;
    ctx.beginPath();ctx.arc(x,y,.2+Math.pow(rand(),5)*1.1,0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=1;
}
paint();window.addEventListener('resize',paint);
