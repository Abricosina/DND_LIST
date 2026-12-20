
(function(){
  "use strict";
  const artwork={"m":"images/races/3f8104a1e35a01fe.webp","f":"images/races/fcc753c62e3ac05e.webp"};
  const previous=v23ImageSet;
  v23ImageSet=function(race,group){
    if(race!=='Багбир' && race!=='Багбир (обновлённый)') return previous(race,group);
    return '<div class="v55-bugbear-artpair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+artwork[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет багбира" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
  };
  const css=document.createElement('link');css.id='v55-bugbear-style';
  css.rel='stylesheet';css.href='css/083-v55-bugbear-portraits.css';
  document.head.appendChild(css);
  try{render()}catch(error){console.error('v55 portraits:',error)}
})();
