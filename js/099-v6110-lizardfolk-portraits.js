
(function(){
 'use strict';
 const pair={"m":"images/races/e42a18a6718f8e1d.webp","f":"images/races/f1af07b72abd650e.webp"};
 const prior=v23ImageSet;
 const keys=new Set(['Людоящер','Людоящер (обновлённый)']);
 v23ImageSet=function(race,group){
  if(!keys.has(String(race||'')))return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет людоящера" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
