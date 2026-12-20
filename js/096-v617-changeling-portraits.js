
(function(){
 'use strict';
 const pair={"m":"images/races/8f602bf47a37d01d.webp","f":"images/races/50cc38be17a9618a.webp"};
 const prior=v23ImageSet;
 v23ImageSet=function(race,group){
  if(String(race||'')!=='Чейнджлинг')return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет чейнджлинга" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
