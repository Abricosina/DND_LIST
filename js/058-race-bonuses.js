
/* v40 — Tasha's customizable origin for every listed ancestry; data and UI remain offline. */
(function(){
'use strict';
const Z=[0,0,0,0,0,0];
const FIX={
 'Аасимар (защитник)':[0,0,0,0,1,2], 'Аасимар (каратель)':[0,0,1,0,0,2], 'Аасимар (падший)':[1,0,0,0,0,2],
 'Генази воздуха':[0,1,2,0,0,0], 'Генази земли':[1,0,2,0,0,0], 'Генази огня':[0,0,2,1,0,0], 'Генази воды':[0,0,2,0,1,0],
 'Голиаф':[2,0,1,0,0,0], 'Шадар-кай':[0,2,1,0,0,0], 'Эладрин':[0,2,0,0,0,1], 'Эльф (морской)':[0,2,1,0,0,0],
 'Тифлинг (Асмодей)':[0,0,0,1,0,2], 'Тифлинг (Баалзебул)':[0,0,0,1,0,2], 'Тифлинг (Диспатер)':[0,1,0,0,0,2], 'Тифлинг (Фиерна)':[0,0,0,0,1,2],
 'Тифлинг (Гласиа)':[0,1,0,0,0,2], 'Тифлинг (Левистус)':[0,0,1,0,0,2], 'Тифлинг (Маммон)':[0,0,0,1,0,2], 'Тифлинг (Мефистофель)':[0,0,0,1,0,2],
 'Тифлинг (Зариэль)':[1,0,0,0,0,2], 'Тифлинг (ферал)':[0,2,0,1,0,0], 'Тифлинг (крылатый)':[0,0,0,1,0,2], 'Тифлинг (Язык дьявола)':[0,0,0,1,0,2], 'Тифлинг (Адское пламя)':[0,0,0,1,0,2],
 'Ааракокра':[0,2,0,0,1,0],'Багбир':[2,1,0,0,0,0],
 'Ведалкен':[0,0,0,2,1,0],'Вердан':[0,0,1,0,0,2],
 'Гитъянки':[2,0,0,1,0,0],'Гитцерай':[0,0,0,1,2,0],
 'Гоблин':[0,2,1,0,0,0],'Грунг':[0,2,1,0,0,0],
 'Калаштар':[0,0,0,0,2,1],'Кенку':[0,2,0,0,1,0],
 'Кентавр':[2,0,0,0,1,0],'Кобольд':[-2,2,0,0,0,0],
 'Леонин':[1,0,2,0,0,0],'Локсодон':[0,0,2,0,1,0],
 'Минотавр':[2,0,1,0,0,0],'Орк':[2,0,1,-2,0,0],
 'Сатир':[0,1,0,0,0,2],'Табакси':[0,2,0,0,0,1],
 'Тортл':[2,0,0,0,1,0],'Тритон':[1,0,1,0,0,1],
 'Фирболг':[1,0,0,0,2,0],'Юань-ти (чистокровный)':[0,0,0,1,0,2],
 'Гном (глубинный)':[0,1,0,2,0,0],
 'Варфорджед':[0,0,2,0,0,0],'Людоящер':[0,0,2,0,1,0],
 'Полурослик (призрачный)':[0,2,0,0,1,0],
 'Дварф (дуэргар)':[1,0,2,0,0,0],
 'Чейнджлинг':[0,0,0,0,0,2],
 'Симикский гибрид':[0,0,2,0,0,0],
 'Полуэльф (вариант высшего эльфа)':[0,0,0,0,0,2],
 'Полуэльф (вариант лесного эльфа)':[0,0,0,0,0,2],
 'Полуэльф (вариант дроу)':[0,0,0,0,0,2]
};
// Each flexible secondary +1 is kept distinct; original editions with flexible abilities are not overwritten by fixed guesses.
const FLEX1=new Set(['Варфорджед','Чейнджлинг','Симикский гибрид',
 'Полуэльф','Полуэльф (вариант высшего эльфа)','Полуэльф (вариант лесного эльфа)','Полуэльф (вариант дроу)']);
const NATIVE_FLEX = name => /обновлённый|мультивселенная|автогном|гифф|дампир|плазмоид|фея|хадози|харенгон|хексблад|эльф \(астральный\)|драконорождённый \((хроматический|металлический|самоцветный)\)/i.test(name);
const OLD_PROFILE=vRaceProfile;
function v40Profile(name){
 name=String(name||'');
 if(!name)return {kind:'empty',label:'Сначала выберите расу.',pieces:[],original:Z.slice()};
 if(name==='Человек')return {kind:'fixed',original:[1,1,1,1,1,1],pieces:[1,1,1,1,1,1],label:'Стандарт: по +1 ко всем шести характеристикам.'};
 if(/человек.*(?:вариант|альтернативн)/i.test(name))return {kind:'two',original:[1,1,0,0,0,0],pieces:[1,1],label:'Стандарт: +1 к двум различным характеристикам (выбор игрока).'};
 if(NATIVE_FLEX(name))return {kind:'flexible',original:[2,1,0,0,0,0],pieces:[2,1],label:'Источник уже позволяет +2/+1 к разным характеристикам или +1/+1/+1 к трём разным.'};
 if(FLEX1.has(name)){
  if(/^Полуэльф/.test(name))return {kind:'halfelf',original:[0,0,0,0,0,2],pieces:[2,1,1],label:'Стандарт: +2 Харизма и +1 к двум другим разным характеристикам.'};
  if(name==='Варфорджед')return {kind:'plusone',original:[0,0,2,0,0,0],pieces:[2,1],label:'Стандарт: +2 Телосложение, +1 к другой характеристике на выбор.'};
  if(name==='Симикский гибрид')return {kind:'plusone',original:[0,0,2,0,0,0],pieces:[2,1],label:'Стандарт: +2 Телосложение, +1 к другой характеристике на выбор.'};
  if(name==='Чейнджлинг')return {kind:'plusone',original:[0,0,0,0,0,2],pieces:[2,1],label:'ERLW: +2 Харизма и +1 к одной другой характеристике.'};
 }
 const prev=OLD_PROFILE(name);
 if(prev.kind==='fixed'&&Array.isArray(prev.values)){
  let base=prev.values.slice(0,6).map(v=>Number(v)||0); // Fixed PHB / supplement entry.
  if(FIX[name])base=FIX[name].slice();
  return {kind:'fixed',original:base,pieces:base.filter(v=>v>0).sort((a,b)=>b-a),label:'Стандарт: '+base.map((v,i)=>v?U_STAT_NAMES[i]+' '+(v>0?'+':'')+v:'').filter(Boolean).join(', ')};
 }
 if(FIX[name]){const base=FIX[name].slice();return {kind:'fixed',original:base,pieces:base.filter(v=>v>0).sort((a,b)=>b-a),label:'Стандарт: '+base.map((v,i)=>v?U_STAT_NAMES[i]+' '+(v>0?'+':'')+v:'').filter(Boolean).join(', ')};}
 if(prev.kind==='flexible')return {kind:'flexible',original:[2,1,0,0,0,0],pieces:[2,1],label:'Источник допускает свободное распределение +2/+1 или +1/+1/+1.'};
 if(prev.kind==='two')return {kind:'two',original:[1,1,0,0,0,0],pieces:[1,1],label:'Два повышения +1 к различным характеристикам.'};
 // Unlisted custom ancestry: user may enter a documented bonus scheme, without attributing it to an official book.
 return {kind:'custom',original:Z.slice(),pieces:[],label:'Пользовательская раса: укажите повышения из своего первоисточника.'};
}
vRaceProfile=function(name){const p=v40Profile(name);return {...p,values:Array.isArray(p.values)?p.values:p.original||[0,0,0,0,0,0]}};
function normalizedMode(x){return x.v40RaceMode==='tasha'?'tasha':'standard'}
function v40Pieces(x,p){
 if(p.kind==='custom')return Array.isArray(x.v40CustomPieces)?x.v40CustomPieces.filter(n=>[1,2].includes(n)).slice(0,6):[];
 if(p.kind==='flexible')return x.v40RaceScheme==='three'?[1,1,1]:[2,1];
 return p.pieces.slice();
}
function v40DefaultTargets(p,pieces,mode){
 const out=[];
 if(mode==='standard'&&p.kind==='fixed'){
  const vals=p.original.slice();for(let i=0;i<6;i++)if(vals[i]>0)out.push(i);
  out.sort((a,b)=>vals[b]-vals[a]);return out;
 }
 if(mode==='standard'&&p.kind==='halfelf')return [5,0,1];
 if(mode==='standard'&&p.kind==='plusone')return [p.original.indexOf(2),0].map((n,i)=>i===1&&n===p.original.indexOf(2)?1:n);
 return pieces.map((_,i)=>i);
}
function v40Legal(x){
 const p=v40Profile(x.race),mode=normalizedMode(x),pieces=v40Pieces(x,p),old=Array.isArray(x.raceBonuses)?x.raceBonuses.map(v=>Number(v)||0):Z.slice();
 if(p.kind==='empty')return Z.slice();
 let targets=Array.isArray(x.v40RaceTargets)?x.v40RaceTargets.slice():null;
 // Honor an existing PHB human or flexible selection on migration, instead of arbitrarily resetting it.
 if(!targets){
  if(mode==='standard'&&p.kind==='fixed')targets=v40DefaultTargets(p,pieces,mode);
  else if(mode==='standard'&&p.kind==='halfelf'){
   let others=old.map((v,i)=>v===1?i:-1).filter(i=>i>=0&&i!==5);targets=[5,...(others.length===2?others:[0,1])];
  }else if(mode==='standard'&&p.kind==='plusone'){
   const main=p.original.indexOf(2),another=old.findIndex((v,i)=>i!==main&&v===1);targets=[main,another>=0?another:(main===0?1:0)];
  }else if(p.kind==='two'||p.kind==='flexible'){
   const sorted=old.map((v,i)=>({v,i})).filter(o=>o.v>0).sort((a,b)=>b.v-a.v);
   targets=sorted.length===pieces.length&&sorted.every((v,i)=>v.v===pieces[i])?sorted.map(o=>o.i):v40DefaultTargets(p,pieces,mode);
  }else targets=v40DefaultTargets(p,pieces,mode);
 }
 if(targets.length!==pieces.length||new Set(targets).size!==pieces.length||targets.some(v=>!Number.isInteger(v)||v<0||v>5)|| (mode==='standard'&&p.kind==='fixed'&&targets.some((t,i)=>t!==v40DefaultTargets(p,pieces,mode)[i])) || (mode==='standard'&&p.kind==='halfelf'&&targets[0]!==5) || (mode==='standard'&&p.kind==='plusone'&&targets[0]!==p.original.indexOf(2))) targets=v40DefaultTargets(p,pieces,mode);
 const a=Z.slice();pieces.forEach((value,i)=>a[targets[i]]=value);
 // Tasha changes only increases: an old racial penalty still applies in addition to freely moved increases.
 p.original.forEach((v,i)=>{if(v<0)a[i]+=v});
 return a;
}
vLegalRaceBonuses=function(x){return v40Legal(x)};
function v40Commit(mode,scheme,targets){
 let x=c(),p=v40Profile(x.race);if(!x.race)return;
 let pieces=scheme==='three'&&p.kind==='flexible'?[1,1,1]:p.pieces.slice();
 if(p.kind==='custom')pieces=v40Pieces(x,p);
 if(!Array.isArray(targets)||targets.length!==pieces.length||targets.some(n=>!Number.isInteger(n)||n<0||n>5)||new Set(targets).size!==pieces.length)return alert('Каждое повышение должно быть назначено отдельной характеристике.');
 if(mode==='standard'&&p.kind==='fixed')targets=v40DefaultTargets(p,pieces,mode);
 if(mode==='standard'&&p.kind==='halfelf'&&targets[0]!==5)return alert('В стандартном варианте полуэльф получает +2 к Харизме.');
 if(mode==='standard'&&p.kind==='plusone'&&targets[0]!==p.original.indexOf(2))return alert('В стандартном варианте +2 закреплено за исходной характеристикой.');
 x.v40RaceMode=mode;x.v40RaceScheme=scheme;x.v40RaceTargets=targets;x.raceBonuses=v40Legal(x);save();render();
}
window.v40RaceModeChanged=function(){const x=c(),mode=document.getElementById('v40RaceMode')?.value||'standard';x.v40RaceMode=mode;x.v40RaceTargets=null;save();render()};
window.v40RaceSchemeChanged=function(){const x=c();x.v40RaceScheme=document.getElementById('v40RaceScheme')?.value||'two';x.v40RaceTargets=null;save();render()};
window.v40RaceApply=function(){const p=v40Profile(c().race),pieces=v40Pieces(c(),p),targets=pieces.map((_,i)=>Number(document.getElementById('v40Target'+i)?.value));v40Commit(normalizedMode(c()),c().v40RaceScheme||'two',targets)};
window.v40RaceCustom=function(){const x=c(),answer=prompt('Укажите только положительные повышения из первоисточника через запятую, например: 2,1 или 1,1,1. Не более шести.',(x.v40CustomPieces||[]).join(','));if(answer===null)return;const n=answer.split(',').map(v=>Number(v.trim()));if(n.length>6||n.some(v=>![1,2].includes(v)))return alert('Допустимы только повышения +1 и +2, не более шести.');x.v40CustomPieces=n;x.v40RaceTargets=null;save();render()};
vRaceSelectors=function(x){
 if(!x.race)return '<div class="v-race-choices">Выберите расу, чтобы настроить повышения.</div>';
 const p=v40Profile(x.race),mode=normalizedMode(x),pieces=v40Pieces(x,p),legal=v40Legal(x);
 let targets=Array.isArray(x.v40RaceTargets)&&x.v40RaceTargets.length===pieces.length?x.v40RaceTargets.slice():v40DefaultTargets(p,pieces,mode);
 if(p.kind==='two'||p.kind==='flexible'){const old=x.raceBonuses||Z;if(!Array.isArray(x.v40RaceTargets)){
  let sorted=old.map((v,i)=>({v,i})).filter(o=>o.v>0).sort((a,b)=>b.v-a.v);
  if(sorted.length===pieces.length&&sorted.every((o,i)=>o.v===pieces[i]))targets=sorted.map(o=>o.i);
 }}
 const opt=(active)=>U_STAT_NAMES.map((s,i)=>`<option value="${i}" ${i===active?'selected':''}>${esc(s)}</option>`).join('');
 const fixed=mode==='standard'&&p.kind==='fixed';
 const lockFirst=mode==='standard'&&['halfelf','plusone'].includes(p.kind);
 const scheme=p.kind==='flexible'?`<label>Схема повышений <select id="v40RaceScheme" onchange="v40RaceSchemeChanged()"><option value="two" ${x.v40RaceScheme!=='three'?'selected':''}>+2 и +1</option><option value="three" ${x.v40RaceScheme==='three'?'selected':''}>+1, +1, +1</option></select></label>`:'';
 const inputs=pieces.map((bonus,i)=>`<label>Повышение +${bonus}<select id="v40Target${i}" ${fixed||(lockFirst&&i===0)?'disabled':''}>${opt(targets[i]??i)}</select></label>`).join('');
 return `<div class="v-race-choices v40-race"><h3>Стартовые повышения характеристик</h3><p>${esc(p.label)}</p><label>Правила происхождения<select id="v40RaceMode" onchange="v40RaceModeChanged()"><option value="standard" ${mode==='standard'?'selected':''}>Стандартные бонусы расы</option><option value="tasha" ${mode==='tasha'?'selected':''}>Котёл Таши — свободный выбор</option></select></label><p class="v-small">Правила Таши позволяют перенести каждое исходное повышение на другую характеристику. Два повышения нельзя назначить одной характеристике. Сумма и размер каждого повышения сохраняются. Расовые штрафы, если они есть в старой версии расы, не переносятся.</p>${scheme}${p.kind==='custom'?'<button type="button" onclick="v40RaceCustom()">Задать бонусы пользовательской расы</button>':''}${pieces.length?`<div class="v40-grid">${inputs}</div><button type="button" class="primary" onclick="v40RaceApply()">Применить распределение</button>`:'<p>У выбранного происхождения нет положительных бонусов для распределения в справочнике.</p>'}<p class="v-small"><b>Учтено сейчас:</b> ${legal.map((v,i)=>v?U_STAT_NAMES[i]+' '+(v>0?'+':'')+v:'').filter(Boolean).join(', ')||'нет повышений'}</p></div>`;
};
const oldRaceChange40=changeRace;
changeRace=function(name){let x=c(),prior=x.race;oldRaceChange40(name);if(prior!==name){x.v40RaceMode='standard';x.v40RaceScheme='two';x.v40RaceTargets=null;x.raceBonuses=v40Legal(x);save();render()}};
// Existing saved characters remain in their old standard mode, with old flexible allocations preserved.

registerRenderStep(function(next){const x=c();if(x.race){const correct=v40Legal(x);if(!Array.isArray(x.raceBonuses)||x.raceBonuses.some((n,i)=>Number(n)!==correct[i]))x.raceBonuses=correct;}next();/* v46: original v38 race details remain intact. */});
})();

