/* Отдельный модуль Type Tester. Общие данные — только через OrpheusState. */
(() => {
const $=id=>document.getElementById(id), state=window.OrpheusState;
function node(tag,attrs={},text=''){const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e;}
const menu=$('menu'),toggle=$('menuToggle');
if(new URLSearchParams(location.search).get('standalone')==='1'){
 document.body.classList.add('type-standalone');
 document.querySelector('.site-brand').setAttribute('href','type-tester.html?standalone=1');
 document.querySelectorAll('a[aria-current="page"]').forEach(a=>a.setAttribute('href','type-tester.html?standalone=1'));
}
if(menu&&toggle){
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.querySelector('span').textContent='+';};
 toggle.addEventListener('click',()=>{if(!menu.hidden){close();return;}menu.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.querySelector('span').textContent='−';});
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus();}});
 document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))close();});
}
if(!state){console.error('Не подключён js/state.js');return;}
if($('typeCanvas')){
const bindings={typeText:'text',sizeRange:'size',weightRange:'weight',spacingRange:'spacing'};
const examples={latin:'BEYOND\nTHE BEAT.',cyrillic:'ТВОЙ\nРИТМ.'};
const prefsKey='orpheus-type-tester-v2';
const initial=state.get();
const detectScript=text=>/[А-ЯЁа-яё]/.test(text)?'cyrillic':'latin';
const defaultPrefs=()=>({script:'latin',leading:1.08,drafts:{...examples}});
let prefs=defaultPrefs();
try{
 const saved=JSON.parse(localStorage.getItem(prefsKey)||'null');
 if(saved&&typeof saved==='object'){
  prefs.script=Object.hasOwn(examples,saved.script)?saved.script:detectScript(initial.text);
  const n=Number(saved.leading);
  if(Number.isFinite(n))prefs.leading=Math.round(Math.max(.9,Math.min(1.8,n))*100)/100;
  for(const key of Object.keys(examples))if(typeof saved.drafts?.[key]==='string')prefs.drafts[key]=saved.drafts[key].slice(0,160);
 }else prefs.script=detectScript(initial.text);
}catch{prefs.script=detectScript(initial.text);}
prefs.drafts[prefs.script]=initial.text;
function savePrefs(){try{localStorage.setItem(prefsKey,JSON.stringify(prefs));}catch{}}
function progress(el){el.style.setProperty('--progress',((Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))*100)+'%');}
function renderPrefs(){
 const cy=prefs.script==='cyrillic';
 const sample=$('typeText'), range=$('leadingRange');
 sample.lang=cy?'ru':'en';sample.placeholder=cy?'Твой текст':'Your text';
 sample.style.setProperty('--sample-leading',String(prefs.leading));
 range.value=String(prefs.leading);progress(range);
 const percent=Math.round(prefs.leading*100)+'%';
 $('leadingValue').textContent=percent;range.setAttribute('aria-valuetext',percent);
 document.querySelectorAll('[data-script]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.script===prefs.script)));
 document.querySelectorAll('.font-tabs strong').forEach(el=>el.textContent=cy?'Бб':'Aa');
 $('weightSample').replaceChildren(document.createTextNode(cy?'Аа':'Aa'),document.createElement('br'),document.createTextNode(cy?'Бб.':'Bb.'));
 $('spacingSample').replaceChildren(document.createTextNode(cy?'РИТМ':'RHYTHM'),document.createElement('br'),document.createTextNode('01 02 03'));
}
for(const [id,key] of Object.entries(bindings))$(id).addEventListener('input',e=>state.set({[key]:key==='text'?e.target.value:Number(e.target.value)}));
$('leadingRange').addEventListener('input',e=>{prefs.leading=Number(e.target.value);savePrefs();renderPrefs();});
for(const b of document.querySelectorAll('[data-script]'))b.addEventListener('click',()=>{
 const next=b.dataset.script;if(next===prefs.script)return;
 prefs.drafts[prefs.script]=state.get().text;prefs.script=next;savePrefs();
 state.set({text:prefs.drafts[next]});renderPrefs();
});
for(const b of document.querySelectorAll('[data-font]'))b.addEventListener('click',()=>state.set({font:b.dataset.font}));
for(const [id,p] of Object.entries(state.palettes)){const b=node('button',{'data-palette':id,type:'button','aria-label':p.name,'title':p.name,'aria-pressed':'false'},p.name.split(' ')[0]);b.style.setProperty('--pc',p.accent);b.addEventListener('click',()=>state.set({palette:id}));$('typePalettes').append(b);}
function renderType(s){
 for(const [id,key] of Object.entries(bindings)){const el=$(id);if(id==='weightRange'){el.min=Math.min(...state.fonts[s.font]);el.max=Math.max(...state.fonts[s.font]);}if(el.value!==String(s[key]))el.value=s[key];if(el.type==='range')progress(el);}
 const p=s.paletteData,c=$('typeCanvas'),sample=$('typeText');c.style.background=p.accent;c.style.color='#111111';sample.style.fontFamily=`'${s.font}', ${s.font==='IBM Plex Mono'?'monospace':'sans-serif'}`;sample.style.setProperty('--sample-size',s.size+'px');sample.style.fontWeight=s.weight;sample.style.letterSpacing=s.spacing+'px';
 for(const el of document.querySelectorAll('.weight-sample,.spacing-sample')){el.style.fontFamily=sample.style.fontFamily;el.style.fontWeight=s.weight;el.style.letterSpacing=s.spacing+'px';}
 $('sizeValue').textContent=s.size+'px';$('weightValue').textContent=s.weight;$('spacingValue').textContent=s.spacing+'px';$('typeMeta').textContent=`${s.font.toUpperCase()} / ${s.size} PX / ${s.weight}`;
 document.querySelectorAll('[data-font]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.font===s.font)));document.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===s.palette)));
 prefs.drafts[prefs.script]=s.text;savePrefs();renderPrefs();
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
$('randomize').addEventListener('click',()=>{const font=pick(Object.keys(state.fonts));prefs.leading=pick([1,1.08,1.15,1.3,1.5]);state.set({font,weight:pick(state.fonts[font]),size:Math.floor(36+Math.random()*65),spacing:pick([-1,0,1,2,3,4]),palette:pick(Object.keys(state.palettes))});});
$('resetType').addEventListener('click',()=>{prefs=defaultPrefs();const {font,size,weight,spacing,palette}=state.defaults;state.set({font,text:examples.latin,size,weight,spacing,palette});});
state.subscribe(renderType);
}
})();
