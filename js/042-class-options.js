
/* v25: choices, class options, attack abilities and editor workflow. Keep v24's effect system. */
(function(){'use strict';
const esc25=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const names25=['Сила','Ловкость','Телосложение','Интеллект','Мудрость','Харизма'];
const n25=v=>Number.isFinite(Number(v))?Number(v):0;
function asiTotals25(x){const sums=[0,0,0,0,0,0];for(const [slot,selected] of Object.entries(x.featSelections||{})){
 if(selected!=='ASI')continue;const d=x.v25Asi?.[slot];if(!d)continue;
 if(d.a===null||d.a===undefined||d.a==='')continue;const a=Number(d.a),b=d.b===null||d.b===undefined?NaN:Number(d.b);if(!Number.isInteger(a)||a<0||a>5)continue;
 if(d.mode==='single')sums[a]+=2;
 else if(d.mode==='split'&&Number.isInteger(b)&&b>=0&&b<=5&&b!==a){sums[a]++;sums[b]++}
 }return sums;}
const earlierSources25=uAbilitySources;
uAbilitySources=function(x){const v=earlierSources25(x),add=asiTotals25(x);v.asi=add;v.scores=v.scores.map((s,i)=>add[i]?Math.min(20,n25(s)+add[i]):s);v.bonuses=v.bonuses.map((b,i)=>n25(b)+add[i]);return v;};
function asiSelection25(slot){const a=c().v25Asi?.[slot]||{mode:'single',a:0,b:1};const p=encodeURIComponent(slot);
 const opts=selected=>names25.map((s,i)=>`<option value="${i}" ${Number(selected)===i?'selected':''}>${s}</option>`).join('');
 return `<div class="v25-asi" data-asi="${esc25(slot)}"><b>${esc25(slot.replace(':',' · уровень '))}</b><div class="v25-flex"><label>Распределение<select onchange="V25.asiMode(decodeURIComponent('${p}'),this.value)"><option value="single" ${a.mode==='single'?'selected':''}>+2 к одной</option><option value="split" ${a.mode==='split'?'selected':''}>+1 к двум разным</option></select></label><label>Первая характеристика<select onchange="V25.asiStat(decodeURIComponent('${p}'),'a',this.value)">${opts(a.a)}</select></label>${a.mode==='split'?`<label>Вторая характеристика<select onchange="V25.asiStat(decodeURIComponent('${p}'),'b',this.value)">${opts(a.b)}</select></label>`:''}</div><small>Предел 20. Изменения автоматически пересчитывают навыки, спасброски, атаки и прочие зависимые показатели.</small></div>`;}
const previousFeatPanels25=featPanels;
featPanels=function(x){let result=previousFeatPanels25(x).replace('При выборе +2 к одной или +1 к двум внесите изменения в характеристики вручную.','Выберите характеристики в панели распределения ниже.');const slots=Object.entries(x.featSelections||{}).filter(([,v])=>v==='ASI').map(([k])=>k);if(slots.length)result+=`<section class="panel span12 v25-asi-panel"><h2>⬆ Распределение повышений характеристик</h2>${slots.map(asiSelection25).join('')}</section>`;return result;};
const oldFeatSpecific25=featSpecificPanels;
featSpecificPanels=function(x){return oldFeatSpecific25(x).replace('Указанная характеристика не меняет счёт автоматически: внесите +1 вручную.','Выбранные прибавки к характеристикам и навыкам учитываются автоматически.');};
// Detailed persistent picker: preview multiple selections before committing. The picker never closes on a single click.
const previousChoicePanel25=chosenClassAbilityUI;
chosenClassAbilityUI=function(x){const groups=[];for(const [cl,lev] of Object.entries(x.classLevels||{})){
 const view={...x,class:cl,level:lev,subclass:x.subByClass?.[cl]||'',choices:x.choices||{}};
 for(const [group,def] of Object.entries(CHOICE)){
 if(!def.classes.includes(cl)||lev<getChoiceLevel(def,view)||(def.subclasses&&!def.subclasses.includes(view.subclass)))continue;
 const key=cl+'::'+group,count=(x.choices?.[key]||[]).length,limit=getChoicesMax(def,lev);
 groups.push(`<div class="v25-option-row"><div><b>${esc25(cl)} — ${esc25(group)}</b><small>Выбрано ${count} из ${limit}. Нажмите для подробного описания и настройки.</small></div><button type="button" class="primary" onclick="V25.openChoice(decodeURIComponent('${encodeURIComponent(key)}'))">Выбрать умения</button></div>`);
 }}return `<section class="panel span12 v25-choice-panel"><h2>⚙ Выбор классовых умений</h2><p class="muted-sm">Для множественного выбора окно остаётся открытым, пока вы не подтвердите все варианты. Каждое умение содержит конкретное описание и условия.</p>${groups.join('')||'<p class="muted">Доступных вариантов пока нет.</p>'}</section>`;};
let choice25=null;
function choiceShow25(){if(!choice25)return;const {key,selected}=choice25,[cl,group]=key.split('::'),def=CHOICE[group],x=c(),lev=getClassLevel(x,cl),limit=getChoicesMax(def,lev);
 const opts=def.options.filter(o=>group==='Боевой стиль'?o[2]?.split(' ').includes(cl):!o[2]||!Number(o[2])||Number(o[2])<=lev);
 const rows=opts.map(o=>{const cond=group==='Воззвания колдуна'?o[3]:null,req=group==='Воззвания колдуна'?Number(o[2])||1:1,allowed=lev>=req&&(!cond||!cond.startsWith('pact:')||(x.choices?.[cl+'::Предмет договора']||[]).includes(cond.slice(5)));
 const checked=selected.includes(o[0]),desc=preciseChoice(group,o[0],o[1])||'Подробная механика в данных чарника не указана; уточните по правилам Мастера.';
 return `<label class="v25-choice-item ${checked?'v25-selected':''} ${!allowed?'v25-unavailable':''}"><input type="checkbox" ${checked?'checked':''} ${!allowed?'disabled':''} onchange="V25.toggleChoice(decodeURIComponent('${encodeURIComponent(o[0])}'),this.checked)"><span><strong>${esc25(o[0])}</strong><small>${esc25(desc)}</small>${!allowed?'<small>Недоступно при нынешних условиях.</small>':''}</span></label>`;}).join('');
 let overlay=document.getElementById('v25-choice-overlay');if(!overlay){overlay=document.createElement('div');overlay.id='v25-choice-overlay';overlay.className='v25-cover';document.body.append(overlay)}
 overlay.innerHTML=`<div class="v25-choice-dialog" role="dialog" aria-modal="true"><div class="v25-dialog-head"><h2>${esc25(cl)} — ${esc25(group)}</h2><button type="button" onclick="V25.closeChoice()">×</button></div><p>Выбрано <b>${selected.length} из ${limit}</b>. Варианты сохраняются по кнопке «Подтвердить». Для изменения множественного выбора окно остаётся открытым.</p><div class="v25-choice-scroll">${rows||'<p>Подходящих вариантов нет.</p>'}</div><div class="v25-dialog-footer"><button type="button" onclick="V25.closeChoice()">Отмена</button><button type="button" class="primary" ${selected.length!==limit?'disabled':''} onclick="V25.confirmChoice()">Подтвердить ${selected.length}/${limit}</button></div></div>`;
}
function altAbilities25(x,config){const opts=[],cl=x.subByClass||{},w=U_WEAPONS.find(z=>z[0]===(config.uWeapon||x.uWeapon))||U_WEAPONS[0],ids=w?.[5]||'',base=Number(config.uWeaponMagic||0);
 const warlock=getClassLevel(x,'Колдун')>0&&/ведьмовск|hexblade/i.test(cl['Колдун']||'')&&(!/twohand/.test(ids)||Object.values(x.choices||{}).flat().some(s=>/договор клинка/i.test(s)));
 if(warlock)opts.push({index:5,source:'Колдун — Ведьмовской клинок: Воитель проклятий'});
 const smith=getClassLevel(x,'Изобретатель')>=3&&/боевой кузнец|battle smith/i.test(cl['Изобретатель']||'')&&base>0;
 if(smith)opts.push({index:3,source:'Изобретатель — Боевой кузнец (магическое оружие)'});
 const armorer=getClassLevel(x,'Изобретатель')>=3&&/бронник|armorer/i.test(cl['Изобретатель']||'')&&/thunder|lightning|gauntlet|launcher|гром|молни/i.test((w?.[0]||'')+' '+(w?.[1]||''));
 if(armorer)opts.push({index:3,source:'Изобретатель — Бронник (встроенное оружие доспеха)'});
 if(['club','quarterstaff'].includes(w?.[0])&&x.activeEffects?.some(e=>e.enabled!==false&&/дубинка|shillelagh/i.test(e.name||'')))opts.push({index:4,source:'Заклинание «Дубинка»'});
 const custom=x.v25CustomAttackAbility;if(custom!==null&&custom!==undefined&&Number.isInteger(Number(custom))&&Number(custom)>=0&&Number(custom)<=5)opts.push({index:Number(custom),source:'Авторская механика, разрешённая Мастером'});
 return opts;}
const prevWeaponInfo25=vWeaponInfo;
vWeaponInfo=function(config){const q=prevWeaponInfo25(config),options=altAbilities25(config,config),selected=Number(config.uAttackAbility);
 const alt=config.uAttackAbility===undefined?null:options.find(o=>o.index===selected);
 if(alt){q.abilityIndex=alt.index;q.useDex=alt.index===1;q.forceStr=false;q.attackAbilitySource=alt.source;}
 q.v25AllowedAbilities=options;return q;};
function weaponControls25(x){const battle=document.querySelector('.tab-page[data-tab="combat"]');if(!battle)return;
 const list=battle.querySelector('#miAttackTable');list?.querySelector('.v21-weapons')?.remove();
 const weapon=battle.querySelector('.v-weapon-panel');if(!weapon)return;
 let box=weapon.querySelector('.v25-weapon-actions');if(box)box.remove();
 const w=U_WEAPONS.find(z=>z[0]===(x.uWeapon||''));const opts=altAbilities25(x,x);const enabled=!!w&&w[0]!=='none';
 box=document.createElement('div');box.className='v25-weapon-actions';box.innerHTML=`<h3>Добавить оружие в список атак</h3><p class="muted-sm">Сначала настройте оружие в этом редакторе, затем добавьте готовую атаку. Существующие атаки можно редактировать и удалять в таблице ниже.</p>${opts.length?`<label>Характеристика для атаки<select onchange="V25.attackStat(this.value)"><option value="auto" ${x.uAttackAbility===undefined?'selected':''}>По обычным правилам оружия</option>${opts.map(o=>`<option value="${o.index}" ${Number(x.uAttackAbility)===o.index?'selected':''}>${names25[o.index]} — ${esc25(o.source)}</option>`).join('')}</select></label>`:''}<label class="v27-attack-name">Название атаки<input id="v27-attack-name" type="text" maxlength="100" placeholder="${esc25(w?.[1]||'Название оружия')}" value="${esc25(w?.[1]||'')}"></label><div class="buttons"><button type="button" class="primary" ${enabled?'':'disabled'} onclick="V25.addCurrentWeapon()">+ Добавить в список атак</button></div><p class="muted-sm" id="v27-weapon-feedback">После добавления запись появится в списке атак выше.</p>`;
 box.insertAdjacentHTML('beforeend',`<label class="v25-author-attack">Разрешённая Мастером характеристика для атаки<select onchange="V25.customAttackStat(this.value)"><option value="">Без авторской особенности</option>${names25.map((s,i)=>`<option value="${i}" ${Number(x.v25CustomAttackAbility)===i&&x.v25CustomAttackAbility!==undefined?'selected':''}>${s}</option>`).join('')}</select></label>`);weapon.append(box);
}
window.V25={
 asiMode(slot,mode){const x=c();x.v25Asi??={};const d=x.v25Asi[slot]||{a:0,b:1};d.mode=mode;d.a=Number(d.a)||0;d.b=d.b===undefined?1:Number(d.b);if(d.a===d.b)d.b=(d.a+1)%6;x.v25Asi[slot]=d;save();render()},
 asiStat(slot,k,v){const x=c();x.v25Asi??={};const d=x.v25Asi[slot]||{mode:'single',a:0,b:1};d[k]=Number(v);if(d.a===d.b)d[k==='a'?'b':'a']=(Number(v)+1)%6;x.v25Asi[slot]=d;save();render()},
 openChoice(key){const x=c();choice25={key,selected:[...(x.choices?.[key]||[])]};choiceShow25()},
 toggleChoice(v,on){if(!choice25)return;const [cl,group]=choice25.key.split('::'),max=getChoicesMax(CHOICE[group],getClassLevel(c(),cl)),arr=choice25.selected;
 if(on){if(arr.includes(v))return;if(max===1)choice25.selected=[v];else if(arr.length>=max){alert(`Можно выбрать не более ${max}. Снимите прежний выбор.`);return;}else arr.push(v)}else choice25.selected=arr.filter(z=>z!==v);choiceShow25()},
 closeChoice(){choice25=null;document.getElementById('v25-choice-overlay')?.remove()},
 confirmChoice(){if(!choice25)return;const [cl,group]=choice25.key.split('::'),max=getChoicesMax(CHOICE[group],getClassLevel(c(),cl));if(choice25.selected.length!==max)return alert(`Требуется выбрать ${max}`);c().choices[choice25.key]=[...choice25.selected];this.closeChoice();save();render()},
 attackStat(v){const x=c();if(v==='auto')delete x.uAttackAbility;else x.uAttackAbility=Number(v);save();render()},
 customAttackStat(v){const x=c();if(v==='')delete x.v25CustomAttackAbility;else x.v25CustomAttackAbility=Number(v);delete x.uAttackAbility;save();render()},
 addCurrentWeapon(){const x=c(),w=U_WEAPONS.find(z=>z[0]===x.uWeapon);if(!w||w[0]==='none')return alert('Выберите оружие в редакторе.');x.savedWeapons??=[];
 const name=(document.getElementById('v27-attack-name')?.value||w[1]||'').trim()||w[1];
 const fields=['uWeapon','uWeaponMagic','uWeaponMode','uUseDex','uWeaponProficient','uOffhandWeapon','uRaging','uUseSharpshooter','uUseGWM','uAttackAbility'];const conf={};for(const k of fields)if(x[k]!==undefined)conf[k]=x[k];conf.uOffhandWeapon=(conf.uOffhandWeapon===true||conf.uOffhandWeapon==='true')&&v31CanOffhand({...x,...conf});
 x.savedWeapons.push({id:'v27_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,...conf});
 save();render();
 const info=document.getElementById('v27-weapon-feedback');if(info){info.textContent='✓ «'+name+'» добавлено в список атак выше ('+x.savedWeapons.length+' записей).';info.style.fontWeight='bold';}
 },
};

registerRenderStep(function(next){next();try{weaponControls25(c())}catch(e){console.error('v25 weapon editor:',e)}});
render();
})();

