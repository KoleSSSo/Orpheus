/* Временный первый экран. Можно заменить готовым модулем команды. */
(() => {
 const $=id=>document.getElementById(id); const menu=$('menu'),toggle=$('menuToggle');
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.querySelector('span').textContent='+';};
 toggle.addEventListener('click',()=>{if(!menu.hidden){close();return;}menu.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.querySelector('span').textContent='−';});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus();}});document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))close();});
 const video=$('heroVideo');if(!video)return;
 // Шапка: логотип большой вверху, при прокрутке уменьшается и встаёт в шапку
 const head=document.getElementById('top'),brand=head.querySelector('.header-logo'),RATIO=256/704,RANGE=280,intro=document.getElementById('hero');
 const lerp=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const slot=brand.querySelector('[data-asset]');
 const pack=window.ORPHEUS_ASSETS||{};
 const logoFull=pack.logo;
 const logoBare=pack['logo-without-text'];
 let bareMode=false;
 function paintLogo(useBare){
  const src=useBare&&logoBare?logoBare:logoFull;
  if(!slot||!src)return;
  slot.dataset.asset=useBare?'logo-without-text':'logo';
  slot.innerHTML=`<svg viewBox="${src.viewBox}" aria-hidden="true">${src.body}</svg>`;
 }
 function shrink(){
  const vw=innerWidth,mob=vw<=720,bar=mob?60:72;
  const w0=mob?Math.min(vw*.62,280):clamp(vw*.22,160,400),w1=mob?100:clamp(vw*.11,110,160);
  const c0=(mob?88:24)+w0*RATIO/2,c1=bar/2;
  const start=intro.offsetHeight*.5,t=clamp((scrollY-start)/RANGE,0,1),e=1-Math.pow(1-t,3);
  brand.style.width=lerp(w0,w1,e)+'px';brand.style.top=lerp(c0,c1,e)+'px';
  head.classList.toggle('scrolled',t>=.9);
  // в шапке — logo-without-text (без «K-POP DANCE STUDIO»)
  const next=t>=.45;
  if(next!==bareMode){bareMode=next;paintLogo(bareMode);}
 }
 addEventListener('scroll',shrink,{passive:true});addEventListener('resize',shrink);
 paintLogo(false);shrink();
 const hero=$('hero'),pause=$('videoPause'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const label=()=>pause.textContent=video.paused?'Воспроизвести':'Пауза';
 video.addEventListener('play',label);video.addEventListener('pause',label);
 pause.addEventListener('click',()=>{if(video.paused)video.play().catch(label);else video.pause();});
 video.muted=true;
 if(reduced.matches)video.pause();else video.play().catch(label);
 label();

 // Параллакс: пока следующий блок наезжает, слои движутся с разной скоростью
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
