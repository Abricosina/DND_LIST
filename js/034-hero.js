/* D&D 5e 2014 — v19 user-requested presentation, workflow and compatibility fixes. */
(function(){'use strict';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statNames=['Сила','Ловкость','Телосложение','Интеллект','Мудрость','Харизма'];
const raceWithBase=['Человек','Тифлинг','Драконорождённый','Полуэльф'];
const V19_CLASS_DESC={
 'Воин':['Закалённый мастер битвы, чьи оружие и доспехи служат продолжением воли.','Все виды оружия и доспехов, боевой стиль, Второе дыхание; Всплеск действий на 2-м уровне.'],
 'Варвар':['Воитель неудержимой ярости, закаляющий тело против любых невзгод.','Ярость, защита без доспехов, преимущество от Безрассудной атаки со 2-го уровня.'],
 'Бард':['Слова, песня и магия превращают рассказы барда в настоящие чудеса.','Вдохновение барда, заклинания, дополнительные навыки, универсальная компетентность.'],
 'Жрец':['Служитель божественной силы, способный исцелять, оберегать и поражать.','Божественный домен, заклинания, Божественный канал со 2-го уровня.'],
 'Друид':['Хранитель древних природных сил, связанный с животными и стихиями.','Природные заклинания, Дикий облик со 2-го уровня.'],
 'Монах':['Мастер дисциплины, превращающий движение и дух в боевое искусство.','Боевые искусства, защита без доспехов, ки со 2-го уровня.'],
 'Паладин':['Рыцарь священной клятвы, соединяющий веру, честь и сталь.','Божественное чутьё, Наложение рук, божественная кара со 2-го уровня.'],
 'Следопыт':['Охотник и проводник, читающий следы там, где другие видят пустоту.','Избранный враг, Исследователь природы, магия со 2-го уровня.'],
 'Плут':['Мастер точного удара, тонкого обмана и опасных тайных путей.','Скрытая атака, Экспертиза, Хитрое действие со 2-го уровня.'],
 'Чародей':['Носитель врождённой магии, живущей в самой его крови.','Врождённое колдовство, происхождение чародея, метамагия с 3-го уровня.'],
 'Колдун':['Заключивший договор с таинственной силой, владеющий запретными дарами.','Покровитель, магия договора, Таинственные воззвания со 2-го уровня.'],
 'Волшебник':['Учёный-маг, превращающий формулы и знания в чудеса.','Книга заклинаний, магическая традиция со 2-го уровня, восстановление магии.'],
 'Изобретатель':['Создатель чудесных механизмов, использующий магию как ремесло.','Магические изобретения, заклинания, инфузии со 2-го уровня.']
};
function groupVariants(group){let arr=extGroupVariants(group).filter(Boolean);if(arr.length>1&&!raceWithBase.includes(group))arr=arr.filter(v=>v!==group);return arr.length?arr:extGroupVariants(group).filter(Boolean);}
function raceLabel(value,group){return value===group&&raceWithBase.includes(group)?group+' (стандартный PHB 2014)':value;}
const oldPickGroup=extPickGroup;
extPickGroup=function(group){if(!group){c().v19PendingRace='';changeRace('');return;}const opts=groupVariants(group);if(opts.length===1){c().v19PendingRace='';changeRace(opts[0]);return;}
 let x=c();x.v19PendingRace=group;x.race='';x.raceBonuses=[0,0,0,0,0,0];x.featAtCreation='';save();render();};
const oldChangeRace=changeRace;
changeRace=function(r){c().v19PendingRace='';if(r)c().v19RaceSelected=true;oldChangeRace(r);};
window.V19={
 raceSelect(value){if(!value)return;changeRace(value)},
 startClass(value){let x=c();if((x.level||0)>1){alert('Чтобы заменить основной класс, сначала уменьшите уровни до первого или используйте выбор нового основного класса после удаления предыдущего.');render();return;}
  if(!value){x.class='';x.classLevels={};x.levelRoute=[];x.level=0;x.levelFocus='';x.subByClass={};x.subclass='';x.hp=0;x.hpMax=0;x.hpRolls=[];x.saves=[];x.choices={};x.v19Started=false;save();render();return;}
  x.class=value;x.classLevels={[value]:1};x.levelRoute=[value];x.level=1;x.levelFocus=value;x.subByClass={[value]:''};x.subclass='';x.hpRolls=[];x.saves=[...(saves[value]||[])];x.choices={};x.hpMax=Math.max(1,(hitDie[value]||8)+mod(uEffective(x)[2])+(chosenFeats(x).includes('Крепкий')?2:0));x.hp=x.hpMax;x.v19Started=true;save();render();
 },
 upLevel(cl){if(!cl||!c().classLevels?.[c().class])return alert('Сначала выберите стартовый класс.');classLevelUp(cl);},
 downLevel(cl){const x=c();if(!x.classLevels?.[cl])return;
  if(x.level===1){V19.startClass('');return;}
  // A class can lose any of its latest levels. HP rolls align to levels 2..n.
  const index=x.levelRoute.lastIndexOf(cl);if(index<0)return;
  const constitution=mod(uEffective(x)[2]),tough=chosenFeats(x).includes('Крепкий')?2:0;
  const computeHp=(route,rolls)=>route.reduce((sum,type,i)=>sum+Math.max(1,(i===0?(hitDie[type]||8):(rolls[i-1]??(Math.floor((hitDie[type]||8)/2)+1)))+constitution)+tough,0);
  const priorHp=computeHp(x.levelRoute,x.hpRolls||[]);
  /* v32: do not use native confirm for level rollback */
  x.levelRoute.splice(index,1);if(index>0&&Array.isArray(x.hpRolls))x.hpRolls.splice(index-1,1);
  // Removing the starting level promotes the following class to the new starting class.
  if(index===0&&Array.isArray(x.hpRolls)&&x.hpRolls.length)x.hpRolls.shift();
  x.classLevels[cl]--;x.level--;
  const difference=computeHp(x.levelRoute,x.hpRolls||[])-priorHp;
  x.hpMax=Math.max(1,(x.hpMax||1)+difference);x.hp=Math.max(0,Math.min(x.hpMax,(x.hp||0)+difference));
  if(x.classLevels[cl]<=0){delete x.classLevels[cl];delete x.subByClass[cl];Object.keys(x.featSelections||{}).forEach(k=>{if(k.startsWith(cl+':'))delete x.featSelections[k]});}
  if(!x.classLevels[x.class]){x.class=x.levelRoute[0]||Object.keys(x.classLevels)[0]||'';x.saves=[...(saves[x.class]||[])];x.subclass=x.subByClass[x.class]||'';}
  for(const k of Object.keys(x.featSelections||{})){const [clname,lvl]=k.split(':');if((x.classLevels[clname]||0)<Number(lvl))delete x.featSelections[k];}
  x.levelFocus=x.levelRoute.at(-1)||x.class;save();render();
 },
 hitUse(type){const x=c(),dice=uEnsureHitPool(x);let i=dice.findIndex((v,i)=>v.type===type&&!x.uHitSpent[i]);if(i<0)return;uDieUse(i)},
 hitUndo(type){const x=c(),dice=uEnsureHitPool(x);let i=dice.findIndex((v,i)=>v.type===type&&x.uHitSpent[i]);if(i<0)return;if(!confirm('Вернуть одну потраченную кость к'+type+'? Хиты, восстановленные при её броске, автоматически не отнимаются.'))return;uDieUse(i)},
 tashaMode(value){const x=c();x.v19Tasha=!!value;if(value){let orig=vRaceProfile(x.race);let a=orig.kind==='two'?vLegalRaceBonuses({...x,v19Tasha:false}):orig.values||[0,0,0,0,0,0];x.v19TashaBonus=a.map((v,i)=>[i,v]).filter(([i,v])=>v>0).sort((u,v)=>v[1]-u[1]);}else delete x.v19TashaBonus;save();render();},
 tashaAssign(idx,value){let x=c(),profile=vRaceProfile(x.race);let original=vLegalRaceBonuses({...x,v19Tasha:false});let amounts=original.filter(n=>n>0).sort((a,b)=>b-a);if(!amounts.length)return;
 let a=Array.isArray(x.v19TashaBonus)?x.v19TashaBonus.slice():amounts.map((n,i)=>[i,n]);a[idx]=[Number(value),amounts[idx]];
 if(new Set(a.map(v=>v[0])).size!==a.length){alert('Разные прибавки должны относиться к разным характеристикам.');render();return;}
 x.v19TashaBonus=a;save();render();
 },
 proficiency(){let x=c(),q=typeof vWeaponEntry==='function'?vWeaponEntry(x):null;let prof=typeof vWeaponInfo==='function'?vWeaponInfo(x):null;
 const src=[];let w=q;let family=w?.[4]||'';const first=x.levelRoute?.[0]||x.class;
 if(prof?.proficiency&&prof.sources.some(t=>/Стартовый класс/.test(t)))src.push('Класс: '+first);
 if(x.uWeaponProficient&&prof?.sources.some(t=>/Дополнительное владение/.test(t)))src.push('Авторское владение (разрешено Мастером)');
 alert(src.length?'Источник владения:\n'+src.join('\n'):'Источник: не установлен. Сверьте владения по особенностям персонажа.');
 },
};
function stageRace(x,hero){const picker=hero.querySelector('select[aria-label="Раса"]'),panel=hero.querySelector('#extRacePanel');const pending=x.v19PendingRace||'';
 if(picker){let group=extGroup(x.race)||pending;picker.value=group||'';}
 if(!panel)return;
 if(!x.race&&!pending){panel.remove();return;}
 if(pending&&!x.race){const arr=groupVariants(pending);panel.innerHTML=`<h2>📜 ${E(pending)}</h2><div class="v19-racechoose"><label>Выберите подрасу / происхождение</label><select onchange="V19.raceSelect(this.value)"><option value="">— Выберите разновидность —</option>${arr.map(v=>`<option value="${E(v)}">${E(raceLabel(v,pending))}</option>`).join('')}</select></div><p class="ext-muted">Описание и иллюстрации появятся после выбора разновидности.</p>`;return;}
 // Show subrace selector BEFORE illustrations and all racial details.
 for(const p of panel.querySelectorAll('p'))if(/Выберите разновидность внутри этой карточки/.test(p.textContent))p.remove();
 const grid=panel.querySelector('.ext-race-grid'),sel=panel.querySelector('select.ext-select');if(!grid||!sel)return;
 const wrapper=document.createElement('div');wrapper.className='v19-racechoose';wrapper.innerHTML='<label>Подраса / происхождение</label>';wrapper.append(sel);panel.querySelector('h2')?.after(wrapper);
 const options=groupVariants(extGroup(x.race));sel.innerHTML=options.map(v=>`<option value="${E(v)}" ${v===x.race?'selected':''}>${E(raceLabel(v,extGroup(x.race)))}</option>`).join('');
 panel.querySelectorAll('.feature').forEach(el=>{if(/Выбранная версия/i.test(el.textContent))el.remove()});
 for(const node of panel.querySelectorAll('p,small,label')){
  if(node.tagName==='LABEL'&&/Разновидность \/ версия расы/.test(node.textContent)){node.remove();continue;}if(/карандашн|набросок карандашом|Выбрано:\s*\S/i.test(node.textContent||'')){
   if(/карандашн/i.test(node.textContent||''))node.textContent=node.textContent.replace(/\s*[·—]\s*карандашн(?:ый)?\s*эскиз|набросок карандашом/gi,'');
   else if(node.textContent.trim().startsWith('Выбрано:'))node.remove();
  }
 }
 // Make images visibly present when embedded; avoid empty broken image links.
 for(const img of panel.querySelectorAll('.ext-art')){if(!img.src.startsWith('data:image/') && !img.getAttribute('src')?.startsWith('images/races/')){img.closest('div')?.replaceWith(Object.assign(document.createElement('p'),{textContent:'Еще не встречал представителя данного вида'}));}}
}
function tashaUI(x,hero){if(typeof window.v40RaceModeChanged==='function')return; if(!x.race)return;const race=hero.querySelector('#extRacePanel');if(!race)return;let profile=vRaceProfile(x.race);if(profile.kind!=='fixed'&&profile.kind!=='two')return;
 let original=profile.kind==='two'?[1,1]:profile.values.filter(n=>n>0).sort((a,b)=>b-a);if(!original.length)return;
 const holder=document.createElement('div');holder.className='v19-tasha';holder.innerHTML=`<h3>Альтернативное происхождение (Таша)</h3><label><input type="checkbox" ${x.v19Tasha?'checked':''} onchange="V19.tashaMode(this.checked)"> Переназначить расовые прибавки к характеристикам</label>`;
 if(x.v19Tasha){const arr=Array.isArray(x.v19TashaBonus)&&x.v19TashaBonus.length===original.length?x.v19TashaBonus:(profile.values||[1,1,0,0,0,0]).map((v,i)=>[i,v]).filter(z=>z[1]>0).sort((a,b)=>b[1]-a[1]);for(let i=0;i<original.length;i++)holder.insertAdjacentHTML('beforeend',`<div class="v19-tasha-row"><label>+${original[i]} к характеристике</label><select onchange="V19.tashaAssign(${i},this.value)">${statNames.map((n,j)=>`<option value="${j}" ${arr[i]?.[0]===j?'selected':''}>${n}</option>`).join('')}</select></div>`);}
 race.append(holder);
}
function classAndStatUI(x,hero,growth){const sections=[...hero.querySelectorAll(':scope > section.panel')];const multi=sections.find(el=>/Мультиклассирование/.test(el.querySelector('h2')?.textContent||''));const scores=sections.find(el=>el.querySelector('h2')?.textContent.trim()==='Характеристики');const starterOriginal=sections.find(el=>el.querySelector('h2')?.textContent.trim()==='Герой');
 if(multi&&scores)multi.before(scores);
 if(!multi)return;
 const originalClass=starterOriginal?.querySelector('select[onchange*="startClassChange"]');if(originalClass){let p=originalClass.closest('label')||originalClass.parentElement; if(p)p.style.display='none';}
 const sel=(originalClass?Array.from(originalClass.options).map(o=>({value:o.value,name:o.textContent})):Object.keys(hitDie).map(k=>({value:k,name:k}))).filter(o=>o.value);
 const chosen=x.classLevels?.[x.class]?x.class:'';const desc=V19_CLASS_DESC[chosen]||['Исследователь собственного пути, обученный необычным приёмам своего ремесла.','Возможности определяются выбранным классом и источником правил.'];
 const starter=document.createElement('section');starter.className='panel span12 v19-start-panel';starter.innerHTML=`<h2>Стартовый класс</h2><label>Выбор основного класса</label><select onchange="V19.startClass(this.value)" ${x.level>1?'disabled title="Для смены стартового класса снизьте уровень до 1"':''}><option value="">— Не выбран —</option>${sel.map(o=>`<option value="${E(o.value)}" ${chosen===o.value?'selected':''}>${E(o.name)}</option>`).join('')}</select>${chosen?`<div class="feature"><h3>${E(chosen)}</h3><p><em>${E(desc[0])}</em></p><p><b>Основные возможности:</b> ${E(desc[1])}</p></div>`:'<p class="muted-sm">Сначала выберите класс. Воин не является обязательным вариантом.</p>'}`;
 multi.before(starter);
 // Move the entire original level-up interface into multiclass block, retaining handlers and data.
 const levelPanel=[...growth.querySelectorAll(':scope > section.panel')].find(el=>/Повышение уровня классов/.test(el.querySelector('h2')?.textContent||''));
 if(levelPanel){levelPanel.classList.add('v19-classlevels');multi.append(levelPanel);if(!chosen){levelPanel.querySelectorAll('select,button').forEach(el=>el.disabled=true);}}
 // Provide an explicit level-down button for each class, including the initial level.
 const list=document.createElement('div');list.className='v19-classlevels';list.innerHTML='<h3>Уровни выбранных классов</h3>';
 let html='';for(const [cl,lv] of Object.entries(x.classLevels||{})){if(lv>0)html+=`<div class="v19-levelrow"><span><b>${E(cl)}</b> · уровень ${lv}</span><span><button type="button" onclick="V19.downLevel('${E(cl)}')">− Уровень</button> <button type="button" onclick="V19.upLevel('${E(cl)}')">+ Уровень</button></span></div>`;}
 list.insertAdjacentHTML('beforeend',html||'<p>Классы не выбраны.</p>');list.insertAdjacentHTML('beforeend',`<p><b>Общий уровень:</b> ${Object.values(x.classLevels||{}).reduce((a,b)=>a+(Number(b)||0),0)}</p>`);multi.prepend(list);
}
function featStyles(growth){for(const sec of [...growth.querySelectorAll('section.panel')]){const heading=sec.querySelector('h2')?.textContent||'';if(/^Уровень \d+/.test(heading)){for(const button of sec.querySelectorAll('button')){if(/Повысить выбранный класс|Откатить уровень/.test(button.textContent))button.remove();}}if(heading.includes('Черта при создании'))sec.classList.add('v19-feat-start');if(heading.includes('Выбор классовых умений'))sec.classList.add('v19-choices');}}
function armorCompact(battle,x){const p=battle.querySelector('#uCombatPanel');if(!p)return;const armor=U_ARMOR.find(a=>a[0]===(x.uArmor||'none'))||U_ARMOR[0],req=V_ARMOR_REQ[x.uArmor]||0;
 const stealth=['padded','scale','halfplate','ring','chain','splint','plate'].includes(x.uArmor||'none');
 let formula=armor[2]+(armor[3]==='none'?' + ЛОВ':armor[3]==='light'?' + ЛОВ':armor[3]==='medium'?' + ЛОВ (макс. 2)':'');
 const block=document.createElement('div');block.className='v19-armor-table';block.innerHTML=`<span><b>КД:</b> ${E(formula)}</span><span><b>Помеха на Скрытность:</b> ${stealth?'Есть':'Нет'}</span><span><b>Требуемая Сила:</b> ${req||'Не требуется'}</span>`;
 const verbose=[...p.querySelectorAll('.v-rule,p')].find(el=>/Требование Силы:/.test(el.textContent));if(verbose)verbose.replaceWith(block);else p.querySelector('h2')?.after(block);
 // Group same-size hit dice for readability while still using original spend/roll flow.
 const dice=uEnsureHitPool(x),remaining=new Map();dice.forEach((d,i)=>{const v=remaining.get(d.type)||{total:0,left:0};v.total++;if(!x.uHitSpent[i])v.left++;remaining.set(d.type,v)});
 let old=[...p.querySelectorAll('button')].filter(el=>/^к\d+$/.test(el.textContent.trim()));if(old.length){const wrap=document.createElement('div');wrap.className='v19-hits';wrap.innerHTML='<h3>Кости хитов по типу</h3>'+[...remaining.entries()].map(([type,v])=>`<div class="v19-hit-row"><span><b>к${type}</b> · доступно ${v.left} из ${v.total}</span><span><button type="button" onclick="V19.hitUse(${type})" ${v.left?'':'disabled'}>Потратить к${type}</button> ${v.left<v.total?`<button type="button" onclick="V19.hitUndo(${type})">Вернуть к${type}</button>`:''}</span></div>`).join('');old[0].before(wrap);for(const btn of old)btn.style.display='none';}
}
function weaponUI(battle,x){const weapons=[...battle.querySelectorAll('section.panel')].find(s=>/Оружие и атаки/.test(s.querySelector('h2')?.textContent||'')&&!s.id);if(!weapons)return;
 const q=typeof vWeaponEntry==='function'?vWeaponEntry(x):null;const has=!!(typeof vWeaponInfo==='function'&&vWeaponInfo(x).proficiency);
 const node=document.createElement('p');node.className='v19-weapon-prof';node.innerHTML=`<b>Владение:</b> ${has?'<button type="button" onclick="V19.proficiency()">Есть</button>':'Нет'}`;weapons.querySelector('h2')?.after(node);if((x.uOffhandWeapon===true||x.uOffhandWeapon==='true')){const hit=uWeaponCalc(x);const off=document.createElement('div');off.className='feature';off.innerHTML=hit.offhandEligible?`<h3>Бонусная атака второй рукой</h3><p>Попадание: ${hit.attack>=0?'+':''}${hit.attack}; урон: ${E(hit.dice)} ${hit.offhandDamageBonus>=0?'+':''}${hit.offhandDamageBonus} (${E(hit.damage)})</p><p class="muted-sm">Модификатор характеристики к урону добавляется только при соответствующем боевом стиле.</p>`:'<p>Для дополнительной атаки второй рукой обычно требуется лёгкое одноручное оружие в каждой руке и отсутствие щита.</p>';weapons.append(off);}for(const p of weapons.querySelectorAll('p.v-note')){if(/Владение установлено:/.test(p.textContent))p.remove();}
 const attacks=battle.querySelector('#miAttackTable');if(attacks){let btn=attacks.querySelector('button');if(!attacks.querySelector('.v19-add-weapon')){const add=document.createElement('button');add.className='small primary v19-add-weapon';add.textContent='+ Добавить выбранную атаку';add.onclick=()=>{if(typeof MI?.weaponStore==='function')MI.weaponStore();else alert('Редактор атаки недоступен.');};attacks.querySelector('h2')?.after(add)}
  const body=attacks.querySelector('tbody');if(body)for(const saved of (x.savedWeapons||[]).filter(v=>v.uOffhandWeapon===true)){
   const v=uWeaponCalc({...x,...saved});if(!v.offhandEligible)continue;
   const tr=document.createElement('tr');tr.className='v19-offhand-row';tr.innerHTML=`<td>${E(saved.name||v.name)} — вторая рука (бонусная атака)</td><td>${v.attack>=0?'+':''}${v.attack}</td><td>${E(v.dice)} ${v.offhandDamageBonus>=0?'+':''}${v.offhandDamageBonus}</td><td>${E(v.damage)}</td><td>Бонусное действие</td>`;body.append(tr);
  }
 }
}
function combatAndEffects(x){const battle=document.querySelector('.tab-page[data-tab="combat"]'),ef=document.querySelector('.tab-page[data-tab="effects"]');if(!battle||!ef)return;
 const effectsPanel=ef.querySelector('.ef-panel');if(!effectsPanel)return;
 for(const id of ['extConditionsPanel','extExhaustPanel']){const item=battle.querySelector('#'+id);if(item){effectsPanel.append(item);}}
 battle.querySelector('#extEffectsPanel')?.remove();
 const consum=battle.querySelector('#miCombatMagic'),death=battle.querySelector('#extDeathPanel');if(consum&&death)death.before(consum);
 armorCompact(battle,x);weaponUI(battle,x);
}
function cleanLegacyEmptyClassEffects(){/* The effect ledger now supplies only concrete instances. */}

registerRenderStep(function(next){next();try{
 const x=c(),hero=document.querySelector('.tab-page[data-tab="hero"]'),growth=document.querySelector('.tab-page[data-tab="growth"]');
 if(hero&&growth){stageRace(x,hero);const race=hero.querySelector('#extRacePanel');if(race)tashaUI(x,hero);classAndStatUI(x,hero,growth);featStyles(growth);}
 combatAndEffects(x);
}catch(e){console.error('v19 presentation:',e)};});
const v19PrevReset=resetCharacter;
resetCharacter=function(){const was=c();v19PrevReset();if(c()!==was&&c().level===1&&c().class==='Воин'&&!c().name){V19.startClass('');}}
// Apply Tasha's optional trait remapping in exactly one central place.
const oldLegal=vLegalRaceBonuses;
vLegalRaceBonuses=function(x){let standard=oldLegal(x);if(!x.v19Tasha||!x.race)return standard;let profile=vRaceProfile(x.race);if(!['fixed','two'].includes(profile.kind))return standard;let amount=standard.filter(n=>n>0).sort((a,b)=>b-a);let chosen=x.v19TashaBonus;
 if(!Array.isArray(chosen)||chosen.length!==amount.length){chosen=standard.map((v,i)=>[i,v]).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]);}
 if(new Set(chosen.map(v=>Number(v[0]))).size!==chosen.length||chosen.some((v,i)=>v[1]!==amount[i]||v[0]<0||v[0]>5))return standard;
 let r=[0,0,0,0,0,0];chosen.forEach(([i,v])=>r[i]=v);return r;};
// Only brand-new sheets start without an arbitrary Fighter level; preserve existing saves.
if(window.__v19HadSavedSheet===false){let x=c();if(x.class==='Воин'&&x.level===1&&!x.race&&!x.name){x.class='';x.classLevels={};x.levelRoute=[];x.level=0;x.hp=0;x.hpMax=0;x.hpRolls=[];x.saves=[];x.levelFocus='';x.v19Started=false;save();}}

// 2014 two-weapon fighting: off-hand bonus action does not add a positive ability modifier without the style.
const oldWeaponCalcV19=uWeaponCalc;
uWeaponCalc=function(x){const attack=oldWeaponCalcV19(x);
 if((x.uOffhandWeapon===true||x.uOffhandWeapon==='true')){const q=vWeaponInfo(x),qualifies=v31CanOffhand(x);
 if(qualifies){const style=uHasChoice(x,'Сражение двумя оружиями')||uHasChoice(x,'Бой двумя оружиями');
  attack.offhandDamageBonus=attack.bonus-(style?0:Math.max(0,attack.ability));attack.offhandEligible=true;
 }else attack.offhandEligible=false;
 }
 return attack;
};

// Ensure the final view is actually built.
render();
})();
