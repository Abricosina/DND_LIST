
/* v58: D&D 5e (2014) spell limits, grouped spellbook, and persistent slot counters. */
(function(){
'use strict';
const KNOWN={
 'Бард':[4,5,6,7,8,9,10,11,12,14,15,15,16,18,19,19,20,22,22,22],
 'Чародей':[2,3,4,5,6,7,8,9,10,11,12,12,13,13,14,14,15,15,15,15],
 'Колдун':[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],
 'Следопыт':[0,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11]
};
const THIRD=[0,0,3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13];
const SPELLCLASSES=['Бард','Жрец','Друид','Волшебник','Чародей','Паладин','Следопыт','Колдун','Изобретатель','Воин','Плут'];
const ABL={'Жрец':4,'Друид':4,'Следопыт':4,'Паладин':5,'Бард':5,'Чародей':5,'Колдун':5,'Волшебник':3,'Изобретатель':3,'Воин':3,'Плут':3};
const classLevels=x=>Object.entries(x.classLevels||{[x.class]:x.level}).filter(([cl,lv])=>Number(lv)>0);
const getSub=(x,cl)=>x.subByClass?.[cl]||(cl===x.class?x.subclass:'')||'';
function profile(x,cl){
 const l=Number(x.classLevels?.[cl]??(cl===x.class?x.level:0))||0,sub=getSub(x,cl);
 let type=null;
 if(l && ['Бард','Жрец','Друид','Волшебник','Чародей'].includes(cl))type='full';
 if(l && ['Паладин','Следопыт'].includes(cl))type='half';
 if(l && cl==='Изобретатель')type='art';
 if(l && cl==='Колдун')type='pact';
 if(l>=3 && ((cl==='Воин'&&sub==='Мистический рыцарь')||(cl==='Плут'&&sub==='Мистический ловкач')))type='third';
 if(!type || (type==='half'&&l<2))return null;
 const circle=type==='full'?Math.min(9,Math.ceil(l/2)):type==='pact'?Math.min(5,Math.ceil(l/2)):type==='third'?Math.floor((l-1)/6)+1:type==='art'?Math.floor((l-1)/4)+1:Math.floor((l-1)/4)+1;
 let cantrips=0;
 if(cl==='Бард')cantrips=l>=10?4:l>=4?3:2;
 if(cl==='Жрец')cantrips=l>=10?5:l>=4?4:3;
 if(cl==='Друид')cantrips=(l>=10?4:l>=4?3:2)+(sub==='Круг земли'&&l>=2?1:0);
 if(cl==='Волшебник')cantrips=l>=10?5:l>=4?4:3;
 if(cl==='Чародей')cantrips=l>=10?6:l>=4?5:4;
 if(cl==='Колдун')cantrips=l>=10?4:l>=4?3:2;
 if(cl==='Изобретатель')cantrips=l>=14?4:l>=10?3:2;
 if(type==='third')cantrips=(cl==='Плут'?(l>=10?4:3):(l>=10?3:2));
 // Cantrips gained from feats, races, magic items, and optional fighting styles are tracked separately.
 let knownMax=null,mode='prepared',formula='';
 const abmod=mod((typeof uEffective==='function'?uEffective(x):x.ability)[ABL[cl]]);
 if(KNOWN[cl]){knownMax=KNOWN[cl][Math.min(19,l-1)];mode='known'}
 else if(type==='third'){knownMax=THIRD[Math.min(19,l-1)];mode='known'}
 else if(cl==='Волшебник'){mode='wizard';knownMax=Math.max(1,l+abmod);formula=`${l} + ${abmod>=0?'+':''}${abmod} ИНТ`;}
 else {let base=type==='half'||type==='art'?Math.floor(l/2):l;knownMax=Math.max(1,base+abmod);formula=`${base} + ${abmod>=0?'+':''}${abmod} ${cl==='Паладин'?'ХАР':cl==='Изобретатель'?'ИНТ':'МДР'}`;}
 return {cl,l,sub,type,circle:Math.min(9,circle),cantrips,knownMax,mode,formula};
}
function allProfiles(x){return classLevels(x).map(([cl])=>profile(x,cl)).filter(Boolean);}
function initState(x){
 if(!Array.isArray(x.knownSpells))x.knownSpells=[];
 if(!x.v58PreparedSpells || typeof x.v58PreparedSpells!=='object' || Array.isArray(x.v58PreparedSpells))x.v58PreparedSpells={};
 if(!x.v58SlotSpent || typeof x.v58SlotSpent!=='object')x.v58SlotSpent={regular:{},pact:0,arcanum:{}};
 if(!x.v58SlotSpent.regular || typeof x.v58SlotSpent.regular!=='object')x.v58SlotSpent.regular={};
 if(!x.v58SlotSpent.arcanum || typeof x.v58SlotSpent.arcanum!=='object')x.v58SlotSpent.arcanum={};
 if(!Array.isArray(x.v58OpenGroups))x.v58OpenGroups=[];
 // Arcane Trickster: Mage Hand is always learned at level 3 and counts among its cantrips.
 // The other two wizard cantrips remain selectable; this one cannot be removed.
 if(profile(x,'Плут')?.type==='third' && !x.knownSpells.includes('Плут::0:Волшебная рука')){
   x.knownSpells.push('Плут::0:Волшебная рука');
 }
 // Only unambiguous legacy selections are migrated; ambiguous multiclass records remain identifiable for manual attribution.
 const active=allProfiles(x);
 if(active.length===1){const cl=active[0].cl;let changes=false; x.knownSpells=x.knownSpells.map(id=>{
  const match=/^([0-9]):(.+)$/.exec(id);
  if(match){changes=true;return `${cl}::${match[1]}:${match[2]}`;}
  return id;
 });if(changes)x.knownSpells=[...new Set(x.knownSpells)];}
}
function selectedIds(x,cl,circle){return [...new Set(x.knownSpells||[])].filter(id=>id.startsWith(cl+'::')).filter(id=>{const m=/::([0-9]):/.exec(id);return m&&(circle===undefined||Number(m[1])===circle)});}
function allowedCircle(p,circle){if(circle===0)return p.cantrips>0;
 if(circle<=0||circle>9)return false;
 if(p.cl==='Колдун'&&circle>=6)return (circle===6&&p.l>=11)||(circle===7&&p.l>=13)||(circle===8&&p.l>=15)||(circle===9&&p.l>=17);
 return circle<=p.circle;}
function limitFor(x,cl,circle){const p=profile(x,cl);if(!p||!allowedCircle(p,circle))return 0;
 if(circle===0)return p.cantrips;
 if(p.cl==='Колдун'&&circle>=6)return 1;
 if(p.mode==='wizard')return Infinity; // A wizard's spellbook has no fixed upper bound; only prepared spells are capped.
 return p.knownMax;
}
function countFor(x,cl,circle){return selectedIds(x,cl,circle).length;}
function nonzeroCount(x,cl){return selectedIds(x,cl).filter(id=>!id.includes('::0:') && !/^Колдун::[6789]:/.test(id)).length;}
function canAdd(x,cl,circle){const p=profile(x,cl);if(!p||!allowedCircle(p,circle))return {ok:false,why:'У этого класса пока нет доступа к такому кругу заклинаний.'};
 if(circle===0)return countFor(x,cl,0)<p.cantrips?{ok:true}:{ok:false,why:`Все заговоры ${cl} (${p.cantrips}) уже выбраны.`};
 if(cl==='Колдун'&&circle>=6)return countFor(x,cl,circle)<1?{ok:true}:{ok:false,why:`Тайное таинство ${circle}-го круга уже выбрано (1 из 1).`};
 if(p.mode==='wizard')return {ok:true};
 const count=nonzeroCount(x,cl);
 return count<p.knownMax?{ok:true}:{ok:false,why:`Лимит ${cl}: ${count}/${p.knownMax} известных или подготовленных заклинаний. Снимите одно из отмеченных.`};
}
function rememberGroups(x){x.v58OpenGroups=[...document.querySelectorAll('details[data-v58-key]')].filter(e=>e.open).map(e=>e.dataset.v58Key);}
const toggleClassSpellOld=toggleClassSpell;
toggleClassSpell=function(id,legacy,on){
 const x=c();initState(x);const m=/^(.+?)::([0-9]):(.+)$/.exec(id);if(!m)return toggleClassSpellOld(id,legacy,on);
 const cl=m[1],circle=Number(m[2]),already=x.knownSpells.includes(id)||x.knownSpells.includes(legacy);
 if(!on && id==='Плут::0:Волшебная рука' && profile(x,'Плут')?.type==='third'){alert('Волшебная рука — обязательный заговор Мистического ловкача.');render();return false;}
 if(on&&!already){const check=canAdd(x,cl,circle);if(!check.ok){alert(check.why);render();return false;}}
 rememberGroups(x);
 const known=new Set(x.knownSpells);known.delete(legacy);on?known.add(id):known.delete(id);
 x.knownSpells=[...known];
 if(!on&&x.v58PreparedSpells?.[cl])x.v58PreparedSpells[cl]=x.v58PreparedSpells[cl].filter(t=>t!==id);
 save();render();return true;
};
// Older single-class UI must honor the same limit and use class-qualified IDs.
toggleSpell=function(id,on){const x=c(),m=/^([0-9]):(.+)$/.exec(id);if(!m)return;
 const p=allProfiles(x)[0];if(!p){alert('Сначала выберите класс с магией.');return;}
 return toggleClassSpell(`${p.cl}::${m[1]}:${m[2]}`,id,on);
};
function prepareSpell(id,on){
 const x=c();initState(x);const m=/^(.+?)::([0-9]):(.+)$/.exec(id);if(!m)return false;
 const cl=m[1],p=profile(x,cl);if(!p||p.mode!=='wizard')return false;
 const prep=new Set(x.v58PreparedSpells[cl]||[]);
 if(on){if(!x.knownSpells.includes(id)){alert('Сначала добавьте заклинание в книгу волшебника.');return false;}
 if(prep.size>=p.knownMax){alert(`Можно подготовить не больше ${p.knownMax} заклинаний волшебника.`);return false;}prep.add(id);
 }else prep.delete(id);
 rememberGroups(x);x.v58PreparedSpells[cl]=[...prep];save();render();return true;
}
function spellCountLine(x,p){
 const can=countFor(x,p.cl,0), other=nonzeroCount(x,p.cl), special=p.cl==='Колдун'?[6,7,8,9].filter(i=>allowedCircle(p,i)).map(i=>`таинство ${i}-го: ${countFor(x,p.cl,i)}/1`).join(' · '):'';
 let spellText='';
 if(p.mode==='wizard')spellText=`В книге: ${other} (при создании волшебник получает 6 заклинаний 1-го круга, затем ещё 2 при каждом повышении уровня волшебника; переписанные свитки добавляются сверх этого). Подготовлено: ${(x.v58PreparedSpells[p.cl]||[]).length}/${p.knownMax}`;
 else spellText=`${p.mode==='known'?'Известно':'Подготовлено'}: ${other}/${p.knownMax}${p.formula?' ('+p.formula+')':''}`;
 return `Заговоры: ${can}/${p.cantrips} · ${spellText}${special?' · '+special:''}${(can>p.cantrips||(p.mode!=='wizard'&&other>p.knownMax)||(p.mode==='wizard'&&(x.v58PreparedSpells[p.cl]||[]).length>p.knownMax))?' · ⚠ превышен лимит сохранённых заклинаний':''}`;
}
function legacyDisplay(x){return (x.knownSpells||[]).filter(id=>/^[0-9]:/.test(id));}
function changeLegacy(id,cl){const x=c();initState(x);const m=/^([0-9]):(.+)$/.exec(id);if(!m)return;
 const cir=Number(m[1]),chk=canAdd(x,cl,cir);if(!chk.ok){alert(chk.why);return;}
 const ids=new Set(x.knownSpells);ids.delete(id);ids.add(`${cl}::${id}`);x.knownSpells=[...ids];save();render();
}
function magicOptions(x,p,level){
 const opts=(SPELLS[level]||[]).filter(([name,eligible])=>sbEligible(eligible,p.cl));
 const checked=new Set(x.knownSpells||[]),key=p.cl+'|'+level;
 if(!opts.length)return '';
 const opened=x.v58OpenGroups.includes(key)||(!x.v58OpenGroups.length&&level===Math.min(p.circle,1));
 return `<details data-v58-key="${esc(key)}" ${opened?'open':''}><summary>${level===0?'Заговоры':level+' круг'} · ${opts.length} вариантов</summary><div class="v58-spell-grid">${opts.map(([name])=>{
  const id=`${p.cl}::${level}:${name}`; const is=checked.has(id);const cap=limitFor(x,p.cl,level);
  const forced=id==='Плут::0:Волшебная рука'&&p.type==='third';
  const disabled=forced || (!is && cap!==Infinity && !canAdd(x,p.cl,level).ok);
  return `<label class="v58-spell-option"><input type="checkbox" data-v58-spell="${esc(id)}" ${is?'checked':''} ${disabled?(forced?'disabled title="Обязательный заговор подкласса"':'disabled title="Достигнут лимит выбора"'):''} onchange="V58.select(this.dataset.v58Spell,this.checked)"><span>${esc(name)}</span><button type="button" class="small" onclick="event.preventDefault();event.stopPropagation();uSpellModal('${esc(name).replace(/'/g,'&#39;')}',${level})" title="Подробнее о заклинании">ⓘ</button></label>`;
 }).join('')}</div></details>`;
}
function pickerPanel(x){initState(x);const profiles=allProfiles(x);let html='';
 for(const p of profiles){
  const maxLevel=p.cl==='Колдун'?(p.l>=17?9:p.l>=15?8:p.l>=13?7:p.l>=11?6:p.circle):p.circle;
  const grouped=[];
  for(let lvl=0;lvl<=maxLevel;lvl++){if(lvl>=6&&p.cl==='Колдун'&&!allowedCircle(p,lvl))continue;
   if(lvl===0&&p.cantrips===0)continue;const options=magicOptions(x,p,lvl);if(options)grouped.push(options);
  }
  const hint=p.mode==='wizard'?'Заклинания здесь записываются в книгу; подготовьте нужные отдельно в разделе изученных. Максимума по количеству записей в книге нет.':p.mode==='prepared'?'Отмеченные заклинания — подготовленные на сегодня. Вы можете сменить набор после продолжительного отдыха по правилам класса.':'Отмеченные заклинания — известные этому классу. Для их замены действуют правила повышения уровня. Мистический рыцарь и Мистический ловкач ограничены доступными школами магии; исключения зависят от уровня подкласса.';
  html+=`<div class="feature v58-class-picker"><h3>${esc(p.cl)} ${p.l} · максимальный круг ${p.circle}</h3><div class="v58-progress">${esc(spellCountLine(x,p))}</div><p class="muted-sm">${esc(hint)}</p>${grouped.join('')||'<p class="muted-sm">В локальной подборке нет доступных заклинаний. Можно добавить название из другого официального источника ниже.</p>'}<details><summary>Добавить заклинание этого класса из полного списка</summary><div class="v58-add"><input id="v58Name_${esc(p.cl)}" placeholder="Название заклинания"><select id="v58Circle_${esc(p.cl)}">${Array.from({length:maxLevel+1},(_,i)=>allowedCircle(p,i)?`<option value="${i}">${i===0?'Заговор':i+' круг'}</option>`:'').join('')}</select><button type="button" onclick="V58.addSpell('${esc(p.cl)}')">+ Добавить</button></div><p class="muted-sm">Проверьте доступность заклинания в списке класса и ограничения подкласса (школа магии, домен, тайные знания).</p></details></div>`;
 }
 const old=legacyDisplay(x);if(old.length){html+=`<div class="feature"><h3>Старые заклинания без указанного класса</h3><p class="muted-sm">Для мультикласса необходимо указать, от какого класса получено каждое заклинание. Записи сохранены.</p>${old.map(id=>`<div>${esc(id)} <select onchange="V58.assignLegacy('${esc(id)}',this.value)"><option value="">— Назначить класс —</option>${profiles.map(p=>`<option>${esc(p.cl)}</option>`).join('')}</select></div>`).join('')}</div>`}
 return `<section class="panel span12 v58-picker"><h2>📖 Выбор заклинаний по классам</h2><p class="muted-sm">Лимиты D&D 5e (2014) проверяются отдельно по каждому классу. Заговоры не входят в лимит заклинаний 1-го круга и выше. Заклинания расы, черт и предметов не расходуют этот лимит.</p>${html||'<p class="muted">Выберите класс с магией, чтобы увидеть его заклинания.</p>'}</section>`;
}
function groupBook(x){initState(x);let entries=allKnownSpellEntries(x),grouped=new Map();
 const order=new Map(classLevels(x).map(([cl],i)=>[cl,i]));
 for(const e of entries){let source=e.source||'',cl=source.startsWith('Класс: ')?source.slice(7):'Другие источники';if(source==='Класс (старое сохранение)')cl='Без указанного класса';
  const key=cl; if(!grouped.has(key))grouped.set(key,new Map());const levels=grouped.get(key);const n=Number(e.circle)||0;if(!levels.has(n))levels.set(n,[]);levels.get(n).push(e);
 }
 const ordered=[...grouped.keys()].sort((a,b)=>(order.get(a)??100)-(order.get(b)??100)||a.localeCompare(b,'ru'));
 return ordered.map(cl=>`<div class="v58-book-class"><h3>${esc(cl)}</h3>${[...grouped.get(cl).keys()].sort((a,b)=>a-b).map(level=>{
  const spells=grouped.get(cl).get(level);const key='book|'+cl+'|'+level;
  const opened=x.v58OpenGroups.includes(key)||!x.v58OpenGroups.some(k=>k.startsWith('book|'));
  return `<details data-v58-key="${esc(key)}" ${opened?'open':''}><summary>${level===0?'Заговоры':level+' круг'} · ${spells.length}</summary><div class="v58-book-grid">${spells.map(e=>{
    const id=`${cl}::${level}:${e.name}`,isWizard=cl==='Волшебник'&&level>0&&e.tag==='class',prep=(x.v58PreparedSpells?.[cl]||[]).includes(id);
    return `<div class="v58-book-spell"><b>${esc(e.name)}</b><span class="muted-sm">${esc(e.source)}${e.info?' · '+esc(e.info):''}</span>${isWizard?`<label class="v58-prep"><input type="checkbox" ${prep?'checked':''} onchange="V58.prepare('${esc(id)}',this.checked)"> Подготовлено</label>`:''}${e.tag==='manual'?`<button class="small danger" onclick="removeCustomSpell(${e.manualIndex})">Удалить</button>`:''}</div>`;
  }).join('')}</div></details>`;
 }).join('')}</div>`).join('');
}
function spellbookPanelV58(x){initState(x);const entries=allKnownSpellEntries(x);
 const cantrips=[...new Set((SPELLS[0]||[]).filter(([n,cl])=>sbEligible(cl,'Волшебник')).map(e=>e[0]))].sort((a,b)=>a.localeCompare(b,'ru'));
 return `<section class="panel span12 v58-book"><h2>📚 Моя книга заклинаний — изученные и полученные</h2><p class="muted-sm">Записи сгруппированы сначала по классу или источнику, затем по кругу. Книга волшебника и список подготовленных заклинаний — разные вещи. Укажите класс для неоднозначных записей из старых сохранений.</p>${x.race==='Эльф (высший)'?`<div class="feature"><label>Заговор высшего эльфа</label><select onchange="setRaceCantrip(this.value)"><option value="">— Не выбран —</option>${cantrips.map(v=>`<option value="${esc(v)}" ${x.raceChosenSpells.includes(v)?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`:''}<p><b>Всего записей: ${entries.length}</b> (источники не объединяются, даже если заклинание имеет одинаковое название).</p>${groupBook(x)||'<p class="muted">Пока не отмечено ни одного заклинания.</p>'}<details><summary>Добавить заклинание от расы, черты, предмета или Мастера</summary><div class="triple"><div><label>Название</label><input id="extraSpellName" placeholder="Например: Туманный шаг"></div><div><label>Круг</label><select id="extraSpellCircle">${Array.from({length:10},(_,i)=>`<option value="${i}">${i===0?'Заговор':i+' круг'}</option>`).join('')}</select></div><div><label>Источник</label><input id="extraSpellSource" placeholder="Предмет, раса, подкласс…"></div></div><button onclick="addCustomSpell()">+ Добавить заклинание</button><p class="muted-sm">Независимые дополнительные заклинания не расходуют классовые лимиты; мастер определяет их использование и ячейки.</p></details></section>`;
}
function slotModel(x){initState(x);const prof=allProfiles(x),ordinary=prof.filter(p=>p.type!=='pact');let effective=0;
 if(ordinary.length===1){const p=ordinary[0];effective=p.type==='full'?p.l:p.type==='art'||p.type==='half'?Math.ceil(p.l/2):Math.ceil(p.l/3);}
 else if(ordinary.length>1){effective=ordinary.reduce((n,p)=>n+(p.type==='full'?p.l:p.type==='art'?Math.ceil(p.l/2):p.type==='half'?Math.floor(p.l/2):Math.floor(p.l/3)),0);}
 effective=Math.max(0,Math.min(20,effective));const normal=effective?SLOTS[effective-1].slice():[];
 const pact=prof.find(p=>p.type==='pact');const pactMax=pact?(pact.l>=17?4:pact.l>=11?3:pact.l>=2?2:1):0;
 const arcanum=pact?[6,7,8,9].filter(i=>allowedCircle(pact,i)):[];
 return {effective,normal,pact:pact?{max:pactMax,circle:pact.circle}:null,arcanum};
}
function changeSlot(type,level,delta){const x=c(),model=slotModel(x),s=x.v58SlotSpent;let old,max;
 if(type==='regular'){max=model.normal[level-1]||0;old=Number(s.regular[level]||0);s.regular[level]=Math.min(max,Math.max(0,old+delta));}
 else if(type==='pact'){max=model.pact?.max||0;old=Number(s.pact||0);s.pact=Math.min(max,Math.max(0,old+delta));}
 else if(type==='arcanum'){max=model.arcanum.includes(level)?1:0;old=Number(s.arcanum[level]||0);s.arcanum[level]=Math.min(max,Math.max(0,old+delta));}
 save();render();
}
function rest(kind){const x=c();initState(x);if(kind==='long'){x.v58SlotSpent={regular:{},pact:0,arcanum:{}};}
 else if(kind==='short')x.v58SlotSpent.pact=0;
 save();render();}
function slotPanel(x){const m=slotModel(x),s=x.v58SlotSpent;
 const row=(type,level,max,used,label)=>{
  used=Math.min(max,Math.max(0,Number(used)||0));return `<div class="v58-slot-row"><span>${label}</span><b>${max-used}/${max}</b><button type="button" title="Потратить ячейку" ${used>=max?'disabled':''} onclick="V58.slot('${type}',${level},1)">−</button><button type="button" title="Восстановить ячейку" ${used<=0?'disabled':''} onclick="V58.slot('${type}',${level},-1)">+</button></div>`;
 };
 return `<section class="panel span12 v58-slots"><h2>🔮 Ячейки заклинаний — счётчик</h2><p class="muted-sm">Доступно / максимум · «−» тратит ячейку, «+» восстанавливает. Состояние сохраняется в персонаже. Общие ячейки восстанавливаются после продолжительного отдыха, магия договора — после короткого или продолжительного.</p>${m.normal.length?`<h3>Обычные ячейки · уровень заклинателя ${m.effective}</h3><div class="v58-slot-grid">${m.normal.map((n,i)=>n?row('regular',i+1,n,s.regular[i+1],`${i+1}-й круг`):'').join('')}</div>`:''}${m.pact?`<h3>Магия договора колдуна · ячейки ${m.pact.circle}-го круга</h3><div class="v58-slot-grid">${row('pact',0,m.pact.max,s.pact,'Ячейки договора')}</div>`:''}${m.arcanum.length?`<h3>Тайные таинства · 1 применение каждого за продолжительный отдых</h3><div class="v58-slot-grid">${m.arcanum.map(l=>row('arcanum',l,1,s.arcanum[l],`Таинство ${l}-го круга`)).join('')}</div>`:''}${!m.normal.length&&!m.pact?'<p class="muted">Пока нет доступных ячеек заклинаний.</p>':''}<div class="buttons"><button type="button" onclick="V58.rest('short')">Короткий отдых (ячейки договора)</button><button type="button" onclick="V58.rest('long')">Продолжительный отдых (все ячейки)</button></div></section>`;
}
const originalAddCustomSpell=addCustomSpell;
addCustomSpell=function(){const x=c();initState(x);const name=document.getElementById('extraSpellName')?.value.trim();const circle=Number(document.getElementById('extraSpellCircle')?.value);const source=document.getElementById('extraSpellSource')?.value.trim()||'';
 const cl=allProfiles(x).map(p=>p.cl).find(cl=>source===cl||source===`Класс: ${cl}`);
 if(!cl)return originalAddCustomSpell();
 if(!name)return alert('Укажите название заклинания.');
 const id=`${cl}::${circle}:${name}`;if(x.knownSpells.includes(id))return alert('Это заклинание уже записано у данного класса.');
 const chk=canAdd(x,cl,circle);if(!chk.ok)return alert(chk.why);
 x.knownSpells.push(id);save();render();
};
function addClassSpell(cl){const x=c(),name=document.getElementById('v58Name_'+cl)?.value.trim(),circle=Number(document.getElementById('v58Circle_'+cl)?.value);if(!name)return alert('Укажите название заклинания.');
 if(!Number.isInteger(circle)||circle<0||circle>9)return;
 const id=`${cl}::${circle}:${name}`;
 if(x.knownSpells.includes(id))return alert('Это заклинание уже записано у данного класса.');
 const q=canAdd(x,cl,circle);if(!q.ok)return alert(q.why);
 rememberGroups(x);x.knownSpells.push(id);save();render();
}
// Book, selection, and slot panels are generated inside existing rendering/layout chain.
spellbookPanel=spellbookPanelV58;
multiSpellLists=pickerPanel;

registerRenderStep(function(next){const x=c();initState(x);next();
 const book=document.querySelector('.v58-book');const picker=document.querySelector('.v58-picker');
 if(picker){
  const s=document.createElement('div');s.innerHTML=slotPanel(x);
  picker.before(s.firstElementChild);
 }
});
window.V58={profile,profiles:allProfiles,canAdd,limitFor,slotModel,select:(id,on)=>toggleClassSpell(id,'',on),prepare:prepareSpell,slot:changeSlot,rest,addSpell:addClassSpell,assignLegacy:changeLegacy,init:initState};
const style=document.createElement('link');style.id='v58-spell-style';style.rel='stylesheet';style.href='css/086-v58-spell-controller.css';
document.head.appendChild(style);
render();
})();

