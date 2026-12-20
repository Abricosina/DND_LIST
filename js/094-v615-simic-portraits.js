
(function(){
 'use strict';
 const pair={"m":"images/races/30f85783a4a80824.webp","f":"images/races/7134e9b863234407.webp"};
 const prior=v23ImageSet;
 v23ImageSet=function(race,group){
  if(String(race||'')!=='Симикский гибрид')return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет симикского гибрида" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
