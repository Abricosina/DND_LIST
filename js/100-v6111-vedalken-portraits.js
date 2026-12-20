
(function(){
 'use strict';
 const pair={"m":"images/races/88eed9ff7aed12c6.webp","f":"images/races/80026d39f9359290.webp"};
 const prior=v23ImageSet;
 v23ImageSet=function(race,group){
  if(String(race||'')!=='Ведалкен')return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет ведалкена" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
