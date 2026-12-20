
(function(){
'use strict';
const V58_RACE_PORTRAITS={"Сатир":{"m":"images/races/54a39525120a56c2.webp","f":"images/races/c0550e6688f7bb8c.webp"},"Леонин":{"m":"images/races/5139366961b9e93f.webp","f":"images/races/83dc6adcdca50eba.webp"}};
const before=v23ImageSet;
function escPortrait(s){return String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
v23ImageSet=function(race,group){
 const art=V58_RACE_PORTRAITS[String(race||'')];
 if(!art)return before(race,group);
 return '<div class="v58-race-artpair">'+['m','f'].map(sex=>'<figure><img class="ext-art" src="'+art[sex]+'" alt="'+(sex==='m'?'Мужской':'Женский')+' полнофигурный портрет расы '+escPortrait(race)+'" loading="lazy" onclick="extZoom(this.src)"><figcaption>'+(sex==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
};
const css=document.createElement('link');css.id='v58-race-art-style';
css.rel='stylesheet';css.href='css/087-v58-new-race-portraits.css';
document.head.appendChild(css);
render();
})();
