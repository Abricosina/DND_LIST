
/* D&D 5e (2014) — effect ledger and conditional spell effects. No dice generator or timers. */
(function(){
'use strict';
const escE=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const num=(v,min=-999,max=999)=>Math.max(min,Math.min(max,Number(v)||0));
const signed=n=>(n>=0?'+':'')+n;
const AB=['Сила','Ловкость','Телосложение','Интеллект','Мудрость','Харизма'];
const EFFECT_TYPES=[['ac','Бонус КД'],['acBase','Базовый КД (формула)'],['acMin','Минимальный КД'],['initiative','Бонус инициативы'],['speed','Бонус скорости (футы)'],['speedMult','Множитель скорости'],['ability','Бонус к характеристике'],['setAbility','Установка характеристики (минимум)'],['hpMax','Изменение максимума HP'],['attack','Бонус атаки'],['damageFlat','Постоянный урон'],['damageDice','Дополнительные кости урона'],['save','Бонус спасбросков'],['checks','Бонус проверок'],['resistance','Сопротивление урону'],['advantage','Преимущество'],['disadvantage','Помеха'],['note','Описание / особое условие']];
const CONTEXTS=[['all','Все броски'],['attack','Атаки'],['melee','Рукопашные атаки'],['ranged','Дальнобойные атаки'],['save','Спасброски'],['check','Проверки характеристик'],['dexsave','Спасброски Ловкости'],['concentration','Проверки концентрации']];
const DAMAGE=['дополнительный урон','огнём','холодом','молнией','кислотой','ядом','звуком','излучением','некротической энергией','силовым полем','психической энергией','рубящий','колющий','дробящий'];
const EFFECT_PRESETS=[
 {id:'bless',name:'Благословение',group:'buff',concentration:true,notes:'1к4 к броскам атаки и спасброскам: добавляется к результату броска, а не к фиксированному бонусу.',fx:[{type:'note',text:'+1к4 к броскам атаки и спасброскам (физические к4)'}]},
 {id:'bane',name:'Порча',group:'debuff',concentration:true,notes:'−1к4 от бросков атаки и спасбросков; только при проваленном спасброске заклинания.',fx:[{type:'note',text:'−1к4 от бросков атаки и спасбросков'}]},
 {id:'haste',name:'Ускорение',group:'buff',concentration:true,notes:'+2 к КД, удвоение скорости, преимущество к спасброскам Ловкости, дополнительное действие с ограниченным применением; после окончания действие/перемещение пропускаются на ход.',fx:[{type:'ac',amount:2},{type:'speedMult',amount:2},{type:'advantage',context:'dexsave'},{type:'note',text:'Дополнительное ограниченное действие; после прекращения — пропуск действия и движения на ход'}]},
 {id:'slow',name:'Замедление',group:'debuff',concentration:true,notes:'−2 к КД и спасброскам Ловкости; скорость вдвое; ограничения реакций, атак и заклинаний.',fx:[{type:'ac',amount:-2},{type:'speedMult',amount:0.5},{type:'save',amount:-2,context:'dexsave'},{type:'note',text:'Нет реакций; ограничения действий и заклинаний'}]},
 {id:'shieldoffaith',name:'Щит веры',group:'buff',concentration:true,notes:'+2 к КД.',fx:[{type:'ac',amount:2}]},
 {id:'magearmor',name:'Доспехи мага',group:'buff',notes:'При отсутствии доспехов: базовая формула КД 13 + модификатор Ловкости. Не складывается с другими базовыми формулами КД.',fx:[{type:'acBase',amount:13,condition:'unarmored'}]},
 {id:'barkskin',name:'Дубовая кора',group:'buff',concentration:true,notes:'КД не может быть ниже 16, независимо от типа брони.',fx:[{type:'acMin',amount:16}]},
 {id:'longstrider',name:'Скороход',group:'buff',notes:'Скорость +10 футов.',fx:[{type:'speed',amount:10}]},
 {id:'magicweapon',name:'Магическое оружие',group:'buff',concentration:true,notes:'Выберите немагическое оружие: +1 к атаке и урону (или иное значение согласно уровню ячейки). Не действует на уже магическое оружие.',fx:[{type:'attack',amount:1,condition:'nonmagical'},{type:'damageFlat',amount:1,condition:'nonmagical'}]},
 {id:'enlarge',name:'Увеличение',group:'buff',concentration:true,notes:'Преимущество на проверки и спасброски Силы; атака увеличенным оружием наносит +1к4 урона.',fx:[{type:'advantage',context:'check',ability:0},{type:'advantage',context:'save',ability:0},{type:'damageDice',diceCount:1,diceSides:4,damageType:'дополнительный урон',context:'weapon'}]},
 {id:'reduce',name:'Уменьшение',group:'debuff',concentration:true,notes:'Помеха на проверки и спасброски Силы; атаки уменьшенным оружием наносят на 1к4 меньше урона.',fx:[{type:'disadvantage',context:'check',ability:0},{type:'disadvantage',context:'save',ability:0},{type:'note',text:'−1к4 к урону оружием (минимум 1); применять вручную'}]},
 {id:'greaterinvisibility',name:'Высшая невидимость',group:'buff',concentration:true,notes:'Невидимость: атаки по не видящему вас существу обычно с преимуществом; его атаки по вам с помехой, с учётом способности видеть невидимое.',fx:[{type:'advantage',context:'attack',condition:'targetCannotSee'},{type:'note',text:'Атаки не видящих вас существ по вам — с помехой'}]},
 {id:'aid',name:'Подмога',group:'buff',notes:'Максимальные и текущие HP увеличиваются на 5 (или больше при повышенном круге).',fx:[{type:'hpMax',amount:5},{type:'note',text:'Поднять текущие HP на величину бонуса однократно при наложении; ручной ввод текущих HP'}]},
 {id:'heroism',name:'Героизм',group:'buff',concentration:true,notes:'Иммунитет к испугу и временные HP в начале ходов, равные модификатору заклинательной характеристики заклинателя; ввести значение вручную.',fx:[{type:'note',text:'Иммунитет к испугу; временные HP в начале каждого хода по формуле заклинателя'}]},
 {id:'guidance',name:'Наставление',group:'buff',concentration:true,notes:'Один раз до окончания заклинания прибавьте 1к4 к одной проверке характеристики.',fx:[{type:'note',text:'+1к4 к одной проверке характеристики; бросить настоящий к4'}]},
 {id:'faeriefire',name:'Огонь фей',group:'debuff',concentration:true,notes:'Атаки по подсвеченному существу с преимуществом, если атакующий его видит; невидимость не даёт скрыться.',fx:[{type:'note',text:'Атаки по персонажу получают преимущество, если атакующий видит его'}]},
 {id:'custom',name:'Авторский эффект',group:'custom',notes:'Свободное описание и механика из набора параметров.',fx:[]}
];
function data(){let x=c();if(!Array.isArray(x.activeEffects))x.activeEffects=[];if(!Array.isArray(x.effectSets))x.effectSets=[];return x}
function eid(){return 'ef'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function getPreset(id){return EFFECT_PRESETS.find(p=>p.id===id)}
function getActive(x){return (Array.isArray(x.activeEffects)?x.activeEffects:[]).filter(e=>e.enabled!==false)}
function efPropertyTarget(e,f){const t=f?.target??e?.target??'self';return t==='ally'?'auraBuff':t==='enemy'?'auraDebuff':t;}
function efIsAura(t){return ['auraBuff','auraDebuff','ally','enemy'].includes(t)}
function efRadius(e,f){const n=Number(f?.radiusFeet??e?.radiusFeet??10);return Number.isFinite(n)&&n>0?Math.max(1,Math.min(10000,Math.round(n))):10}
function efPropertyAudience(e,f){const target=efPropertyTarget(e,f);return efTargetText(target)+(efIsAura(target)?' · радиус '+efRadius(e,f)+' футов':'')}
// Author-owned effects use explicit property target; external auras never modify owner's stats or weapon attacks.
function activeFx(x){return getActive(x).flatMap(e=>(e.fx||[]).filter(f=>!efIsAura(efPropertyTarget(e,f))&&!['areaDamageDice','areaDamageFlat'].includes(f.type)&&eligible(e,f,x)).map(f=>({...f,source:e.name,sourceId:e.id,spellId:e.presetId,origin:e.origin,condition:f.condition||e.condition||'',weaponId:f.weaponId||e.weaponId||''})));}
function eligible(e,f,x){if(e.enabled===false)return false;let cond=f.condition||e.condition||'always';if(cond==='unarmored')return (x.uArmor||'none')==='none'&&!((x.magicItems||[]).some(a=>a.equipped&&a.kind==='armor'));if(cond==='armored')return (x.uArmor||'none')!=='none';if(cond==='shield')return !!x.uShield;if(cond==='nonmagical')return true; if(cond==='targetCannotSee')return e.conditionEnabled!==false;return true}
function uniqueSpell(x,id,exclude){return (x.activeEffects||[]).some(e=>e.id!==exclude&&e.enabled!==false&&id!=='custom'&&e.presetId===id)}
function eNum(v){return Number.isFinite(+v)?+v:0}
const previousEffective=uEffective;
uEffective=function(x){
 const base=[...previousEffective(x)];const additive=[0,0,0,0,0,0],minimum=[null,null,null,null,null,null];
 for(const f of activeFx(x)){
  if(f.type!=='ability'&&f.type!=='setAbility')continue;
  const idx=Number(f.ability);if(!Number.isInteger(idx)||idx<0||idx>5)continue;
  if(f.type==='ability')additive[idx]+=eNum(f.amount);
  else minimum[idx]=Math.max(minimum[idx]??-Infinity,eNum(f.amount));
 }
 return base.map((v,i)=>Math.max(1,Math.min(30,Math.max(Number(v)+additive[i],minimum[i]??-Infinity))));
};
const previousCombat=uCombat;
uCombat=function(x){let b=previousCombat(x);for(let f of activeFx(x)){if(f.type==='ac')b.ac+=eNum(f.amount);if(f.type==='initiative')b.initiative+=eNum(f.amount);if(f.type==='acBase'&&f.condition==='unarmored'){
 // Alternate base formula: use the strongest valid formula, do not stack base calculations.
 let dex=mod(uEffective(x)[1]);const currentBase=b.ac - ((x.uShield?2+Number(x.uShieldMagic||0):0)) - (effects(x,'ac').reduce((n,a)=>n+effectAmount(a),0)) - activeFx(x).filter(t=>t.type==='ac').reduce((n,a)=>n+eNum(a.amount),0);
 let newBase=eNum(f.amount)+dex;
 if(newBase>currentBase){b.ac+=newBase-currentBase;b.note+='; '+f.source+' (альтернативная формула КД)'}
 }
 if(f.type==='acMin'&&b.ac<eNum(f.amount)){b.ac=eNum(f.amount);b.note+='; '+f.source+' (минимум КД)'}
 }return b};
function weaponMatch(f,config){let target=f.weaponId;if(target&&target!=='all'){return target===config?.savedId||target===config?.id||target===config?.uWeapon||target===config?.name}return true}
function attackScope(f,q){if(f.context==='thrown')return q.thrown;if(f.context==='melee')return q.meleeAttack;if(f.context==='ranged')return q.isRangedAttack;if(f.context==='weapon')return true;return true}
window.__effectsAttackAugment=function(v,x,conf,item){let q=vWeaponInfo({...x,...conf});for(const f of activeFx(x)){if(['areaDamageDice','areaDamageFlat'].includes(f.type)||!weaponMatch(f,conf)||!attackScope(f,q))continue;if(f.condition==='nonmagical'&&(Number(conf?.uWeaponMagic||0)>0||Number(item?.magicBonus||0)>0))continue;
 if(f.type==='attack'){v.attack+=eNum(f.amount);v.lines.push({source:f.source,desc:signed(eNum(f.amount))+' к атаке'})}
 if(f.type==='damageFlat'){v.bonus+=eNum(f.amount);v.lines.push({source:f.source,desc:signed(eNum(f.amount))+' к урону'+(f.damageType?' ('+f.damageType+')':''),isDamage:true})}
 if(f.type==='damageDice')v.lines.push({source:f.source,desc:(+f.diceCount||1)+'к'+(+f.diceSides||4)+' '+(f.damageType&&f.damageType!=='дополнительный урон'?f.damageType:'дополнительного урона'),isDamage:true});
 }return v};
// v46: item effects selector, mirroring the inventory module's private selector.
function v46ItemEffects(x,type){return (Array.isArray(x.magicItems)?x.magicItems:[]).filter(it=>it&&it.equipped&&(!it.attunementRequired||it.attuned)).flatMap(it=>(it.effects||[]).filter(e=>e&&e.type===type).map(e=>({...e,source:it.name,itemId:it.id})));}
function speedParts(x){
 const race=Number(x.speed)||30, entries=[{label:'Базовая скорость расы',value:race}], levels=x.classLevels||{[x.class]:x.level};
 let bonus=0;
 const monk=Number(levels['Монах']||0),unarmored=(x.uArmor||'none')==='none'&&!x.uShield&&!(x.magicItems||[]).some(it=>it.equipped&&it.kind==='armor');
 if(monk>=2&&unarmored){const n=monk>=18?30:monk>=14?25:monk>=10?20:monk>=6?15:10;bonus+=n;entries.push({label:'Монах: движение без доспехов',value:n});}
 const barbarian=Number(levels['Варвар']||0),heavy=(x.uArmor||'none')!=='none'&&['chain','splint','plate','ring'].includes(x.uArmor);
 if(barbarian>=5&&!heavy){bonus+=10;entries.push({label:'Варвар: быстрое передвижение',value:10});}
 const fx=activeFx(x);
 for(const f of fx)if(f.type==='speed'){const n=eNum(f.amount);bonus+=n;entries.push({label:f.source||'Активный эффект',value:n});}
 // Equipped, properly attuned magic items are another speed source.
 for(const f of v46ItemEffects(x,'speed')){const n=eNum(f.amount);bonus+=n;entries.push({label:f.source||'Магический предмет',value:n});}
 let value=race+bonus, multipliers=[];
 for(const f of [...fx.filter(f=>f.type==='speedMult'),...v46ItemEffects(x,'speedMult')]){
  const mult=eNum(f.amount);if(mult<0)continue;
  value*=mult;multipliers.push({label:f.source||'Множитель скорости',value:mult});
 }
 const cond=x.extConditions||[],stop=['Схвачен','Опутан','Ошеломлён','Парализован','Окаменел','Без сознания'].some(n=>cond.includes(n));
 const exhaustion=Number(x.extExhaust)||0;
 if(stop||exhaustion>=5||x.v48Dead)value=0;
 else if(exhaustion>=2)value/=2;
 return {base:race,additions:entries.slice(1),multipliers,exhaustion,stopped:stop||exhaustion>=5,total:Math.max(0,Math.floor(value))};
}
function speedTotal(x){return speedParts(x).total;}
function hpMaxTotal(x){const total=(Number(x.hpMax)||1)+activeFx(x).filter(f=>f.type==='hpMax').reduce((n,f)=>n+eNum(f.amount),0);return Math.max(1,(Number(x.extExhaust)||0)>=4?Math.floor(total/2):total)}
window.__v48EffectiveHpMax=hpMaxTotal;
function describeFx(f){let label=EFFECT_TYPES.find(a=>a[0]===f.type)?.[1]||f.type;if(f.type==='advantage'||f.type==='disadvantage')return label+': '+(CONTEXTS.find(a=>a[0]===f.context)?.[1]||'все броски')+(f.ability!==undefined?' ('+AB[f.ability]+')':'');if(f.type==='ability'||f.type==='setAbility')return label+' ('+AB[f.ability||0]+'): '+(f.type==='ability'?signed(eNum(f.amount)):eNum(f.amount));if(f.type==='damageDice'||f.type==='areaDamageDice')return (f.type==='areaDamageDice'?'Урон по целям в области':label)+': '+(f.diceCount||1)+'к'+(f.diceSides||4)+' '+(f.damageType||'');if(f.type==='areaDamageFlat')return 'Урон по целям в области: '+signed(eNum(f.amount))+' '+(f.damageType||'');if(f.type==='note')return f.text||label;if(f.type==='resistance')return label+': '+(f.damageType||'');if(f.type==='speedMult')return 'Скорость ×'+eNum(f.amount);return label+': '+signed(eNum(f.amount))}
function efPropertyDescription(e,f){const t=efPropertyTarget(e,f);if(t==='auraDebuff'&&f.type==='damageDice')return 'Урон по целям в области: '+(f.diceCount||1)+'к'+(f.diceSides||4)+' '+(f.damageType||'');if(t==='auraDebuff'&&f.type==='damageFlat')return 'Урон по целям в области: '+signed(eNum(f.amount))+' '+(f.damageType||'');return describeFx(f)}
function contextMatch(f,ctx,ability){if(f.context==='all'||!f.context)return true;if(f.context===ctx)return f.ability===undefined||Number(f.ability)===Number(ability);if(ctx==='melee'&&f.context==='attack')return true;if(ctx==='ranged'&&f.context==='attack')return true;if(ctx==='dexsave'&&f.context==='save')return true;return false}
function rollFlags(x,ctx,ability){const A=activeFx(x).filter(f=>f.type==='advantage'&&contextMatch(f,ctx,ability)),D=activeFx(x).filter(f=>f.type==='disadvantage'&&contextMatch(f,ctx,ability));if(window.V48&&typeof window.V48.rollFlags==='function')return window.V48.rollFlags(x,ctx,ability,A,D);const cond=x.extConditions||[];if((ctx==='attack'||ctx==='melee'||ctx==='ranged')&&(cond.includes('Отравлен')||cond.includes('Ослеплён')||cond.includes('Опутан')||(Number(x.extExhaust)||0)>=3))D.push({source:'Состояние / истощение'});if(ctx==='check'&&(cond.includes('Отравлен')||(Number(x.extExhaust)||0)>=1))D.push({source:'Состояние / истощение'});if((ctx==='save'||ctx==='dexsave')&&(Number(x.extExhaust)||0)>=3)D.push({source:'Истощение'});return {adv:A,dis:D,out:A.length&&D.length?'Обычный бросок':A.length?'Преимущество':D.length?'Помеха':'Обычный бросок'};}
window.V59EffectRollFlags=function(x,ctx,ability){return rollFlags(x,ctx,ability);};
function issues(x){let list=[],a=getActive(x);let counts={};for(let e of a){if(e.presetId&&e.presetId!=='custom'){counts[e.presetId]=(counts[e.presetId]||0)+1}}for(let [p,n] of Object.entries(counts))if(n>1)list.push('Повторяется заклинание «'+(getPreset(p)?.name||p)+'»: эффекты одного заклинания не складываются.');if(activeFx(x).filter(f=>f.type==='acBase').length>1)list.push('Несколько базовых формул КД: используйте только одну подходящую, не складывайте их.');for(let e of a){if(e.condition==='unarmored'&&(x.uArmor||'none')!=='none')list.push(e.name+': эффект требует отсутствия доспеха.');}return [...new Set(list)]}
function sourceLedger(x){let out=[];const add=(name,source,detail,kind)=>out.push({name,source,detail,kind});
 if(x.race)add('Расовые особенности',x.race,'Постоянные свойства, владения и устойчивости — см. карточку расы','permanent');
 for(const [cls,lv] of Object.entries(x.classLevels||{[x.class]:x.level}))if(lv>0)add('Способности класса',cls+' '+lv,'Классовые способности и выбранные варианты — см. вкладку «Развитие»','permanent');
 let feats=[];try{feats=typeof uFeatNames==='function'?uFeatNames(x):[]}catch{}for(let name of feats)add(name,'Черта','Постоянный эффект черты; числовые бонусы берутся из характеристик и боевых формул','permanent');
 for(let it of (x.magicItems||[])){let active=it.equipped&&(!it.attunementRequired||it.attuned);for(let fx of it.effects||[])add(it.name,'Магический предмет'+(it.attunementRequired?' · требует настройки':''),describeFx(fx)+(active?'':' (не активен)'),active?'permanent':'inactive')}
 for(let ef of x.activeEffects||[])add(ef.name,ef.origin||'Заклинание / особый эффект',(ef.fx||[]).map(f=>efPropertyDescription(ef,f)+' — '+efPropertyAudience(ef,f)).join('; ')||ef.notes||'Описание',ef.enabled===false?'inactive':'temporary');return out;}
function lineOptions(arr,val){return arr.map(([v,t])=>`<option value="${escE(v)}" ${String(v)===String(val)?'selected':''}>${escE(t)}</option>`).join('')}
function weaponOptions(x,v){const opts=[['all','Все подходящие атаки']];for(let w of U_WEAPONS)if(w[0]!=='none')opts.push([w[0],w[1]]);return lineOptions(opts,v)}
function editorFxRow(f,i){
 const tp=f.type||'note', standard=working?.presetId&&working.presetId!=='custom';
 const propertyAttack=['attack','damageDice','damageFlat'].includes(tp);
 const basic=(label,body)=>`<div><label>${label}</label>${body}</div>`;
 const selector=(key,opts,value)=>`<select onchange="EF.fx(${i},'${key}',this.value)">${lineOptions(opts,value)}</select>`;
 let html=basic('Свойство',selector('type',standard?EFFECT_TYPES:[...EFFECT_TYPES,['areaDamageDice','Урон по целям в области (кости)'],['areaDamageFlat','Урон по целям в области (число)']],tp));
 if(!standard){const target=efPropertyTarget(working,f);html+=basic('Кому действует это свойство',selector('target',[['self','На себя'],['auraBuff','Союзникам в ауре'],['auraDebuff','Противникам в ауре']],target));
  if(efIsAura(target))html+=basic('Радиус свойства (футы)',`<input type="number" min="1" max="10000" step="1" value="${efRadius(working,f)}" onchange="EF.fx(${i},'radiusFeet',this.value)">`);
  if(['areaDamageDice','areaDamageFlat'].includes(tp))html+=`<div class="ef-full"><small class="muted-sm">Это отдельный урон по существам в области. Он НЕ прибавляется к урону оружия. Когда наносится урон, определяется условиями эффекта и Мастером.</small></div>`;
  if(efIsAura(target)&&['damageDice','damageFlat'].includes(tp))html+=`<div class="ef-full"><small class="muted-sm">Урон этой ауры не добавляется к атакам оружием владельца. Для прямого урона по существам выберите «Урон по целям в области».</small></div>`;
 }
 if(['ability','setAbility'].includes(tp))html+=basic('Характеристика',selector('ability',AB.map((a,k)=>[k,a]),f.ability??0));
 if(['advantage','disadvantage','save','checks'].includes(tp))html+=basic('К каким броскам',selector('context',CONTEXTS,f.context||'all'));
 if(['ac','acBase','acMin','initiative','speed','speedMult','ability','setAbility','hpMax','attack','damageFlat','areaDamageFlat','save','checks'].includes(tp))html+=basic(tp==='speedMult'?'Множитель':'Значение',`<input type="number" step="${tp==='speedMult'?'0.5':'1'}" value="${f.amount??(tp==='speedMult'?2:1)}" onchange="EF.fx(${i},'amount',this.value)">`);
 if(tp==='damageDice'||tp==='areaDamageDice'){
  html+=basic('Количество костей',`<input type="number" min="1" max="20" value="${f.diceCount||1}" onchange="EF.fx(${i},'diceCount',this.value)">`);
  html+=basic('Номинал',selector('diceSides',[4,6,8,10,12,20].map(n=>[n,'к'+n]),f.diceSides||4));
 }
 if(['damageDice','damageFlat','areaDamageDice','areaDamageFlat','resistance'].includes(tp))html+=basic('Тип урона',selector('damageType',DAMAGE.map(d=>[d,d]),f.damageType||'дополнительный урон'));
 if(propertyAttack&&!standard)html+=basic('Типы атак, на которые действует свойство',selector('context',[['all','Все подходящие атаки'],['melee','Ближний бой'],['ranged','Дальний бой'],['thrown','Метательное']],f.context||'all'));
 if(tp==='note')html+=`<div class="ef-full"><label>Описание</label><textarea onchange="EF.fx(${i},'text',this.value)">${escE(f.text||'')}</textarea></div>`;
 html+=`<div class="ef-full"><label>Авторское примечание (не влияет на расчёты)</label><textarea placeholder="Например: действует только на нежить" onchange="EF.fx(${i},'note',this.value)">${escE(f.note||'')}</textarea></div>`;
 return `<div class="ef-fx-row"><div class="ef-grid">${html}<div><button class="small danger ef-high-contrast" onclick="EF.fxRemove(${i})">Удалить свойство</button></div></div></div>`;
}
let working=null;
function drawDialog(){
 let root=document.getElementById('ef-dialog');if(!root){root=document.createElement('div');root.id='ef-dialog';root.className='ef-cover';root.addEventListener('click',e=>{if(e.target===root)EF.close()});document.body.append(root)}
 const w=working,standard=w.presetId&&w.presetId!=='custom',preset=getPreset(w.presetId),cond=[['always','Пока включено'],['unarmored','Без надетого доспеха'],['armored','В доспехах'],['shield','Со щитом'],['nonmagical','Только немагическое оружие'],['targetCannotSee','Если цель не видит вас']];
 root.innerHTML=`<div class="ef-dialog" role="dialog" aria-modal="true" aria-label="Редактор эффекта"><div class="ef-dialog-title"><h2>${w.id&&data().activeEffects.some(e=>e.id===w.id)?'Изменить':'Добавить'} эффект</h2><button onclick="EF.close()">Закрыть ×</button></div>
 <div class="ef-grid"><div class="ef-full"><label>Готовое заклинание или авторский эффект</label><select onchange="EF.preset(this.value)">${lineOptions(EFFECT_PRESETS.map(p=>[p.id,p.name]),w.presetId||'custom')}</select></div>
 ${standard?`<div class="ef-full ef-presettitle"><strong>${escE(preset?.name||w.name)}</strong> <small>Параметры заклинания подставлены автоматически.</small></div>`:`<div><label>Название авторского эффекта</label><input value="${escE(w.name)}" onchange="EF.prop('name',this.value)"></div>`}
 
 ${standard?'':`<div><label>Условие действия</label><select onchange="EF.prop('condition',this.value)">${lineOptions(cond,w.condition||'always')}</select></div>`}
 <div class="ef-full"><label>Авторское описание / обстоятельства</label><textarea onchange="EF.prop('notes',this.value)">${escE(w.notes||'')}</textarea></div></div>
 <h3>Свойства</h3>${standard?(w.fx||[]).map((f,i)=>`<div class="ef-presettitle"><strong>${escE(describeFx(f))}</strong><label>Авторское примечание (не влияет на расчёты)<textarea onchange="EF.fx(${i},'note',this.value)">${escE(f.note||'')}</textarea></label></div>`).join(''):(w.fx||[]).map(editorFxRow).join('')}${standard?'':`<button class="small" onclick="EF.fxAdd()">+ Добавить свойство</button>`}
 <div class="buttons ef-dialog-actions"><button class="primary" onclick="EF.commit()">Сохранить эффект</button><button onclick="EF.close()">Отмена</button></div></div>`;
}

function createFromPreset(id){let p=getPreset(id)||getPreset('custom');return {id:eid(),presetId:p.id,name:p.name,origin:p.id==='custom'?'Авторский эффект':'Заклинание: '+p.name,target:'self',notes:p.id==='custom'?'':(p.notes||''),condition:'always',concentration:!!p.concentration,weaponId:'all',enabled:true,fx:JSON.parse(JSON.stringify(p.fx||[]))}}
function efTargetText(t){return t==='auraBuff'||t==='ally'?'Аура усиления — союзники':t==='auraDebuff'||t==='enemy'?'Аура ослабления — противники':'На себя'}
function efRemoveButton(e){const id=encodeURIComponent(String(e.id||''));return `<button type="button" class="small danger ef-high-contrast" onclick="EF.removeId(decodeURIComponent('${id}'))">Снять</button>`}
function efManagePanel(x){const effects=(x.activeEffects||[]).filter(e=>e&&e.enabled!==false);return `<section class="ef-managed"><h3>Наложенные заклинания и авторские эффекты</h3><p class="muted-sm">Здесь можно снять каждый наложенный эффект целиком. Постоянные расовые и классовые особенности не удаляются; эффекты предметов отключаются снятием экипировки или настройки.</p>${effects.length?effects.map(e=>`<div class="ef-manage-row"><div><strong>${escE(e.name||'Без названия')}</strong><small>${escE(e.origin||'Авторский эффект')}</small><div class="ef-manage-details">${escE((e.fx||[]).map(f=>efPropertyDescription(e,f)+' — '+efPropertyAudience(e,f)).join('; ')||e.notes||'Без механических свойств')}</div></div><div class="ef-manage-buttons"><button type="button" class="small" onclick="EF.editId(decodeURIComponent('${encodeURIComponent(String(e.id||''))}'))">Изменить</button>${efRemoveButton(e)}</div></div>`).join(''):'<p class="muted-sm">Нет наложенных эффектов.</p>'}</section>`}
function summary(x){let f=activeFx(x);return {ac:uCombat(x).ac,initiative:uCombat(x).initiative,speed:speedTotal(x),hpMax:hpMaxTotal(x),sources:f};}
const EF_GROUPS=[['ac','Защита и КД'],['initiative','Инициатива'],['attack','Попадание и атаки'],['damage','Урон'],['speed','Передвижение'],['ability','Характеристики и максимум HP'],['save','Спасброски и проверки'],['resistance','Сопротивления'],['advantage','Преимущества и помехи'],['other','Другие способности']];
function efCategories(f){let t=f?.type||'';if(['ac','acBase','acMin'].includes(t))return ['ac'];if(t==='initiative')return ['initiative'];if(t==='attack')return ['attack'];if(['damageDice','damageFlat','areaDamageDice','areaDamageFlat'].includes(t))return ['damage'];if(['speed','speedMult'].includes(t))return ['speed'];if(['ability','setAbility','hpMax'].includes(t))return ['ability'];if(['save','checks'].includes(t))return ['save'];if(t==='resistance')return ['resistance'];if(['advantage','disadvantage'].includes(t))return ['advantage'];return ['other']}
function efDisplayNote(x,key,local=''){return String(Object.prototype.hasOwnProperty.call(x.effectAnnotations||{},key)?x.effectAnnotations[key]:(local||''))}
function efGroupCard(x,entry){let note=efDisplayNote(x,entry.key,entry.note),off=entry.active===false;return `<article class="ef-group-entry ${off?'ef-off':''}"><div class="ef-group-head"><div><b>${escE(entry.name)}</b><small>Источник: ${escE(entry.source)}</small></div><button class="small ef-note-btn" onclick="EF.annotate('${escE(entry.key)}')" title="Добавить или изменить авторское примечание">✎ Примечание</button></div><div class="ef-group-detail">${escE(entry.detail)}</div>${note?`<p class="ef-author-note">✎ ${escE(note)}</p>`:''}${entry.active===false?'<small>Сейчас не действует</small>':''}${entry.actions||''}</article>`}
function efGroupsView(x){
 const entries=[], add=(ent,fx)=>entries.push({...ent,categories:efCategories(fx)});
 const show=(name,source,fx,key,active=true,note='',actions='')=>{if(!fx||fx.type==='description'||fx.type==='note'&&!String(fx.text||'').trim())return;add({name,source,detail:fx.displayDescription||describeFx(fx),key,active,note,actions},fx)};
 // Show only actual, measurable bonuses from the chosen race, not filler entries.
 if(x.race&&typeof vLegalRaceBonuses==='function'){
  const vals=vLegalRaceBonuses(x);
  vals.forEach((v,i)=>{if(v)show('Расовая прибавка: '+AB[i],`Раса: ${x.race}`,{type:'ability',amount:v,ability:i},'race:'+x.race+':'+i)});
 }
 if(typeof uHasChoice==='function'&&uHasChoice(x,'Оборона')&&(x.uArmor||'none')!=='none')show('Боевой стиль: Оборона','Классовый боевой стиль',{type:'ac',amount:1},'class:defense');
 if(typeof uHasChoice==='function'){
  if(uHasChoice(x,'Стрельба'))show('Боевой стиль: Стрельба','Класс / черта',{type:'attack',amount:2,context:'ranged'},'style:archery');
  if(uHasChoice(x,'Дуэлянт'))show('Боевой стиль: Дуэлянт','Класс / черта',{type:'damageFlat',amount:2,context:'melee',damageType:'дополнительный урон'},'style:dueling');
  if(uHasChoice(x,'Метательное оружие'))show('Боевой стиль: Метательное оружие','Класс / черта',{type:'damageFlat',amount:2,context:'thrown',damageType:'дополнительный урон'},'style:thrown');
 }
 const fighterLevel=typeof getClassLevel==='function'?getClassLevel(x,'Воин'):0;
 if(typeof getClassLevel==='function'){
  if(getClassLevel(x,'Бард')>=2)show('Универсальная компетентность','Класс: Бард',{type:'checks',amount:Math.floor(prof(x.level)/2),context:'check',note:'Только проверки без бонуса мастерства; включая инициативу.'},'class:jack');
  if(getClassLevel(x,'Следопыт')>=3&&/Сумрачный охотник/i.test(x.subByClass?.['Следопыт']||''))show('Ужасный засадник','Подкласс: Сумрачный охотник',{type:'initiative',amount:mod(uEffective(x)[4])},'sub:gloom');
  if(getClassLevel(x,'Волшебник')>=2&&/Военная магия/i.test(x.subByClass?.['Волшебник']||''))show('Тактическая смекалка','Подкласс: Военная магия',{type:'initiative',amount:mod(uEffective(x)[3])},'sub:warwizard');
 }
 if(/тифлинг/i.test(x.race||''))show('Адское сопротивление','Раса: '+x.race,{type:'resistance',damageType:'огнём'},'race:fire');
 if(/дварф/i.test(x.race||''))show('Дварфская устойчивость','Раса: '+x.race,{type:'resistance',damageType:'ядом'},'race:poison');
 if(/аасимар/i.test(x.race||'')){
  show('Небесное сопротивление','Раса: '+x.race,{type:'resistance',damageType:'излучением'},'race:radiant');
  show('Небесное сопротивление','Раса: '+x.race,{type:'resistance',damageType:'некротической энергией'},'race:necrotic');
 }

 if(typeof uFeatNames==='function'){
  const feats=uFeatNames(x)||[];
  if(feats.includes('Бдительный'))show('Бдительный','Черта',{type:'initiative',amount:5},'feat:alert');
  if(feats.includes('Мобильный'))show('Мобильный','Черта',{type:'speed',amount:10},'feat:mobile');if(feats.includes('Крепкий'))show('Крепкий','Черта',{type:'hpMax',amount:2*x.level},'feat:tough');
 }
 // Item effects are only active while equipped and, when required, attuned.
 for(const item of (x.magicItems||[])){
  if(!item.equipped||(item.attunementRequired&&!item.attuned))continue;
  (item.effects||[]).forEach((f,i)=>show(item.name,'Магический предмет',{...f,ability:f.ability??f.stat},'item:'+item.id+':'+i,true,f.note));
 }
 (x.activeEffects||[]).forEach((e,i)=>{
  if(e.enabled===false) return;
  let fs=(e.fx||[]);
  fs.forEach((f,j)=>{
   const target=efPropertyTarget(e,f);
   const audience=efPropertyAudience(e,f);
   show(e.name,e.origin||'Авторский эффект',{...f,displayDescription:efPropertyDescription(e,f)},'spell:'+e.id+':'+j,true,f.note||e.notes,`<div class="ef-audience">${escE(audience)}${efIsAura(target)?' · не изменяет характеристики владельца чарника':''}${['areaDamageDice','areaDamageFlat'].includes(f.type)?' · отдельный урон, не бонус к оружию':''}</div>`);
  });
 });
 const blocks=EF_GROUPS.map(([cat,label])=>{let matched=entries.filter(e=>e.categories.includes(cat));return matched.length?`<section class="ef-group"><h3>${escE(label)} <small>(${matched.length})</small></h3><div class="ef-group-list">${matched.map(e=>efGroupCard(x,e)).join('')}</div></section>`:''}).filter(Boolean);
 return `<h3>Эффекты по свойствам</h3><p class="muted-sm">Только действующие свойства с конкретными значениями и условиями. Примечания не меняют расчёты.</p><div class="ef-groups">${blocks.join('')||'<p class="muted-sm">Нет действующих числовых эффектов.</p>'}</div>`;
}


function effectPanel(x){let ledger=sourceLedger(x),warnings=issues(x),a=rollFlags(x,'attack'),s=rollFlags(x,'save'),checks=rollFlags(x,'check'),combat=summary(x);return `<section class="panel span12 ef-panel"><h2>✧ Действующие эффекты</h2><p class="muted-sm">Постоянные источники формируются из расы, классов, черт и экипировки. Заклинания и авторские эффекты можно добавить вручную. Все кости — настоящие; таймеров и счётчиков раундов нет.</p><div class="ef-actions"><button class="primary" onclick="EF.add()">+ Добавить заклинание или эффект</button><button onclick="EF.setSave()">Сохранить набор</button><button onclick="EF.manualCheck()">Проверить совместимость</button></div><div class="ef-summary"><span>КД <strong>${combat.ac}</strong></span><span>Инициатива <strong>${signed(combat.initiative)}</strong></span><span>Скорость <strong>${combat.speed} фт.</strong></span><span>Макс. HP <strong>${combat.hpMax}</strong></span></div>${warnings.length?`<div class="ef-warnings"><b>Проверьте совместимость</b>${warnings.map(w=>`<p>⚠ ${escE(w)}</p>`).join('')}</div>`:''}
 ${efManagePanel(x)}
 ${efGroupsView(x)}
 <h3>Сохранённые наборы эффектов</h3>${(x.effectSets||[]).map((s,i)=>`<div class="ef-set"><span><b>${escE(s.name)}</b><small>${(s.entries||[]).length} эффектов</small></span><button class="small" onclick="EF.setLoad(${i})">Применить</button><button class="small danger" onclick="EF.setRemove(${i})">×</button></div>`).join('')||'<p class="muted-sm">Сохраните часто используемый набор усилений.</p>'}
</section>`}
function refresh(){save();render();}
// V45 movement calculation, available for tests and source inspection.
window.__v45SpeedTotal=speedTotal;window.__v45SpeedParts=speedParts;
const prevSidebar=tabSidebar;
tabSidebar=function(x){prevSidebar(x);let summarybox=document.querySelector('#quick-sidebar');if(!summarybox)return;let stats=summarybox.querySelectorAll('.s-stat');for(let t of stats){if(t.textContent.includes('Скорость')){let b=t.querySelector('b');if(b)b.textContent=speedTotal(x)+' фт.';}if(t.textContent.includes('Хиты')&&activeFx(x).some(e=>e.type==='hpMax')){let b=t.querySelector('b');if(b)b.textContent=(x.hp??0)+'/'+hpMaxTotal(x)}}};

registerRenderStep(function(next){data();next();let nav=document.querySelector('#tab-nav'),grid=document.querySelector('#sheet .grid');if(!nav||!grid)return;
 if(!TAB_ITEMS.some(t=>t.key==='effects'))TAB_ITEMS.splice(3,0,{key:'effects',label:'✺ Эффекты',name:'Действующие эффекты',desc:'Постоянные источники, заклинания, усиления и ослабления'});
 if(!nav.querySelector('[data-tab="effects"]')){let b=document.createElement('button');b.type='button';b.dataset.tab='effects';b.textContent='✺ Эффекты';b.onclick=()=>tabSwitch('effects');let after=nav.querySelector('[data-tab="combat"]');after?.after(b)}
 if(!grid.querySelector('.tab-page[data-tab="effects"]')){let page=document.createElement('div');page.className='tab-page';page.dataset.tab='effects';page.setAttribute('role','tabpanel');page.setAttribute('aria-label','Действующие эффекты');grid.append(page)}
 grid.querySelector('.tab-page[data-tab="effects"]').innerHTML=effectPanel(c());
 let battle=grid.querySelector('.tab-page[data-tab="combat"]');if(battle){let current=battle.querySelector('#ef-combat-summary');if(current)current.remove();let q=summary(c());let markup=`<section class="panel span12" id="ef-combat-summary"><h2>Итоговые эффекты в бою</h2><p>КД <b>${q.ac}</b> · Инициатива <b>${signed(q.initiative)}</b> · Скорость <b>${q.speed} футов</b></p><p class="muted-sm">Все источники бонусов и выбор заклинаний находятся во вкладке «Действующие эффекты».</p>${q.sources.filter(f=>['ac','initiative','speed','attack','damageDice','damageFlat','hpMax'].includes(f.type)).map(f=>`<div class="ef-combat-source">${escE(f.source)}: ${escE(describeFx(f))}</div>`).join('')}</section>`;battle.insertAdjacentHTML('afterbegin',markup)}
 tabSidebar(c());tabSwitch(tabSelected);
});
window.EF={
 annotate(key){const x=data();if(!x.effectAnnotations||typeof x.effectAnnotations!=='object')x.effectAnnotations={};const old=x.effectAnnotations[key]||'';let value=prompt('Авторское примечание (не влияет на механические расчёты):',old);if(value===null)return;value=String(value).slice(0,2000).trim();if(value)x.effectAnnotations[key]=value;else delete x.effectAnnotations[key];save();render()},
 add(){working=createFromPreset('custom');drawDialog()},edit(i){working=JSON.parse(JSON.stringify(data().activeEffects[i]));drawDialog()},close(){document.getElementById('ef-dialog')?.remove();working=null},
 preset(id){let old=working;working=createFromPreset(id);working.id=old.id;drawDialog()},prop(k,v){working[k]=v},fx(i,k,v){if(!working.fx[i])return;const f=working.fx[i];if(k==='type'){working.fx[i]={type:v,amount:1,context:['attack','damageDice','damageFlat'].includes(v)?'all':'check',ability:0,diceCount:1,diceSides:6,damageType:'огнём',target:efPropertyTarget(working,f),radiusFeet:efRadius(working,f),note:f.note||''};}else if(k==='target'){f.target=v;if(efIsAura(v))f.radiusFeet=efRadius(working,f);if(v==='auraDebuff'&&f.type==='damageDice')f.type='areaDamageDice';if(v==='auraDebuff'&&f.type==='damageFlat')f.type='areaDamageFlat';}else if(k==='radiusFeet'){f.radiusFeet=Math.max(1,Math.min(10000,Math.round(Number(v)||10)));}else{f[k]=['amount','ability','diceCount','diceSides'].includes(k)?+v:v;}drawDialog()},fxAdd(){working.fx.push({type:'ac',amount:1,target:'self',note:''});drawDialog()},fxRemove(i){working.fx.splice(i,1);drawDialog()},
 commit(){let x=data();if(!String(working.name||'').trim()){alert('Введите название эффекта.');return}if(uniqueSpell(x,working.presetId,working.id)){alert('Это заклинание уже активно. Повторные одинаковые эффекты не складываются. Сначала снимите или отключите прежний.');return}if(!Array.isArray(working.fx))working.fx=[];if(working.presetId==='custom'){for(const f of working.fx){f.target=efPropertyTarget(working,f);if(efIsAura(f.target))f.radiusFeet=efRadius(working,f);else delete f.radiusFeet;}working.target='self';delete working.radiusFeet;}if(working.presetId!=='custom')working.name=getPreset(working.presetId)?.name||working.name;working.origin=working.presetId==='custom'?'Авторский эффект':'Заклинание: '+working.name;const pos=x.activeEffects.findIndex(e=>e.id===working.id);if(pos<0)x.activeEffects.push(working);else x.activeEffects[pos]=working;working=null;document.getElementById('ef-dialog')?.remove();refresh()},
 editId(id){const i=data().activeEffects.findIndex(e=>String(e.id)===String(id));if(i>=0)this.edit(i)},removeId(id){const x=data();const i=x.activeEffects.findIndex(e=>String(e.id)===String(id));if(i<0)return; x.activeEffects.splice(i,1);refresh()},remove(i){const e=data().activeEffects[i];if(e)this.removeId(e.id)},toggle(i,v){let x=data(),e=x.activeEffects[i];if(!e)return;if(v&&uniqueSpell(x,e.presetId,e.id)){alert('Эффект того же заклинания уже активен.');render();return}e.enabled=!!v;refresh()},
 setSave(){let x=data(),selected=x.activeEffects.filter(e=>e.enabled!==false);if(!selected.length){alert('Сначала добавьте хотя бы один активный эффект.');return}let name=prompt('Название набора эффектов:');if(!String(name||'').trim())return;x.effectSets.push({id:eid(),name:name.trim(),entries:JSON.parse(JSON.stringify(selected))});refresh()},
 setLoad(i){let x=data(),s=x.effectSets[i];if(!s)return;let candidates=s.entries.filter(e=>!uniqueSpell(x,e.presetId));if(!candidates.length){alert('Все эффекты набора уже действуют или несовместимы.');return}if(!confirm(`Добавить ${candidates.length} эффект(ов) из набора «${s.name}»? Проверьте ячейки магии, заряды и ресурсы вручную; чарник не тратит их автоматически.`))return;for(let t of candidates){let old=x.activeEffects.find(e=>e.presetId===t.presetId&&e.presetId!=='custom'&&e.enabled===false);if(old){old.enabled=true;continue}let e=JSON.parse(JSON.stringify(t));e.id=eid();e.enabled=true;x.activeEffects.push(e)}refresh()},
 setRemove(i){if(confirm('Удалить сохранённый набор?')){data().effectSets.splice(i,1);refresh()}},manualCheck(){let w=issues(data());alert(w.length?w.join('\n\n'):'Обнаруженных конфликтов среди проверяемых правил нет. Ситуативные условия всё равно проверяет игрок.')}
};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&working)EF.close()});
render();
})();

