
(function(){
  "use strict";
  const V54_ART={"Плазмоид":{"m":"images/races/f271e5aa1f073c50.webp","f":"images/races/2ee282cc52ef5cd8.webp"},"Полуэльф":{"m":"images/races/855fc1742ced539c.webp","f":"images/races/3a2d22d408d3131b.webp"},"Эльф (морской)":{"m":"images/races/9c836fdb1b87434c.webp","f":"images/races/4889ab0e246bde29.webp"},"Полуорк":{"m":"images/races/0e7eb439a735325b.webp","f":"images/races/91d4d63660a4f4d6.webp"},"Автогном":{"m":"images/races/7fe68577ae69815b.webp","f":"images/races/625c42c8957fe32c.webp"},"Полурослик":{"m":"images/races/2319bb5afffd97c5.webp","f":"images/races/33cc63d2bc3bdfb0.webp"}};
  const V54_ALIAS={"Морской эльф":"Эльф (морской)","Полурослик (легконогий)":"Полурослик","Полурослик (коренастый)":"Полурослик"};
  const prev=v23ImageSet;
  function escText(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));}
  v23ImageSet=function(race,group){
    const key=V54_ALIAS[String(race||'')]||String(race||'');
    const p=V54_ART[key];
    if(p){
      return '<div class="v54-artpair">'+['m','f'].map(sex=>'<figure><img class="ext-art" src="'+p[sex]+'" alt="'+(sex==='m'?'Мужской':'Женский')+' портрет расы '+escText(key)+'" loading="lazy" onclick="extZoom(this.src)"><figcaption>'+(sex==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
    }
    return prev(race,group);
  };
  const style=document.createElement('link');
  style.rel='stylesheet';style.href='css/082-v54-portrait-fix.css';
  document.head.appendChild(style);
  try{render();}catch(e){console.error('v54 portrait fix',e);}
})();
