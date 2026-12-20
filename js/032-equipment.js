
/* Magical equipment, weapons, consumables & wallet. D&D 5e 2014; manual dice. */
(function(){
'use strict';
const KINDS=[['ring','Кольцо'],['amulet','Амулет'],['cloak','Плащ'],['weapon','Оружие'],['armor','Доспех'],['shield','Щит'],['wand','Жезл'],['staff','Посох'],['wonder','Чудесный предмет'],['other','Прочее']];
const RARITIES=[['common','Обычный'],['uncommon','Необычный'],['rare','Редкий'],['veryrare','Очень редкий'],['legendary','Легендарный'],['artifact','Артефакт']];
const EFFECTS=[['ac','Бонус к КД'],['initiative','Бонус к инициативе'],['speed','Бонус к скорости (футы)'],['ability','Прибавка к характеристике'],['setAbility','Установить значение характеристики'],['save','Бонус ко всем спасброскам'],['attack','Бонус к попаданию'],['damageFlat','Добавочный фиксированный урон'],['damageDice','Добавочные кубики урона'],['resistance','Сопротивление урону'],['description','Особое свойство (описание)']];
const STATS=['Сила','Ловкость','Телосложение','Интеллект','Мудрость','Харизма'];
const DAMAGE=['огнём','холодом','электричеством','кислотой','ядом','излучением','некротической энергией','психической энергией','силовым полем','громом','рубящий','колющий','дробящий'];
const SCOPE=[['any','Все подходящие атаки'],['melee','Рукопашные атаки'],['ranged','Дальнобойные атаки'],['meleeWeapon','Рукопашные атаки оружием'],['rangedWeapon','Атаки дальнобойным оружием'],['thrown','Метательные атаки']];
const TRIGGERS=[['hit','При каждом попадании'],['turn','Один раз в ход (вручную)'],['crit','Только при критическом попадании']];
const POTIONS=[['basic','Зелье лечения','2к4 + 2',2,4,2],['greater','Большое зелье лечения','4к4 + 4',4,4,4],['superior','Отличное зелье лечения','8к4 + 8',8,4,8],['supreme','Высшее зелье лечения','10к4 + 20',10,4,20]];
const AMMO_DEFAULT=['Стрелы','Арбалетные болты','Дротики','Метательные иглы'];
const int=(v,min=0,max=999999)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))?Math.trunc(Number(v)):min));
const signed=n=>n>=0?'+'+n:String(n);
const htmlEsc=s=>esc(String(s??''));
const choices=(choices,v)=>choices.map(([id,label])=>`<option value="${htmlEsc(id)}" ${String(v)===String(id)?'selected':''}>${htmlEsc(label)}</option>`).join('');
function id(){return 'm'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function normalize(x){
 if(!Array.isArray(x.magicItems))x.magicItems=[];
 if(!Array.isArray(x.savedWeapons))x.savedWeapons=[];
 if(!x.wallet||typeof x.wallet!=='object'){x.wallet={cp:0,sp:0,gp:int(x.gold||0)};}
 if(!x.consumables||typeof x.consumables!=='object')x.consumables={};
 if(!x.consumables.potions){x.consumables.potions={basic:int(x.potions||0),greater:0,superior:0,supreme:0};}
 if(!Array.isArray(x.consumables.ammo))x.consumables.ammo=AMMO_DEFAULT.map(n=>({id:id(),name:n,count:0}));
 if(!Array.isArray(x.consumables.other))x.consumables.other=[];
 // Legacy gold and potion counters are migrated only once; never additive after migration.
}
function items(x){return Array.isArray(x.magicItems)?x.magicItems:[]}
function active(item){return !!item.equipped && (!item.attunementRequired||!!item.attuned)}
function effects(x,type){return items(x).filter(active).flatMap(it=>(it.effects||[]).filter(e=>e.type===type).map(e=>({...e,source:it.name,itemId:it.id})));}
function attuneMax(x){const n=typeof getClassLevel==='function'?getClassLevel(x,'Изобретатель'):0;return n>=18?6:n>=14?5:n>=10?4:3}
function attuned(x){return items(x).filter(i=>i.attunementRequired&&i.attuned).length}
function strip(v){return String(v||'').trim()}
function validItem(item){return item && item.id && item.name}
function effectAmount(e){return Math.max(-1000,Math.min(1000,Number(e.amount)||0))}
function effectLabel(e){const name=EFFECTS.find(t=>t[0]===e.type)?.[1]||e.type;
 if(e.type==='damageDice')return `${e.diceCount||1}к${e.diceSides||4} ${e.damageType||'дополнительный урон'} · ${SCOPE.find(x=>x[0]===e.scope)?.[1]||'все атаки'} · ${TRIGGERS.find(x=>x[0]===e.trigger)?.[1]||'при попадании'}`;
 if(e.type==='damageFlat')return `${signed(effectAmount(e))} ${e.damageType||'урона'} · ${SCOPE.find(x=>x[0]===e.scope)?.[1]||'все атаки'}`;
 if(e.type==='ability'||e.type==='setAbility')return `${name}: ${STATS[int(e.stat,0,5)]} ${e.type==='ability'?signed(effectAmount(e)):int(e.amount,1,30)}`;
 if(e.type==='resistance')return `${name}: ${e.damageType||'огонь'}`;
 if(e.type==='description')return e.text||'Особый эффект (применяется вручную)';
 return `${name}: ${signed(effectAmount(e))}`;
}
let renderInProgress=false;
const oldEffective=uEffective;
uEffective=function(x){const s=[...oldEffective(x)];for(const e of effects(x,'ability'))s[int(e.stat,0,5)]+=effectAmount(e);
 for(const e of effects(x,'setAbility')){const i=int(e.stat,0,5),value=int(e.amount,1,30);s[i]=Math.max(s[i],value)}return s;};
const oldCombat=uCombat;
uCombat=function(x){let virtual=x;const current=items(x).filter(active);
 const arm=current.find(it=>it.kind==='armor'&&it.armorBase&&it.armorBase!=='none'&&vArmorValid(x,it.armorBase));
 const shield=current.find(it=>it.kind==='shield');
 if(arm||shield){virtual={...x};if(arm){virtual.uArmor=arm.armorBase;virtual.uArmorMagic=int(arm.magicBonus,0,3)}if(shield){virtual.uShield=true;virtual.uShieldMagic=int(shield.magicBonus,0,3)}}
 const b=oldCombat(virtual);let acSources=effects(x,'ac'),initiativeSources=effects(x,'initiative');
 b.ac+=acSources.reduce((n,e)=>n+effectAmount(e),0);b.initiative+=initiativeSources.reduce((n,e)=>n+effectAmount(e),0);
 b.note=[b.note,arm?`Доспех из инвентаря: ${arm.name}`:'',shield?`Щит из инвентаря: ${shield.name}`:'',...acSources.map(e=>`${e.source} ${signed(effectAmount(e))} КД`)].filter(Boolean).join('; ');
 return b;
};
const oldWeaponCalc=uWeaponCalc;
function scopeFits(scope,q){if(scope==='melee'||scope==='meleeWeapon')return q.meleeAttack;
 if(scope==='ranged')return q.isRangedAttack;
 if(scope==='rangedWeapon')return q.weaponRanged;
 if(scope==='thrown')return q.thrown;return true;}
function calcAttack(x,configuration,sourceItem){let xx={...x,...configuration},b=oldWeaponCalc(xx),q=vWeaponInfo(xx),lines=[];
 // v27: compute offhand damage from the same contemporary weapon formula as the live editor.
 if(xx.uOffhandWeapon===true||xx.uOffhandWeapon==='true'){
   const live=uWeaponCalc({...xx,uOffhandWeapon:true});
   if(live.offhandEligible){b.attack=live.attack;b.bonus=live.bonus;b.ability=live.ability;
     b.extra=live.extra;b.offhandEligible=true;b.offhandDamageBonus=live.offhandDamageBonus;}
 }

 const flat=effects(x,'damageFlat'),dice=effects(x,'damageDice'),atts=effects(x,'attack');
 for(const e of atts){if(scopeFits(e.scope||'any',q)){b.attack+=effectAmount(e);lines.push({source:e.source,desc:`${signed(effectAmount(e))} к попаданию`})}}
 for(const e of flat){if(scopeFits(e.scope||'any',q))lines.push({source:e.source,desc:`${signed(effectAmount(e))} ${e.damageType||'урона'}`,isDamage:true})}
 for(const e of dice){if(scopeFits(e.scope||'any',q))lines.push({source:e.source,desc:`${int(e.diceCount,1,30)}к${int(e.diceSides,2,100)} ${e.damageType||'дополнительный урон'}${e.trigger==='crit'?' (крит.)':e.trigger==='turn'?' (раз в ход)':''}`,isDamage:true})}
 return window.__effectsAttackAugment ? window.__effectsAttackAugment({...b,lines},x,configuration,sourceItem) : {...b,lines};}
let editor=null;
function openItem(index){normalize(c());const item=Number.isInteger(index)&&items(c())[index];editor=item?JSON.parse(JSON.stringify(item)):{id:id(),name:'',kind:'ring',rarity:'uncommon',description:'',weight:0,cost:0,equipped:false,attunementRequired:false,attuned:false,armorBase:'leather',weaponBase:'dagger',magicBonus:0,maxCharges:0,charges:0,recharge:'manual',rechargeFormula:'',effects:[],spells:[]};drawEditor();}
function dataOptions(arr,v){return choices(arr,v)}
function effectRow(e,i){const val=effectAmount(e),typ=e.type,damage=typ==='damageFlat'||typ==='damageDice';return `<div class="mi-edit-row"><div class="mi-row-head"><strong>Эффект ${i+1}</strong><button type="button" class="small danger" onclick="MI.removeEffect(${i})">Удалить</button></div><div class="mi-editor-grid"><div><label>Тип эффекта</label><select onchange="MI.changeEffect(${i},'type',this.value)">${dataOptions(EFFECTS,typ)}</select></div>
 ${['ac','initiative','speed','ability','setAbility','save','attack','damageFlat'].includes(typ)?`<div><label>${typ==='setAbility'?'Установить значение':'Величина'}</label><input type="number" value="${val}" onchange="MI.changeEffect(${i},'amount',this.value)"></div>`:''}
 ${['ability','setAbility'].includes(typ)?`<div><label>Характеристика</label><select onchange="MI.changeEffect(${i},'stat',this.value)">${dataOptions(STATS.map((s,j)=>[String(j),s]),String(e.stat??0))}</select></div>`:''}
 ${damage?`<div><label>Применяется к</label><select onchange="MI.changeEffect(${i},'scope',this.value)">${dataOptions(SCOPE,e.scope||'any')}</select></div><div><label>Тип урона</label><select onchange="MI.changeEffect(${i},'damageType',this.value)">${dataOptions(DAMAGE.map(s=>[s,s]),e.damageType||DAMAGE[0])}</select></div>`:''}
 ${typ==='damageDice'?`<div><label>Количество кубиков</label><input type="number" min="1" max="30" value="${int(e.diceCount,1,30)}" onchange="MI.changeEffect(${i},'diceCount',this.value)"></div><div><label>Грани кубика</label><select onchange="MI.changeEffect(${i},'diceSides',this.value)">${dataOptions([4,6,8,10,12,20].map(n=>[String(n),'к'+n]),String(e.diceSides||4))}</select></div><div><label>Когда срабатывает</label><select onchange="MI.changeEffect(${i},'trigger',this.value)">${dataOptions(TRIGGERS,e.trigger||'hit')}</select></div>`:''}
 ${typ==='resistance'?`<div><label>Сопротивление</label><select onchange="MI.changeEffect(${i},'damageType',this.value)">${dataOptions(DAMAGE.map(s=>[s,s]),e.damageType||DAMAGE[0])}</select></div>`:''}
 ${typ==='description'?`<div class="mi-wide"><label>Особое свойство</label><textarea onchange="MI.changeEffect(${i},'text',this.value)">${htmlEsc(e.text||'')}</textarea></div>`:''}
 <div class="mi-wide"><label>Авторское примечание к этому эффекту (не влияет на расчёты)</label><textarea placeholder="Например: действует только на нежить" onchange="MI.changeEffect(${i},'note',this.value)">${htmlEsc(e.note||'')}</textarea></div>
 </div></div>`;}
function spellRow(s,i){return `<div class="mi-edit-row"><div class="mi-row-head"><strong>Заклинание ${i+1}</strong><button type="button" class="small danger" onclick="MI.removeSpell(${i})">Удалить</button></div><div class="mi-editor-grid"><div><label>Название</label><input value="${htmlEsc(s.name||'')}" onchange="MI.changeSpell(${i},'name',this.value)" list="mi-known-spells"></div><div><label>Круг</label><input type="number" min="0" max="9" value="${int(s.level,0,9)}" onchange="MI.changeSpell(${i},'level',this.value)"></div><div><label>Стоимость в зарядах</label><input type="number" min="0" max="99" value="${int(s.cost,0,99)}" onchange="MI.changeSpell(${i},'cost',this.value)"></div><div class="mi-wide"><label>Примечание / уровень наложения</label><input value="${htmlEsc(s.note||'')}" onchange="MI.changeSpell(${i},'note',this.value)"></div></div></div>`;}
function spellNames(){try {return [...new Set(Object.values(SPELLS).flat().map(v=>Array.isArray(v)?v[0]:null).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru')).map(n=>`<option value="${htmlEsc(n)}"></option>`).join('')}catch(e){return ''}}
function drawEditor(){if(!editor)return;let overlay=document.getElementById('mi-editor-overlay');if(!overlay){overlay=document.createElement('div');overlay.id='mi-editor-overlay';overlay.className='mi-modal-cover';overlay.addEventListener('click',e=>{if(e.target===overlay)closeEditor()});document.body.append(overlay)}
 overlay.innerHTML=`<article class="mi-modal" role="dialog" aria-modal="true" aria-label="Редактор магического предмета"><header class="mi-modal-head"><h2>✦ ${items(c()).some(it=>it.id===editor.id)?'Редактирование':'Создание'} магического предмета</h2><button onclick="MI.close()">Закрыть ×</button></header><div class="mi-editor-grid"><div class="mi-wide"><label>Название</label><input value="${htmlEsc(editor.name)}" oninput="MI.change('name',this.value)"></div><div><label>Тип</label><select onchange="MI.change('kind',this.value,true)">${dataOptions(KINDS,editor.kind)}</select></div><div><label>Редкость</label><select onchange="MI.change('rarity',this.value)">${dataOptions(RARITIES,editor.rarity)}</select></div><div><label>Вес (фунты)</label><input type="number" min="0" value="${Number(editor.weight)||0}" onchange="MI.change('weight',this.value)"></div><div><label>Стоимость (зм)</label><input type="number" min="0" value="${Number(editor.cost)||0}" onchange="MI.change('cost',this.value)"></div><div class="mi-wide"><label>Описание / авторские правила</label><textarea oninput="MI.change('description',this.value)">${htmlEsc(editor.description)}</textarea></div>
 <label class="mi-toggle"><input type="checkbox" ${editor.equipped?'checked':''} onchange="MI.change('equipped',this.checked)">Экипирован / используется</label><label class="mi-toggle"><input type="checkbox" ${editor.attunementRequired?'checked':''} onchange="MI.change('attunementRequired',this.checked)">Требует настройки</label>
 ${editor.kind==='weapon'?`<div><label>Базовое оружие</label><select onchange="MI.change('weaponBase',this.value)">${dataOptions(U_WEAPONS.filter(w=>w[0]!=='none').map(w=>[w[0],w[1]]),editor.weaponBase)}</select></div>`:''}
 ${editor.kind==='armor'?`<div><label>Базовый доспех</label><select onchange="MI.change('armorBase',this.value)">${dataOptions(U_ARMOR.filter(w=>w[0]!=='none').map(w=>[w[0],w[1]]),editor.armorBase)}</select></div>`:''}
 ${['weapon','armor','shield'].includes(editor.kind)?`<div><label>Зачарование (+к атакам/урону или КД)</label><select onchange="MI.change('magicBonus',this.value)">${dataOptions([0,1,2,3].map(n=>[String(n),n?'+'+n:'Обычный']),String(editor.magicBonus||0))}</select></div>`:''}
 </div><h3>Магические свойства</h3><p class="muted-sm">Бонусы и дополнительный урон действуют только от активного предмета. Кубики бросаются физически; эффекты «раз в ход» и «при критическом попадании» игрок отмечает вручную.</p>${(editor.effects||[]).map(effectRow).join('')}<button class="small" onclick="MI.addEffect()">+ Добавить эффект</button>
 <h3>Заряды и хранимые заклинания</h3><div class="mi-editor-grid"><div><label>Максимум зарядов</label><input type="number" min="0" value="${int(editor.maxCharges)}" onchange="MI.change('maxCharges',this.value)"></div><div><label>Текущие заряды</label><input type="number" min="0" value="${int(editor.charges)}" onchange="MI.change('charges',this.value)"></div><div><label>Восстановление</label><select onchange="MI.change('recharge',this.value)">${dataOptions([['manual','Вручную'],['dawn','На рассвете (отметка вручную)'],['longRest','После продолжительного отдыха (вручную)'],['roll','По физическому броску']],editor.recharge||'manual')}</select></div><div><label>Формула восстановления (описание)</label><input value="${htmlEsc(editor.rechargeFormula||'')}" placeholder="например, 1к6+1" onchange="MI.change('rechargeFormula',this.value)"></div></div>${(editor.spells||[]).map(spellRow).join('')}<button class="small" onclick="MI.addSpell()">+ Добавить заклинание</button><datalist id="mi-known-spells">${spellNames()}</datalist>
 <div class="mi-modal-actions"><button class="primary" onclick="MI.commit()">Сохранить предмет</button><button onclick="MI.close()">Отмена</button></div></article>`;
}
function closeEditor(){editor=null;document.getElementById('mi-editor-overlay')?.remove()}
function updateEditor(key,value,redraw){if(!editor)return;editor[key]=value;if(redraw)drawEditor()}
function updateEffect(i,key,value){if(!editor?.effects?.[i])return;editor.effects[i][key]=value;if(key==='type')drawEditor()}
function updateSpell(i,key,value){if(!editor?.spells?.[i])return;editor.spells[i][key]=value}
function commit(){if(!editor)return;editor.name=strip(editor.name);if(!editor.name){alert('Укажите название предмета.');return}
 editor.maxCharges=int(editor.maxCharges);editor.charges=int(editor.charges,0,editor.maxCharges);
 editor.magicBonus=int(editor.magicBonus,0,3);editor.spells=(editor.spells||[]).map(s=>({...s,name:strip(s.name),cost:int(s.cost,0,99),level:int(s.level,0,9)})).filter(s=>s.name);
 if(editor.attunementRequired&&editor.attuned&&!items(c()).some(it=>it.id===editor.id)){if(attuned(c())>=attuneMax(c()))editor.attuned=false}
 if(editor.attunementRequired&&editor.attuned&&attuned(c())>=attuneMax(c())&&!items(c()).some(it=>it.id===editor.id&&it.attuned)){editor.attuned=false}
 if(!editor.attunementRequired)editor.attuned=false;
 let j=items(c()).findIndex(it=>it.id===editor.id);if(j<0)c().magicItems.push(editor);else c().magicItems[j]=editor;
 closeEditor();save();render();}
function toggleEquip(i){const x=c(),item=items(x)[i];if(!item)return;
 if(!item.equipped&&item.kind==='armor'&&!vArmorValid(x,item.armorBase||'none')){alert('Недостаточно Силы для этого доспеха по домашнему правилу Мастера.');return}
 if(!item.equipped&&['armor','shield'].includes(item.kind))items(x).forEach(other=>{if(other!==item&&other.kind===item.kind)other.equipped=false});
 item.equipped=!item.equipped;save();render()}
function toggleAttune(i){const x=c(),item=items(x)[i];if(!item?.attunementRequired)return;
 if(!item.attuned&&attuned(x)>=attuneMax(x)){alert('Все места настройки уже заняты.');return}
 item.attuned=!item.attuned;save();render()}
function deleteItem(i){if(!confirm(`Удалить предмет «${items(c())[i]?.name||''}»?`))return;items(c()).splice(i,1);save();render()}
function spellCast(i,j){let item=items(c())[i],s=item?.spells?.[j];if(!item||!s)return;
 if(!active(item)){alert('Сначала экипируйте предмет и, если требуется, выполните настройку.');return}
 let cost=int(s.cost,0,99);if(cost>int(item.charges)){alert('Недостаточно зарядов.');return}
 if(!confirm(`Применить «${s.name}» и потратить ${cost} зар.? Бросьте необходимые кубики физически.`))return;
 item.charges=int(item.charges)-cost;save();render()}
function replenish(i){const item=items(c())[i];if(!item)return;const amount=prompt(`Сколько зарядов восстановилось у «${item.name}»? Выполните необходимый бросок физическим кубиком.`,String(item.maxCharges-item.charges));if(amount===null)return;
 if(!/^\d+$/.test(amount.trim())){alert('Введите целое неотрицательное количество.');return}
 item.charges=Math.min(int(item.maxCharges),int(item.charges)+int(amount));save();render()}
function changeCharge(i,delta){const item=items(c())[i];if(!item)return;item.charges=int(item.charges+delta,0,int(item.maxCharges));save();render()}
function equipmentDescription(x){let es=effects(x,'resistance');return es.length?`<div class="mi-note"><b>Сопротивления от предметов:</b> ${es.map(e=>htmlEsc(e.damageType)+' ('+htmlEsc(e.source)+')').join(', ')}</div>`:''}
function itemCard(item,i){const isActive=active(item),req=item.attunementRequired,spells=item.spells||[],effectsList=item.effects||[];
 return `<div class="mi-item"><div class="mi-item-header"><div><b>${htmlEsc(item.name)}</b> <small>${htmlEsc(KINDS.find(z=>z[0]===item.kind)?.[1]||'Предмет')} · ${htmlEsc(RARITIES.find(z=>z[0]===item.rarity)?.[1]||'Редкость не задана')}</small></div><span class="mi-status ${isActive?'mi-on':''}">${isActive?'Активен':req&&item.equipped&&!item.attuned?'Нужна настройка':'Неактивен'}</span></div>${item.description?`<p class="muted-sm">${htmlEsc(item.description)}</p>`:''}${effectsList.length?`<div class="mi-effect-list">${effectsList.map(e=>`<div>• ${htmlEsc(effectLabel(e))}${e.note?`<p class="mi-effect-note">✎ ${htmlEsc(e.note)}</p>`:''}</div>`).join('')}</div>`:''}${['weapon','armor','shield'].includes(item.kind)?`<p class="muted-sm">Зачарование: ${item.magicBonus?'+'+int(item.magicBonus,0,3):'без бонуса'}${item.kind==='weapon'?' · '+htmlEsc(U_WEAPONS.find(w=>w[0]===item.weaponBase)?.[1]||'Оружие'):''}</p>`:''}
 ${int(item.maxCharges)>0?`<div class="mi-charges"><b>Заряды: ${int(item.charges)}/${int(item.maxCharges)}</b><button class="small" onclick="MI.charge(${i},-1)" ${int(item.charges)<=0?'disabled':''}>−</button><button class="small" onclick="MI.charge(${i},1)" ${int(item.charges)>=int(item.maxCharges)?'disabled':''}>+</button><button class="small" onclick="MI.replenish(${i})">Восстановить</button></div><p class="muted-sm">Восстановление: ${htmlEsc(({manual:'вручную',dawn:'на рассвете',longRest:'после продолжительного отдыха',roll:'по броску'})[item.recharge]||'вручную')}${item.rechargeFormula?' · '+htmlEsc(item.rechargeFormula):''}</p>`:''}
 ${spells.length?`<div class="mi-spells"><strong>Заклинания предмета</strong>${spells.map((s,j)=>`<div class="mi-spell"><span>${htmlEsc(s.name)} · ${int(s.level,0,9)} круг · ${int(s.cost,0,99)} зар.${s.note?' · '+htmlEsc(s.note):''}</span><button class="small" onclick="MI.cast(${i},${j})" ${!isActive||int(s.cost)>int(item.charges)?'disabled':''}>Применить</button></div>`).join('')}</div>`:''}
 <div class="mi-actions"><button class="small" onclick="MI.equip(${i})">${item.equipped?'Снять':'Экипировать'}</button>${req?`<button class="small" onclick="MI.attune(${i})">${item.attuned?'Прекратить настройку':'Настроить'}</button>`:''}<button class="small" onclick="MI.edit(${i})">Изменить</button><button class="small danger" onclick="MI.remove(${i})">Удалить</button></div></div>`;
}
function magicPanel(x){let used=attuned(x),maximum=attuneMax(x),excess=used>maximum;return `<section class="panel span12" id="miMagicPanel"><h2>✦ Магическое снаряжение</h2><div class="mi-attune"><b>Магическая настройка: ${used} / ${maximum}</b> <span class="muted-sm">${getClassLevel(x,'Изобретатель')>=10?'Увеличено особенностями изобретателя':'По стандартным правилам до 3 предметов'}</span></div><div class="mi-attune-dots">${Array.from({length:maximum},(_,i)=>`<i class="${i<used?'filled':''}"></i>`).join('')}</div>${excess?'<p class="mi-warning">Количество настроенных предметов превышает доступный лимит; прекратите лишние настройки.</p>':''}
 <p class="muted-sm">Предмет можно свободно создать или изменить. Эффекты влияют на расчёты только при активной экипировке и требуемой настройке. Все броски — физическими кубиками.</p><button class="primary" onclick="MI.create()">+ Создать магический предмет</button>${items(x).length?items(x).map(itemCard).join(''):'<p class="muted-sm">Магических предметов пока нет.</p>'}${equipmentDescription(x)}</section>`;}
function walletPanel(x){const w=x.wallet||{cp:0,sp:0,gp:0};return `<section class="panel span12" id="miWalletPanel"><h2>◈ Монеты и обмен</h2><div class="triple">${[['cp','Медные (мм)'],['sp','Серебряные (см)'],['gp','Золотые (зм)']].map(([key,label])=>`<div><label>${label}</label><input type="number" min="0" step="1" value="${int(w[key])}" onchange="MI.walletSet('${key}',this.value)"></div>`).join('')}</div><div class="mi-exchange"><div><label>Из</label><select id="mi-cfrom">${dataOptions([['cp','Медные'],['sp','Серебряные'],['gp','Золотые']],'cp')}</select></div><div><label>В</label><select id="mi-cto">${dataOptions([['cp','Медные'],['sp','Серебряные'],['gp','Золотые']],'sp')}</select></div><div><label>Количество исходных монет</label><input id="mi-cqty" type="number" step="1" min="1" value="10"></div><button class="small" onclick="MI.exchange()">Обменять</button></div><p class="muted-sm">1 зм = 10 см = 100 мм. Обмен возможен, если хватает монет и результат выражается целым количеством монет; общая стоимость не отображается.</p></section>`;}
function potionPanel(x){const p=x.consumables.potions;return `<section class="panel span12" id="miConsumePanel"><h2>♧ Расходники: зелья и боеприпасы</h2><h3>Зелья лечения</h3><div class="mi-consumable-grid">${POTIONS.map(([key,name,formula])=>`<div class="mi-consumable"><div><strong>${name}</strong><small>${formula} HP · броски настоящими кубиками</small></div><div class="mi-count"><button class="small" onclick="MI.potionAdjust('${key}',-1)" ${!p[key]?'disabled':''}>−</button><b>${int(p[key])}</b><button class="small" onclick="MI.potionAdjust('${key}',1)">+</button><button class="small primary" onclick="MI.potionUse('${key}')" ${!p[key]?'disabled':''}>Выпить</button></div></div>`).join('')}</div>
 <h3>Боеприпасы</h3><p class="muted-sm">Боеприпасы вычитаются вручную; магические одноразовые боеприпасы не восстанавливаются автоматически после боя.</p><div class="mi-consumable-grid">${x.consumables.ammo.map((a,i)=>`<div class="mi-consumable"><div><strong>${htmlEsc(a.name)}</strong><small>Осталось: ${int(a.count)}</small></div><div class="mi-count"><button class="small" onclick="MI.ammoAdjust(${i},-1)" ${!a.count?'disabled':''}>−</button><b>${int(a.count)}</b><button class="small" onclick="MI.ammoAdjust(${i},1)">+</button><button class="small" onclick="MI.ammoRename(${i})">Изменить</button><button class="small danger" onclick="MI.ammoDelete(${i})">×</button></div></div>`).join('')}</div><button class="small" onclick="MI.ammoAdd()">+ Добавить боеприпас</button>
 <h3>Прочие расходники</h3>${x.consumables.other.map((o,i)=>`<div class="mi-consumable"><span>${htmlEsc(o.name)} · ${int(o.count)} шт.</span><div class="mi-count"><button class="small" onclick="MI.otherAdjust(${i},-1)" ${!o.count?'disabled':''}>−</button><button class="small" onclick="MI.otherAdjust(${i},1)">+</button><button class="small danger" onclick="MI.otherDelete(${i})">×</button></div></div>`).join('')}<button class="small" onclick="MI.otherAdd()">+ Добавить расходник</button></section>`;}
function usePotion(key){const p=POTIONS.find(a=>a[0]===key);if(!p||!int(c().consumables.potions[key]))return;
 let val=prompt(`Вы выпиваете ${p[1]}. Бросьте ${p[2]} настоящими кубиками.\nВведите только сумму выпавших кубиков (без постоянной прибавки ${p[5]}):`,String(p[3]*2));if(val===null)return;
 if(!/^\d+$/.test(val.trim())){alert('Введите целое значение броска.');return}
 let n=Number(val);if(n<p[3]||n>p[3]*p[4]){alert(`Сумма должна быть от ${p[3]} до ${p[3]*p[4]}.`);return}
 let x=c();x.consumables.potions[key]--;let heal=n+p[5];const effectiveMax=typeof extEffectiveStats==='function'?extEffectiveStats(x).hpMax:Number(x.hpMax)||0;x.hp=Math.min(effectiveMax,Math.max(0,Number(x.hp)||0)+heal);save();render();alert(`Исцеление ${heal} HP, теперь ${x.hp}/${x.hpMax} HP.`)}
function walletSet(key,value){if(!/^\d+$/.test(String(value).trim())){alert('Количество монет должно быть целым неотрицательным.');render();return}normalize(c());c().wallet[key]=int(value);save();render()}
function exchange(){const f=document.getElementById('mi-cfrom')?.value,t=document.getElementById('mi-cto')?.value,s=String(document.getElementById('mi-cqty')?.value||'');if(!f||!t||f===t){alert('Выберите разные виды монет.');return}if(!/^\d+$/.test(s.trim())||+s<=0){alert('Введите положительное целое количество монет.');return}const w=c().wallet,rate={cp:1,sp:10,gp:100},qty=+s,target=qty*rate[f]/rate[t];if(qty>int(w[f])){alert('Недостаточно монет.');return}if(!Number.isSafeInteger(target)){alert('Нельзя обменять на дробную монету; выберите кратное количество.');return}w[f]-=qty;w[t]+=target;save();render()}
function ammoAdjust(i,n){const v=c().consumables.ammo[i];if(!v)return;v.count=int(v.count+n);save();render()}
function otherAdjust(i,n){const v=c().consumables.other[i];if(!v)return;v.count=int(v.count+n);save();render()}
function ammoAdd(){const name=prompt('Название боеприпасов:');if(!strip(name))return;c().consumables.ammo.push({id:id(),name:strip(name),count:0});save();render()}
function otherAdd(){const name=prompt('Название расходника:');if(!strip(name))return;c().consumables.other.push({id:id(),name:strip(name),count:0});save();render()}
function ammoRename(i){let v=c().consumables.ammo[i];if(!v)return;let name=prompt('Название боеприпасов:',v.name);if(!strip(name))return;v.name=strip(name);save();render()}
function weaponStore(){let x=c(),cfg={};for(const key of ['uWeapon','uWeaponMagic','uWeaponMode','uUseDex','uWeaponProficient','uOffhandWeapon','uRaging','uUseSharpshooter','uUseGWM'])cfg[key]=x[key];if(!cfg.uWeapon||cfg.uWeapon==='none'){alert('Сначала выберите оружие.');return}
 let w=U_WEAPONS.find(a=>a[0]===cfg.uWeapon),label=prompt('Название записи оружия:',w?.[1]||'Оружие');if(!strip(label))return;x.savedWeapons.push({id:id(),name:strip(label),...cfg});save();render()}
function weaponDelete(i){c().savedWeapons.splice(i,1);save();render()}
function weaponLoad(i){const x=c(),w=x.savedWeapons[i];if(!w)return;for(const k of ['uWeapon','uWeaponMagic','uWeaponMode','uUseDex','uWeaponProficient','uOffhandWeapon','uRaging','uUseSharpshooter','uUseGWM'])x[k]=k==='uOffhandWeapon'?(w[k]===true||w[k]==='true'):w[k];if(w.uAttackAbility!==undefined)x.uAttackAbility=w.uAttackAbility;else delete x.uAttackAbility;save();render();tabSwitch('combat')}
function attackList(x){let attacks=[];for(const w of x.savedWeapons||[]){let cfg={...w};if(cfg.uOffhandWeapon&&!v31CanOffhand({...x,...cfg}))cfg.uOffhandWeapon=false;let out=calcAttack(x,cfg,null);attacks.push({name:w.name+(Number(w.uWeaponMagic)?' +'+w.uWeaponMagic:''),data:out,idx:attacks.length,record:w})}
 for(const it of items(x).filter(it=>it.kind==='weapon'&&active(it)&&it.weaponBase)){const out=calcAttack(x,{uWeapon:it.weaponBase,uWeaponMagic:int(it.magicBonus,0,3),uWeaponMode:'normal',uUseDex:true,uUseSharpshooter:false,uUseGWM:false,uRaging:false},it);attacks.push({name:it.name,data:out,magic:true})}
 return attacks;}
function v59DefaultSize(x){
  const race=String(x.race||'').toLowerCase();
  if(/^(полурослик|гном|грунг|гоблин|кобольд|автогном|фея|харенгон)(?:$|\s|\()/i.test(race))return 'small';
  if(race.startsWith('вердан'))return Number(x.level||1)<5?'small':'medium';
  return 'medium';
}
function v59ActualSize(x){
  if(window.V61 && typeof window.V61.effectiveSize==='function')return window.V61.effectiveSize(x);
  const value=String(x.v59CombatSize||'auto');
  return ['tiny','small','medium','large'].includes(value)?value:v59DefaultSize(x);
}
function v59RollDetails(x,r){
  const context=(r.data.isRanged||r.data.isThrow||r.data.isThrown)?'ranged':'melee';
  let original={adv:[],dis:[],blocked:false};
  if(typeof window.V59EffectRollFlags==='function')original=window.V59EffectRollFlags(x,context)||original;
  else if(window.V48&&typeof window.V48.rollFlags==='function')original=window.V48.rollFlags(x,context,null,[],[])||original;
  const adv=Array.isArray(original.adv)?original.adv.slice():[];
  const dis=Array.isArray(original.dis)?original.dis.slice():[];
  const size=v59ActualSize(x);
  if((size==='small'||size==='tiny')&&r.data.heavy)dis.push({source:'Размер '+(size==='small'?'Маленький':'Крошечный')+' + тяжёлое оружие'+(window.V61?.modifiers(x).enlarge||window.V61?.modifiers(x).reduce?' ('+window.V61.sizeExplanation(x)+')':'')});
  const blocked=!!original.blocked;
  const outcome=blocked?'Нельзя атаковать':adv.length&&dis.length?'Обычный бросок':adv.length?'Преимущество':dis.length?'Помеха':'Обычный бросок';
  const reasons=[];
  if(adv.length)reasons.push('Преимущество: '+[...new Set(adv.map(v=>v.source||v.name||'эффект'))].join(', '));
  if(dis.length)reasons.push('Помеха: '+[...new Set(dis.map(v=>v.source||v.name||'эффект'))].join(', '));
  if(adv.length&&dis.length)reasons.push('Преимущество и помеха отменяют друг друга');
  if(blocked)reasons.push('Состояние персонажа запрещает атаковать');
  return {outcome,reasons,size,adv,dis,blocked};
}
window.V59=Object.assign(window.V59||{}, {
  setSize(v){const x=c();x.v59CombatSize=['auto','tiny','small','medium','large'].includes(v)?v:'auto';save();render();},
  details:v59RollDetails,
  attackList:attackList,
  defaultSize:v59DefaultSize,
});
function attackTable(x){
  const rows=attackList(x),size=v59ActualSize(x),label={tiny:'Крошечный',small:'Маленький',medium:'Средний',large:'Большой'};
  const stored=String(x.v59CombatSize||'auto');
  const choices=[['auto','Автоматически ('+label[v59DefaultSize(x)]+')'],['tiny','Крошечный'],['small','Маленький'],['medium','Средний'],['large','Большой']];
  const selector='<label class="v59-size-field">Базовый размер (до магических эффектов): <select id="v59-attack-size" onchange="V59.setSize(this.value)">'+choices.map(([v,t])=>'<option value="'+v+'" '+(stored===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+('<span id="v61-effective-size">'+htmlEsc(window.V61?window.V61.sizeExplanation(x):'')+'</span>');
  return `<section class="panel span12" id="miAttackTable"><h2>⚔ Атаки и оружие</h2><p class="muted-sm">В этой таблице показаны бонус атаки и итог броска (помеха, преимущество или обычный). Условия меняются вместе с истощением, состояниями и активными эффектами.</p>${selector}<div class="scroll"><table class="mi-weapon-table"><thead><tr><th>Название</th><th>Атака и условия броска</th><th>Урон</th><th>Тип</th><th>Действия</th></tr></thead><tbody>${rows.map(r=>{
    const flag=v59RollDetails(x,r);
    const style=flag.blocked?'v59-blocked':flag.outcome==='Помеха'?'v59-dis':flag.outcome==='Преимущество'?'v59-adv':'v59-normal';
    const reason=flag.reasons.length?`<span class="v59-roll-reason">${htmlEsc(flag.reasons.join(' · '))}</span>`:'';
    return `<tr><td><b>${htmlEsc(r.name)}</b></td><td><b class="v59-bonus">${signed(r.data.attack)}</b><span class="v59-roll-badge ${style}" title="${htmlEsc(flag.reasons.join(' · ')||'Нет влияющих на атаку эффектов')}">${flag.outcome}</span>${reason}</td><td>${htmlEsc(r.data.dice)} ${signed(r.data.bonus)}${r.data.lines.filter(l=>l.isDamage&&/\d+к\d+/.test(l.desc)).map(l=>' + '+htmlEsc((l.desc.match(/\d+к\d+/)||[])[0])).join('')}${r.data.lines.filter(l=>l.isDamage&&!/\d+к\d+/.test(l.desc)).length?' <span class="mi-symbol">+ фиксированный эффект</span>':''}</td><td>${htmlEsc(r.data.damage)}</td><td>${r.magic?'<span class="muted-sm">Из инвентаря</span>':`<button class="small" onclick="MI.weaponLoad(${r.idx})">Изменить</button> <button class="small danger v59-weapon-delete" aria-label="Удалить ${htmlEsc(r.name)} из списка атак" title="Удалить оружие из списка атак" onclick="MI.weaponDelete(${r.idx})">×</button>`}</td></tr>${r.data.lines.length?`<tr class="mi-bonus-row"><td colspan="5">${r.data.lines.map(l=>htmlEsc(l.source)+': '+htmlEsc(l.desc)).join(' · ')}</td></tr>`:''}`;
  }).join('')||'<tr><td colspan="5">Оружие ещё не добавлено.</td></tr>'}</tbody></table></div><p class="muted-sm">Базовый размер определяется по расе или выбирается вручную; активные «Увеличение» и «Уменьшение» затем меняют его на одну категорию. Несколько источников помехи не суммируются; любое преимущество отменяет все помехи.</p></section>`;
}
function combatMagic(x){const act=items(x).filter(active),spellItems=act.filter(it=>(it.spells||[]).length),res=effects(x,'resistance');const potionCount=POTIONS.filter(p=>int(x.consumables.potions[p[0]])>0);
 return `<section class="panel span12" id="miCombatMagic"><h2>✦ Магические предметы и расходники в бою</h2><p class="muted-sm">Эффекты от активных предметов входят в формулы атак, инициативы и КД. При выключении экипировки бонус исчезает во всех вкладках.</p>
 <p><b>КД:</b> ${uCombat(x).ac} <span class="muted-sm">${htmlEsc(uCombat(x).note)}</span></p>${effects(x,'initiative').length?`<p><b>Инициатива:</b> ${effects(x,'initiative').map(e=>htmlEsc(e.source)+' '+signed(effectAmount(e))).join('; ')}</p>`:''}${res.length?`<p><b>Сопротивления:</b> ${res.map(e=>htmlEsc(e.damageType)+' ('+htmlEsc(e.source)+')').join(', ')}</p>`:''}
 ${spellItems.map(it=>{let i=items(x).indexOf(it);return `<div class="mi-item"><b>${htmlEsc(it.name)}</b> · ${int(it.charges)}/${int(it.maxCharges)} зарядов${it.spells.map((s,j)=>`<div class="mi-spell"><span>${htmlEsc(s.name)} · ${int(s.cost)} зар.</span><button class="small" ${int(it.charges)<int(s.cost)?'disabled':''} onclick="MI.cast(${i},${j})">Применить</button></div>`).join('')}</div>`}).join('')}
 <h3>Боеприпасы — быстрый расход</h3><div class="mi-quick-pot">${x.consumables.ammo.filter(a=>int(a.count)>0).map(a=>`<button class="small" onclick="MI.ammoAdjust(${x.consumables.ammo.indexOf(a)},-1)">${htmlEsc(a.name)} · ${int(a.count)} (−1)</button>`).join('')||'<span class="muted-sm">Боеприпасов нет.</span>'}</div><h3>Зелья лечения — быстрый доступ</h3><div class="mi-quick-pot">${potionCount.length?potionCount.map(p=>`<button class="small" onclick="MI.potionUse('${p[0]}')">${htmlEsc(p[1])}: ${int(x.consumables.potions[p[0]])} · ${p[2]}</button>`).join(''):'<span class="muted-sm">Нет доступных зелий лечения.</span>'}</div></section>`;}

registerRenderStep(function(next){if(renderInProgress)return;normalize(c());renderInProgress=true;try{next();const inv=document.querySelector('.tab-page[data-tab="inventory"]'),battle=document.querySelector('.tab-page[data-tab="combat"]');
 if(inv){const legacy=[...inv.querySelectorAll('section')].find(s=>s.querySelector('h2')?.textContent.includes('Снаряжение и добыча'));
 if(legacy){for(const label of [...legacy.querySelectorAll('label')]){if(/^(Золото|Зелья лечения)$/.test(label.textContent.trim()))label.parentElement.remove()}}
 inv.insertAdjacentHTML('afterbegin',walletPanel(c())+potionPanel(c())+magicPanel(c()));}
 if(battle){let weapon=battle.querySelector('.v-weapon-panel')||[...battle.querySelectorAll('section')].find(e=>e.querySelector('h2')?.textContent.includes('Оружие и атаки'));
 if(weapon){weapon.insertAdjacentHTML('beforebegin',attackTable(c()));let live=calcAttack(c(),{},null);const ext=live.lines;weapon.insertAdjacentHTML('beforeend',`<div class="mi-note"><b>Итог с учётом других магических предметов</b><p>Бонус атаки: <b>${signed(live.attack)}</b> · базовый урон: <b>${htmlEsc(live.dice)} ${signed(live.bonus)} ${htmlEsc(live.damage)}</b></p>${ext.length?ext.map(e=>`<div>• ${htmlEsc(e.source)}: ${htmlEsc(e.desc)}</div>`).join(''):'<p class="muted-sm">Дополнительных эффектов экипировки для этой атаки нет.</p>'}</div><div class="buttons"><button class="primary" onclick="MI.weaponStore()">+ Добавить выбранное оружие в краткий список</button></div>`)}battle.insertAdjacentHTML('beforeend',combatMagic(c()));}
 // Sidebar reads uCombat() after magic modifiers.
 tabSidebar(c());tabSwitch(tabSelected);
 }finally{renderInProgress=false}});
window.MI={create:()=>openItem(-1),edit:openItem,close:closeEditor,change:updateEditor,
 addEffect(){editor.effects.push({type:'ac',amount:1,scope:'any',trigger:'hit',diceCount:1,diceSides:4,damageType:'дополнительный урон',stat:0,text:''});drawEditor()},removeEffect(i){editor.effects.splice(i,1);drawEditor()},changeEffect:updateEffect,
 addSpell(){editor.spells.push({name:'',level:1,cost:1,note:''});drawEditor()},removeSpell(i){editor.spells.splice(i,1);drawEditor()},changeSpell:updateSpell,commit,
 equip:toggleEquip,attune:toggleAttune,remove:deleteItem,cast:spellCast,replenish,charge:changeCharge,potionAdjust(key,n){let p=c().consumables.potions;p[key]=int(p[key]+n);save();render()},potionUse:usePotion,
 walletSet,exchange,ammoAdjust,ammoAdd,ammoRename,ammoDelete(i){c().consumables.ammo.splice(i,1);save();render()},otherAdjust,otherAdd,otherDelete(i){c().consumables.other.splice(i,1);save();render()},weaponStore,weaponDelete,weaponLoad};
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&editor)closeEditor()});
render();
})();

