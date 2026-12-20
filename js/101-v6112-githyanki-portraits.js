
(function(){
 'use strict';
 const pair={"m":"images/races/a4c8d4409648ec1b.webp","f":"images/races/be44edab98130428.webp"};
 const prior=v23ImageSet;
 const keys=new Set(['Гитъянки','Гитьянки']);
 v23ImageSet=function(race,group){
  if(!keys.has(String(race||'')))return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет гитьянки" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
