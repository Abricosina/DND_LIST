
/* v61.2: Portrait-only addition, no mechanics modified. */
(function(){
 'use strict';
 const images={"Дампир":{"m":"images/races/9169881c97ff5a1f.webp","f":"images/races/c56f323a6a828d21.webp"}};
 const aliases={};
 const old=v23ImageSet;
 v23ImageSet=function(race,group){
   const type=aliases[String(race||'')]||String(race||'');
   const pair=images[type];
   if(!pair)return old(race,group);
   return '<div class="v613-portrait-pair">'+['m','f'].map(s=>'<figure><img class="ext-art" src="'+pair[s]+'" loading="lazy" alt="'+(s==='m'?'Мужской':'Женский')+' портрет: '+type+'" onclick="extZoom(this.src)"><figcaption>'+(s==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
 };
 if(!document.getElementById('v613-portrait-style')){
   const style=document.createElement('link');style.id='v613-portrait-style';
   style.rel='stylesheet';style.href='css/091-portrait-v61.2.css';
   document.head.appendChild(style);
 }
 if(typeof render==='function')render();
})();
