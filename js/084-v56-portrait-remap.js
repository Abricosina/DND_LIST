
(function(){
  "use strict";
  const V56_ART={"Эльф (морской)":{"m":"images/races/d255f8ba16305998.webp","f":"images/races/7e83cf4f5afc0774.webp"},"Полурослик":{"m":"images/races/f8976850146f6c90.webp","f":"images/races/17ef0f7ae713f04b.webp"},"Полуорк":{"m":"images/races/ebf304cb61ce5adb.webp","f":"images/races/ad808d7970de3317.webp"},"Полуэльф":{"m":"images/races/432e363d45451c70.webp","f":"images/races/b940271e21b5b338.webp"},"Автогном":{"m":"images/races/939aca8504701f43.webp","f":"images/races/951d115b62899821.webp"},"Плазмоид":{"m":"images/races/520516e00283d49b.webp","f":"images/races/9c93f1e780ad5337.webp"}};
  const V56_ALIAS={"Морской эльф":"Эльф (морской)","Полурослик (легконогий)":"Полурослик","Полурослик (коренастый)":"Полурослик","Полуэльф (вариант высшего эльфа)":"Полуэльф","Полуэльф (вариант лесного эльфа)":"Полуэльф","Полуэльф (вариант дроу)":"Полуэльф"};
  const prev=v23ImageSet;
  function esc(s){return String(s??'').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));}
  v23ImageSet=function(race,group){
    const raw=String(race||'');
    const key=V56_ALIAS[raw]||raw;
    const pair=V56_ART[key];
    if(pair){
      return '<div class="v56-artpair">'+['m','f'].map(sex=>'<figure><img class="ext-art" src="'+pair[sex]+'" alt="'+(sex==='m'?'Мужской':'Женский')+' портрет расы '+esc(key)+'" loading="lazy" onclick="extZoom(this.src)"><figcaption>'+(sex==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
    }
    return prev(race,group);
  };
  const st=document.createElement('link');
  st.id='v56-portrait-style';
  st.rel='stylesheet';st.href='css/084-v56-portrait-remap.css';
  document.head.appendChild(st);
  if(typeof render==='function') render();
})();
