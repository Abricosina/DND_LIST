
(function(){
  "use strict";
  const GENASI52={"Генази огня":{"m":"images/races/608051e2773e361e.webp","f":"images/races/ae7d59c241f630ca.webp"},"Генази воздуха":{"m":"images/races/b42de9aa63e0015e.webp","f":"images/races/6fdbb44741a2f768.webp"},"Генази воды":{"m":"images/races/0e243e3565c19d7d.webp","f":"images/races/167b19cd98af1ec0.webp"},"Генази земли":{"m":"images/races/b24088e3286c6410.webp","f":"images/races/580eeddb09dcec2d.webp"}};
  const oldImages=v23ImageSet;
  function escapeText(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
  // Old and updated genasi of a matching element reuse one portrait pair.
  // The files are embedded exactly once in this object, independent of how often the race card renders.
  v23ImageSet=function(race,group){
    const name=String(race||'');
    const match=name.match(/^Генази (огня|воздуха|воды|земли)(?: \(обновлённый\))?$/);
    if(!match) return oldImages(race,group);
    const family='Генази '+match[1];
    const portraits=GENASI52[family];
    if(!portraits) return oldImages(race,group);
    return '<div class="v51-artpair v52-genasi-artpair">'+['m','f'].map(sex=>'<figure><img class="ext-art" src="'+portraits[sex]+'" loading="eager" alt="'+(sex==='m'?'Мужской':'Женский')+' генази '+escapeText(match[1])+' в полный рост" onclick="extZoom(this.src)"><figcaption>'+(sex==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
  };
  // Override previously conflicting object-fit:cover rules. Never crop an entire character to fill the card.
  const style=document.createElement('link');style.id='v52-genasi-style';
  style.rel='stylesheet';style.href='css/080-v52-genasi-portraits.css';
  document.head.appendChild(style);
  render();
})();
