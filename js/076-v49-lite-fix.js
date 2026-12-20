
(function(){
  'use strict';
  // Keep one base HTML and embed each new image exactly once.
  const femaleArt={"Ааракокра":"images/races/ab5052db34b12781.webp","Ведалкен":"images/races/4e58ed869dcc76aa.webp","Вердан":"images/races/d8f999479f5ff82d.webp","Локсодон":"images/races/8421abb44eb7b153.webp","Харенгон":"images/races/12f1a8f37c2edb0e.webp","Гитцерай":"images/races/93113e164f76a02e.webp","Гитъянки":"images/races/199906b09aebfabd.webp"};
  for(const [race,uri] of Object.entries(femaleArt)) EXT_ART[race+'_f']=uri;
  const v49BeforeImage=v23ImageSet;
  v23ImageSet=function(race,group){
    if(Object.prototype.hasOwnProperty.call(femaleArt,race)){
      const male=EXT_ART[race+'_m'],female=EXT_ART[race+'_f'];
      if(male&&female&&male!==female){
        return '<div class="v49-art-pair">'+[
          ['Мужской',male],['Женский',female]
        ].map(([label,uri])=>'<div><img class="ext-art" loading="lazy" src="'+uri+'" alt="'+label+' представитель расы '+esc(race)+'" onclick="extZoom(this.src)"><p class="ext-muted">'+label+' образ</p></div>').join('')+'</div>';
      }
    }
    return v49BeforeImage(race,group);
  };

  registerRenderStep(function(next){
    next();
    try{
      // The race summary already shows walking speed; don't repeat it.
      document.getElementById('v47-movement')?.remove();
      document.getElementById('v47-flight-summary')?.remove();
      const char=c(),race=char.race||'';
      const flightRules={
        'Ааракокра':{},'Ааракокра (обновлённый)':{},
        'Фея':{},'Тифлинг (крылатый)':{},
        'Аасимар (защитник)':{minLevel:3},
        'Аасимар (мультивселенная)':{minLevel:3},
        'Драконорождённый (самоцветный)':{minLevel:5}
      };
      const rule=flightRules[race];
      if(!rule)return;
      const panel=document.querySelector('#extRacePanel .ext-race-grid>div:nth-child(2)');
      if(!panel)return;
      const flight=window.v47Movement?.(char);
      const trait=document.createElement('div');
      trait.className='v23-trait v49-flight-trait';
      const head=document.createElement('strong');head.textContent='Полёт';trait.appendChild(head);
      const desc=document.createElement('div');
      if(flight&&flight.flight!==null&&flight.flight!==undefined){
        desc.textContent='Скорость полёта '+flight.flight+' футов. '+(flight.temporary?'Временная способность. ':'')+(flight.flightText||'');
      } else {
        desc.textContent='Становится доступен с '+rule.minLevel+'-го уровня. '+(flight?.flightText||'');
      }
      trait.appendChild(desc);
      const title=[...panel.querySelectorAll('h3')].find(el=>el.textContent.includes('Расовые и подрасовые особенности'));
      if(title)title.insertAdjacentElement('afterend',trait);
      else panel.appendChild(trait);
    }catch(err){console.error('v49 patch',err)}
  });
  render();
})();
