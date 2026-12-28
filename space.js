const fa = document.documentElement.lang === 'fa';
const tr = (a,b) => fa ? a : b;
const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
const motion = $('#motion');
motion.hidden = false;
function setMotion(value){
  paused = value;
  document.documentElement.classList.toggle('still',paused);
  motion.textContent = paused ? '▶' : 'Ⅱ';
  motion.setAttribute('aria-label', paused ? tr('پخش حرکت','Play motion') : tr('توقف حرکت','Pause motion'));
  motion.title = motion.getAttribute('aria-label');
  refresh();
}
motion.onclick = () => setMotion(!paused);
reduced.onchange = () => setMotion(reduced.matches);

const projects = [...document.querySelectorAll('.project')];
const steps = [...document.querySelectorAll('.steps a')];
function refresh(){
  let current = 0;
  projects.forEach((card,i)=>{
    const box = card.getBoundingClientRect();
    const progress = Math.max(-1,Math.min(1,(box.top + box.height/2 - innerHeight/2)/innerHeight));
    card.style.setProperty('--shift',paused ? 0 : progress);
    if(box.top < innerHeight*.55) current=i;
  });
  steps.forEach((a,i)=>a.setAttribute('aria-current', i===current?'step':'false'));
}
addEventListener('scroll',refresh,{passive:true});
addEventListener('resize',refresh);
setMotion(paused);
if('IntersectionObserver' in window){
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries) entry.target.classList.toggle('visible',entry.isIntersecting);
  },{threshold:.08});
  document.querySelectorAll('.project,.service-grid article,.contact').forEach(el=>observer.observe(el));
}

const dialog = $('dialog');
const form = dialog.querySelector('form');
const email = $('.direct').href.split('?')[0];
if(dialog.showModal){
  const service = new URLSearchParams(location.search).get('service');
  const kinds = new Map([['web-design','وب‌سایت'],['online-store','فروشگاه اینترنتی'],['custom-software','نرم‌افزار اختصاصی']]);
  if(fa && kinds.has(service)){
    form.elements.kind.value = kinds.get(service);
    dialog.showModal();
  }
  document.querySelectorAll('[href="#brief"],#brief').forEach(a=>a.onclick=e=>{
    e.preventDefault();
    dialog.showModal();
  });
  $('.close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover')) dialog.close()};
}
function draft(){
  const {kind,idea,when}=Object.fromEntries(new FormData(form));
  return [kind,idea.trim(),when.trim() && tr('زمان مدنظر — ','Target date — ')+when.trim()].filter(Boolean).join('\n\n');
}
form.oninput=()=>{
  $('output').textContent='';
  form.elements.idea.setCustomValidity('');
};
function valid(){
  if(!form.elements.idea.value.trim()) form.elements.idea.setCustomValidity(tr('درباره پروژه بنویسید','Describe your project'));
  return form.reportValidity();
}
form.onsubmit=e=>{
  e.preventDefault();
  if(valid()) location.href=email+'?subject='+encodeURIComponent('Kaamo Tech — '+form.elements.kind.value)+'&body='+encodeURIComponent(draft());
};
$('.copy').onclick=async()=>{
  if(!valid())return;
  try{
    await navigator.clipboard.writeText(email.slice(7)+'\n'+draft());
    $('output').textContent=tr('متن و نشانی ایمیل کپی شد.','Brief and email address copied.');
  }catch{ $('output').textContent=email.slice(7)+'\n'+draft() }
};

const sky=$('#sky');
function halo(c,x,y,r,colors){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  colors.forEach(([at,color])=>grad.addColorStop(at,color));
  c.fillStyle=grad;
  c.fillRect(x-r,y-r,2*r,2*r);
}
function stars(){
  sky.width=innerWidth; sky.height=innerHeight;
  const c=sky.getContext('2d');
  for(let i=0;i<innerWidth*innerHeight/1850;i++){
    const x=Math.random()*innerWidth,y=Math.random()*innerHeight,r=Math.random()**5*1.4+.4;
    c.fillStyle='rgba(220,224,255,'+(.15+Math.random()*.7)+')';
    c.fillRect(x,y,r,r);
    if(r>1.72)halo(c,x,y,6,[[0,'#c9ddff'],[1,'#697aff00']]);
  }
}
stars();
addEventListener('resize',stars);
