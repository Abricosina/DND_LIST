
(function(){
 'use strict';
 const pair={"m":"images/races/620e3a5a7ea2ea51.webp","f":"images/races/376b0caefd84863e.webp"};
 const prior=v23ImageSet;
 v23ImageSet=function(race,group){
  if(String(race||'')!=='Минотавр')return prior(race,group);
  return '<div class="v614-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет минотавра" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(!document.getElementById('v614-minotaur-style')){
  const st=document.createElement('link');st.id='v614-minotaur-style';
  st.rel='stylesheet';st.href='css/093-v614-minotaur-portraits.css';
  document.head.appendChild(st);
 }
 if(typeof render==='function')render();
})();
