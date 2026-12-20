
/* v61.3: Portrait-only addition, no mechanics modified. */
(function(){
 'use strict';
 const images={"Кобольд":{"m":"images/races/fba231b419337fb6.webp","f":"images/races/5e34d49649bf35f1.webp"}};
 const aliases={"Кобольд (обновлённый)":"Кобольд"};
 const old=v23ImageSet;
 v23ImageSet=function(race,group){
   const type=aliases[String(race||'')]||String(race||'');
   const pair=images[type];
   if(!pair)return old(race,group);
   return '<div class="v613-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет: '+type+'" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(!document.getElementById('v613-portrait-style')){
   const style=document.createElement('link');style.id='v613-portrait-style';
   style.rel='stylesheet';style.href='css/092-portrait-v61.3.css';
   document.head.appendChild(style);
 }
 if(typeof render==='function')render();
})();
