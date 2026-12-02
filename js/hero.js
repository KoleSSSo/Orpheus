/* Временный первый экран. Можно заменить готовым модулем команды. */
(() => {
 const $=id=>document.getElementById(id); const menu=$('menu'),toggle=$('menuToggle');
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.querySelector('span').textContent='+';};
 toggle.addEventListener('click',()=>{if(!menu.hidden){close();return;}menu.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.querySelector('span').textContent='−';});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus();}});document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))close();});
 if(!$('heroVideo'))return;
 const video=$('heroVideo'), pause=$('videoPause'), status=$('videoStatus'), reduced=matchMedia('(prefers-reduced-motion: reduce)');let objectURL;
 video.addEventListener('loadeddata',()=>{status.textContent='VIDEO / LOOP / MUTED';pause.disabled=false;if(reduced.matches)video.pause();else video.play().catch(()=>{});});video.addEventListener('play',()=>pause.textContent='Пауза');video.addEventListener('pause',()=>pause.textContent='Воспроизвести');
 $('videoFile').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;if(objectURL)URL.revokeObjectURL(objectURL);objectURL=URL.createObjectURL(file);video.src=objectURL;video.load();status.textContent='ЗАГРУЗКА ВИДЕО';});
 video.addEventListener('error',()=>{status.textContent='POSTER / ВИДЕО НЕ ЗАГРУЖЕНО';pause.disabled=true;});
 pause.addEventListener('click',()=>{if(video.paused)video.play().catch(()=>{status.textContent='НЕ УДАЛОСЬ ВОСПРОИЗВЕСТИ';});else video.pause();});
 reduced.addEventListener('change',()=>{if(reduced.matches)video.pause();});
 let ticking=false;const hero=$('hero');function animate(){const y=Math.max(0,Math.min(hero.offsetHeight, -hero.getBoundingClientRect().top));document.querySelectorAll('.parallax').forEach(el=>{el.style.transform=reduced.matches?'none':`translateY(${y*Number(el.dataset.speed)}px)`});ticking=false;}
 addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(animate)}},{passive:true});
})();
