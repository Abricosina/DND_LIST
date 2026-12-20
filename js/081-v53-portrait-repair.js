
(function(){
  "use strict";
  const V53_REPAIR_ART={"Полуорк":{"m":"images/races/2197a4a3201e3432.webp","f":"images/races/26af52adf69752d1.webp"},"Полурослик":{"m":"images/races/27c9f3bf010678d7.webp","f":"images/races/855cddf16a3ecc33.webp"},"Полуэльф":{"m":"images/races/a118302c054a576b.webp","f":"images/races/bb2eb14f55b01541.webp"},"Автогном":{"m":"images/races/ff2eefb8e8e1db9b.webp","f":"images/races/fc08429bd4b64134.webp"},"Плазмоид":{"m":"images/races/d06e8cf521655385.webp","f":"images/races/6636f1b306c1a05d.webp"},"Эльф (морской)":{"m":"images/races/b2c5c45ae510ab79.webp","f":"images/races/97071d0535bcdbd8.webp"}};
  const V53_ALIASES={
    "Полурослик (легконогий)":"Полурослик",
    "Полурослик (коренастый)":"Полурослик"
  };
  const previous=v23ImageSet;
  function escText(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));}
  v23ImageSet=function(race,group){
    const key=V53_ALIASES[String(race||'')]||String(race||'');
    const art=V53_REPAIR_ART[key];
    if(art){
      return '<div class="v53-artpair">'+['m','f'].map(sex=>'<figure><img class="ext-art" src="'+art[sex]+'" alt="'+(sex==='m'?'Мужской':'Женский')+' полнофигурный портрет расы '+escText(key)+'" loading="lazy" onclick="extZoom(this.src)"><figcaption>'+(sex==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
    }
    return previous(race,group);
  };
  const style=document.createElement('link');
  style.id='v53-portrait-style';
  style.rel='stylesheet';style.href='css/081-v53-portrait-repair.css';
  document.head.appendChild(style);
  render();
})();
