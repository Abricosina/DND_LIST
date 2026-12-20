
(function(){
 'use strict';
 const pair={"m":"images/races/d6edf6cb31b3d4f1.webp","f":"images/races/8ee5b4d25e1a2724.webp"};
 const prior=v23ImageSet;
 const keys=new Set(['Юань-ти','Юань-ти (чистокровный)','Юань-ти (обновлённый)']);
 v23ImageSet=function(race,group){
  if(!keys.has(String(race||'')))return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет юань-ти" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
