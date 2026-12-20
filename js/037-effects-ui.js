
/* v22: effects, feat choices, skill totals, class descriptions, attack consistency and proficiency details. */
(function(){'use strict';
const html=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const hitfmt=v=>Number(v)>=0?'+'+Number(v):String(v);
const idx=s=>stats.indexOf(String(s||'').trim());
const fixedFeat={
 'Актёр':5,'Языковед':3,'Мастер тяжёлых доспехов':0,'Знаток доспехов (тяжёлые)':0,
 'Инфернальная стойкость':2
};
const flexibleFeat=new Set(['Атлетичный','Атлет','Внимательный','Наблюдательный','Драчун',
 'Знаток доспехов (лёгкие)','Знаток доспехов (средние)','Стойкий','Устойчивый',
 'Эксперт в навыке','Искусный повар','Телекинетик','Телепат','Эльфийская точность','Крушитель',
 'Пронзатель','Рубака','Низкорослое проворство','Драконий ужас','Пламя Флегетоса',
 'Второй шанс','Гномья хитрость','Дар самоцветного дракона','Непреклонный']);
// One feat entry per actual grant, including both independent creation slots.
uFeatAbilityBonus=function(x){const out=[0,0,0,0,0,0],details=[[],[],[],[],[],[]];
 for(const [slot,name] of activeFeatSlots(x)){
  const choice=x.featChoiceData?.[slot]||{};
  const index=Object.hasOwn(fixedFeat,name)?fixedFeat[name]:flexibleFeat.has(name)?idx(choice.ability):-1;
  if(index>=0){out[index]++;details[index].push('Черта «'+name+'»: +1 ('+slot+')');}
 }return {out,details};};
const sourceAbilitySummary=uAbilitySources;
uAbilitySources=function(x){const a=sourceAbilitySummary(x),f=a.feat?.out||[];
 for(let i=0;i<6;i++)if(f[i]>0&&a.scores[i]>20){const unmodified=a.scores[i]-f[i];a.scores[i]=Math.max(20,unmodified);}
 return a;};
// Display selected feat bonuses even when source has changed; numerical bonus comes from uEffective.
function grantedSkill(x,skill){let proficiency=false,expertise=false,sources=[];
 for(const [slot,feat] of activeFeatSlots(x)){const d=x.featChoiceData?.[slot]||{};
  if((feat==='Эксперт в навыке'||feat==='Низкорослое проворство')&&d.skill===skill){proficiency=true;sources.push('Черта «'+feat+'»');}
  if(feat==='Эксперт в навыке'&&d.expertise===skill){expertise=true;proficiency=true;sources.push('Экспертиза: черта «'+feat+'»');}
 }return {proficiency,expertise,sources};}
function calculatedSkill(x,i){let [name,ability]=skillDefs[i],granted=grantedSkill(x,name),base=mod(uEffective(x)[ability]);
 const known=(x.skills||[]).includes(i)||granted.proficiency;
 const expert=(x.expertise||[]).includes(i)||granted.expertise;
 let bonus=base+(expert?2:known?1:0)*prof(x.level||1);
 // Apply only explicitly structured matching skill effects; prose never changes mechanics.
 try{for(const fx of activeFx(x)){const f=fx.fx||fx;if((f.type==='checks'||f.type==='skill')&&(String(f.context||f.skill||'').includes(name)))bonus+=Number(f.amount)||0;}}catch(e){}
 return {bonus,known,expert,granted};}
const oldChoice=uHasChoice;
uHasChoice=function(x,name){return oldChoice(x,name)||(name==='Оборона'||name==='Стрельба'||name==='Дуэлянт'||name==='Сражение двумя оружиями')&&Object.values(x.featChoiceData||{}).some(v=>v?.style===name);};
// v19 already computes the proper off-hand modifier; v21 leaves it off the normal damage row.
const earlierWeaponCalc=uWeaponCalc;
uWeaponCalc=function(x){const value=earlierWeaponCalc(x);
 if((x.uOffhandWeapon===true||x.uOffhandWeapon==='true')&&v31CanOffhand(x)&&value.offhandEligible){value.bonus=value.offhandDamageBonus;
  value.extra=(value.extra||[]).concat('Вторая рука: модификатор характеристики к урону '+(uHasChoice(x,'Сражение двумя оружиями')?'учтён боевым стилем':'не добавляется'));
 }
 return value;};
// The equipment subsystem captures its own earlier calculation; adjust its displayed saved-weapon rows.
function updateAttackRows(x){
 // v35: attackTable/calcAttack already calculates the full offhand attack, including
 // independent magic item bonuses and active author effects. Preserve its cells.
 const table=document.querySelector('#miAttackTable');if(!table)return;
 table.querySelectorAll('.v19-offhand-row').forEach(row=>row.remove());
 for(const row of table.querySelectorAll('tbody tr')){
   const edit=row.querySelector('button[onclick^="MI.weaponLoad"]');if(!edit)continue;
   const m=edit.getAttribute('onclick')?.match(/\((\d+)\)/);if(!m)continue;
   const entry=x.savedWeapons?.[Number(m[1])];if(!entry)continue;
   if(!(entry.uOffhandWeapon===true||entry.uOffhandWeapon==='true'))continue;
   const state={...x,...entry,uOffhandWeapon:true};
   if(typeof v31CanOffhand==='function'&&!v31CanOffhand(state))continue;
   const title=row.querySelector('td:first-child');if(!title)continue;
   // Only the descriptive label changes; NEVER rewrite the calculated formula.
   const b=title.querySelector('b');if(b)b.textContent=entry.name||'Оружие';
   if(!title.querySelector('.v35-offhand-label')){
     const marker=document.createElement('small');marker.className='v35-offhand-label';
     marker.textContent=' · вторая рука (бонусное действие)';title.appendChild(marker);
   }
 }
}
function weaponSources(x,config){const q=vWeaponInfo({...x,...config});const first=x.levelRoute?.[0]||x.class;
 const source=[];
 if(q.w?.[4]==='unarmed')source.push('Общее правило: безоружный удар');
 if(q.sources?.some(s=>/Стартовый класс|классовое/.test(s)))source.push('Класс: '+(first||'не указан'));
 if(q.sources?.some(s=>/Мастером/.test(s)))source.push('Разрешение Мастера');
 // Race features are reported only if character actually has this weapon proficiency by its rules.
 const race=String(x.race||'');const id=q.w?.[0];
 const dwarf=/дварф|дворф/i.test(race)&&['battleaxe','handaxe','light_hammer','warhammer'].includes(id);
 const elf=/эльф/i.test(race)&&/высш|лесн/i.test(race)&&['longsword','shortsword','shortbow','longbow'].includes(id);
 if(dwarf)source.push('Раса: '+race+' (владение дварфским оружием)');
 if(elf)source.push('Раса: '+race+' (эльфийская оружейная подготовка)');
 return {q,source:[...new Set(source)]};
}
const originalInfo=vWeaponInfo;
vWeaponInfo=function(x){const q=originalInfo(x),r=String(x.race||''),id=q.w?.[0];
 if(!q.proficiency&&((/дварф|дворф/i.test(r)&&['battleaxe','handaxe','light_hammer','warhammer'].includes(id))||(/эльф/i.test(r)&&/высш|лесн/i.test(r)&&['longsword','shortsword','shortbow','longbow'].includes(id)))){
  q.proficiency=true;q.sources=(q.sources||[]).concat('Расовая оружейная подготовка');
 }return q;};
window.V22={
 source(index){const x=c(),conf=index===undefined?{}:x.savedWeapons?.[index]||{};
  const {q,source}=weaponSources(x,conf),modal=document.createElement('div');
  modal.id='v22-proficiency';modal.className='v22-cover';modal.innerHTML='<div class="v22-dialog" role="dialog" aria-modal="true"><h3>Владение оружием</h3><p><b>'+html(q.w?.[1]||'Оружие')+'</b></p>'+
   (q.proficiency?'<p><b>Владение: Есть</b></p>'+(source.length?source.map(s=>'<p>'+html(s)+'</p>').join(''):'<p>Источник не определён. Проверьте исходную особенность.</p>'):'<p><b>Владение: Нет</b></p>')+
   '<button type="button" class="primary" onclick="document.getElementById(\'v22-proficiency\').remove()">Закрыть</button></div>';
  document.getElementById('v22-proficiency')?.remove();modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});document.body.append(modal);
 }
};
V19.proficiency=()=>V22.source();
function improveWeaponUI(x){const battle=document.querySelector('.tab-page[data-tab="combat"]');if(!battle)return;
 // The add-attack button above the lower attack list duplicated the new selection workflow.
 const weapon=[...battle.querySelectorAll('section.panel')].find(s=>s.classList.contains('v-weapon-panel'));
 if(weapon){for(const b of weapon.querySelectorAll('button'))if(/Добавить (выбранное )?оружие|Добавить атаку/i.test(b.textContent))b.closest('.buttons')?.remove()||b.remove();}
 const lower=battle.querySelector('#miAttackTable');if(lower){for(const b of lower.querySelectorAll('button'))if(/Добавить оружие из редактора|Добавить выбранную атаку/i.test(b.textContent))b.remove();}
 updateAttackRows(x);
}
function updateProficiencyButtons(x){const battle=document.querySelector('.tab-page[data-tab="combat"]');if(!battle)return;
 const main=battle.querySelector('.v19-weapon-prof');if(main){const q=vWeaponInfo(x);main.innerHTML='<b>Владение:</b> '+(q.proficiency?'<button type="button" class="v22-prof-btn" onclick="V22.source()">Есть</button>':'Нет');}
 // Keep any provenance hidden until the user explicitly clicks the word «Есть».
 const table=battle.querySelector('#miAttackTable');if(!table)return;
 for(const row of table.querySelectorAll('tbody tr')){const edit=row.querySelector('button[onclick^="MI.weaponLoad"]');if(!edit)continue;
  const index=+(edit.getAttribute('onclick')?.match(/\((\d+)\)/)?.[1]||-1),entry=x.savedWeapons?.[index];if(!entry)continue;
  const q=vWeaponInfo({...x,...entry});const td=row.querySelectorAll('td');if(td.length<5)continue;
  const prior=td[4].querySelector('.v22-prof-mini');prior?.remove();
  const span=document.createElement('span');span.className='v22-prof-mini';span.innerHTML='Владение: '+(q.proficiency?'<button type="button" onclick="V22.source('+index+')">Есть</button>':'Нет');td[4].prepend(span);
 }
}
function modifySkillView(x){const sheet=document.getElementById('sheet');if(!sheet)return;
 for(const table of sheet.querySelectorAll('table')){
  const headers=[...table.querySelectorAll('thead th')].map(e=>e.textContent.trim());
  if(!headers.includes('Навык')||!headers.includes('Бонус'))continue;
  for(const row of table.querySelectorAll('tbody tr')){
   const name=row.cells[0]?.textContent?.trim();const i=skillDefs.findIndex(item=>item[0]===name);if(i<0)continue;
   const calc=calculatedSkill(x,i),cols=row.cells;
   if(cols.length<4)continue;const owner=cols[1]?.querySelector('input'),exp=cols[2]?.querySelector('input');
   if(owner){owner.checked=calc.known;if(calc.granted.proficiency){owner.title=calc.granted.sources.join('; ');owner.disabled=true;}}
   if(exp){exp.checked=calc.expert;if(calc.granted.expertise){exp.title=calc.granted.sources.join('; ');exp.disabled=true;}}
   cols[3].textContent=hitfmt(calc.bonus);
  }
 }
 // Keep saving-throw values in sync with feat-granted proficiency and calculated ability scores.
 for(const label of sheet.querySelectorAll('section.panel')){
  if(!label.querySelector('h2')?.textContent.includes('Спасброски'))continue;
  const rows=[...label.children].filter(n=>n.tagName==='DIV');
  for(const row of rows){const input=row.querySelector('input[type="checkbox"]');if(!input)continue;
   const name=[...row.querySelectorAll('span')].map(n=>n.textContent.trim()).find(n=>stats.includes(n));const i=stats.indexOf(name);if(i<0)continue;
   let grant=false;for(const [slot,feat] of activeFeatSlots(x))if(['Стойкий','Устойчивый'].includes(feat)&&x.featChoiceData?.[slot]?.ability===name)grant=true;
   if(grant){input.checked=true;input.disabled=true;input.title='Владение от черты';}
   const bonus=mod(uEffective(x)[i])+((x.saves||[]).includes(i)||grant?prof(x.level||1):0);
   const el=row.querySelector('b');if(el)el.textContent=hitfmt(bonus);
  }
 }
}
function passivePerception(x){let value=10+calculatedSkill(x,3).bonus;
 if(chosenFeats(x).includes('Внимательный')||chosenFeats(x).includes('Наблюдательный'))value+=5;
 try{for(const f of activeFx(x)){
  const context=String(f.context||f.scope||'').toLowerCase();if(!/внимательност|perception/.test(context))continue;
  if(f.type==='advantage')value+=5;if(f.type==='disadvantage')value-=5;
 }}catch(e){}
 return value;}
function decorateSidebar(x){const stat=document.querySelector('#quick-sidebar .s-stats');if(!stat)return;
 const block=document.createElement('div');block.className='s-stat v22-perception';block.innerHTML='Пассивная внимательность <b>'+passivePerception(x)+'</b>';stat.append(block);
}
const DOMAIN_CHANNEL={
 'Домен жизни':'Сохранение жизни: действием распределите 5 × уровень жреца HP между существами в пределах 30 футов. Ни одно нельзя восстановить выше половины максимальных HP; нежить и конструкты не получают лечение.',
 'Домен знаний':'Знания веков: действием получите владение выбранным навыком или инструментом на 10 минут.',
 'Домен света':'Сияние рассвета: действием развейте магическую тьму в 30 футах; враждебные существа в пределах 30 футов совершают спасбросок Телосложения, при провале получают 2к10 + уровень жреца урона излучением, при успехе — половину; полное укрытие защищает.',
 'Домен природы':'Очарование животных и растений: действием предъявите символ; звери и растения в пределах 30 футов делают спасбросок Мудрости, при провале очарованы на 1 минуту или до получения урона.',
 'Домен бури':'Разрушительный гнев: при броске урона электричеством или звуком можете потратить Божественный канал, чтобы нанести максимальный урон вместо броска кубиков.',
 'Домен обмана':'Призыв двойственности: действием создайте иллюзорную копию себя в пределах 30 футов, поддерживаемую концентрацией до 1 минуты. Копию можно перемещать бонусным действием до 30 футов; через неё накладываются заклинания, как из её пространства. При близости копии к цели атаки преимущество по условиям способности.',
 'Домен войны':'Направленный удар: при броске атаки можете потратить Божественный канал и получить +10 к броску, решив после броска к20, но до объявления результата.',
 'Домен кузни':'Благословение ремесленника: во время часового ритуала можно преобразовать металл в немагический металлический предмет стоимостью до 100 зм, потратив металл соответствующей стоимости.',
 'Домен могилы':'Путь к могиле: действием прокляните существо в пределах 30 футов; до конца вашего следующего хода следующий удар по нему делает цель уязвимой ко всему урону этой атаки, затем проклятие заканчивается.',
 'Домен порядка':'Требование порядка: действием заставьте выбранных существ в пределах 30 футов совершить спасбросок Мудрости; при провале они очарованы до конца вашего следующего хода или до получения урона. Можно заставить очарованное существо выронить предмет.',
 'Домен мира':'Узы мира: особые возможности Божественного канала определяются текущим уровнем жреца и правилами Домена мира; не заменяйте их умением другого домена.',
 'Домен сумерек':'Сумеречное святилище: действием создайте сферу радиусом 30 футов на 1 минуту; в конце хода союзника в сфере дайте ему 1к6 + уровень жреца временных HP либо снимите эффект очарования или испуга.',
 'Домен арканы':'Изгнание арканов: действием предъявите символ; выбранное небожитель, элементаль, фея или исчадие в пределах 30 футов совершает спасбросок Мудрости и при провале изгоняется на 1 минуту по условиям способности.',
 'Домен смерти':'Касание смерти: при попадании рукопашной атакой добавьте 5 + 2 × уровень жреца некротического урона.'
};
const OATH_CHANNEL={
 'Клятва преданности':'Священное оружие: действием добавьте модификатор Харизмы (минимум +1) к броскам атаки выбранным оружием на 1 минуту; оружие излучает свет. Изгнание нечестивых: действием заставьте исчадия и нежить в пределах 30 футов совершить спасбросок Мудрости, при провале изгнание на 1 минуту или до получения урона.',
 'Клятва древних':'Гнев природы: действием удерживайте цель в пределах 10 футов лозами при провале спасброска Силы или Ловкости, на её выбор; цель повторяет спасбросок действием. Изгнание неверных: действием заставьте фей и исчадий в пределах 30 футов совершить спасбросок Мудрости, при провале изгнание на 1 минуту или до получения урона.',
 'Клятва мести':'Отречение от врага: действием испугайте выбранное существо в пределах 60 футов при провале спасброска Мудрости на 1 минуту или до получения урона. Обет вражды: бонусным действием получите преимущество на броски атаки по выбранной видимой цели в пределах 10 футов на 1 минуту или до её падения.',
 'Клятва покорения':'Покоряющее присутствие: действием в пределах 30 футов заставьте выбранные существа совершить спасбросок Мудрости; при провале испуг на 1 минуту с повторным спасброском в конце хода. Направленный удар: +10 к атаке при трате канала после броска, но до объявления результата.',
 'Клятва искупления':'Эмиссар мира: бонусным действием +5 к проверкам Убеждения на 10 минут. Укор насилия: реакцией после урона союзнику в 30 футах заставьте нападавшего сделать спасбросок Мудрости; при провале он получает урон излучением, равный нанесённому, при успехе — половину.',
 'Клятва славы':'Несравненный атлет: бонусным действием на 10 минут преимущество на проверки Атлетики и Акробатики, увеличение прыжка и переносимого веса. Воодушевляющий удар: после божественной кары распределите 2к8 + уровень паладина временных HP между существами в пределах 30 футов.',
 'Клятва наблюдателей':'Воля наблюдателя: действием на 1 минуту дайте выбранным существам преимущество на спасброски Интеллекта, Мудрости и Харизмы. Изгнание экстрапланарных существ: действием заставьте подходящих существ в пределах 30 футов пройти спасбросок Мудрости против изгнания на 1 минуту.',
 'Клятва короны':'Вызов чемпиона: бонусным действием выбранные существа в пределах 30 футов совершают спасбросок Мудрости; при провале не могут добровольно удалиться дальше 30 футов от паладина. Повернуть ход: бонусным действием существа в пределах 30 футов с HP не больше половины максимума восстанавливают 1к6 + модификатор Харизмы HP.',
 'Клятва клятвопреступника':'Управление нежитью: действием заставьте нежить в пределах 30 футов совершить спасбросок Мудрости, при провале она подчиняется на 24 часа (ограничения ПО и уровня смотрите в правилах клятвопреступника). Ужасный облик: действием испугайте выбранные существа в пределах 30 футов при провале спасброска Мудрости.'
};
const detailPrior=classDetailFor;
classDetailFor=function(name,cl,lv){const old=detailPrior(name,cl,lv);if(!/Божественный канал/.test(name))return old;
 const level=getClassLevel(c(),cl),sub=c().subByClass?.[cl]||c().subclass||'';
 const specific=cl==='Жрец'?(level>=2?DOMAIN_CHANNEL[sub]:''):(cl==='Паладин'&&level>=3?OATH_CHANNEL[sub]:'');
 return old+(specific?' Вариант выбранного подкласса «'+sub+'»: '+specific:sub?' Для «'+sub+'» подробные правила пока не внесены: не подставляйте возможности другой специализации.':' Выберите подкласс, чтобы увидеть его вариант.');
};
function classWindowStyle(){for(const panel of document.querySelectorAll('.choicepanel')){panel.classList.add('v22-choicepanel');panel.querySelectorAll('.choiceoption').forEach(el=>el.classList.add('v22-choiceoption'));}}

registerRenderStep(function(next){next();try{
 const x=c();improveWeaponUI(x);updateProficiencyButtons(x);modifySkillView(x);decorateSidebar(x);classWindowStyle();
 // Remove misleading feat instructions: structured choices now apply automatically.
 for(const p of document.querySelectorAll('.tab-page[data-tab="growth"] p')){
  if(/Указанная характеристика не меняет счёт автоматически: внесите \+1 вручную/.test(p.textContent))p.textContent=p.textContent.replace('Указанная характеристика не меняет счёт автоматически: внесите +1 вручную.','Выбранная характеристика +1 и доступные владения применяются автоматически.');
 }
}catch(e){console.error('v22 display:',e)}});
render();
})();

