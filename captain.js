/* Разделы брендбука: собственная реализация на vanilla JS. */
(() => {
const $=id=>document.getElementById(id), state=window.OrpheusState, A=window.ORPHEUS_ASSETS, NS='http://www.w3.org/2000/svg';
let assetCounter=0;
const svgMarkup=(name,ink,accent)=>{const a=A[name];let body=a.body; const prefix="asset"+(++assetCounter)+"-"; body=body.replace(/id="([^"]+)"/g,(_,id)=>`id="${prefix}${id}"`).replace(/url\(#([^)]*)\)/g,(_,id)=>`url(#${prefix}${id})`);if(ink)body=body.replace(/fill="#F2F1ED"/g,`fill="${ink}"`);if(accent)body=body.replace(/fill="#B6FF00"/g,`fill="${accent}"`);return `<svg xmlns="${NS}" viewBox="${a.viewBox}" aria-hidden="true">${body}</svg>`;};
function showAsset(el,ink,ac){el.innerHTML=svgMarkup(el.dataset.asset,ink??el.dataset.ink,ac??el.dataset.accent)}
document.querySelectorAll('[data-asset]').forEach(el=>showAsset(el));
function node(tag,attrs={},text=''){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e;}
let toastTimer;function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function download(filename,content){const blob=new Blob([content],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob),a=node('a',{href:url,download:filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function copyHex(hex){try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(hex);else{const t=node('textarea');t.value=hex;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error();}toast('Скопировано: '+hex);}catch{toast('HEX: '+hex+' — скопируй вручную');}}
if($('logoStage')){
// Logo system. Независимые цветовые версии, экспорт реальных векторов.
const variants={acid:{name:'Acid Stage',bg:'#B6FF00',ink:'#111111',ac:'#111111'},digital:{name:'Digital Pop',bg:'#1427A8',ink:'#FFF12B',ac:'#FFF12B'},pink:{name:'Pink Noise',bg:'#FF8DD1',ink:'#111111',ac:'#111111'},monoLight:{name:'Mono / Light',bg:'#F2F1ED',ink:'#111111',ac:'#111111'},monoDark:{name:'Mono / Dark',bg:'#111111',ink:'#F2F1ED',ac:'#F2F1ED'}};
for(const [id,p] of Object.entries(variants)){const b=node('button',{'data-logo':id,type:'button','aria-pressed':'false'});const c=node('span',{class:'chip'});c.style.background=p.bg;b.append(c,document.createTextNode(p.name.toUpperCase()));b.addEventListener('click',()=>state.set({logo:id}));$('logoOptions').append(b);}
function renderLogo(s){const v=variants[s.logo];$('logoStage').style.background=v.bg;$('logoStage').style.color=v.ink;showAsset($('wordmark'),v.ink,v.ac);showAsset($('monogram'),v.ink,v.ac);$('logoSelection').textContent='ВЫБРАНО / '+v.name.toUpperCase();document.querySelectorAll('[data-logo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.logo===s.logo)));}
for(const [id,name] of [['downloadLogo','wordmark'],['downloadMark','monogram']])$(id).addEventListener('click',()=>{const s=state.get(),v=variants[s.logo];let markup=svgMarkup(name,v.ink,v.ac);download(`orpheus-${name}-${s.logo}.svg`,markup);});
state.subscribe(renderLogo);
}
if($('colorPreview')){
// Palette Explorer. Общие настройки применяются к предпросмотрам.
const paletteEntries=Object.entries(state.palettes);
for(const [id,p] of paletteEntries){const b=node('button',{'data-palette':id,type:'button','aria-pressed':'false'});b.style.cssText=`--pbg:${p.bg};--pfg:${p.text};--pac:${p.accent}`;b.append(node('span',{},p.name.toUpperCase()),node('small',{},'ВЫБРАТЬ ↗'));b.addEventListener('click',()=>state.set({palette:id}));$('paletteOptions').append(b);if($('typePalettes')){const pb=node('button',{'data-palette':id,type:'button','aria-label':p.name,'aria-pressed':'false'},p.name.split(' ')[0]);pb.style.setProperty('--pc',p.accent);pb.addEventListener('click',()=>state.set({palette:id}));$('typePalettes').append(pb);}}
let lastPalette;function renderColor(s){const p=s.paletteData;document.querySelectorAll('[data-palette]').forEach(b=>{const active=b.dataset.palette===s.palette;b.setAttribute('aria-pressed',String(active));if(b.querySelector('small'))b.querySelector('small').textContent=active?'ВЫБРАНО / '+String(paletteEntries.findIndex(x=>x[0]===s.palette)+1).padStart(2,'0'):'ВЫБРАТЬ ↗';});if(lastPalette===s.palette)return;lastPalette=s.palette;$('swatches').replaceChildren();p.colors.forEach((c,i)=>{const b=node('button',{class:'swatch',type:'button','aria-label':'Скопировать '+c});b.style.setProperty('--sw',c);b.style.setProperty('--ink',['#111111','#1427A8','#813DDB'].includes(c)?'#F2F1ED':'#111111');b.append(node('span',{},'0'+(i+1)),node('span',{class:'copy-label'},'КОПИРОВАТЬ ↗'));const bottom=node('span',{class:'sw-bottom'});bottom.append(node('strong',{},c),node('span',{},['ФОН','ТЕКСТ','АКЦЕНТ',s.palette==='acid'?'ДОП. АКЦЕНТ':'ДОП. ЦВЕТ','ВСПОМОГАТЕЛЬНЫЙ'][i]));b.append(bottom);b.addEventListener('click',()=>copyHex(c));$('swatches').append(b);});const v=$('colorPreview');v.style.setProperty('--preview-bg',p.bg);v.style.setProperty('--preview-fg',p.text);v.style.setProperty('--preview-ac',p.accent);$('previewLabel').textContent='LIVE PREVIEW / '+p.name.toUpperCase();showAsset(v.querySelector('.preview-orbit'),p.text,p.accent);showAsset(v.querySelector('.preview-bandage'),p.text,p.accent);}
state.subscribe(renderColor);
}
if($('playground')){
// Each library gesture creates a new, independent SVG object.
const names=['star','orbit','motion','code','bandage','sticker'];
const labels={star:'Звезда',orbit:'Орбита',motion:'Движение',code:'Штрихкод',bandage:'Пластырь',sticker:'Стикер'};
const placements=[[175,135,0,1.05],[935,130,-8,1.2],[990,445,8,.95],[200,460,-6,.90],[560,245,-5,1.25],[650,465,4,1.12]];
const layer=$('graphicLayer'),stage=$('playground'),scaleControl=$('graphicScale'),angleControl=$('graphicAngle'),removeControl=$('removeGraphic');
const W=1200,H=620;let active=null,drag=null,items=[],itemCounter=0;
const sn=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
function point(e){const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(stage.getScreenCTM().inverse());}
function inside(e){const p=point(e);return p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H;}
function move(item,x,y){
 const r=item.angle*Math.PI/180, halfW=item.scale*(160*Math.abs(Math.cos(r))+102.5*Math.abs(Math.sin(r))),halfH=item.scale*(160*Math.abs(Math.sin(r))+102.5*Math.abs(Math.cos(r)));
 item.x=Math.max(halfW,Math.min(W-halfW,x));item.y=Math.max(halfH,Math.min(H-halfH,y));
 item.el.setAttribute('transform',`translate(${item.x} ${item.y}) rotate(${item.angle}) scale(${item.scale}) translate(-160 -102.5)`);
}
function choose(item){
 active=item;for(const i of items)i.el.classList.toggle('selected',i===item);
 $('selectedGraphic').textContent=item?labels[item.name]+' / '+item.id:'ВЫБЕРИ ЭЛЕМЕНТ';
 for(const c of [scaleControl,angleControl,removeControl])c.disabled=!item;
 scaleControl.value=item?Math.round(item.scale*100):100;angleControl.value=item?item.angle:0;
 $('graphicScaleValue').textContent=item?Math.round(item.scale*100)+'%':'—';$('graphicAngleValue').textContent=item?item.angle+'°':'—';
}
function remove(item){
 if(!item)return;if(drag?.item===item)drag=null;item.el.remove();items=items.filter(i=>i!==item);
 choose(null);$('selectedGraphic').textContent=labels[item.name]+' удалён с холста';
}
function addItem(name,x,y,angle=0,scale=.65,select=true){
 const g=sn('g',{class:'drag-item',tabindex:'0',role:'button','aria-label':labels[name]+' — переместить стрелками, Delete — удалить','data-name':name});
 g.append(sn('rect',{class:'hit',x:0,y:0,width:320,height:205}));
 const art=sn('g');art.innerHTML=svgMarkup(name);
 const nested=art.firstElementChild;nested.setAttribute('x','12');nested.setAttribute('y','12');nested.setAttribute('width','296');nested.setAttribute('height','181');art.setAttribute('pointer-events','none');
 g.append(art,sn('rect',{class:'selection',x:0,y:0,width:320,height:205}));
 const item={id:++itemCounter,name,x,y,angle,scale,el:g};items.push(item);layer.append(g);move(item,x,y);
 g.addEventListener('pointerdown',e=>{if(e.button!==0)return;choose(item);const p=point(e);drag={item,dx:p.x-item.x,dy:p.y-item.y,pointer:e.pointerId};layer.append(g);stage.setPointerCapture(e.pointerId);e.preventDefault();});
 g.addEventListener('focus',()=>choose(item));
 g.addEventListener('keydown',e=>{const dirs={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]},d=dirs[e.key];if(d){e.preventDefault();choose(item);move(item,item.x+d[0],item.y+d[1]);}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove(item);}});
 if(select){choose(item);g.focus({preventScroll:true});}
 return item;
}
function reset(){
 drag=null;layer.replaceChildren();items=[];itemCounter=0;names.forEach((name,i)=>addItem(name,...placements[i],false));choose(null);
}
for(const name of names){
 const b=node('button',{type:'button','aria-label':'Добавить '+labels[name],'data-name':name,'title':'Перетащить или нажать, чтобы добавить'});b.innerHTML=svgMarkup(name);b.append(document.createTextNode(labels[name].toUpperCase()));$('graphicLibrary').append(b);
 let gesture=null,skipClick=false;
 b.addEventListener('pointerdown',e=>{if(e.button!==0)return;skipClick=false;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,ghost:null};b.setPointerCapture(e.pointerId);});
 b.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;if(!gesture.moved&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7){gesture.moved=true;gesture.ghost=node('div',{class:'graphic-drag-ghost','aria-hidden':'true'});gesture.ghost.innerHTML=svgMarkup(name);document.body.append(gesture.ghost);}if(gesture.moved){gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';stage.classList.toggle('drop-ready',inside(e));}});
 function finish(e,drop){if(!gesture||gesture.id!==e.pointerId)return;const {moved,ghost}=gesture;gesture=null;ghost?.remove();stage.classList.remove('drop-ready');if(moved){skipClick=true;if(drop&&inside(e)){const p=point(e);addItem(name,p.x,p.y);}}}
 b.addEventListener('pointerup',e=>finish(e,true));b.addEventListener('pointercancel',e=>finish(e,false));b.addEventListener('lostpointercapture',e=>finish(e,false));
 b.addEventListener('click',e=>{if(skipClick&&e.detail!==0){skipClick=false;return;}skipClick=false;const offset=(items.length%5)*20;addItem(name,600+offset,310+offset);});
}
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('.drag-item'))choose(null);});
stage.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;const p=point(e);move(drag.item,p.x-drag.dx,p.y-drag.dy);});
function stop(e){if(drag&&drag.pointer===e.pointerId)drag=null;}stage.addEventListener('pointerup',stop);stage.addEventListener('pointercancel',stop);stage.addEventListener('lostpointercapture',stop);
scaleControl.addEventListener('input',()=>{if(!active)return;active.scale=Number(scaleControl.value)/100;move(active,active.x,active.y);choose(active);});
angleControl.addEventListener('input',()=>{if(!active)return;active.angle=Number(angleControl.value);move(active,active.x,active.y);choose(active);});
removeControl.addEventListener('click',()=>remove(active));
$('shuffleGraphics').addEventListener('click',()=>{items.forEach(item=>{item.angle=Math.round(Math.random()*80)-40;move(item,Math.random()*W,Math.random()*H);});choose(active);});
$('resetGraphics').addEventListener('click',reset);
$('downloadGraphics').addEventListener('click',()=>{const out=sn('svg',{xmlns:NS,viewBox:'0 0 1200 620',width:W,height:H});out.append(sn('rect',{width:W,height:H,fill:'#191919'}));for(const g of layer.children){const cloned=g.cloneNode(true);cloned.querySelectorAll('.hit,.selection').forEach(n=>n.remove());for(const a of ['tabindex','role','class','aria-label','data-name'])cloned.removeAttribute(a);out.append(cloned);}download('orpheus-composition.svg',new XMLSerializer().serializeToString(out));});
reset();
}
if($('toneStage')){
// Tone of Voice — карусель с ручным управлением и паузой.
const tones=[{n:'УВЕРЕННО',phrase:'ТВОЙ РИТМ.\nТВОИ ПРАВИЛА.',description:'Говорим прямо, без лишних слов.',bg:'#B6FF00',fg:'#111111',before:'Приглашаем вас на тренировку.',after:'Сделай первый шаг.'},{n:'ДИНАМИЧНО',phrase:'ПОЧУВСТВУЙ\nДВИЖЕНИЕ.',description:'Короткие фразы и активные глаголы.',bg:'#813DDB',fg:'#F2F1ED',before:'Предлагаем принять участие в занятии.',after:'Лови ритм. Двигайся.'},{n:'ДРУЖЕЛЮБНО',phrase:'НАЙДИ\nСВОИХ.',description:'Общаемся на «ты» и поддерживаем.',bg:'#FF8DD1',fg:'#111111',before:'Для посещения необходим опыт.',after:'Начни с любого уровня.'},{n:'ТВОРЧЕСКИ',phrase:'BREAK THE\nPATTERN.',description:'Поддерживаем самовыражение и эксперименты.',bg:'#1427A8',fg:'#FFF12B',before:'Следуйте установленной хореографии.',after:'Найди свой стиль.'}];let tone=0,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,interval;
for(const [i,t] of tones.entries()){const b=node('button',{type:'button','data-tone':i,'aria-pressed':'false'},`0${i+1} / ${t.n}`);b.addEventListener('click',()=>{selectTone(i);startAuto()});$('toneTabs').append(b)}
function selectTone(i){tone=(i+tones.length)%tones.length;const t=tones[tone];$('toneStage').style.background=t.bg;$('toneStage').style.color=t.fg;$('toneLabel').textContent=`0${tone+1} / ${t.n}`;$('tonePhrase').textContent=t.phrase;$('toneDescription').textContent=t.description;$('toneCount').textContent=`0${tone+1} / 04`;$('toneBefore').textContent=t.before;$('toneAfter').textContent=t.after;showAsset($('toneStage').querySelector('.tone-star'),t.fg,t.fg);document.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tone)===tone)));}
function startAuto(){clearInterval(interval);$('tonePause').textContent='АВТОПРОКРУТКА: '+(auto?'ВКЛ':'ВЫКЛ');$('tonePause').setAttribute('aria-pressed',String(auto));if(auto)interval=setInterval(()=>{if(!document.hidden&&!$('voice').matches(':hover')&&!$('voice').contains(document.activeElement))selectTone(tone+1)},6500)}
$('tonePrev').addEventListener('click',()=>{selectTone(tone-1);startAuto()});$('toneNext').addEventListener('click',()=>{selectTone(tone+1);startAuto()});$('tonePause').addEventListener('click',()=>{auto=!auto;startAuto()});selectTone(0);startAuto();
}
// Scroll reveal (does not hide content if JS unavailable / reduced motion).
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.08});document.querySelectorAll('.intro-grid,.tile,.specimen').forEach((el,i)=>{el.classList.add('reveal');el.style.transitionDelay=(i%3)*55+'ms';observer.observe(el);});}
})();
