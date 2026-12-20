
(function(){
 'use strict';
 const RACE_RULES={"Альтернативный человек":{"fixed":[],"pick":1,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Багбир":{"fixed":[15],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Багбир (обновлённый)":{"fixed":[15],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Варфорджед":{"fixed":[],"pick":1,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Ведалкен":{"fixed":[],"pick":1,"choices":[1,5,7,8,9,10],"conditional":false},"Вердан":{"fixed":[16],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Голиаф":{"fixed":[2],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Грунг":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Дампир":{"fixed":[],"pick":2,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Дроу":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Кенку":{"fixed":[],"pick":2,"choices":[0,8,11,15],"conditional":false},"Кенку (обновлённый)":{"fixed":[],"pick":2,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Кентавр":{"fixed":[],"pick":1,"choices":[4,10,12,17],"conditional":false},"Кобольд (обновлённый)":{"fixed":[],"pick":1,"choices":[1,4,8,9,10],"conditional":true},"Леонин":{"fixed":[],"pick":1,"choices":[2,3,4,6],"conditional":false},"Людоящер":{"fixed":[],"pick":2,"choices":[3,4,12,15,17],"conditional":false},"Людоящер (обновлённый)":{"fixed":[],"pick":2,"choices":[3,4,10,12,15,17],"conditional":false},"Минотавр":{"fixed":[],"pick":1,"choices":[6,16],"conditional":false},"Орк":{"fixed":[6],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Полуорк":{"fixed":[6],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Полуэльф":{"fixed":[],"pick":2,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Сатир":{"fixed":[5,16],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Табакси":{"fixed":[3,15],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Табакси (обновлённый)":{"fixed":[3,15],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Тортл":{"fixed":[4],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Тортл (обновлённый)":{"fixed":[4],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Харенгон":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Хексблад":{"fixed":[],"pick":2,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Чейнджлинг":{"fixed":[],"pick":2,"choices":[6,11,13,16],"conditional":false},"Человек (вариант)":{"fixed":[],"pick":1,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Шадар-кай":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Шифтер (быстроног)":{"fixed":[0],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Шифтер (дикий охотник)":{"fixed":[4],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Шифтер (длиннозуб)":{"fixed":[6],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Шифтер (зверошкура)":{"fixed":[2],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Эладрин":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Эльф (астральный)":{"fixed":[3],"pick":0,"choices":[],"conditional":false},"Эльф (высший)":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Эльф (лесной)":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false},"Эльф (морской)":{"fixed":[3],"pick":0,"choices":[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"conditional":false}};
 const NEW_ARTS={"Локсодон":{"m":"images/races/a990efab886604d0.webp","f":"images/races/94c19adb1236d4ac.webp"},"Гоблин":{"m":"images/races/a55e1f411aebd026.webp","f":"images/races/083b86f10474e2b2.webp"}};
 const UNSAFE_ARTS=new Set(["Ведалкен","Генази огня","Гитцерай","Гитъянки","Калаштар"]);
 const v51PriorMasterSkills=uMasterSkills;
 const v51PriorToggle=toggle;
 const v51PriorImages=v23ImageSet;

 const v51SkillName=i=>skillDefs[i]?.[0]||'';
 const v51Rule=x=>RACE_RULES[x.race]||{fixed:[],pick:0,choices:[],conditional:false};
 function v51Skills(x){
  const rule=v51Rule(x);
  let fixed=[...rule.fixed];
  const pickCount=rule.conditional ? (x.v51ConditionalRaceSkill?rule.pick:0) : rule.pick;
  if(!Array.isArray(x.v51RacePick))x.v51RacePick=[];
  x.v51RacePick=x.v51RacePick.filter(i=>rule.choices.includes(i)&&!fixed.includes(i)).slice(0,pickCount);
  for(let n=0;n<pickCount;n++){
   if(x.v51RacePick[n]===undefined){
    const candidate=rule.choices.find(i=>!fixed.includes(i)&&!x.v51RacePick.includes(i));
    if(candidate!==undefined)x.v51RacePick.push(candidate);
   }
  }
  return [...new Set([...fixed,...x.v51RacePick])];
 }
 function v51Sync(x){
  if(x.v51RaceTag!==x.race){
   let old=Array.isArray(x.v51RaceGranted)?x.v51RaceGranted:[];
   if(!Array.isArray(x.v51FreeSkills))x.v51FreeSkills=(x.skills||[]).filter(i=>!old.includes(i));
   else x.v51FreeSkills=x.v51FreeSkills.filter(i=>!old.includes(i));
   x.v51RacePick=[];
   x.v51RaceTag=x.race;
  }
  if(!Array.isArray(x.v51FreeSkills))x.v51FreeSkills=[...(x.skills||[])];
  const racial=v51Skills(x);
  x.v51RaceGranted=racial;
  x.v51FreeSkills=x.v51FreeSkills.filter(i=>Number.isInteger(i)&&i>=0&&i<skillDefs.length);
  const combined=[...new Set([...x.v51FreeSkills,...racial])];
  if(JSON.stringify(combined)!==JSON.stringify(x.skills))x.skills=combined;
 }
 uMasterSkills=function(x){
  const limit=v51PriorMasterSkills(x);
  return limit+(x?.v51RaceGranted?.length||0);
 };
 toggle=function(key,i,on){
  const x=c();
  if(key!=='skills')return v51PriorToggle(key,i,on);
  v51Sync(x);
  if(x.v51RaceGranted.includes(i)){render();return;}
  const freeLimit=v51PriorMasterSkills(x);
  if(on&&!x.v51FreeSkills.includes(i)&&!x.dmSkillsOverride&&x.v51FreeSkills.length>=freeLimit){
   alert('Свободных навыков: '+x.v51FreeSkills.length+'/'+freeLimit+'. Расовые владения не расходуют этот лимит.');render();return;
  }
  const next=new Set(x.v51FreeSkills);if(on)next.add(i);else next.delete(i);
  x.v51FreeSkills=[...next];v51Sync(x);save();render();
 };
 window.V51={
  choose(which,value){
   const x=c(),rule=v51Rule(x),i=Number(value);
   if(!Number.isInteger(i)||!rule.choices.includes(i))return;
   v51Sync(x);
   if(x.v51RacePick.some((z,j)=>z===i&&j!==which))return;
   x.v51RacePick[which]=i;
   v51Sync(x);save();render();
  },
  conditional(on){const x=c();x.v51ConditionalRaceSkill=!!on;x.v51RacePick=[];v51Sync(x);save();render();}
 };
 function v51Dropdown(race,rule,x){
  if(!rule.pick)return '';
  const count=rule.conditional?(x.v51ConditionalRaceSkill?rule.pick:0):rule.pick;
  const html=[];
  if(rule.conditional)html.push('<label class="v51-conditional"><input type="checkbox" '+(x.v51ConditionalRaceSkill?'checked':'')+' onchange="V51.conditional(this.checked)"> Выбрано расовое наследие, предоставляющее владение навыком</label>');
  for(let n=0;n<count;n++)html.push('<label class="v51-choice">Расовый навык '+(n+1)+' <select onchange="V51.choose('+n+',this.value)">'+rule.choices.map(i=>'<option value="'+i+'" '+(i===x.v51RacePick[n]?'selected':'')+'>'+esc(v51SkillName(i))+'</option>').join('')+'</select></label>');
  return html.join('');
 }
 const artCss=document.createElement('link'); artCss.id='v51-layout';
 artCss.rel='stylesheet';artCss.href='css/078-v51-skills-art.css';
 document.head.appendChild(artCss);
 v23ImageSet=function(race,group){
  const base=(race==='Гоблин (обновлённый)')?'Гоблин':race;
  const art=NEW_ARTS[base];
  if(art){
   return '<div class="v51-artpair">'+['m','f'].map((sex)=>'<figure><img src="'+art[sex]+'" alt="'+(sex==='m'?'Мужской':'Женский')+' полнофигурный портрет расы '+esc(base)+'" onclick="extZoom(this.src)" loading="lazy"><figcaption>'+(sex==='m'?'Мужской':'Женский')+' образ</figcaption></figure>').join('')+'</div>';
  }
  if(UNSAFE_ARTS.has(base))return '<p class="ext-notice">Иллюстрация на проверке: старый портрет обрезан либо похож на изображение другой расы.</p>';
  return v51PriorImages(race,group);
 };
 function v51Paint(){
  const x=c();
  const page=document.querySelector('#sheet .tab-page[data-tab="hero"], #sheet .tab-page[data-tab="character"]');
  const skillsec=[...document.querySelectorAll('#sheet section')].find(el=>el.querySelector('h2')?.textContent.trim()==='Навыки');
  if(skillsec){
   const limit=v51PriorMasterSkills(x),racial=x.v51RaceGranted||[];
   const rule=v51Rule(x);
   const html='<div class="v51-racial-pick"><b>Расовые владения — вне лимита свободных навыков</b>'+(racial.length?'<p>'+racial.map(i=>esc(v51SkillName(i))).join(', ')+'</p>':'<p>Нет фиксированных расовых владений навыками.</p>')+v51Dropdown(x.race,rule,x)+'</div>';
   skillsec.insertAdjacentHTML('afterbegin',html);
   skillsec.querySelectorAll('tbody tr').forEach((row,i)=>{
    const cb=row.querySelector('td:nth-child(2) input[type="checkbox"]');if(!cb)return;
    const locked=racial.includes(i);cb.checked=locked||x.v51FreeSkills.includes(i);
    cb.disabled=locked||(!x.dmSkillsOverride&&!cb.checked&&x.v51FreeSkills.length>=limit);
    if(locked){cb.title='Владение от расы; нельзя снять';const td=row.querySelector('td:nth-child(1)');if(td)td.insertAdjacentHTML('beforeend',' <span class="v51-racial-lock">(раса)</span>');}
   });
   for(const p of skillsec.querySelectorAll('p,small,span'))if(p.textContent.includes('условных свободных владений')&&p.children.length===0)p.textContent='Свободных навыков: '+x.v51FreeSkills.length+'/'+limit+'. Расовых владений: '+racial.length+'.';
  }
  // Prevent repeating the same temporary flight text in several panels.
  const rp=document.getElementById('extRacePanel');
  if(rp){const cards=[...rp.querySelectorAll('.v23-trait')];
   const seen=new Set();for(const el of cards){const key=el.querySelector('strong')?.textContent.trim()+'|'+el.textContent.replace(/\s+/g,' ');if(seen.has(key))el.remove();else seen.add(key)}
  }
 }
 registerRenderStep(function(next){const x=c();v51Sync(x);next();v51Paint()});
 render();
})();
