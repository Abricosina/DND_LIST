
(function(){
  "use strict";
  const V57_ART={"Кентавр":{"m":"images/races/884f3816f114cd3d.webp","f":"images/races/d539e2313d4c578c.webp"},"Грунг":{"m":"images/races/8e5bc19a46f8b617.webp","f":"images/races/d44fad4367d17181.webp"},"Ааракокра":{"m":"images/races/d68396c37b454837.webp","f":"images/races/c457b5937b40f07e.webp"},"Драконорождённый":{"m":"images/races/d70c52370ee3c7d9.webp","f":"images/races/81203b4ff9b97a85.webp"},"Табакси":{"m":"images/races/0dfdb0d403ce23e5.webp","f":"images/races/d012e6501e68f8de.webp"},"Харенгон":{"m":"images/races/ed1e62adc15719ab.webp","f":"images/races/86dda85045a0c40a.webp"},"Шифтер (зверошкура)":{"m":"images/races/699c6ee47fade68f.webp","f":"images/races/4e5792e0099c2b8f.webp"},"Шифтер (длиннозуб)":{"m":"images/races/e85b8a6653dac0cc.webp","f":"images/races/3241d4fed993c646.webp"},"Шифтер (быстроног)":{"m":"images/races/f63d5d69c8667830.webp","f":"images/races/554c679edac584ae.webp"}}; V57_ART["Шифтер (дикий охотник)"]=V57_ART["Шифтер (длиннозуб)"];
  const V57_ALIAS={"Ааракокра (обновлённый)":"Ааракокра","Драконорождённый (хроматический)":"Драконорождённый","Драконорождённый (металлический)":"Драконорождённый","Драконорождённый (самоцветный)":"Драконорождённый","Табакси (обновлённый)":"Табакси"};
  const prev=v23ImageSet;
  function esc(s){return String(s??'').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));}
  v23ImageSet=function(race,group){
    const raw=String(race||'');
    const key=V57_ALIAS[raw]||raw;
    const pair=V57_ART[key];
    if(pair){
      return '<div class="v57-artpair">'+['m','f'].map(sex=>'<figure><img class="ext-art" src="'+pair[sex]+'" alt="'+(sex==='m'?'Мужской':'Женский')+' портрет расы '+esc(key)+'" loading="lazy" onclick="extZoom(this.src)"><figcaption>'+(sex==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
    }
    return prev(race,group);
  };
  const old=document.getElementById('v57-portrait-style'); if(old) old.remove();
  const st=document.createElement('link');
  st.id='v57-portrait-style';
  st.rel='stylesheet';st.href='css/085-v57-portrait-fix.css';
  document.head.appendChild(st);
  if(typeof render==='function') render();
})();
