
(function(){
 'use strict';
 const pair={"m":"images/races/2b12ebdf00789755.webp","f":"images/races/731d68d910b0d104.webp"};
 const prior=v23ImageSet;
 v23ImageSet=function(race,group){
  if(String(race||'')!=='Гитцерай')return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет гитцерая" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
