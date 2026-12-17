
(() => {
 const $=id=>document.getElementById(id); const menu=$('menu'),toggle=$('menuToggle');
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.querySelector('span').textContent='+';};
 toggle.addEventListener('click',()=>{if(!menu.hidden){close();return;}menu.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.querySelector('span').textContent='−';});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus();}});document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))close();});
 const video=$('heroVideo');if(!video)return;

 const slot=document.querySelector('.intro-logo [data-asset]'),logo=window.ORPHEUS_ASSETS?.logo;
 if(slot&&logo&&!slot.firstElementChild)slot.innerHTML=`<svg viewBox="${logo.viewBox}">${logo.body}</svg>`;
 const hero=$('hero'),pause=$('videoPause'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const label=()=>pause.textContent=video.paused?'Воспроизвести':'Пауза';
 video.addEventListener('play',label);video.addEventListener('pause',label);
 pause.addEventListener('click',()=>{if(video.paused)video.play().catch(label);else video.pause();});
 video.muted=true;
 if(reduced.matches)video.pause();else video.play().catch(label);
 label();


 const layers=hero.querySelectorAll('[data-speed]');let ticking=false;
 function animate(){
  const y=reduced.matches?0:Math.min(scrollY,hero.offsetHeight);
  layers.forEach(el=>el.style.translate=`0 ${y*el.dataset.speed}px`);
  video.style.transform=`translateY(${y*0.15}px) scale(${1+y/hero.offsetHeight*0.12})`;
  ticking=false;
 }
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(animate);}},{passive:true});
 animate();
})();
