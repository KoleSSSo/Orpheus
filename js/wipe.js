
(() => {
 const wipe=document.getElementById('wipe');if(!wipe)return;
 const photo=wipe.querySelector('.wipe-photo');
 function update(){
  const box=wipe.getBoundingClientRect(),way=box.height-innerHeight;
  const p=Math.max(0,Math.min(1,-box.top/way));
  
  const cut=Math.max(0,Math.min(1,(p-0.15)/0.7));
  photo.style.setProperty('--cut',cut*100+'%');
 }
 addEventListener('scroll',update,{passive:true});
 addEventListener('resize',update);
 update();
})();
