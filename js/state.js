/* Общий контракт проекта. Подключать перед скриптами разделов. */
(() => {
  const palettes = Object.freeze({
    acid: Object.freeze({name:'Acid Stage', bg:'#111111', text:'#F2F1ED', accent:'#B6FF00', secondary:'#813DDB', muted:'#A0A0A0', colors:['#111111','#F2F1ED','#B6FF00','#813DDB','#A0A0A0']}),
    digital: Object.freeze({name:'Digital Pop', bg:'#1427A8', text:'#F2F1ED', accent:'#FFF12B', secondary:'#111111', muted:'#111111', colors:['#1427A8','#F2F1ED','#FFF12B','#111111']}),
    pink: Object.freeze({name:'Pink Noise', bg:'#111111', text:'#F2F1ED', accent:'#FF8DD1', secondary:'#A0A0A0', muted:'#A0A0A0', colors:['#111111','#F2F1ED','#FF8DD1','#A0A0A0']})
  });
  const fonts=Object.freeze({'Unbounded':[400,500,600,700,800,900],'Golos Text':[400,500,600,700,800,900],'IBM Plex Mono':[400,500,600,700]});
  const defaults=Object.freeze({palette:'acid',font:'Unbounded',text:'BEYOND\nTHE BEAT.',size:80,weight:800,spacing:0,logo:'acid'});
  const clamp=(n,min,max,fallback)=>Number.isFinite(Number(n))?Math.max(min,Math.min(max,Number(n))):fallback;
  function normalize(s){const font=Object.hasOwn(fonts,s.font)?s.font:defaults.font; const weights=fonts[font];return {palette:Object.hasOwn(palettes,s.palette)?s.palette:defaults.palette,font,text:typeof s.text==='string'?s.text.slice(0,160):defaults.text,size:Math.round(clamp(s.size,16,100,80)),weight:weights.reduce((a,b)=>Math.abs(b-clamp(s.weight,400,900,800))<Math.abs(a-clamp(s.weight,400,900,800))?b:a),spacing:Math.round(clamp(s.spacing,-2,8,0)*2)/2,logo:['acid','digital','pink','monoLight','monoDark'].includes(s.logo)?s.logo:'acid'};}
  let value={...defaults};try{value=normalize({...defaults,...JSON.parse(localStorage.getItem('orpheus-state-v1')||'{}')})}catch{}
  const listeners=new Set();
  const get=()=>({...value,paletteData:palettes[value.palette]});
  function apply(){const p=palettes[value.palette];for(const k of ['bg','text','accent','secondary','muted'])document.documentElement.style.setProperty('--brand-'+k,p[k]);document.documentElement.style.setProperty('--brand-font',`'${value.font}'`);}
  function set(patch){value=normalize({...value,...patch});try{localStorage.setItem('orpheus-state-v1',JSON.stringify(value))}catch{}apply();const state=get();for(const callback of listeners)callback(state);window.dispatchEvent(new CustomEvent('orpheus:change',{detail:state}));return state;}
  window.OrpheusState={palettes,fonts,defaults,get,set,subscribe(callback){listeners.add(callback);callback(get());return()=>listeners.delete(callback);},reset(){return set(defaults);}};apply();
})();
