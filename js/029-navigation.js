

/* Navigation upgrade: same state, same saved character, sections separated into tabs. */
const TAB_ITEMS=[
 {key:'hero',label:'♟ Персонаж',name:'Персонаж',desc:'Имя, раса, характеристики, навыки и спасброски'},
 {key:'growth',label:'✦ Развитие',name:'Развитие',desc:'Уровни классов, подклассы, черты и способности'},
 {key:'combat',label:'⚔ Бой',name:'Бой',desc:'Здоровье, оружие, защита, состояния и классовые ресурсы'},
 {key:'magic',label:'✧ Заклинания',name:'Заклинания',desc:'Выбор, книга заклинаний и магия мультикласса'},
 {key:'inventory',label:'▣ Инвентарь',name:'Инвентарь',desc:'Добыча, снаряжение и заметки'},
 {key:'library',label:'☷ Справочник',name:'Справочник',desc:'Дополнительные классы и специализации HB / UA'}
];
let tabSelected='hero';
const originalGroupVariantsForTabs=extGroupVariants;
extGroupVariants=function(group){const a=originalGroupVariantsForTabs(group);return group==='Человек'?a.filter(v=>v!=='Человек (вариант)'&&v!=='Человек (альтернативный)'):a};
// Older JSON files may contain either historical name; both have identical 2014 rules.
function tabCanonicalizeRace(){let x=c();if(['Человек (вариант)','Человек (альтернативный)'].includes(x.race)){x.race='Альтернативный человек';save()}}
function tabClassifySection(el){const id=el.id;if(id==='extRacePanel')return 'hero';if(id==='extCatalogPanel')return 'library';if(['uCombatPanel','extResourcesPanel','extConditionsPanel','extDeathPanel','extExhaustPanel','extEffectsPanel'].includes(id))return 'combat';
 const h=el.querySelector('h2')?.textContent?.trim().toLowerCase()||'';
 if(h==='герой'||h==='характеристики'||h==='спасброски'||h==='навыки')return 'hero';
 if(h==='бой'||h.includes('оружие и атаки'))return 'combat';
 if(h.includes('снаряжение')||h.includes('заметки игрока'))return 'inventory';
 if(h.includes('заклинаний')||h.includes('книга заклинаний')||h.includes('магия мультикласса'))return 'magic';
 return 'growth';}
function tabShell(){if(!document.getElementById('tab-nav')){
 const nav=document.createElement('nav');nav.id='tab-nav';nav.setAttribute('aria-label','Разделы чарника');nav.innerHTML=TAB_ITEMS.map(t=>`<button type="button" data-tab="${t.key}" onclick="tabSwitch('${t.key}')" aria-selected="false">${t.label}</button>`).join('');document.querySelector('.top').after(nav);
 }
 if(!document.getElementById('app-layout')){
 const area=document.createElement('div');area.id='app-layout';const sidebar=document.createElement('aside');sidebar.id='quick-sidebar';sidebar.setAttribute('aria-label','Сводка персонажа');area.append(sidebar);
 const stage=document.createElement('div');stage.className='tab-stage';stage.innerHTML='<header id="tab-title"></header>';stage.append(document.getElementById('sheet'));area.append(stage);document.getElementById('tab-nav').after(area);
 }}
function tabSwitch(key){if(!TAB_ITEMS.some(t=>t.key===key))key='hero';tabSelected=key;document.querySelectorAll('#tab-nav button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===key)));
 document.querySelectorAll('#sheet .tab-page').forEach(e=>{e.hidden=e.dataset.tab!==key});const t=TAB_ITEMS.find(t=>t.key===key);document.getElementById('tab-title').innerHTML=`<div><h2>${t.name}</h2><p>${t.desc}</p></div>`;
}
function tabSidebar(x){const mods=(typeof uEffective==='function'?uEffective(x):x.ability)||x.ability;
 const ability=['СИЛ','ЛОВ','ТЕЛ','ИНТ','МДР','ХАР'];const level=Object.entries(x.classLevels||{[x.class]:x.level}).filter(([,n])=>n>0).map(([k,n])=>k+' '+n).join(' / ');
 const combat=typeof uCombatSummary==='function'?uCombatSummary(x):null;let ac=Number(x.ac)||10;
 const newArmor=document.querySelector('#uCombatPanel');if(newArmor){const t=newArmor.textContent;const m=t.match(/(?:Итоговый КД|Класс доспеха|КД):?\s*(\d{1,2})/i);if(m)ac=+m[1];}
 document.getElementById('quick-sidebar').innerHTML=`<div class="s-header"><div class="s-avatar">♞</div><div><h2>${esc(x.name||'Новый персонаж')}</h2><div class="s-sub">${esc(level||x.class+' '+x.level)}<br>${esc(extGroup(x.race)||'Раса не выбрана')}</div></div></div>
 <div class="s-abilities">${ability.map((q,i)=>`<div class="s-ability">${q} <b>${mods[i]??x.ability[i]}</b><span>${fmt(mod(mods[i]??x.ability[i]))}</span></div>`).join('')}</div>
 <div class="s-stats"><div class="s-stat">Уровень <b>${x.level||1}</b></div><div class="s-stat">Хиты <b>${x.hp??0}/${x.hpMax??0}</b></div><div class="s-stat">КД <b>${ac}</b></div><div class="s-stat">Мастерство <b>${fmt(prof(x.level||1))}</b></div><div class="s-stat">Инициатива <b>${fmt(mod(mods[1]??x.ability[1])+Number(x.initiativeExtra||0))}</b></div><div class="s-stat">Скорость <b>${x.speed??30} фт.</b></div></div>`;}

registerRenderStep(function(next){tabCanonicalizeRace();next();tabShell();const grid=document.querySelector('#sheet .grid');if(!grid)return;
 // A legacy compact race description duplicates the complete illustrated race card.
 grid.querySelectorAll('.race-summary').forEach(e=>e.remove());
 // The multiclass panel is the single place for subclass selection; preserve its underlying value.
 const heroSection=grid.querySelector('section.panel');
 if(heroSection){for(const label of heroSection.querySelectorAll('label')){
   if(label.textContent.trim()==='Подкласс')label.parentElement.remove();
 }}
 // Remove the obsolete manual AC field: armor and shield calculations live in the detailed combat panel.
 const oldCombat=[...grid.querySelectorAll(':scope > section.panel')].find(e=>e.querySelector('h2')?.textContent?.trim()==='Бой');
 if(oldCombat){for(const label of oldCombat.querySelectorAll('label')){
   if(label.textContent.trim()==='КД')label.parentElement.remove();
  }
  for(const p of oldCombat.querySelectorAll(':scope > p'))if(/^Инициатива\s*[+−-]?\d/.test(p.textContent.trim()))p.remove();
 }
 // The level history was previously declined; remove only its redundant display, not stored data.
 for(const el of [...grid.querySelectorAll(':scope > section.panel')]){
  const h=el.querySelector('h2')?.textContent?.trim()||'';
  if(h==='История повышения уровня')el.remove();
 }
 // Distinguish the standard human from the single alternative 2014 rules variant.
 const humanVariant=grid.querySelector('#extRacePanel select');
 if(humanVariant&&extGroup(c().race)==='Человек')for(const opt of humanVariant.options){if(opt.value==='Человек')opt.textContent='Обычный человек';}
 if(extGroup(c().race)==='Человек'){
  const raceBox=grid.querySelector('#extRacePanel');
  const variantDesc=raceBox?.querySelector('h3:nth-of-type(2) + p');
  if(variantDesc)variantDesc.textContent=isVariantHuman(c().race)?
    'Альтернативный человек (PHB 2014): +1 к двум разным характеристикам на выбор, владение одним навыком на выбор и одна обязательная черта на 1-м уровне. Скорость 30 футов.':
    'Обычный человек (PHB 2014): +1 ко всем шести характеристикам. Скорость 30 футов.';
  raceBox?.querySelector('.feature')?.remove();
 }
 
 const sections=[...grid.children].filter(e=>e.matches('section.panel'));const buckets={};for(const t of TAB_ITEMS){const box=document.createElement('div');box.className='tab-page';box.dataset.tab=t.key;box.setAttribute('role','tabpanel');box.setAttribute('aria-label',t.name);buckets[t.key]=box;grid.append(box)}
 for(const section of sections)buckets[tabClassifySection(section)].append(section);
 // The only visible race description is the full-width illustrated card.
 const race=buckets.hero.querySelector('#extRacePanel');if(race)race.classList.add('tab-full-race');
 tabSidebar(c());tabSwitch(tabSelected);
});
render();

