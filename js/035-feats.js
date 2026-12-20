
/* v20: independent DM-granted starting feat and variant-human racial feat. */
(function(){
'use strict';
function migrateStartingFeat(x){
  if(!x || isVariantHuman(x.race))return false;
  if(x.featAtCreation){
    // In v19, this legacy field meant the optional feat for every non-variant race.
    if(!x.featMasterChoice){
      x.featMasterChoice=x.featAtCreation;
      x.featChoiceData=x.featChoiceData||{};
      if(x.featChoiceData.start && !x.featChoiceData.master){
        x.featChoiceData.master=x.featChoiceData.start;
      }
    }
    x.featAtCreation='';
    if(x.featChoiceData)delete x.featChoiceData.start;
    return true;
  }
  return false;
}
const oldChosenFeats20=chosenFeats;
chosenFeats=function(x){
  const feats=[x.featMasterChoice, isVariantHuman(x.race)?x.featAtCreation:null,
    ...Object.values(x.featSelections||{}).filter(v=>v&&v!=='ASI'&&v!=='__FEAT_PENDING__')];
  return feats.filter(Boolean);
};
activeFeatSlots=function(x){
  return [
    ['master',x.featMasterChoice],
    ['start',isVariantHuman(x.race)?x.featAtCreation:null],
    ...Object.entries(x.featSelections||{})
  ].filter(([slot,name])=>FEAT_BY_NAME[name]);
};
function setMasterFeat20(name){
  const x=c();
  const oldTough=chosenFeats(x).includes('Крепкий');
  if(name && x.featAtCreation===name && isVariantHuman(x.race)){
    alert('Эта черта уже выбрана как расовая. Выберите другую.');render();return;
  }
  if(name && Object.values(x.featSelections||{}).includes(name)){
    alert('Эта черта уже получена при повышении уровня.');render();return;
  }
  const feat=FEAT_BY_NAME[name];
  if(feat&&!featEligible(feat,x)&&!confirm('Требования черты не выполнены. Разрешить выбор по решению Мастера?')){render();return;}
  x.featMasterChoice=name||'';
  const newTough=chosenFeats(x).includes('Крепкий');
  if(oldTough!==newTough){
    const delta=(newTough?2:-2)*Math.max(0,Number(x.level)||0);
    x.hpMax=Math.max(1,(Number(x.hpMax)||1)+delta);
    x.hp=Math.max(0,Math.min(x.hpMax,(Number(x.hp)||0)+delta));
  }
  save();render();
}
window.V20={setMasterFeat:setMasterFeat20};
const oldFeatDraftStart20=featDraftStart;
featDraftStart=function(slot,name){
  if(slot!=='master'){
    if(slot==='start' && name && c().featMasterChoice===name){alert('Эта черта уже выбрана с разрешения Мастера.');render();return;}
    return oldFeatDraftStart20(slot,name);
  }
  const x=c();
  if(!name){delete x.pendingFeatDraft;delete x.featChoiceData?.master;setMasterFeat20('');return;}
  if(name===x.featAtCreation&&isVariantHuman(x.race)){alert('Эта черта уже является расовой.');render();return;}
  if(Object.values(x.featSelections||{}).includes(name)){alert('Эта черта уже получена.');render();return;}
  const f=FEAT_BY_NAME[name];
  if(f&&!featEligible(f,x)&&!confirm('Требования выбранной черты не выполнены. Разрешить исключение?')){render();return;}
  const rules=FEAT_CHOICE_RULES[name]||[];
  if(!rules.length){delete x.pendingFeatDraft;setMasterFeat20(name);return;}
  x.pendingFeatDraft={slot:'master',name,data:{}};save();render();
};
featDraftCommit=function(){
  const x=c(),d=x.pendingFeatDraft;if(!d)return;
  const rules=FEAT_CHOICE_RULES[d.name]||[];
  if(rules.some(([key])=>!d.data[key]))return alert('Сначала заполните все обязательные выборы черты.');
  const spellFields=rules.filter(([key])=>/cantrip|spell|ritual/.test(key)).map(([key])=>d.data[key]);
  if(new Set(spellFields).size<spellFields.length)return alert('Нельзя выбрать одно и то же заклинание дважды.');
  x.featChoiceData=x.featChoiceData||{};
  x.featChoiceData[d.slot]={...d.data};
  const slot=d.slot,name=d.name;delete x.pendingFeatDraft;
  if(slot==='master')setMasterFeat20(name);
  else if(slot==='start')setInitialFeat(name);
  else selectLevelFeat(slot,name);
};
const oldFeatPanels20=featPanels;
featPanels=function(x){
  const vh=isVariantHuman(x.race),draft=x.pendingFeatDraft||null;
  const picker=(slot,current,mandatory)=>`<select class="feat-selector v20-feat-select" aria-label="${slot==='master'?'Черта на выбор Мастера':'Расовая черта альтернативного человека'}" onchange="featDraftStart('${slot}',this.value)">
    <option value="" ${!current?'selected':''}>${mandatory?'— Выберите обязательную черту —':'— Не выбрана —'}</option>
    ${FEAT_DATA.filter(f=>f[0]===current || (!chosenFeats(x).includes(f[0])&&featEligible(f,x)))
      .map(f=>`<option value="${esc(f[0])}" ${current===f[0]?'selected':''}>${esc(f[0])}</option>`).join('')}</select>`;
  const card=(slot,title,caption,mandatory)=>{
    const current=(slot==='master'?x.featMasterChoice:x.featAtCreation)||'';
    return `<div class="v20-feat-card ${mandatory?'v20-feat-required':''}">
      <h3>${title}</h3><p class="muted-sm">${caption}</p>
      <div class="feat-picker-line"><label>${mandatory?'Обязательный выбор':'Необязательный выбор'}</label>${picker(slot,current,mandatory)}</div>
      ${current?`<div class="v20-feat-detail"><b>${esc(current)}</b><p class="muted-sm">${esc(FEAT_BY_NAME[current]?.[2]||'')}</p>
        ${Object.entries(x.featChoiceData?.[slot]||{}).map(([k,v])=>`<span class="sourcechip">${esc(k)}: ${esc(v)}</span>`).join(' ')}</div>`:''}
      ${mandatory&&!current?'<p class="v20-feat-warning">⚠ Выберите обязательную расовую черту.</p>':''}
      ${draft?.slot===slot?featDraftUI(x):''}
    </div>`;
  };
  const start=`<section class="panel span12 v20-feat-start"><h2>🎁 Черты при создании персонажа</h2>
    ${card('master','Черта на выбор Мастера','Общая необязательная черта, доступная любой расе только с разрешения Мастера.',false)}
    ${vh?card('start','Расовая черта альтернативного человека','Дополнительная обязательная черта по правилам альтернативного человека (PHB 2014).',true):''}
    </section>`;
  const old=oldFeatPanels20(x);
  const marker='<section class="panel span12"><h2>🏅 Черты и повышение характеристик</h2>';
  const at=old.indexOf(marker);
  return at<0?start+old:start+old.slice(at);
};
// v19 does not initialize optional feat storage for old saves; do it before the first full render.

registerRenderStep(function(next){
  if(migrateStartingFeat(c()))save();
  next();
});
render();
})();

