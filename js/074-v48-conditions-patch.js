/* v48 — state and immunity integrity. Preserves the v38 interface and v47 data format. */
(function(){
'use strict';
const safe=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const has=(x,n)=>Array.isArray(x.extConditions)&&x.extConditions.includes(n);
const cl=(x,n)=>Number(x.classLevels?.[n]??((x.class===n)?x.level:0))||0;
const sub=(x,n)=>String(x.subByClass?.[n]??((x.class===n)?x.subclass:'')??'');
const elf=x=>/эльф|дроу|эладрин|шадар-кай/i.test(x.race||'');
const isDead=x=>Boolean(x.v48Dead||Number(x.extExhaust)>=6);
const activeSources=x=>{
 const list=[];
 for(const e of (x.activeEffects||[]))if(e.enabled!==false)list.push({name:e.name||'Авторский эффект',fx:e.fx||[],notes:e.notes||''});
 for(const it of (x.magicItems||[]))if(it.equipped&&(!it.attunementRequired||it.attuned))list.push({name:'Предмет: '+(it.name||'без названия'),fx:it.effects||[],notes:it.notes||''});
 return list;
};
const extraImmunity=(x,n)=>{
 for(const e of activeSources(x))for(const f of e.fx){
  let specified=String(f.conditionName||f.status||f.targetCondition||f.damageType||f.value||'').trim();
  if((f.type==='conditionImmunity'||f.type==='immunityCondition')&&specified.toLowerCase()===n.toLowerCase())return e.name;
  // User-authored notes must explicitly say 'Иммунитет к состоянию ...', not mere resistance to poison damage.
  if(f.type==='note'&&new RegExp('^\\s*Иммунитет к состоянию\\s*[«"“]?'+n+'[»"”]?\\s*\\.?\\s*$','i').test(String(f.text||'')))return e.name;
 }
 return '';
};
const V48={
 immunity(x,n,source){
  const race=String(x.race||'');
  if(n==='Без сознания'&&source==='magicSleep'&&elf(x))return {source:'Раса: '+race+' — Наследие фей',reason:'Магия не может усыпить этого персонажа; иные причины потери сознания остаются возможными.'};
  if(n==='Отравлен'){
   if(cl(x,'Монах')>=10)return {source:'Монах 10 — Чистота тела',reason:'Иммунитет к состоянию «Отравлен» и к урону ядом.'};
   if(cl(x,'Друид')>=10&&sub(x,'Друид')==='Круг земли')return {source:'Друид 10 — Круг земли, Защита природы',reason:'Иммунитет к яду, включая состояние «Отравлен».'};
   if(cl(x,'Изобретатель')>=15&&sub(x,'Изобретатель')==='Алхимик')return {source:'Изобретатель 15 — Алхимик, Мастер химии',reason:'Иммунитет к состоянию «Отравлен».'};
   if(race==='Юань-ти (чистокровный)')return {source:'Раса: Юань-ти (чистокровный), Volo',reason:'Иммунитет к яду и состоянию «Отравлен» (старый вариант).'};
   if(race==='Грунг')return {source:'Раса: Грунг',reason:'Иммунитет к яду и состоянию «Отравлен».'};
   if(has(x,'Окаменел'))return {source:'Состояние «Окаменел»',reason:'Пока окаменение действует, существо невосприимчиво к яду; прежние яды приостанавливаются.'};
  }
  if(n==='Испуган'){
   if(cl(x,'Паладин')>=10&&!has(x,'Без сознания')&&!has(x,'Окаменел')&&!isDead(x))return {source:'Паладин 10 — Аура отваги',reason:'Паладин в сознании; он сам невосприимчив к испугу (союзники в ауре учитываются отдельно).'};
   if(cl(x,'Варвар')>=6&&sub(x,'Варвар')==='Путь берсерка'&&x.v48RageActive)return {source:'Варвар 6 — Бездумная ярость',reason:'Иммунитет к испугу во время ярости.'};
   if(cl(x,'Друид')>=10&&sub(x,'Друид')==='Круг земли'&&x.v48SourceFeyElemental)return {source:'Друид 10 — Защита природы',reason:'Иммунитет к испугу от фей или элементалей; требуется выбрать источник.'};
  }
  if(n==='Очарован'){
   if(cl(x,'Варвар')>=6&&sub(x,'Варвар')==='Путь берсерка'&&x.v48RageActive)return {source:'Варвар 6 — Бездумная ярость',reason:'Иммунитет к очарованию во время ярости.'};
   if(cl(x,'Друид')>=10&&sub(x,'Друид')==='Круг земли'&&x.v48SourceFeyElemental)return {source:'Друид 10 — Защита природы',reason:'Иммунитет к очарованию от фей и элементалей.'};
  }
  const more=extraImmunity(x,n);if(more)return {source:more,reason:'Явно записанный иммунитет в активном авторском эффекте или экипированном предмете.'};
  return null;
 },
 reconcile(x){
  let change=false;
  if(!Array.isArray(x.extConditions)){x.extConditions=[];change=true;}
  if(!x.v48ConditionCause)x.v48ConditionCause='other';
  const initial=x.extConditions;
  x.extConditions=initial.filter(n=>{
   const immune=this.immunity(x,n,n==='Без сознания'&&x.v48ConditionCause==='magicSleep'?'magicSleep':'other');
   if(immune){x.v48LastBlocked={name:n,source:immune.source,reason:immune.reason};change=true;return false}return true;
  });
  if(Number(x.extExhaust)>=6&&!x.v48Dead){x.v48Dead=true;change=true;}
  if(x.v48Dead&&Number(x.hp)!==0){x.hp=0;change=true;}
  const baseHP=Number(x.hpMax)||1;
  const effective=(typeof window.__v48EffectiveHpMax==='function')?window.__v48EffectiveHpMax(x):((Number(x.extExhaust)||0)>=4?Math.floor(baseHP/2):baseHP);
  if(Number(x.hp)>effective){x.hp=Math.max(0,effective);change=true;}
  return change;
 },
 rollFlags(x,ctx,ability,A,D){
  const conditions=(x.extConditions||[]).filter(n=>!this.immunity(x,n,x.v48ConditionCause==='magicSleep'?'magicSleep':'other'));
  const relevantAttack=['attack','melee','ranged'].includes(ctx),check=ctx==='check',saving=ctx==='save'||ctx==='dexsave';
  const exhausted=Number(x.extExhaust)||0;
  const imp=conditions.some(n=>['Недееспособен','Парализован','Окаменел','Ошеломлён','Без сознания'].includes(n))||isDead(x);
  const autoFail=saving&&(ctx==='dexsave'||Number(ability)===0||Number(ability)===1)&&conditions.some(n=>['Парализован','Окаменел','Ошеломлён','Без сознания'].includes(n));
  const push=(arr,text)=>arr.push({source:text});
  if(relevantAttack){
   if(conditions.includes('Отравлен'))push(D,'Отравлен');
   if(conditions.includes('Ослеплён'))push(D,'Ослеплён');
   if(conditions.includes('Опутан'))push(D,'Опутан');
   if(conditions.includes('Сбит с ног'))push(D,'Сбит с ног');
   if(conditions.includes('Испуган')&&x.v48FearSourceVisible!==false)push(D,'Испуган: источник виден');
   if(conditions.includes('Невидим')&&x.v48TargetCannotSee)push(A,'Невидим: цель вас не видит');
   if(exhausted>=3)push(D,'Истощение 3+');
  }
  if(check){
   if(conditions.includes('Отравлен'))push(D,'Отравлен');
   if(conditions.includes('Испуган')&&x.v48FearSourceVisible!==false)push(D,'Испуган: источник виден');
   if(exhausted>=1)push(D,'Истощение 1+');
  }
  if(saving){
   if((ctx==='dexsave'||Number(ability)===1)&&conditions.includes('Опутан'))push(D,'Опутан: спасбросок ЛОВ');
   if(exhausted>=3)push(D,'Истощение 3+');
  }
  return {adv:A,dis:D,blocked:relevantAttack&&imp,autoFail,out:autoFail?'Автопровал (СИЛ/ЛОВ)':relevantAttack&&imp?'Нельзя совершать атаки (недееспособен)':A.length&&D.length?'Обычный бросок':A.length?'Преимущество':D.length?'Помеха':'Обычный бросок'};
 },
 toggle(n,on){
  const x=c();if(!Array.isArray(x.extConditions))x.extConditions=[];
  if(on){
   const immune=this.immunity(x,n,n==='Без сознания'&&x.v48ConditionCause==='magicSleep'?'magicSleep':'other');
   if(immune){x.v48LastBlocked={name:n,source:immune.source,reason:immune.reason};save();render();return false;}
   x.extConditions=[...new Set([...x.extConditions,n])];
  }else{x.extConditions=x.extConditions.filter(v=>v!==n);if(n==='Без сознания')x.v48ConditionCause='other';}
  x.v48LastBlocked=null;this.reconcile(x);save();render();return true;
 },
 cause(v){const x=c();x.v48ConditionCause=v==='magicSleep'?'magicSleep':'other';this.reconcile(x);save();render();},
 setFlag(key,value){const allowed=['v48FearSourceVisible','v48TargetCannotSee','v48SourceFeyElemental','v48RageActive'];if(!allowed.includes(key))return;c()[key]=!!value;this.reconcile(c());save();render();},
 exhaustion(level){const x=c();x.extExhaust=Math.min(6,Math.max(0,Math.round(Number(level)||0)));this.reconcile(x);save();render();},
 revive(){const x=c();if(!x.v48Dead)return;if(!confirm('Воскрешение требует соответствующего игрового эффекта и решения Мастера. Отметить персонажа воскрешённым?'))return;x.v48Dead=false;if(x.extExhaust>=6)x.extExhaust=5;x.deathFail=0;x.deathSuccess=0;x.hp=1;save();render();},
 controls(x){
  const state=x.extConditions||[];
  const opt=(id,lab,val,items)=>`<label class="v48-field">${lab}<select id="${id}" onchange="V48.cause(this.value)">${items.map(([v,t])=>`<option value="${v}" ${val===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
  const check=(key,name,checked,enabled)=>enabled?`<label class="v48-option"><input type="checkbox" ${checked?'checked':''} onchange="V48.setFlag('${key}',this.checked)"> ${name}</label>`:'';
  return `<div class="v48-conditions"><h3>Причина и контекст состояний</h3>${opt('v48SleepCause','Источник состояния «Без сознания»',x.v48ConditionCause||'other',[['other','Другая причина (урон, паралич, обычный сон…)'],['magicSleep','Магическое усыпление (например, заклинание «Сон»)']])}<p class="muted-sm">Наследие фей защищает именно от магического усыпления, а не от потери сознания после получения урона.</p><div class="v48-flags">${check('v48FearSourceVisible','Источник испуга находится в поле зрения',x.v48FearSourceVisible!==false,state.includes('Испуган'))}${check('v48TargetCannotSee','Цель не может видеть невидимого персонажа',!!x.v48TargetCannotSee,state.includes('Невидим'))}${check('v48SourceFeyElemental','Источник очарования / испуга — фея или элементаль',!!x.v48SourceFeyElemental,cl(x,'Друид')>=10&&sub(x,'Друид')==='Круг земли')}${check('v48RageActive','Ярость берсерка сейчас активна',!!x.v48RageActive,cl(x,'Варвар')>=6&&sub(x,'Варвар')==='Путь берсерка')}</div>${x.v48LastBlocked?`<div class="v48-immune-note" role="status"><b>Не наложено: ${safe(x.v48LastBlocked.name)}</b><div>${safe(x.v48LastBlocked.source)}</div><small>${safe(x.v48LastBlocked.reason)}</small></div>`:''}</div>`;
 },
 rules(x){
  const state=(x.extConditions||[]);
  const incapacitated=state.some(n=>['Недееспособен','Парализован','Окаменел','Ошеломлён','Без сознания'].includes(n))||isDead(x);
  const fail=state.some(n=>['Парализован','Окаменел','Ошеломлён','Без сознания'].includes(n));
  const lines=[];
  if(incapacitated)lines.push('<strong>Действия и реакции недоступны.</strong> Редактировать лист персонажа по-прежнему можно.');
  if(fail)lines.push('Спасброски СИЛ и ЛОВ автоматически провалены; бросать к20 не нужно.');
  if(state.includes('Сбит с ног'))lines.push('Собственные атаки — с помехой. По персонажу в пределах 5 футов атакуют с преимуществом, дальше — с помехой. Для перемещения нужно ползти или встать.');
  if(state.includes('Опутан'))lines.push('Скорость 0, атаки — с помехой, спасброски ЛОВ — с помехой. Противники атакуют с преимуществом.');
  if(state.includes('Невидим'))lines.push('Преимущество атаки применяется только при выборе «цель не видит»; противники, не видящие персонажа, атакуют с помехой.');
  if(state.includes('Испуган'))lines.push('Помеха атакам/проверкам зависит от видимости источника; персонаж не может добровольно приблизиться к источнику страха.');
  if(state.includes('Очарован'))lines.push('Запрет атаковать очаровавшего и социальные преимущества источника зависят от выбранной цели; контролируются вручную.');
  if(state.includes('Окаменел'))lines.push('Окаменение: сопротивление всему урону, иммунитет к яду и болезни; имеющийся яд приостанавливается.');
  if(state.includes('Ослеплён'))lines.push('Проверки, требующие зрения, автоматически проваливаются; противники атакуют с преимуществом.');
  if(state.includes('Оглох'))lines.push('Проверки, требующие слуха, автоматически проваливаются.');
  if(isDead(x))lines.push('<strong>Персонаж погиб.</strong> Истощение 6 является причиной смерти; лечение и действия заблокированы до воскрешения.');
  return `<section class="v48-rules"><h3>Последствия действующих состояний (D&D 5e 2014)</h3>${lines.length?lines.map(l=>`<p>${l}</p>`).join(''):'<p>Нет дополнительных ограничений от состояний.</p>'}<small>Числовые помехи и скорость рассчитываются автоматически там, где известны все условия. Проверки с выбором цели, действия врагов и критические попадания требуют решения за столом.</small></section>`;
 },
 attachUI(x){
  const panel=document.querySelector('#extConditionsPanel');if(panel){
   panel.querySelector('.v48-conditions')?.remove();panel.querySelector('.v48-rules')?.remove();
   // Do not remove controls; show immune status on the relevant checkbox and keep the cause selector usable.
   for(const label of panel.querySelectorAll('.ext-status-item label')){
    const box=label.querySelector('input[type="checkbox"]');if(!box)continue;
    const name=label.textContent.trim();const immunity=this.immunity(x,name,name==='Без сознания'&&x.v48ConditionCause==='magicSleep'?'magicSleep':'other');
    if(immunity){box.disabled=true;box.checked=false;label.title='Иммунитет — '+immunity.source;label.classList.add('v48-immune');label.insertAdjacentHTML('beforeend',' <span class="v48-lock">🛡 '+safe(immunity.source)+'</span>');}
   }
   panel.insertAdjacentHTML('beforeend',this.controls(x)+this.rules(x));
  }
  const exhaustion=document.querySelector('#extExhaustPanel');if(exhaustion){
   exhaustion.querySelector('.v48-death')?.remove();
   if(x.v48Dead)exhaustion.insertAdjacentHTML('beforeend',`<div class="v48-death"><b>☠ Смерть от истощения 6</b><p>Снижение истощения само по себе не оживляет персонажа.</p><button onclick="V48.revive()">Отметить воскрешение (по решению Мастера)</button></div>`);
  }
  if(x.v48Dead){const roll=document.getElementById('extDeathRoll');if(roll)roll.disabled=true;}
 }
};
window.V48=V48;
// Preserve existing APIs and route all state changes through immunity validation.
extToggleCondition=function(n,on){return V48.toggle(n,on)};
extSetExhaust=function(n){return V48.exhaustion(n)};
const previousEff=extEffectiveStats;
extEffectiveStats=function(x){const s=previousEff(x);if(x.v48Dead)s.speed=0;return s};
const originalShiftHp=shiftHp;
shiftHp=function(amount){if(V48.reconcile(c()))save();if(c().v48Dead&&Number(amount)>0){alert('Персонаж погиб: требуется воскрешение, обычное лечение недоступно.');return;}return originalShiftHp(amount)};
const oldDeathRoll=extDeathRoll;
extDeathRoll=function(){if(c().v48Dead){alert('Персонаж погиб. Спасброски от смерти больше не выполняются.');return}return oldDeathRoll()};

registerRenderStep(function(next){const x=c();const changed=V48.reconcile(x);if(changed)save();next();try{V48.attachUI(c())}catch(err){console.error('v48 conditions UI:',err)}});
// Offline illustrations for previously unillustrated race choices; do not replace other portraits.
const portraits={"Харенгон":"images/races/d38627f7b92b99bb.webp","Гитцерай":"images/races/5bf38f72a178a190.webp"};
for(const [race,data] of Object.entries(portraits)){EXT_ART[race+'_m']=data;EXT_ART[race+'_f']=data;}
const oldImages=v23ImageSet;
v23ImageSet=function(race,group){if(Object.prototype.hasOwnProperty.call(portraits,race))return '<div class="v46-race-art"><img class="ext-art" src="'+portraits[race]+'" alt="'+safe(race)+' — карандашный рисунок в полный рост" loading="lazy"></div>';return oldImages(race,group)};
render();
})();
