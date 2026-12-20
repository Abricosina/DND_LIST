/* Character sheet 2026-12-10 correction pass. Offline, physical dice only. */
const V_ARMOR_REQ={chain:13,splint:15,plate:15};
const V_ARMOR_DESC={none:'Без доспеха: КД 10 + модификатор Ловкости либо доступная классовая формула.',padded:'Лёгкий: КД 11 + Ловкость. Помеха к Скрытности.',leather:'Лёгкий: КД 11 + Ловкость.',studded:'Лёгкий: КД 12 + Ловкость.',hide:'Средний: КД 12 + Ловкость (не больше +2).',chainshirt:'Средний: КД 13 + Ловкость (не больше +2).',scale:'Средний: КД 14 + Ловкость (не больше +2). Помеха к Скрытности.',breastplate:'Средний: КД 14 + Ловкость (не больше +2).',halfplate:'Средний: КД 15 + Ловкость (не больше +2). Помеха к Скрытности.',ring:'Тяжёлый: КД 14, Ловкость не учитывается. Помеха к Скрытности.',chain:'Тяжёлый: КД 16, требуется Сила 13. Помеха к Скрытности.',splint:'Тяжёлый: КД 17, требуется Сила 15. Помеха к Скрытности.',plate:'Тяжёлый: КД 18, требуется Сила 15. Помеха к Скрытности.'};
function vArmorValid(x,id){return !V_ARMOR_REQ[id]||uEffective(x)[0]>=V_ARMOR_REQ[id]}
const vOldSet=uSet;
uSet=function(key,value){if(key==='uArmor'&&!vArmorValid(c(),value)){alert('Недостаточно Силы для этого доспеха. По домашнему правилу Мастера надеть его нельзя.');render();return}
 if(key==='uWeapon'){let x=c();x.uWeaponMode='normal';x.uUseSharpshooter=false;x.uUseGWM=false;x.uUseDex=true;}
 if(key==='uWeaponMode'){let choices=vWeaponModes(c());if(!choices.some(o=>o[0]===value)){render();return}let x=c();x.uUseSharpshooter=false;x.uUseGWM=false;}
 return vOldSet(key,value)};
function vWeaponEntry(x){return U_WEAPONS.find(a=>a[0]===(x.uWeapon||'none'))||U_WEAPONS[0]}
function vWeaponModes(x){let w=vWeaponEntry(x),p=w[5].split(' '),arr=[['normal',p.includes('ranged')?'Дальнобойная атака':'Рукопашная атака']];if(p.includes('thrown')&&!p.includes('ranged'))arr.push(['throw','Метательная атака']);if(p.includes('versatile'))arr.push(['twohand','Атака двумя руками (универсальное)']);return arr}
function v31CanOffhand(x){
 const info=vWeaponEntry(x), properties=String(info?.[5]||'').split(' '),id=info?.[0],kind=info?.[4];
 const featNames=uFeatNames(x);
 const dual=featNames.some(n=>/^(Боец с двумя оружиями|Мастер двух оружий|Две руки|Dual Wielder)$/i.test(n));
 if(!info||!id||id==='none'||kind==='unarmed'||properties.includes('ranged')||properties.includes('twohand')||x.uShield||x.uWeaponMode==='twohand'||x.uWeaponMode==='throw')return false;
 return !!(properties.includes('light')||dual)&&!properties.includes('loading');
}
function vWeaponInfo(x){let w=vWeaponEntry(x),p=w[5].split(' '),modes=vWeaponModes(x),mode=modes.some(v=>v[0]===x.uWeaponMode)?x.uWeaponMode:'normal',thrown=mode==='throw'||(p.includes('ranged')&&p.includes('thrown')),ranged=p.includes('ranged'),isRangedAttack=ranged||thrown,meleeAttack=!isRangedAttack,weaponRanged=ranged, finess=p.includes('finesse');
 const monk= getClassLevel(x,'Монах')>0&&!ranged&&(w[4]==='simple'||w[4]==='unarmed'||['shortsword'].includes(w[0]))&&!p.includes('twohand')&&!p.includes('heavy')&&(x.uArmor==='none'||!x.uArmor)&&!x.uShield;
 const forceStr=!(ranged&&!thrown)&&!finess&&!monk;
 const useDex=ranged&&!thrown?true:(finess||monk)?x.uUseDex!==false:false;
 const abilityIndex=useDex?1:0;
 let profClasses=Object.keys(x.classLevels||{});let martial=profClasses.some(cl=>['Воин','Варвар','Паладин','Следопыт'].includes(cl));
 let simple=profClasses.some(cl=>['Воин','Варвар','Паладин','Следопыт','Монах','Плут','Жрец','Друид','Бард','Колдун','Изобретатель'].includes(cl));
 let first=x.levelRoute?.[0]||x.class;let specific=(first==='Плут'&&['rapier','shortsword','longsword','handcrossbow'].includes(w[0]))||(first==='Бард'&&['rapier','shortsword','longsword','handcrossbow'].includes(w[0]))||(first==='Монах'&&['shortsword'].includes(w[0]))||(first==='Волшебник'&&['dagger','quarterstaff','lightcrossbow','dart','sling'].includes(w[0]))||(first==='Чародей'&&['dagger','quarterstaff','lightcrossbow','dart','sling'].includes(w[0]));
 // A second class does not automatically grant the starting weapon proficiencies of that class.
 let firstMartial=['Воин','Варвар','Паладин','Следопыт'].includes(first);let firstSimple=['Воин','Варвар','Паладин','Следопыт','Монах','Плут','Жрец','Друид','Бард','Колдун','Изобретатель'].includes(first);
 let proficiency= w[0]==='none'||w[4]==='unarmed'||w[4]==='simple'&&(firstSimple||specific)||w[4]==='martial'&&(firstMartial||specific);
 let sources=[];if(proficiency)sources.push('Стартовый класс / классовое владение');
 if(x.uWeaponProficient===true&&!proficiency){proficiency=true;sources.push('Дополнительное владение (разрешено Мастером)')}
 let canRage=getClassLevel(x,'Варвар')>0&&meleeAttack&&!useDex;
 let canGWM=uFeatNames(x).includes('Мастер большого оружия')&&meleeAttack&&p.includes('heavy');
 let canSS=uFeatNames(x).includes('Меткий стрелок')&&weaponRanged;
 return {w,p,mode,thrown,ranged,isRangedAttack,meleeAttack,weaponRanged,forceStr,useDex,abilityIndex,proficiency,sources,canRage,canGWM,canSS,monk};}
uWeaponCalc=function(x){const q=vWeaponInfo(x),[id,name,base,damage,kind,properties]=q.w;let dice=base,ability=mod(uEffective(x)[q.abilityIndex]),magic=Math.max(0,Math.min(3,Number(x.uWeaponMagic)||0));if(q.mode==='twohand'){let m=properties.match(/versatile\s+(\dк\d+)/);if(m)dice=m[1]}
 if(id==='unarmed'){
   const monkLv=getClassLevel(x,'Монах');
   const martial=q.monk&&monkLv>0;
   const monkDie=monkLv>=17?10:monkLv>=11?8:monkLv>=5?6:4;
   const brawler=uFeatNames(x).includes('Драчун');
   const unarmedStyle=uHasChoice(x,'Безоружный бой')||uHasChoice(x,'Сражение без оружия');
   const styleDie=unarmedStyle?(x.uShield||(x.savedWeapons||[]).some(a=>a.uWeapon!=='unarmed'&&a.uWeapon!=='none'&&!a.uOffhandWeapon)?6:8):0;
   const die=Math.max(martial?monkDie:0,brawler?4:0,styleDie);
   dice=die?'1к'+die:'1';
   magic=0; // a +N weapon does not automatically enchant unarmed strikes
 }
 let attack=ability+(q.proficiency?prof(x.level):0)+magic,bonus=ability+magic,extra=[];
 if(id==='unarmed'){
   const pureBasic=dice==='1';
   if(pureBasic)bonus+=1;
   extra.push(pureBasic?'Безоружный удар: 1 + модификатор Силы':('Безоружный удар: '+dice+' + модификатор характеристики'));
   if(q.monk)extra.push('Боевые искусства монаха: после действия Атака можно нанести безоружный удар бонусным действием (если выполнены условия)');
 }
 if(uHasChoice(x,'Стрельба')&&q.weaponRanged){attack+=2;extra.push('Стрельба +2 к атаке')}
 if(uHasChoice(x,'Метательное оружие')&&q.thrown){bonus+=2;extra.push('Метательное оружие +2 к урону')}
 if(id!=='unarmed'&&uHasChoice(x,'Дуэлянт')&&q.meleeAttack&&!q.p.includes('twohand')&&q.mode!=='twohand'&&!(x.uOffhandWeapon===true||x.uOffhandWeapon==='true')){bonus+=2;extra.push('Дуэлянт +2 к урону')}
 if(q.canRage&&x.uRaging){let lv=getClassLevel(x,'Варвар'),rage=lv>=16?4:lv>=9?3:2;bonus+=rage;extra.push('Ярость +'+rage+' к урону')}
 if(q.canSS&&x.uUseSharpshooter){attack-=5;bonus+=10;extra.push('Меткий стрелок −5/+10')}
 if(q.canGWM&&x.uUseGWM){attack-=5;bonus+=10;extra.push('Мастер большого оружия −5/+10')}
 return {name,dice,damage,properties,kind,attack,bonus,ability,proficient:q.proficiency,isRanged:q.weaponRanged,isThrown:q.p.includes('thrown'),isThrow:q.thrown,extra,range:q.isRangedAttack?((properties.match(/\d+\/\d+/)||[])[0]||'—'):'5 футов',heavy:q.p.includes('heavy')};};
uWeaponPanel=function(x){let q=vWeaponInfo(x),w=uWeaponCalc(x),enchant=[['0','Обычный'],['1','+1'],['2','+2'],['3','+3']];let dexAvail=!q.forceStr&&!q.ranged||q.ranged&&q.thrown&&q.p.includes('finesse');let statControl=q.ranged&&!q.thrown?'<p class="v-note">Дальнобойное оружие использует Ловкость.</p>':dexAvail?uSelect('Характеристика атаки','uUseDex',[['true','Ловкость'],['false','Сила']]):'<p class="v-note">Для этого оружия используется Сила.</p>';
 let profCtrl=q.proficiency?'<p class="v-note">✓ Владение установлено: '+esc(q.sources.join('; '))+'. Бонус мастерства уже добавлен.</p>':uSelect('Дополнительное владение (только с разрешения Мастера)','uWeaponProficient',[['false','Без владения'],['true','Разрешено Мастером']]);
 return `<section class="panel span12 v-weapon-panel"><h2>⚔ Оружие и атаки</h2><p class="muted-sm">Способ атаки, характеристика и боевые опции ограничены свойствами оружия. Броски — физическими кубиками.</p><div class="triple">${uSelect('Оружие','uWeapon',U_WEAPONS.map(a=>[a[0],a[1]]))}${uSelect('Зачарование','uWeaponMagic',enchant)}${uSelect('Способ атаки','uWeaponMode',vWeaponModes(x))}</div><div class="triple">${statControl}${profCtrl}${q.meleeAttack?uSelect('Оружие во второй руке','uOffhandWeapon',[['false','Нет'],['true','Да']]):''}</div><div class="triple">${q.canRage?uSelect('Ярость варвара','uRaging',[['false','Не активна'],['true','Активна']]):''}${q.canSS?uSelect('Меткий стрелок: −5/+10','uUseSharpshooter',[['false','Выкл'],['true','Вкл']]):''}${q.canGWM?uSelect('Мастер большого оружия: −5/+10','uUseGWM',[['false','Выкл'],['true','Вкл']]):''}</div><div class="feature"><h3>${esc(w.name)}${Number(x.uWeaponMagic||0)?' +'+x.uWeaponMagic:''}</h3><div class="triple"><p><b>Атака:</b> ${fmt(w.attack)}</p><p><b>Урон:</b> ${esc(w.dice)} ${fmt(w.bonus)} (${esc(w.damage)})</p><p><b>Дистанция:</b> ${esc(w.range)}</p></div><p class="muted-sm">${esc(q.proficiency?'Мастерство учтено':'Без подтверждённого владения — бонус мастерства не учитывается')}. ${esc(q.w[5]||'Без свойств')}. ${esc(w.extra.join('; '))}</p>${q.canSS?'<p class="muted-sm">Другие эффекты «Меткого стрелка» применяются по собственным условиям, в том числе к некоторым метательным атакам.</p>':''}</div></section>`;};
const vOldCombat=uCombat;
uCombat=function(x){let b=vOldCombat(x);if(x.uArmor&&!vArmorValid(x,x.uArmor)){b.note+=' · Недостаточно Силы: выбранный ранее доспех заблокирован до исправления.';}
 b.initiative=mod(uEffective(x)[1])+Number(x.initiativeExtra||0)+(uFeatNames(x).includes('Бдительный')?5:0);
 if(getClassLevel(x,'Бард')>=2)b.initiative+=Math.floor(prof(x.level)/2);
 if(getClassLevel(x,'Следопыт')>=3&&/Сумрачный охотник/i.test(x.subByClass?.['Следопыт']||''))b.initiative+=mod(uEffective(x)[4]);
 if(getClassLevel(x,'Волшебник')>=2&&/Военная магия/i.test(x.subByClass?.['Волшебник']||''))b.initiative+=mod(uEffective(x)[3]);
 if(getClassLevel(x,'Плут')>=3&&/Дуэлянт|Сорвиголова/i.test(x.subByClass?.['Плут']||''))b.initiative+=mod(uEffective(x)[5]);return b;};
const vOldCombatPanel=uCombatPanel;
uCombatPanel=function(x){let html=vOldCombatPanel(x),a=U_ARMOR.find(r=>r[0]===(x.uArmor||'none'))||U_ARMOR[0],req=V_ARMOR_REQ[a[0]];let strength=uEffective(x)[0],desc=V_ARMOR_DESC[a[0]]||'',warning=req&&strength<req?`<p class="v-warning">Недостаточно Силы: требуется ${req}, сейчас ${strength}. Сохранённый доспех не считается пригодным для ношения по домашнему правилу.</p>`:'';
 html=html.replace('</h2>','</h2><div class="v-rule">'+esc(desc)+(req?' · Требование Силы: '+req:' · Требование Силы: нет')+'. '+(req?'По правилам 2014 недостаток Силы обычно уменьшает скорость на 10 футов; здесь действует запрет Мастера.':'')+'</div>'+warning);
 let init=uCombat(x),dex=mod(uEffective(x)[1]),auto=init.initiative-dex-Number(x.initiativeExtra||0);
 html=html.replace('<h3>Кости хитов:',`<div class="v-initiative"><b>Расчёт инициативы:</b> ${fmt(dex)} (ЛОВ) ${auto?fmt(auto)+' (черты и классы)':''} ${Number(x.initiativeExtra||0)?fmt(Number(x.initiativeExtra))+' (ручная поправка)':''} = <strong>${fmt(init.initiative)}</strong><label>Ручная корректировка инициативы <input type="number" step="1" value="${Number(x.initiativeExtra||0)}" onchange="vManualInitiative(this.value)" aria-label="Ручная корректировка инициативы"></label><small>Дополнительные источники или разрешение Мастера; бонус «Бдительного» включается автоматически.</small></div><h3>Кости хитов:`);
 return html;};
function vManualInitiative(value){let n=Number(value);if(!Number.isInteger(n)||Math.abs(n)>100)return alert('Укажите целую числовую поправку.');c().initiativeExtra=n;save();render()}

// Death saving throws end at the first terminal outcome.
function vDeathStatus(x){if(Number(x.hp)>0)return 'awake';if(Number(x.deathFail||0)>=3)return 'dead';if(Number(x.deathSuccess||0)>=3)return 'stable';return 'rolling'}
extDeathRoll=function(){let x=c();if(vDeathStatus(x)!=='rolling')return alert('Броски завершены. Сбросьте счётчики или восстановите здоровье.');let n=Number(document.getElementById('extDeathRoll')?.value);if(!Number.isInteger(n)||n<1||n>20)return alert('Введите натуральный результат от 1 до 20.');x.vDeathHistory=x.vDeathHistory||[];x.vDeathHistory.push([x.deathSuccess||0,x.deathFail||0,x.hp||0]);if(n===20){x.hp=1;x.deathSuccess=0;x.deathFail=0;}else if(n===1){x.deathFail=Math.min(3,(x.deathFail||0)+2)}else if(n>=10){x.deathSuccess=Math.min(3,(x.deathSuccess||0)+1)}else x.deathFail=Math.min(3,(x.deathFail||0)+1);save();render()};
extDeathAdjust=function(kind,delta){let x=c(),key=kind==='success'?'deathSuccess':'deathFail';if(delta>0&&vDeathStatus(x)!=='rolling')return; x.vDeathHistory=x.vDeathHistory||[];x.vDeathHistory.push([x.deathSuccess||0,x.deathFail||0,x.hp||0]);x[key]=Math.max(0,Math.min(3,(Number(x[key])||0)+delta));save();render()};
const vOldDeathPanel=extDeathPanel;
extDeathPanel=function(x){let html=vOldDeathPanel(x),status=vDeathStatus(x),label={awake:'Персонаж в сознании',rolling:'Продолжайте броски',dead:'Три провала: персонаж погиб',stable:'Три успеха: персонаж стабилен'}[status];let extra=`<p class="v-death-note">${label}. ${status==='rolling'?'Натуральная 1 — 2 провала; натуральная 20 — 1 HP.':'Броски прекращены.'}</p><button class="small" onclick="vDeathUndo()" ${(x.vDeathHistory||[]).length?'':'disabled'}>Отменить последний результат</button>`;return html.replace('</h2>','</h2>'+extra).replace(/(<input[^>]*id="extDeathRoll"[^>]*>)/,'$1').replace('onclick="extDeathRoll()"',`onclick="extDeathRoll()" ${status==='rolling'?'':'disabled'}`);};
function vDeathUndo(){let x=c(),a=x.vDeathHistory||[];if(!a.length)return;let p=a.pop();x.deathSuccess=p[0];x.deathFail=p[1];x.hp=p[2];save();render()}
const vOldDeathReset=extDeathReset;extDeathReset=function(){c().vDeathHistory=[];vOldDeathReset()};

// Same name, different class: preserve source-specific rules.
const vPriorFeatureDesc=featureDescription;
featureDescription=function(name,cl){let s=String(name||'');if(/Защита без доспехов/i.test(s)){if(cl==='Варвар')return 'КД без доспеха: 10 + модификатор Ловкости + модификатор Телосложения. Щит разрешён. Формула не суммируется с другими способами расчёта КД.';if(cl==='Монах')return 'КД без доспеха и щита: 10 + модификатор Ловкости + модификатор Мудрости. Требуется отсутствие доспеха и щита; не суммируется с другими формулами.';}return vPriorFeatureDesc(name,cl)};

// Non-official classes without documented prerequisites require explicit DM authorization.
const vOldReqText=reqText,vOldReqMet=reqMet;
reqText=function(cl){if(MULTI_REQ[cl])return vOldReqText(cl);return EXT_CLASS_META?.[cl]?'Не указано в проверенном источнике — решение Мастера':'Требования не установлены'};
reqMet=function(x,cl){if(MULTI_REQ[cl]){let req=MULTI_REQ[cl],scores=uEffective(x);return req.includes('OR')?scores[0]>=13||scores[1]>=13:req.every(i=>scores[i]>=13)}return !!x.vDMUnknownMulticlass};
mayMulticlass=function(x,cl){return Object.keys(x.classLevels||{}).every(k=>reqMet(x,k))&&reqMet(x,cl)};
function vDMClassOverride(value){c().vDMUnknownMulticlass=!!value;save();render()}

// Race constraints: base and source bonuses stay separate. Unknown sources are not guessed.
function vRaceProfile(r){let name=String(r||'').toLowerCase();if(/человек/.test(name)){return /вариант|альтернатив/.test(name)?{kind:'two',label:'Альтернативный человек: +1 к двум РАЗНЫМ характеристикам (PHB 2014)'}:{kind:'fixed',values:[1,1,1,1,1,1],label:'Обычный человек: +1 ко всем шести характеристикам (PHB 2014)'}}
 if(/тифлинг/.test(name)){if(/ферал|дикий/.test(name))return {kind:'fixed',values:[0,2,0,1,0,0],label:'Феральный тифлинг SCAG: Ловкость +2, Интеллект +1'};if(/диспатер|гласиа/.test(name))return {kind:'fixed',values:[0,1,0,0,0,2],label:'Тифлинг MTF: Ловкость +1, Харизма +2'};if(/фиерна/.test(name))return {kind:'fixed',values:[0,0,0,0,1,2],label:'Тифлинг MTF: Мудрость +1, Харизма +2'};if(/левистус/.test(name))return {kind:'fixed',values:[0,0,1,0,0,2],label:'Тифлинг MTF: Телосложение +1, Харизма +2'};if(/зариэль/.test(name))return {kind:'fixed',values:[1,0,0,0,0,2],label:'Тифлинг MTF: Сила +1, Харизма +2'};if(/асмод|баалзебул|маммон|мефистофель|язык дьявола|адское пламя|крылат|^тифлинг$/.test(name))return {kind:'fixed',values:[0,0,0,1,0,2],label:'Тифлинг PHB/Асмодей: Интеллект +1, Харизма +2'};return {kind:'unknown',label:'Точный набор бонусов этой разновидности уточняется по её источнику.'}}
 if(/астральный эльф|астральн.*эльф|эльф.*астральн/.test(name)||/обновлённый|мультивселен|спеллджаммер|автогном|гифф|хадози|плазмоид/.test(name))return {kind:'flexible',label:'Происхождение с гибким распределением: +2 к одной и +1 к другой ИЛИ +1 к трём разным характеристикам (если разрешено книгой).'};
 if(/эльф.*высш|высш.*эльф/.test(name))return {kind:'fixed',values:[0,2,0,1,0,0],label:'Высший эльф PHB: Ловкость +2 и Интеллект +1'};
 if(/эльф.*лесн|лесн.*эльф/.test(name))return {kind:'fixed',values:[0,2,0,0,1,0],label:'Лесной эльф PHB: Ловкость +2 и Мудрость +1'};
 if(/дроу/.test(name))return {kind:'fixed',values:[0,2,0,0,0,1],label:'Дроу PHB: Ловкость +2 и Харизма +1'};
 if(/эльф/.test(name)&&!name.includes('астраль'))return {kind:'fixed',values:[0,2,0,0,0,0],label:'Эльф PHB: Ловкость +2 (дополнительные бонусы подрасы уточняются)'};
 if(/дварф|дворф/.test(name)){let a=[0,0,2,0,0,0];if(/горн/.test(name))a[0]=2;else if(/холм/.test(name))a[4]=1;return {kind:'fixed',values:a,label:'Дварф PHB: Телосложение +2; горный Сила +2, холмовой Мудрость +1 (для других вариантов уточняется источник)'}}
 if(/полурослик/.test(name)){let a=[0,2,0,0,0,0];if(/коренаст|стойк/.test(name))a[2]=1;else if(/легконог/.test(name))a[5]=1;return {kind:'fixed',values:a,label:'Полурослик PHB: Ловкость +2; дополнительные бонусы зависят от подрасы'}}
 if(/гном/.test(name)&&!/автогном/.test(name)){let a=[0,0,0,2,0,0];if(/лесн/.test(name))a[1]=1;else if(/скальн/.test(name))a[2]=1;return {kind:'fixed',values:a,label:'Гном PHB: Интеллект +2; лесной Ловкость +1, скальный Телосложение +1'}}
 if(/полуорк/.test(name))return {kind:'fixed',values:[2,0,1,0,0,0],label:'Полуорк PHB: Сила +2, Телосложение +1'};
 if(/драконорожд/.test(name)&&!/хромат|металл|самоцвет|обновлён/.test(name))return {kind:'fixed',values:[2,0,0,0,0,1],label:'Драконорождённый PHB: Сила +2, Харизма +1'};
 if(/аасимар.*защитн/.test(name))return {kind:'fixed',values:[0,0,0,0,1,2],label:'Аасимар защитник VGM: Мудрость +1, Харизма +2'};
 if(/аасимар.*карател/.test(name))return {kind:'fixed',values:[0,0,1,0,0,2],label:'Аасимар каратель VGM: Телосложение +1, Харизма +2'};
 if(/аасимар.*падш/.test(name))return {kind:'fixed',values:[1,0,0,0,0,2],label:'Аасимар падший VGM: Сила +1, Харизма +2'};
 if(/голиаф/.test(name))return {kind:'fixed',values:[2,0,1,0,0,0],label:'Голиаф VGM: Сила +2, Телосложение +1'};
 if(/генази/.test(name)&&!/обновлён/.test(name)){let a=[0,0,2,0,0,0];if(/воздух/.test(name))a[1]=1;else if(/земл/.test(name))a[0]=1;else if(/огн/.test(name))a[3]=1;else if(/вод/.test(name))a[4]=1;return {kind:'fixed',values:a,label:'Генази EEPC: Телосложение +2 и +1 к характеристике своей стихии'}}

 return {kind:'unknown',label:'Для этого варианта пока не подтверждены числовые расовые бонусы. Произвольные прибавки заблокированы; используйте первоисточник.'};}
function vLegalRaceBonuses(x){const r=vRaceProfile(x.race),raw=(Array.isArray(x.raceBonuses)?x.raceBonuses:[]).map(Number),zeros=[0,0,0,0,0,0];if(r.kind==='fixed')return [...r.values];if(r.kind==='unknown')return zeros;
 if(r.kind==='two'){let on=raw.map((v,i)=>v===1?i:-1).filter(i=>i>=0);if(on.length!==2||raw.some(v=>v!==0&&v!==1)){on=[0,1]}return zeros.map((_,i)=>on.includes(i)?1:0)}
 if(r.kind==='flexible'){let clean=zeros.map((_,i)=>Number.isInteger(raw[i])&&raw[i]>=0&&raw[i]<=2?raw[i]:0);let sorted=clean.filter(Boolean).sort((a,b)=>b-a);if(JSON.stringify(sorted)==='[2,1]'||JSON.stringify(sorted)==='[1,1,1]')return clean;return [2,1,0,0,0,0]};return zeros;}
const vOldRaceBonus=uBonusSet;
uBonusSet=function(i,source,value){if(source!=='race')return vOldRaceBonus(i,source,value);alert('Расовые бонусы распределяются через карточку расы с проверкой допустимой суммы.');render()};
function vSetRaceBonuses(index,other,kind){let x=c(),r=vRaceProfile(x.race),a=[0,0,0,0,0,0];if(r.kind==='two'&&index!==other){a[index]=1;a[other]=1}else if(r.kind==='flexible'){if(kind==='three'){let ids=[index,other,Number(document.getElementById('vRaceThird')?.value)];if(new Set(ids).size!==3)return alert('Выберите три разные характеристики');ids.forEach(i=>a[i]=1)}else{if(index===other)return alert('Выберите разные характеристики');a[index]=2;a[other]=1}}else return; x.raceBonuses=a;save();render()}
function vRaceSelectors(x){let r=vRaceProfile(x.race),a=vLegalRaceBonuses(x),opts=(selected)=>U_STAT_NAMES.map((n,i)=>`<option value="${i}" ${i===selected?'selected':''}>${n}</option>`).join('');let ids=a.map((v,i)=>v?i:-1).filter(i=>i>=0);if(r.kind==='fixed'||r.kind==='unknown')return `<p class="v-rule">${esc(r.label)}</p>${r.kind==='unknown'?'<p class="v-warning">Для этого происхождения автоматическое начисление пока не настроено. Не вводите расовые прибавки в базовые значения, если хотите сохранять их раздельно.</p>':''}`;
 let first=ids[0]??0,second=ids[1]??1,third=ids[2]??2;
 return `<div class="v-race-choices"><h3>Распределение расовых характеристик</h3><p>${esc(r.label)}</p>${r.kind==='flexible'?`<label>Схема <select id="vRaceScheme" onchange="vRaceSchemeChanged()"><option value="two" ${a.includes(2)?'selected':''}>+2 и +1</option><option value="three" ${a.filter(Boolean).length===3?'selected':''}>+1, +1 и +1</option></select></label>`:''}<div class="triple"><label>Первая характеристика <select id="vRaceFirst">${opts(first)}</select></label><label>Вторая характеристика <select id="vRaceSecond">${opts(second)}</select></label>${r.kind==='flexible'?`<label id="vRaceThirdWrap" ${a.includes(2)?'hidden':''}>Третья характеристика <select id="vRaceThird">${opts(third)}</select></label>`:''}</div><button class="primary" type="button" onclick="vSetRaceBonuses(+document.getElementById('vRaceFirst').value,+document.getElementById('vRaceSecond').value,document.getElementById('vRaceScheme')?.value)">Применить расовые бонусы</button><p class="v-small">Текущая прибавка: ${a.map((n,i)=>n?U_STAT_NAMES[i]+' +'+n:'').filter(Boolean).join(', ')}</p></div>`;}
function vRaceSchemeChanged(){document.getElementById('vRaceThirdWrap')?.toggleAttribute('hidden',document.getElementById('vRaceScheme').value!=='three')}
const vOriginalAbilitySources=uAbilitySources;
uAbilitySources=function(x){let data=vOriginalAbilitySources(x),legal=vLegalRaceBonuses(x);data.bonuses=data.bonuses.map((b,i)=>b-Number(data.race[i]||0)+legal[i]);data.race=legal;data.scores=data.base.map((n,i)=>Math.min(30,Number(n)+data.bonuses[i]));return data};
const vOldChangeRace=changeRace;
changeRace=function(value){const x=c(),old=x.race;if(value!==old)x.raceBonuses=[0,0,0,0,0,0];vOldChangeRace(value)};

// Race details: explicit sourced variants rather than generic filler.
const V_RACE_NOTES=[
 [/астральн.*эльф|эльф.*астральн/i,{pro:'Астральный транс: во время транса можно получать сменное владение навыком и оружием либо инструментом, как указано в Spelljammer.',pass:'Тёмное зрение 60 футов; фейское происхождение; астральный шаг бонусным действием на 30 футов, число применений равно бонусу мастерства, все восстанавливаются после продолжительного отдыха. Астральный огонь: один заговор на выбор — «Пляшущие огоньки», «Свет» или «Священное пламя»; его базовая характеристика — ИНТ, МДР или ХАР по выбору.',res:'Преимущество против очарования, иммунитет к магическому сну (эльфийские особенности).',diff:'Spelljammer: Astral Elf — отдельный вариант; не получает автоматически сразу все три заговора. Выбор одного заговора и магической характеристики требуется делать отдельно.'}],
 [/тифлинг/i,{pro:'Языки: Общий и Инфернальный (PHB).',pass:'Тёмное зрение 60 футов; инфернальное наследие (заговор и заклинания на определённых уровнях) зависит от разновидности.',res:'Сопротивление урону огнём (для большинства наследий 2014).',diff:'Разные линии наследия меняют прибавки характеристик и набор врождённой магии. Крылатая разновидность SCAG заменяет «Инфернальное наследие» крыльями и скоростью полёта 30 футов, если разрешена Мастером.'}],
 [/дварф|дворф/i,{pro:'Владение боевым топором, ручным топором, лёгким и боевым молотом; одним набором инструментов ремесленника (PHB).',pass:'Тёмное зрение 60 футов, скорость 25 футов, каменная хитрость.',res:'Преимущество спасбросков против яда и сопротивление урону ядом.',diff:'Горный дварф получает владение лёгкими и средними доспехами; холмовой дварф получает дополнительные хиты.'}],
 [/человек/i,{pro:'Обычный человек не получает дополнительных владений; альтернативный человек получает владение одним навыком на выбор.',pass:'Скорость 30 футов; альтернативный человек получает обязательную черту на 1-м уровне.',res:'Встроенных сопротивлений нет.',diff:'Обычный: +1 ко всем характеристикам. Альтернативный: по +1 к двум разным характеристикам, дополнительный навык и черта. Эти варианты не суммируются.'}]
 ];
const vOldRacePanel=extRacePanel;
extRacePanel=function(x){let html=vOldRacePanel(x),group=extGroup(x.race),note=V_RACE_NOTES.find(([re])=>re.test(x.race))?.[1],fallback='Еще не встречал представителя данного вида';
 html=html.replace(/<p class="ext-notice">Для этого облика пока нет достоверной иллюстрации; случайное изображение другой расы не подставляется\.<\/p>/g,`<div class="v-race-fallback">${fallback}</div>`);
 let info=note||{pro:'Владения зависят от выбранного варианта и его первоисточника.',pass:'Особенности выбранной разновидности перечислены в справочнике. Точные значения требуют сверки; не используйте свойства другой версии.',res:'Сопротивления не подтверждены для данного варианта.',diff:'Отличия подрасы нужно проверять по указанной книге; несовместимые версии не складываются.'};
 let specific=vSpecificRaceVariant(x.race);if(specific)info={...info,...specific};let card=`<div class="v-race-detail"><h3>Владения</h3><p>${esc(info.pro)}</p><h3>Постоянные и активируемые особенности</h3><p>${esc(info.pass)}</p><h3>Сопротивления и иммунитеты</h3><p>${esc(info.res)}</p><aside class="v-difference"><b>Отличия выбранной подрасы / версии</b><p>${esc(info.diff)}</p><p><b>Выбрано:</b> ${esc(x.race)}.</p></aside>${vRaceSelectors(x)}</div>`;
 html=html.replace('<h3>Расовые способности</h3>',card+'<h3>Краткая выдержка из источника</h3>');
 return html.replace(/<h3>Краткая выдержка из источника<\/h3><p>[\s\S]*?<\/p>/,'');};
// Add the well-known 2014 tiefling options to the variant selector if missing.
const V_TIEFLING_VARIANTS=['Тифлинг (Асмодей)','Тифлинг (Баалзебул)','Тифлинг (Диспатер)','Тифлинг (Фиерна)','Тифлинг (Гласиа)','Тифлинг (Левистус)','Тифлинг (Маммон)','Тифлинг (Мефистофель)','Тифлинг (Зариэль)','Тифлинг (ферал)','Тифлинг (крылатый)','Тифлинг (Язык дьявола)','Тифлинг (Адское пламя)'];
for(const name of V_TIEFLING_VARIANTS){if(!RACES[name])RACES[name]=['Вариант наследия: '+(name.includes('крылатый')?'SCAG':name.includes('ферал')?'SCAG':'Mordenkainen’s Tome of Foes / SCAG')+'. Используйте соответствующую замену особенностей, не суммируйте варианты.',''];}

// Tooltips rendered inside containers: fixed viewport overlay on touch, dismissible.
function vUpgradeTooltip(){document.querySelectorAll('.help-content').forEach(t=>{if(t.dataset.vBound)return;t.dataset.vBound='1';t.style.maxWidth='min(440px, calc(100vw - 28px))';});}
let vModalClose=()=>{const m=document.getElementById('vHelpBackdrop');if(m)m.remove()};
function vOpenHelp(content){vModalClose();let m=document.createElement('div');m.id='vHelpBackdrop';m.innerHTML=`<div class="v-help-card" role="dialog" aria-modal="true"><button type="button" class="v-help-close" onclick="vModalClose()">Закрыть ×</button>${content}</div>`;m.addEventListener('click',e=>{if(e.target===m)vModalClose()});document.body.append(m)}
document.addEventListener('click',e=>{let trigger=e.target.closest('.help-wrap, .help-dot, .help-trigger, [data-help]');if(!trigger)return;let tip=trigger.closest('.help-wrap')?.querySelector('.help-content')||trigger.querySelector('.help-content');if(tip){e.preventDefault();e.stopPropagation();vOpenHelp(tip.innerHTML)}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')vModalClose()});

// Consistent combat summary; don't parse prose to reconstruct numbers.
tabSidebar=function(x){const mods=uEffective(x),level=Object.entries(x.classLevels||{[x.class]:x.level}).filter(([,n])=>n>0).map(([k,n])=>k+' '+n).join(' / '),combat=uCombat(x),max=extEffectiveStats(x),temp=Number(x.tempHp??x.tempHP??x.hpTemp??0)||0;
 let side=document.getElementById('quick-sidebar');if(!side)return;
 side.innerHTML=`<div class="s-header"><div class="s-avatar">♞</div><div><h2>${esc(x.name||'Новый персонаж')}</h2><div class="s-sub">${esc(level||x.class+' '+x.level)}<br>${esc(extGroup(x.race)||'Раса не выбрана')}</div></div></div><div class="s-abilities">${stats.map((q,i)=>`<div class="s-ability">${q}<b>${mods[i]}</b><span>${fmt(mod(mods[i]))}</span></div>`).join('')}</div><div class="s-stats"><div class="s-stat">Уровень <b>${x.level||1}</b></div><div class="s-stat">Хиты <b>${x.hp||0}/${max.hpMax}${temp?' · врем. +'+temp:''}</b></div><div class="s-stat">КД <b>${combat.ac}</b></div><div class="s-stat">Мастерство <b>${fmt(prof(x.level||1))}</b></div><div class="s-stat">Инициатива <b>${fmt(combat.initiative)}</b></div><div class="s-stat">Скорость <b>${max.speed} фт.</b></div></div>`;};

// Keep advancement controls under Growth, but display class composition after the race card.

registerRenderStep(function(next){const x=c();if(x.uArmor&&!vArmorValid(x,x.uArmor)){x.uArmor='none';x.uArmorMagic=0;save()}
 if(Array.isArray(x.raceBonuses)){const legal=vLegalRaceBonuses(x);if(x.raceBonuses.some((v,i)=>Number(v)!==legal[i])){x.raceBonuses=legal;save()}}
 if(Number(x.deathFail||0)>=3&&Number(x.deathSuccess||0)>=3){x.deathSuccess=2;save()}
 next();const hero=document.querySelector('.tab-page[data-tab="hero"]'),growth=document.querySelector('.tab-page[data-tab="growth"]'),combat=document.querySelector('.tab-page[data-tab="combat"]');if(!hero||!growth||!combat)return;
 const multi=[...growth.querySelectorAll('section.panel')].find(e=>e.querySelector('h2')?.textContent.includes('Мультиклассирование'));
 if(multi){const race=hero.querySelector('#extRacePanel');if(race)race.after(multi);else hero.prepend(multi);let levelRow=multi.querySelector('#nextClass')?.closest('.pair');if(levelRow){const levelPanel=document.createElement('section');levelPanel.className='panel span12';levelPanel.innerHTML='<h2>⬆ Повышение уровня классов</h2><p>Общий уровень и повышение конкретного класса. Добавление второго класса выполняется здесь при повышении.</p>';levelPanel.append(levelRow);growth.prepend(levelPanel);}}
 // Move the entire weapon card directly under the armor and hit-dice card.
 let armor=combat.querySelector('#uCombatPanel'),weapon=[...combat.querySelectorAll('section.panel')].find(s=>s.querySelector('h2')?.textContent.includes('Оружие и атаки'));
 if(armor&&weapon)armor.after(weapon);
 const baseCombat=[...combat.querySelectorAll('section.panel')].find(e=>e.querySelector('h2')?.textContent.trim()==='Бой');if(baseCombat){for(const label of baseCombat.querySelectorAll('label'))if(label.textContent.trim()==='Бонус инициативы')label.parentElement.remove();}
 const armorSelect=armor?.querySelector('select[onchange="uSet(\'uArmor\',this.value)"]');if(armorSelect){for(const opt of armorSelect.options){if(opt.value!=='none'&&!vArmorValid(x,opt.value)){opt.disabled=true;opt.title='Нужна Сила '+V_ARMOR_REQ[opt.value]}}}
 let classPanel=hero.querySelector('section.panel');if(classPanel&&EXT_CLASS_META?.[x.class]&&!MULTI_REQ[x.class])classPanel.insertAdjacentHTML('beforeend',`<div class="v-rule">Требования мультиклассирования для этого класса не подтверждены. <label><input type="checkbox" onchange="vDMClassOverride(this.checked)" ${x.vDMUnknownMulticlass?'checked':''}> Разрешение Мастера для класса с неопределёнными требованиями</label></div>`);
 document.querySelectorAll('.u-stat-manual').forEach(el=>{const label=[...el.querySelectorAll('label')].find(l=>l.textContent.trim().startsWith('Раса'));if(label)label.outerHTML='<span class="v-race-fixed-summary">Расовый бонус: выбирается в карточке расы</span>';});
 document.querySelectorAll('.feat-selector').forEach(s=>s.classList.add('v-feat-select'));document.querySelectorAll('.feat-committed').forEach(b=>b.classList.add('v-feat-committed'));vUpgradeTooltip();tabSidebar(c());tabSwitch(tabSelected);
});

const V_TIEFLING_DETAILS={
 'Асмодей':'Наследие Асмодея: заговор «Чудотворство»; с 3-го уровня «Адское возмездие» как заклинание 2-го круга один раз за продолжительный отдых; с 5-го — «Тьма» один раз за продолжительный отдых.',
 'Баалзебул':'Наследие Баалзебула: «Чудотворство», «Луч болезни» на 3-м уровне и «Корона безумия» на 5-м уровне (по одному применению соответствующих уровней между продолжительными отдыхами).',
 'Диспатер':'Наследие Диспатера: «Чудотворство», «Маскировка» на 3-м уровне и «Обнаружение мыслей» на 5-м уровне.',
 'Фиерна':'Наследие Фиерны: «Друзья», «Очарование личности» на 3-м уровне и «Внушение» на 5-м уровне.',
 'Гласиа':'Наследие Гласии: «Малая иллюзия», «Маскировка» на 3-м уровне и «Невидимость» на 5-м уровне.',
 'Левистус':'Наследие Левистуса: «Луч холода»; «Доспех Агатиса» 2-го круга с 3-го уровня; «Тьма» с 5-го уровня.',
 'Маммон':'Наследие Маммона: «Волшебная рука»; «Тензеров парящий диск» с 3-го уровня; «Волшебный замок» с 5-го уровня.',
 'Мефистофель':'Наследие Мефистофеля: «Волшебная рука»; «Огненные ладони» с 3-го уровня; «Пылающий клинок» с 5-го уровня.',
 'Зариэль':'Наследие Зариэль: «Чудотворство»; «Палящая кара» с 3-го уровня; «Клеймящая кара» с 5-го уровня.',
 'крылатый':'Крылья: скорость полёта 30 футов; замена «Инфернального наследия» при разрешении Мастера (SCAG).',
 'ферал':'Феральный тифлинг (SCAG) заменяет расовые повышения: Ловкость +2, Интеллект +1; остальные варианты наследия зависят от выбранных разрешённых замен.'
};
function vSpecificRaceVariant(name){if(/тифлинг/i.test(name)){for(const [key,d] of Object.entries(V_TIEFLING_DETAILS))if(name.toLowerCase().includes(key.toLowerCase()))return {pass:'Тёмное зрение 60 футов. '+d,diff:'Вариант '+name+'. '+d+' Базовые правила тифлинга сохраняются, если способность явно не заменена.'}}return null;}

const V_NEW_ART={"Эльф_m": "images/races/dfc51efd34ffd945.webp", "Эльф_f": "images/races/be00a99bbb1c11c1.webp", "Генази огня_m": "images/races/34cd4a2511f4c4b0.webp", "Генази огня_f": "images/races/c64dd19a5c45e466.webp", "Генази воды_m": "images/races/63a93eabb719bc09.webp", "Генази воды_f": "images/races/b9bfa8426d786a59.webp", "Плазмоид_m": "images/races/c6bb7256cb76ece2.webp", "Плазмоид_f": "images/races/de07fa85decc8706.webp", "Автогном_m": "images/races/58eccba7cf54c3da.webp", "Автогном_f": "images/races/cff9cf3b800a014b.webp", "Фея_m": "images/races/3941ebf74ca37648.webp", "Фея_f": "images/races/63a8fd37fed1547b.webp", "Гифф_m": "images/races/7b7d29d5b5ac4477.webp", "Гифф_f": "images/races/fde2040db433296f.webp", "Хадози_m": "images/races/02eecf88e0544770.webp", "Хадози_f": "images/races/d4d963e6a99858c7.webp"};
for(const [k,v] of Object.entries(V_NEW_ART)){if(!EXT_ART[k])EXT_ART[k]=v;}

/* v32 complete full-length illustrations: next two race groups in UI order */
EXT_ART['Аасимар_m']='images/races/e6a0c1f946cfdbc0.webp';
EXT_ART['Аасимар_f']='images/races/705e365f475e37ab.webp';
EXT_ART['Генази_m']='images/races/4e3d86e83d6a1b05.webp';
EXT_ART['Генази_f']='images/races/8d85e44b8f821761.webp';
window.V32_GENAZI_M=EXT_ART['Генази_m'];window.V32_GENAZI_F=EXT_ART['Генази_f'];

const vRaceBeforeArt=extRacePanel;
extRacePanel=function(x){const name=String(x.race||'');if(/генази.*огн/i.test(name)){EXT_ART['Генази_m']=V_NEW_ART['Генази огня_m'];EXT_ART['Генази_f']=V_NEW_ART['Генази огня_f'];}
 else if(/генази.*вод/i.test(name)){EXT_ART['Генази_m']=V_NEW_ART['Генази воды_m'];EXT_ART['Генази_f']=V_NEW_ART['Генази воды_f'];}
 else if(/генази/i.test(name)){EXT_ART['Генази_m']=window.V32_GENAZI_M;EXT_ART['Генази_f']=window.V32_GENAZI_F;}
 return vRaceBeforeArt(x);};

render();
