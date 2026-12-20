
(function(){
'use strict';
const V36_SORC = ["Каждый ваш ход в течение минуты может приносить новую волну магии; повторно этот результат не учитывайте.", "Одну минуту вы видите невидимых существ, находящихся в пределах прямой видимости.", "Модрон появляется рядом по выбору Мастера и исчезает спустя минуту.", "В точке вашего нахождения возникает Огненный шар 3-го круга.", "Вы немедленно накладываете Волшебную стрелу 5-го круга.", "Размер роста меняется на 1к10 дюймов: нечётный бросок уменьшает, чётный увеличивает.", "На себя накладывается Замешательство с центром на вас.", "В начале каждого вашего хода в течение минуты восстанавливается 5 HP.", "Появляется перьевая борода, исчезающая после чихания.", "Вокруг вас возникает область от заклинания Скользкая поверхность.", "Цели следующего заклинания со спасброском в течение минуты получают помеху на этот спасбросок.", "Кожа становится синей; эффект можно снять заклинанием Снятие проклятия.", "На лбу появляется третий глаз на минуту: преимущество на зрительные проверки Внимательности.", "В течение минуты ваши заклинания с временем накладывания «действие» требуют бонусное действие.", "Телепортация в видимое свободное место на расстояние до 60 футов.", "На один ход переноситесь на Астральный план, затем возвращаетесь.", "Следующее наносящее урон заклинание за минуту использует максимальный результат кубиков урона.", "Возраст изменяется на 1к10 лет: нечётный результат молодит, чётный старит.", "Появляется 1к6 фламфов в пределах 60 футов; через минуту они исчезают.", "Восстанавливаете 2к10 HP.", "До начала следующего хода превращаетесь в горшечное растение: недееспособны и уязвимы ко всему урону.", "В течение минуты можете бонусным действием телепортироваться на 20 футов в каждом своём ходу.", "На себя накладывается Левитация.", "Рядом появляется единорог под управлением Мастера и исчезает через минуту.", "На минуту теряете речь: вместо слов вылетают розовые пузыри.", "На минуту окружены призрачным щитом: +2 КД и иммунитет к Волшебной стреле.", "В течение 5к6 дней алкоголь не способен вызвать у вас опьянение.", "Волосы выпадают, но отрастают за сутки.", "В течение минуты прикосновение поджигает горючие объекты, которые никто не носит.", "Возвращаете потраченную ячейку заклинаний наименьшего доступного круга.", "В течение минуты можете говорить только криком.", "Возникает Облако тумана с центром на вас.", "До трёх выбранных существ в пределах 30 футов получают 4к10 урона электричеством.", "До конца следующего хода испуганы ближайшим существом.", "Все существа в радиусе 30 футов становятся невидимыми на минуту, пока не атакуют или не колдуют.", "В течение минуты получаете сопротивление всем типам урона.", "Случайное существо в пределах 60 футов отравлено на 1к4 часа.", "Минуту ярко светитесь на 30 футов; существа в 5 футах в конце своего хода ослепляются на следующий ход.", "На себя накладывается Превращение; при провале собственного спасброска превращаетесь в овцу.", "Минуту вокруг вас порхают иллюзорные бабочки и лепестки в радиусе 10 футов.", "Немедленно получаете одно дополнительное действие.", "Существа в радиусе 30 футов получают 1к10 некротического урона; вы исцеляетесь на сумму нанесённого урона.", "Накладываете Отражения.", "На случайное существо в пределах 60 футов накладывается Полёт.", "На минуту становитесь невидимым и неслышимым, пока не атакуете или не наложите заклинание.", "Если умрёте в течение минуты, сразу возвращаетесь к жизни по эффекту Реинкарнации.", "Ваш размер увеличивается на одну категорию на минуту.", "Вы и все существа в радиусе 30 футов получаете уязвимость к колющему урону на минуту.", "Вокруг вас в течение минуты звучит тихая призрачная музыка.", "Полностью восстанавливаете потраченные очки чародейства."];
const V36_BARB = ["При входе в ярость: выбранные видимые существа в пределах 30 футов совершают спасбросок Телосложения против 8 + мастерство + мод. ТЕЛ; провал — 1к12 некротического урона. Вы получаете 1к12 временных HP.", "Телепортируетесь на 30 футов в видимое незанятое место; до конца ярости можете повторять бонусным действием.", "В пределах 30 футов появляется дух у существа; в конце хода взрывается в радиусе 5 футов, спасбросок Ловкости против Сл ярости или 1к6 силового урона. Во время ярости повторяется бонусным действием.", "Одно удерживаемое оружие до конца ярости становится магическим силовым, получает свойства «лёгкое» и «метательное» (20/60 футов) и возвращается в руку после броска.", "Когда существо попадает по вам атакой во время ярости, оно получает 1к6 силового урона.", "До конца ярости +1 КД вам и союзникам в пределах 10 футов.", "До конца ярости земля в пределах 15 футов от вас становится труднопроходимой для ваших противников.", "Выберите видимое существо в пределах 30 футов: спасбросок Телосложения против Сл ярости, при провале 1к6 урона излучением и ослепление до начала следующего хода; можете повторять бонусным действием до конца ярости."];
const originalInfo36=vWeaponInfo;
function weaponId36(x){return String(x?.uWeapon||'none');}
function migrate36(x){
 if(!x||x.v36WeaponProfMigrated)return;
 x.v36WeaponProf = x.v36WeaponProf&&typeof x.v36WeaponProf==='object'?x.v36WeaponProf:{};
 // Legacy boolean meant to apply to the currently edited weapon only.
 if(x.uWeaponProficient===true||x.uWeaponProficient==='true'){
  const id=weaponId36(x);if(id!=='none' && x.v36WeaponProf[id]===undefined)x.v36WeaponProf[id]='yes';
 }
 for(const row of x.savedWeapons||[]){
  if(row.uWeaponProficient===true||row.uWeaponProficient==='true'){
   if(row.v36Proficiency===undefined)row.v36Proficiency='yes';
  }
  delete row.uWeaponProficient;
 }
 x.uWeaponProficient=false;x.v36WeaponProfMigrated=true;
}
function status36(input){
 const explicit=input.v36Proficiency;
 if(explicit==='yes'||explicit==='no')return explicit;
 const x=c();return x.v36WeaponProf?.[weaponId36(input)]||'auto';
}
vWeaponInfo=function(input){
 const q=originalInfo36({...input,uWeaponProficient:false});
 const status=status36(input);
 if(status==='yes' && !q.proficiency){q.proficiency=true;q.sources=[...(q.sources||[]),'Разрешение Мастера: '+q.w[1]];}
 if(status==='no'){q.proficiency=false;q.sources=['Владение снято Мастером: '+q.w[1]];}
 return q;
};
// Older saving code also reads uWeaponProficient, so clear the global flag.
const oldSet36=uSet;
uSet=function(key,value){
 if(key==='uWeaponProficient'){
  return V36.setProficiency(value==='true'?'yes':'auto');
 }
 if(key==='uWeapon' && c().uWeaponProficient){migrate36(c());}
 return oldSet36(key,value);
};
// The unarmed attack and two-handed/ranged weapons are never offhand weapons.
const oldOffhand36=v31CanOffhand;
v31CanOffhand=function(input){
 const x={...input,uOffhandWeapon:false};
 return !!oldOffhand36(x);
};
function sourceControl36(x){
 const root=document.querySelector('.tab-page[data-tab="combat"] .v-weapon-panel');if(!root)return;
 for(const child of [...root.querySelectorAll('div')]){
  if(child.classList.contains('v36-prof-control'))continue;
  if(child.querySelector(':scope > label')&&/Дополнительное владение|Владение данным оружием/i.test(child.querySelector(':scope > label').textContent))child.remove();
 }
 root.querySelectorAll('.v-note').forEach(el=>{if(/Владение установлено|Бонус мастерства уже добавлен/.test(el.textContent))el.remove();});
 let box=root.querySelector('.v36-prof-control');if(box)box.remove();
 const id=weaponId36(x),status=x.v36WeaponProf?.[id]||'auto',w=U_WEAPONS.find(v=>v[0]===id);if(!w||id==='none')return;
 box=document.createElement('div');box.className='v36-prof-control';
 box.innerHTML='<label>Владение этим оружием (по решению Мастера)</label><select onchange="V36.setProficiency(this.value)">'+
 [['auto','По классу, расе и другим правилам'],['yes','Выдать владение только этим оружием'],['no','Убрать владение этим оружием']].map(([value,label])=>'<option value="'+value+'" '+(value===status?'selected':'')+'>'+label+'</option>').join('')+'</select>';
 const target=root.querySelector('.triple');if(target)target.insertAdjacentElement('afterend',box);else root.appendChild(box);
}
function offhandRow36(x){
 const table=document.querySelector('#miAttackTable');if(!table)return;
 for(const row of table.querySelectorAll('tbody tr')){
  const edit=row.querySelector('button[onclick^="MI.weaponLoad"]');if(!edit)continue;
  const match=edit.getAttribute('onclick')?.match(/\((\d+)\)/);if(!match)continue;
  const i=Number(match[1]),w=x.savedWeapons?.[i];if(!w)continue;
  const cfg={...x,...w};const valid=v31CanOffhand(cfg);const enabled=w.uOffhandWeapon===true||w.uOffhandWeapon==='true';
  const target=edit.parentElement||row.lastElementChild;
  if(!target||target.querySelector('.v36-offhand-action'))continue;
  const btn=document.createElement('button');btn.type='button';btn.className='v36-offhand-action';
  btn.textContent=enabled?'Снять со второй руки':'Во вторую руку';
  btn.disabled=!valid&&!enabled;
  btn.title=!valid?'Нужно лёгкое одноручное оружие ближнего боя, свободная рука и отсутствие щита. С чертой «Боец с двумя оружиями» допускается нелёгкое одноручное.':'';
  btn.addEventListener('click',()=>V36.toggleOffhand(i));target.appendChild(btn);
 }
}
function tablePanel36(x){
 const cl=x.classLevels||{},subs=x.subByClass||{};
 const sorc=Number(cl['Чародей']||0)>=1&&/дик.*маг/i.test(subs['Чародей']||'');
 const barb=Number(cl['Варвар']||0)>=3&&/дик.*маг/i.test(subs['Варвар']||'');
 if(!sorc&&!barb)return;
 const growth=document.querySelector('.tab-page[data-tab="growth"]');if(!growth)return;
 const sections=[...growth.querySelectorAll('section')];
 const anchor=sections.find(e=>e.querySelector('h2')?.textContent.includes('Выбор классовых умений'))||sections.find(e=>e.querySelector('h2')?.textContent.includes('Умения всех классов'));
 if(!anchor)return;
 const newSection=document.createElement('section');newSection.className='panel span12 v36-table-section';
 newSection.innerHTML='<h2>🎲 Табличные классовые эффекты</h2><p class="muted-sm">Введите результат физического броска и прочитайте описание. Выбор записывается для справки и сам по себе не накладывает эффект автоматически.</p>'+
 (sorc?tableHtml36('sorc','Чародей — Волна дикой магии',V36_SORC,100):'')+
 (barb?tableHtml36('barb','Варвар — Путь дикой магии',V36_BARB,8):'');
 anchor.insertAdjacentElement('afterend',newSection);
}
function tableHtml36(id,name,rows,max){
 const n=Number(c().v36TableRoll?.[id])||1;
 const opts=rows.map((v,i)=>{const label=max===100?String(i*2+1).padStart(2,'0')+'–'+String((i*2+2)%100).padStart(2,'0'):String(i+1);return '<option value="'+(i+1)+'" '+(i+1===n?'selected':'')+'>'+label+'</option>'}).join('');
 return '<details class="v36-table-row" open><summary>'+name+' · '+(max===100?'к100':'к8')+'</summary><label>Результат броска<select onchange="V36.setRoll(\''+id+'\',this.value)">'+opts+'</select></label><div class="v36-result" id="v36-result-'+id+'">'+esc(rows[Math.max(0,Math.min(rows.length-1,n-1))])+'</div></details>';
}

registerRenderStep(function(next){const x=c();migrate36(x);next();try{sourceControl36(c());offhandRow36(c());tablePanel36(c());}catch(e){console.error('v36 display',e)}});
window.V36={
 setProficiency(value){const x=c();migrate36(x);x.v36WeaponProf??={};const id=weaponId36(x);if(value==='auto')delete x.v36WeaponProf[id];else x.v36WeaponProf[id]=value;for(const row of x.savedWeapons||[]){if(weaponId36(row)!==id)continue;if(value==='auto')delete row.v36Proficiency;else row.v36Proficiency=value;}x.uWeaponProficient=false;save();render()},
 toggleOffhand(i){const x=c(),row=x.savedWeapons?.[i];if(!row)return;const now=row.uOffhandWeapon===true||row.uOffhandWeapon==='true';if(!now&&!v31CanOffhand({...x,...row})){alert('Это оружие нельзя использовать во второй руке с текущим хватом и экипировкой.');return;}row.uOffhandWeapon=!now;save();render()},
 setRoll(id,value){const x=c();x.v36TableRoll??={};const n=Number(value)||1;x.v36TableRoll[id]=n;const data=id==='sorc'?V36_SORC:V36_BARB;const node=document.getElementById('v36-result-'+id);if(node)node.textContent=data[Math.min(data.length-1,Math.max(0,n-1))];save();}
};
// New entries inherit the proficiency decision of their selected weapon; old files
// keep their per-entry legacy mapping on migration instead of granting all weapon proficiencies.
const oldAdd36=V25.addCurrentWeapon;
V25.addCurrentWeapon=function(){const x=c(),before=x.savedWeapons?.length||0;const stat=x.v36WeaponProf?.[weaponId36(x)]||'auto';oldAdd36.apply(this,arguments);if((x.savedWeapons?.length||0)>before){const row=x.savedWeapons[x.savedWeapons.length-1];row.v36Proficiency=stat;delete row.uWeaponProficient;save();render()}};
render();
})();
