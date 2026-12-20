/* v42: resource visibility, complete Long Death rules, source-aware defensive traits. */
(function(){
'use strict';
const MONK_LONG_DEATH={
  3:[['Касание смерти','Когда вы снижаете хиты существа в пределах 5 футов от себя до 0, получаете временные хиты = уровень монаха + модификатор Мудрости (минимум 1). Не требуется действие; временные хиты не складываются с другими временными хитами.']],
  6:[['Час жатвы','Действием показываете устрашающий облик. Все существа в пределах 30 футов, которые могут вас видеть, должны совершить спасбросок Мудрости против СЛ ци (8 + бонус мастерства + модификатор Мудрости). При провале испуганы вами до конца вашего следующего хода. Действует также на союзников; вы не можете выборочно исключать цели.']],
  11:[['Владычество над смертью','Когда урон снижает ваши хиты до 0, можете потратить 1 очко ци (не тратя действие), чтобы вместо этого остаться с 1 хитом. Не действует, если вы погибаете мгновенно.']],
  17:[['Касание долгой смерти','Действием коснитесь существа в пределах 5 футов и потратьте от 1 до 10 очков ци. Цель совершает спасбросок Телосложения против вашей СЛ ци. При провале получает 2к10 некротического урона за каждое потраченное очко ци, при успехе — половину. Например, 3 ци: 6к10, 10 ци: 20к10.']]
};
if(typeof SUBCLASS_DETAILS!=='undefined')SUBCLASS_DETAILS['Путь долгой смерти']=MONK_LONG_DEATH;
if(typeof SUB_INFO!=='undefined'&&SUB_INFO['Путь долгой смерти']) SUB_INFO['Путь долгой смерти'].desc='3 ур.: временные хиты после убийства рядом; 6 ур.: устрашение всех видящих вас существ в радиусе 30 футов; 11 ур.: 1 ци для сохранения 1 HP; 17 ур.: касание с уроном 2к10 за потраченное ци.';
if(typeof EXTRA_SUB!=='undefined'&&EXTRA_SUB['Монах']){const entry=EXTRA_SUB['Монах'].find(q=>q[0]==='Путь долгой смерти');if(entry)entry[2]=SUB_INFO['Путь долгой смерти'].desc;}

// v38 originally rendered the added counters INSIDE the collapsed <details>. Keep both
// the counter list and its creation controls visible by default, independent of that panel.
extResourcesPanel=function(x){
 const defs=extResourceDefs(x);const entries=Object.entries(x.extCustomResources||{});
 return `<section class="panel ext-panel v42-resource-panel" id="extResourcesPanel"><h2>⚙ Ресурсы классов</h2><p class="ext-muted">Применения расходуются вручную; восстановление отдельной кнопкой.</p>
 ${defs.length?defs.map(d=>{const remain=Math.max(0,Math.min(d.max,Number(x.extResources[d.id]??d.max)));return `<div class="ext-res"><div><b>${esc(d.name)}</b> <span class="ext-chip">${esc(d.cl)}</span><div class="ext-muted">${esc(d.note)}</div></div><div class="ext-controls"><button type="button" onclick="extResource('${d.id}',-1)" ${remain<=0?'disabled':''}>−</button><strong>${remain}/${d.max===999?'∞':d.max}</strong><button type="button" onclick="extResource('${d.id}',1)" ${remain>=d.max?'disabled':''}>+</button><button type="button" onclick="extResource('${d.id}',999)">↺</button></div></div>`}).join(''):'<p class="ext-muted">У этого класса пока нет стандартных ресурсов для расходования.</p>'}
 <div class="v42-custom-resources"><h3>Дополнительные счётчики авторских способностей</h3><p class="ext-muted">Все добавленные счётчики отображаются постоянно, без раскрытия плашки.</p>
 ${entries.map(([id,r])=>`<div class="ext-res v42-custom-row"><div class="v42-resource-name"><b>${esc(r.name)}</b><small>Авторская способность</small></div><div class="ext-controls"><button type="button" onclick="extCustomResource('${esc(id)}',-1)" ${r.remaining<=0?'disabled':''}>−</button><strong>${r.remaining}/${r.max}</strong><button type="button" onclick="extCustomResource('${esc(id)}',1)" ${r.remaining>=r.max?'disabled':''}>+</button><button type="button" onclick="extCustomResource('${esc(id)}',999)">↺</button><button class="danger" type="button" onclick="extCustomResource('${esc(id)}','remove')" title="Удалить счётчик">×</button></div></div>`).join('')||'<p class="ext-muted">Авторские счётчики пока не добавлены.</p>'}
 <div class="v42-resource-add"><label for="extCustomLabel">Название способности<input id="extCustomLabel" placeholder="Например, Заряды печати"></label><label for="extCustomMax">Максимум применений<input id="extCustomMax" type="number" min="1" max="999" value="1"></label><button class="primary" type="button" onclick="extAddCustomResource()">+ Добавить счётчик</button></div></div></section>`;
};

const R42_TYPES=['кислоте','холоду','огню','электричеству','яду','звуку','некротическому','лучистому','психическому','силовому','дробящему','колющему','рубящему'];
const R42_RACE={
 'Дварф':['Сопротивление','яд','Дварфийская устойчивость','Постоянно; преимущество на спасброски от яда'],
 'Полурослик (коренастый)':['Сопротивление','яд','Устойчивость коренастого','Постоянно; преимущество на спасброски против яда'],
 'Тифлинг':['Сопротивление','огонь','Адское сопротивление','Постоянно'],
 'Генази огня':['Сопротивление','огонь','Огненное сопротивление','Постоянно'],
 'Генази воздуха (обновлённый)':['Сопротивление','электричество','Наследие воздуха','Постоянно'],
 'Тритон':['Сопротивление','холод','Страж глубин','Постоянно'],
 'Аасимар':['Сопротивление','некротический и лучистый','Небесное сопротивление','Постоянно'],
 'Калаштар':['Сопротивление','психический','Двойственный разум','Постоянно'],
 'Шадар-кай':['Сопротивление','некротический','Благословение Королевы Воронов','Постоянно'],
 'Дроу':['Иммунитет','магический сон','Наследие фей','Постоянно; преимущество против очарования'],
 'Гитцерай':['Сопротивление','психический','Псионическая стойкость','Версия MPMM; проверьте издание'],
 'Юань-ти (чистокровный)':['Иммунитет','яд','Невосприимчивость к яду','Постоянно (Volo)'],
 'Юань-ти (обновлённый)':['Сопротивление','яд','Ядовитая устойчивость','Постоянно'],
 'Сатир':['Преимущество на спасброски','заклинания и магические эффекты','Магическое сопротивление','Это не сопротивление урону'],
 'Гном':['Преимущество на спасброски','ИНТ, МДР и ХАР против магии','Гномья хитрость','Это не сопротивление урону'],
 'Эльф':['Иммунитет','магический сон','Наследие фей','Постоянно; преимущество против очарования'],
 'Полуэльф':['Иммунитет','магический сон','Наследие фей','Постоянно; преимущество против очарования'],
 'Варфорджед':['Иммунитет','болезни','Стойкость конструкта','Постоянно; не нужно есть, пить или дышать'],
 'Автогном':['Иммунитет','болезни','Механическая природа','Постоянно; преимущества на спасброски от паралича и отравления'],
 'Плазмоид':['Преимущество на спасброски','отравление','Аморфная физиология','Это не иммунитет к яду']
};
function v42DefenseEntries(x){const records=[],added=new Set();const add=(kind,target,origin,condition,category='')=>{if(!target||!kind)return;const id=[kind,target,origin,condition].join('|');if(added.has(id))return;added.add(id);records.push({kind,target,origin,condition,category});};
 const race=x.race||'';
 for(const [key,entry] of Object.entries(R42_RACE)){
   if(key===race||( !key.includes('(') && (race===key||race.startsWith(key+' (')) )){
      // The general "Triton" and "Tiefling" entries are valid for original and revised variants.
      if(key==='Гитцерай'&&!race.includes('обновлённый'))continue;
      add(entry[0],entry[1],'Раса: '+race+' — '+entry[2],entry[3],'race');
   }
 }
 // Racial dragon ancestry: do not guess an unknown dragon color, ask for selection.
 if(/Драконорождённый/i.test(race)){
   const opt=x.v42DragonDamage||'';
   if(opt) add('Сопротивление',opt,'Раса: '+race+' — драконье наследие','Постоянно; выбран тип своего драконьего предка','race');
   else add('Требуется выбор','тип урона драконьего предка','Раса: '+race,'Выберите тип ниже, чтобы показать сопротивление','race');
   if(/хроматический/.test(race)&&x.level>=5) add('Иммунитет',opt||'тип урона предка','Хроматическая защита','Только при активации способности на 1 минуту, 1 раз за продолжительный отдых','conditional');
 }
 if(/Генази воды/.test(race))add('Сопротивление','кислота','Раса: '+race,'Постоянно','race');
 if(race==='Шадар-кай'&&x.level>=3)add('Сопротивление','весь урон','Шадар-кай — Благословение Королевы Воронов','Только после телепортации, до начала следующего хода','conditional');
 if(/Людоящер/.test(race)){} // No inherent damage resistance from natural armor.
 if(/Полуорк/.test(race))add('Особая защита','падение до 0 HP','Несгибаемая стойкость','1 раз за продолжительный отдых остаться с 1 HP вместо 0, кроме мгновенной смерти','special');
 const levels=x.classLevels||{[x.class]:x.level},sub=x.subByClass||{[x.class]:x.subclass};
 for(const [cl,l] of Object.entries(levels)){
  const path=sub[cl]||'';
  if(cl==='Варвар'&&l>=1){add('Сопротивление','дробящий, колющий и рубящий урон','Класс: Варвар — Ярость','Только во время ярости','conditional');if(path==='Путь тотемного воина'){
    const choices=Object.values(x.choices||{}).flat().filter(v=>typeof v==='string');if(choices.includes('Медведь'))add('Сопротивление','весь урон, кроме психического','Тотем медведя','Только во время ярости','conditional');
  }}
  if(cl==='Монах'){
   if(l>=10){add('Иммунитет','болезни','Монах 10 — Чистота тела','Постоянно','class');add('Иммунитет','яд и состояние «Отравлен»','Монах 10 — Чистота тела','Постоянно','class');}
   if(l>=7)add('Особая защита','урон от эффектов со спасброском ЛОВ','Монах 7 — Увёртливость','Половина урона при провале, 0 при успехе','special');
   if(l>=14)add('Владение','все спасброски','Монах 14 — Алмазная душа','Это не иммунитет к урону','special');
   if(l>=18)add('Сопротивление','весь урон, кроме силового','Монах 18 — Пустое тело','Только после активации невидимости за 4 очка ци на 1 минуту','conditional');
  }
  if(cl==='Паладин'&&l>=3)add('Иммунитет','болезни','Паладин 3 — Божественное здоровье','Постоянно','class');
  if(cl==='Друид'&&path==='Круг земли'&&l>=10){add('Иммунитет','яд и болезни','Круг земли 10 — Защита природы','Постоянно','class');add('Иммунитет','очарование и испуг от фей и элементалей','Круг земли 10 — Защита природы','Постоянно','class');}
  if(cl==='Друид'&&path==='Круг звёзд'&&l>=14)add('Сопротивление','дробящий, колющий и рубящий урон','Круг звёзд 14 — Полный звёзд','Только в Звёздной форме','conditional');
  if(cl==='Жрец'&&path==='Домен кузни'&&l>=17)add('Сопротивление','немагический дробящий, колющий и рубящий урон','Домен кузни 17 — Святой кузницы и огня','Постоянно, пока носите тяжёлые доспехи','conditional');
  if(cl==='Волшебник'&&path==='Школа ограждения'&&l>=14)add('Сопротивление','урон заклинаний','Школа ограждения 14 — Сопротивление заклинаниям','Постоянно; преимущество на спасброски против заклинаний','class');
  if(cl==='Изобретатель'&&path==='Алхимик'&&l>=15){add('Сопротивление','кислота и яд','Алхимик 15 — Химическое мастерство','Постоянно','class');add('Иммунитет','состояние «Отравлен»','Алхимик 15 — Химическое мастерство','Постоянно','class');}
  if(cl==='Колдун'&&path==='Великий древний'&&l>=10)add('Сопротивление','психический','Великий древний 10 — Ментальный щит','Постоянно; мысли нельзя читать без вашего разрешения','class');
  if(cl==='Колдун'&&path==='Исчадие'&&l>=10){if(x.v42FiendResist)add('Сопротивление',x.v42FiendResist,'Исчадие 10 — Устойчивость исчадия','Выбран после короткого/продолжительного отдыха; магическое или серебряное оружие может обходить защиту','class');else add('Требуется выбор','тип урона','Исчадие 10 — Устойчивость исчадия','Выберите один тип урона после отдыха','special');}
  if(cl==='Чародей'&&path==='Драконья кровь'&&l>=6)add('Сопротивление','тип урона драконьего предка','Драконья кровь 6 — Родство со стихией','За 1 очко чародейства на 1 час','conditional');
  if(cl==='Чародей'&&path==='Теневая магия'&&l>=18)add('Сопротивление','весь урон, кроме силового и лучистого','Теневая магия 18 — Теневая форма','За 6 очков чародейства на 1 минуту','conditional');
 }
 // Existing effect engine: include resistances explicitly declared by the player (not arbitrary notes).
 for(const e of x.activeEffects||[]){if(e.enabled===false)continue;for(const f of e.fx||[]){const type=String(f.type||'').toLowerCase();if(!/resist|immun|сопротив|иммун/i.test(type))continue;const val=f.damageType||f.value||f.note||e.notes||'';if(val)add(/immun|иммун/i.test(type)?'Иммунитет':'Сопротивление',String(val),e.name||'Авторский эффект','Включённый эффект; проверьте его условия','effect');}}
 for(const item of x.magicItems||[]){if(!item.equipped||(item.attunementRequired&&!item.attuned))continue;for(const f of item.effects||[]){const type=String(f.type||'').toLowerCase();if(!/resist|immun|сопротив|иммун/i.test(type))continue;const val=f.damageType||f.value||f.note||'';if(val)add(/immun|иммун/i.test(type)?'Иммунитет':'Сопротивление',String(val),'Предмет: '+item.name,'Предмет экипирован'+(item.attunementRequired?' и настроен':''),'item');}}
 return records;
}
function v42ResistPanel(x){const entries=v42DefenseEntries(x);const sections=[['Сопротивление','Сопротивления'],['Иммунитет','Иммунитеты'],['other','Другие защитные особенности и выборы']];const damaging=entries.filter(r=>['Сопротивление','Иммунитет'].includes(r.kind)),other=entries.filter(r=>!damaging.includes(r));const body=sections.map(([type,title])=>{const arr=type==='other'?other:entries.filter(r=>r.kind===type);return `<div class="v42-defense-section"><h4>${title}</h4>${arr.length?arr.map(r=>`<div class="v42-defense-entry"><b>${esc(r.target)}</b><small>${esc(r.origin)}</small><div>${esc(r.condition)}</div></div>`).join(''):'<p class="muted-sm">Нет подтверждённых особенностей этой категории.</p>'}</div>`}).join('');
 const dmg=['','кислота','холод','огонь','электричество','яд','звук','некротический','лучистый','психический','силовой'];
 const picker=(id,label,val)=>`<label>${label}<select id="${id}" onchange="V42.defensePick('${id}',this.value)">${dmg.map(v=>`<option value="${v}" ${val===v?'selected':''}>${v||'— Не выбран —'}</option>`).join('')}</select></label>`;
 return `<section class="v42-defense" id="v42DefensePanel"><h3>🛡 Сопротивления и иммунитеты</h3><p class="muted-sm">Данные из расы, уровней классов, подклассов и явно указанных эффектов. Условные эффекты помечены отдельно и не считаются постоянно действующими. Одинаковые сопротивления не складываются.</p>${/Драконорождённый/.test(x.race||'')?picker('v42DragonDamage','Стихия драконьего предка',x.v42DragonDamage||''):''}${Object.entries(x.subByClass||{}).some(([cl,s])=>cl==='Колдун'&&s==='Исчадие'&&(x.classLevels?.[cl]||0)>=10)?picker('v42FiendResist','Сопротивление Исчадия (после отдыха)',x.v42FiendResist||''):''}<div class="v42-defense-grid">${body}</div></section>`;
}
window.V42={defensePick(id,value){if(!['v42DragonDamage','v42FiendResist'].includes(id))return;c()[id]=value;save();render();}};

registerRenderStep(function(next){next();const page=document.querySelector('#sheet .tab-page[data-tab="effects"]');if(!page)return;const effect=page.querySelector('.ef-panel');if(!effect)return;effect.querySelector('#v42DefensePanel')?.remove();const markup=v42ResistPanel(c());const heading=[...effect.querySelectorAll('h3')].find(el=>el.textContent.includes('Сохранённые наборы эффектов'));if(heading)heading.insertAdjacentHTML('beforebegin',markup);else effect.insertAdjacentHTML('beforeend',markup);});
render();
})();
