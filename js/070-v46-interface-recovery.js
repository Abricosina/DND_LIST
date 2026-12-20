
(function(){
 const arts={'Вердан': 'images/races/d86ace14def5116e.webp','Локсодон':'images/races/7c5bb376c063fd2b.webp'};
 for(const [race,src] of Object.entries(arts)){EXT_ART[race+'_m']=src;EXT_ART[race+'_f']=src;}
 const oldImages=v23ImageSet;
 v23ImageSet=function(race,group){
   if(Object.prototype.hasOwnProperty.call(arts,race))
    return '<div class="v46-race-art"><img class="ext-art" loading="lazy" alt="Карандашный рисунок в полный рост: '+esc(race)+'" src="'+arts[race]+'" onclick="extZoom(this.src)"></div>';
   return oldImages(race,group);
 };
 // The original v38 race detail stays in its normal character tab. v40 Tasha settings
 // are appended only once and do not create a second popup or replace the race profile.

 registerRenderStep(function(next){
   next();
   const panel=document.querySelector('#extRacePanel');
   if(panel&&c().race&&!panel.querySelector('.v40-race')){
     panel.insertAdjacentHTML('beforeend',vRaceSelectors(c()));
   }
 });
 render();
})();
