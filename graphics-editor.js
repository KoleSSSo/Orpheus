/* Орфей — independent graphic playground (desktop and touch). */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const svgNS='http://www.w3.org/2000/svg', stage=$('playground'), layer=$('graphicLayer'), library=$('graphicLibrary');
const assets=window.ORPHEUS_ASSETS;
if(!stage||!layer||!library||!assets)return;
const names=['star','orbit','motion','code','bandage','sticker'];
const labels={star:'STAR',orbit:'ORBIT',motion:'MOTION',code:'CODE',bandage:'BANDAGE',sticker:'STICKER'};
const ru={star:'Звезда',orbit:'Орбита',motion:'Движение',code:'Штрихкод',bandage:'Пластырь',sticker:'Стикер'};
const W=1200,H=620, placements=[[175,135,0,1.05],[935,130,-8,1.2],[990,445,8,.95],[200,460,-6,.90],[560,245,-5,1.25],[650,465,4,1.12]];
const scaleInput=$('gfxScale'), angleInput=$('gfxAngle'), removeButton=$('gfxRemove');
const adjustButtons=[...document.querySelectorAll('[data-gfx-adjust]')];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const normalizeAngle=a=>Math.round(((a+180)%360+360)%360-180);
let serial=0, items=[], active=null, canvasDrag=null, nativeDragName=null;
function element(tag,attrs={},text=''){
 const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text)e.textContent=text;return e;
}
function svg(tag,attrs={}){
 const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;
}
function artwork(name){
 const a=assets[name];if(!a)return '';
 const prefix='gfx-'+(++serial)+'-';
 const body=a.body.replace(/id="([^"]+)"/g,(_,id)=>`id="${prefix}${id}"`).replace(/url\(#([^)]*)\)/g,(_,id)=>`url(#${prefix}${id})`).replace(/href="#([^"]+)"/g,(_,id)=>`href="#${prefix}${id}"`);
 return `<svg xmlns="${svgNS}" viewBox="${a.viewBox}" aria-hidden="true">${body}</svg>`;
}
// Populate shared header/footer artwork without running an older captain.js editor.
document.querySelectorAll('[data-asset]').forEach(e=>{if(assets[e.dataset.asset])e.innerHTML=artwork(e.dataset.asset);});
function point(e){
 const matrix=stage.getScreenCTM();if(!matrix)return null;
 const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(matrix.inverse());
}
function inside(e){const p=point(e);return p&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H;}
function move(item,x,y){
 const r=item.angle*Math.PI/180;
 const halfW=item.scale*(160*Math.abs(Math.cos(r))+102.5*Math.abs(Math.sin(r)));
 const halfH=item.scale*(160*Math.abs(Math.sin(r))+102.5*Math.abs(Math.cos(r)));
 item.x=clamp(x,halfW,W-halfW);item.y=clamp(y,halfH,H-halfH);
 item.el.setAttribute('transform',`translate(${item.x} ${item.y}) rotate(${item.angle}) scale(${item.scale}) translate(-160 -102.5)`);
}
function syncControls(){
 const selected=!!active;
 $('gfxSelected').textContent=selected?labels[active.name]:'НЕТ ОБЪЕКТА';
 for(const c of [scaleInput,angleInput,removeButton,...adjustButtons])c.disabled=!selected;
 scaleInput.value=selected?Math.round(active.scale*100):100;
 angleInput.value=selected?Math.round(active.angle):0;
}
function select(item){
 active=item;for(const x of items){x.el.classList.toggle('selected',x===item);x.el.setAttribute('aria-pressed',String(x===item));}syncControls();
}
function edit(kind,value){
 if(!active)return;if(!Number.isFinite(value)){syncControls();return;}
 if(kind==='scale')active.scale=clamp(Math.round(value),25,160)/100;
 else active.angle=normalizeAngle(value);
 move(active,active.x,active.y);syncControls();
}
function remove(item){
 if(!item)return;if(canvasDrag?.item===item)canvasDrag=null;
 item.el.remove();items=items.filter(x=>x!==item);select(null);
}
function makeItem(name,x,y,angle=0,scale=.65,focus=true){
 if(!names.includes(name))return;
 const g=svg('g',{class:'drag-item',tabindex:'0',role:'button','aria-pressed':'false','aria-label':ru[name]+' — стрелки для перемещения, Delete для удаления','data-name':name});
 g.append(svg('rect',{class:'hit',x:0,y:0,width:320,height:205}));
 const art=svg('g',{'pointer-events':'none'});art.innerHTML=artwork(name);
 const nested=art.firstElementChild;
 if(nested){nested.setAttribute('x','12');nested.setAttribute('y','12');nested.setAttribute('width','296');nested.setAttribute('height','181');}
 g.append(art,svg('rect',{class:'selection',x:0,y:0,width:320,height:205}));
 const handles=svg('g',{class:'gfx-handles','aria-hidden':'true'});
 handles.append(svg('line',{class:'gfx-handle-line',x1:160,y1:0,x2:160,y2:-24}));
 handles.append(svg('circle',{class:'gfx-handle','data-transform':'angle',cx:160,cy:-24,r:9}));
 handles.append(svg('rect',{class:'gfx-handle','data-transform':'scale',x:310,y:195,width:20,height:20}));
 g.append(handles);
 const item={name,x,y,angle,scale,el:g};items.push(item);layer.append(g);move(item,x,y);
 g.addEventListener('focus',()=>select(item));
 g.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;const p=point(e);if(!p)return;
  select(item);layer.append(g);g.focus({preventScroll:true});
  const mode=e.target.getAttribute('data-transform')||'move';
  canvasDrag={item,mode,pointer:e.pointerId,dx:p.x-item.x,dy:p.y-item.y,px:item.x,py:item.y,
    startScale:item.scale,startAngle:item.angle,startDistance:Math.max(1,Math.hypot(p.x-item.x,p.y-item.y)),startDirection:Math.atan2(p.y-item.y,p.x-item.x)};
  stage.setPointerCapture(e.pointerId);e.preventDefault();
 });
 g.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
  if(delta){e.preventDefault();select(item);move(item,item.x+delta[0],item.y+delta[1]);}
  else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove(item);}
 });
 if(focus){select(item);g.focus({preventScroll:true});}
 return item;
}
function reset(){
 canvasDrag=null;layer.replaceChildren();items=[];names.forEach((name,i)=>makeItem(name,...placements[i],false));select(items[4]||null);
}
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('.drag-item'))select(null);});
stage.addEventListener('pointermove',e=>{
 if(!canvasDrag||canvasDrag.pointer!==e.pointerId)return;const p=point(e);if(!p)return;
 const d=canvasDrag,item=d.item;
 if(d.mode==='scale'){item.scale=clamp(d.startScale*Math.hypot(p.x-d.px,p.y-d.py)/d.startDistance,.25,1.6);item.scale=Math.round(item.scale*100)/100;move(item,d.px,d.py);syncControls();}
 else if(d.mode==='angle'){const a=Math.atan2(p.y-d.py,p.x-d.px);item.angle=normalizeAngle(d.startAngle+(a-d.startDirection)*180/Math.PI);move(item,d.px,d.py);syncControls();}
 else move(item,p.x-d.dx,p.y-d.dy);
});
function endCanvasDrag(e){if(canvasDrag?.pointer===e.pointerId)canvasDrag=null;}
for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,endCanvasDrag);
for(const b of adjustButtons)b.addEventListener('click',()=>{if(!active)return;const kind=b.dataset.gfxAdjust;edit(kind,(kind==='scale'?active.scale*100:active.angle)+Number(b.dataset.delta));});
scaleInput.addEventListener('change',()=>edit('scale',scaleInput.valueAsNumber));
angleInput.addEventListener('change',()=>edit('angle',angleInput.valueAsNumber));
for(const field of [scaleInput,angleInput])field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();field.blur();}});
removeButton.addEventListener('click',()=>remove(active));
function dropHighlight(on){stage.classList.toggle('gfx-drop-ready',!!on);}
function addAtCenter(name){const offset=(items.length%5)*20;makeItem(name,600+offset,310+offset);}
function removeDragStyle(){dropHighlight(false);nativeDragName=null;library.querySelectorAll('.gfx-dragging').forEach(b=>b.classList.remove('gfx-dragging'));}
for(const name of names){
 const b=element('button',{type:'button',draggable:'true','data-gfx-name':name,'aria-label':'Добавить '+ru[name],title:'Перетащи на холст или нажми'});
 b.innerHTML=artwork(name);b.append(document.createTextNode(labels[name]));library.append(b);
 // Native desktop drag-and-drop: copies, not moves, the library tile.
 let touch=null,suppressClick=false;
 b.addEventListener('dragstart',e=>{
   if(touch||!e.dataTransfer){e.preventDefault();return;}
   nativeDragName=name;suppressClick=true;
   e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('text/plain','orpheus:'+name);
   b.classList.add('gfx-dragging');
 });
 b.addEventListener('dragend',removeDragStyle);
 // Touch/stylus fallback uses pointer capture and a live SVG ghost.
 b.addEventListener('pointerdown',e=>{
   suppressClick=false;
   if(e.pointerType==='mouse')return;
   if(e.button!==0)return;
   touch={pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false,ghost:null};
   b.setPointerCapture(e.pointerId);
 });
 b.addEventListener('pointermove',e=>{
   if(!touch||touch.pointer!==e.pointerId)return;
   if(!touch.moved&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>7){
     touch.moved=true;touch.ghost=element('div',{class:'gfx-drag-ghost','aria-hidden':'true'});touch.ghost.innerHTML=artwork(name);document.body.append(touch.ghost);b.classList.add('gfx-dragging');
   }
   if(touch.moved){touch.ghost.style.left=e.clientX+'px';touch.ghost.style.top=e.clientY+'px';dropHighlight(inside(e));}
 });
 function finishTouch(e,allowDrop){
   if(!touch||touch.pointer!==e.pointerId)return;
   const {moved,ghost}=touch;touch=null;suppressClick=true;ghost?.remove();b.classList.remove('gfx-dragging');dropHighlight(false);
   if(allowDrop){if(moved){if(inside(e)){const p=point(e);makeItem(name,p.x,p.y);}}else addAtCenter(name);}
 }
 b.addEventListener('pointerup',e=>finishTouch(e,true));
 b.addEventListener('pointercancel',e=>finishTouch(e,false));
 b.addEventListener('lostpointercapture',e=>finishTouch(e,false));
 b.addEventListener('click',e=>{if(suppressClick&&e.detail!==0){suppressClick=false;return;}suppressClick=false;addAtCenter(name);});
}
stage.addEventListener('dragover',e=>{if(nativeDragName&&inside(e)){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy';dropHighlight(true);}});
stage.addEventListener('dragleave',e=>{if(!stage.contains(e.relatedTarget))dropHighlight(false);});
stage.addEventListener('drop',e=>{
 if(!nativeDragName)return;
 e.preventDefault();const p=point(e),name=nativeDragName;removeDragStyle();
 if(p&&p.x>=0&&p.x<=W&&p.y>=0&&p.y<=H)makeItem(name,p.x,p.y);
});
$('shuffleGraphics').addEventListener('click',()=>{for(const item of items){item.angle=Math.round(Math.random()*80)-40;move(item,Math.random()*W,Math.random()*H);}syncControls();});
$('resetGraphics').addEventListener('click',reset);
$('downloadGraphics').addEventListener('click',()=>{
 const out=svg('svg',{xmlns:svgNS,viewBox:`0 0 ${W} ${H}`,width:W,height:H});
 out.append(svg('rect',{width:W,height:H,fill:'#191919'}));
 for(const item of layer.children){
  const copy=item.cloneNode(true);
  copy.querySelectorAll('.hit,.selection,.gfx-handles').forEach(n=>n.remove());
  for(const a of ['tabindex','role','class','aria-label','aria-pressed','data-name'])copy.removeAttribute(a);
  out.append(copy);
 }
 const blob=new Blob([new XMLSerializer().serializeToString(out)],{type:'image/svg+xml;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=element('a',{href:url,download:'orpheus-composition.svg'});
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
reset();
})();
