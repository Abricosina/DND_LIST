
(function(){
 'use strict';
 const pair={"m":"images/races/586613ea42338de8.webp","f":"images/races/886f039ffd511dbb.webp"};
 const prior=v23ImageSet;
 v23ImageSet=function(race,group){
  if(String(race||'')!=='Варфорджед')return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Массивный':'Изящный')+' образ кованого" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(typeof render==='function')render();
})();
