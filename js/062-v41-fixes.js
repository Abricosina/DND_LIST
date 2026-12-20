
/* v41: hit-dice at less than full HP, one unarmed choice and real saved-attack editor. */
(function(){
 'use strict';
 // Keep the internal 'none' sentinel for old saves and combat calculations; it is not a second attack.
 const empty=U_WEAPONS.find(w=>w[0]==='none');if(empty)empty[1]='— Оружие не выбрано —';
 const safe=s=>esc(String(s??''));
 function hpFull(x){return Number(x.hp)>=Number(x.hpMax);}
 const oldDieUse41=uDieUse;
 uDieUse=function(i){let x=c(),pool=uEnsureHitPool(x);if(!pool[i])return;if(!x.uHitSpent[i]&&hpFull(x)){delete x.uHitTarget;alert('Кости хитов нельзя тратить при полном здоровье.');save();render();return;}return oldDieUse41(i);};
 const oldDieConfirm41=uDieConfirm;
 uDieConfirm=function(){if(hpFull(c())){delete c().uHitTarget;save();render();alert('Здоровье уже полное: кость хитов не потрачена.');return;}return oldDieConfirm41();};
 function normalizeLegacy(x){
  if(!Array.isArray(x.savedWeapons))return;
  for(const w of x.savedWeapons){
   if(w?.uWeapon==='none'){
    w.uWeapon='unarmed';
    if(!w.name||w.name==='Без оружия')w.name='Безоружный удар';
    w.uWeaponMagic=0;
   }
  }
  if(x.uWeapon==='none'&&x.v41UnarmedPrevious){x.uWeapon='unarmed';}
 }
 function editorSelect(id,values,selected){return `<select id="${id}">${values.map(([value,label])=>`<option value="${safe(value)}" ${String(value)===String(selected)?'selected':''}>${safe(label)}</option>`).join('')}</select>`}
 function checkbox(id,name,checked){return `<label class="v41-checkbox"><input type="checkbox" id="${id}" ${checked?'checked':''}>${safe(name)}</label>`;}
 function openEditor(i){let x=c(),w=x.savedWeapons?.[i];if(!w)return alert('Запись оружия не найдена.');document.getElementById('v41-weapon-overlay')?.remove();
  const outer=document.createElement('div');outer.id='v41-weapon-overlay';outer.className='v41-overlay';outer.setAttribute('role','presentation');
  const selected=w.uWeapon==='none'?'unarmed':w.uWeapon;
  const allWeapons=U_WEAPONS.filter(r=>r[0]!=='none');
  const modes=[['normal','Обычная атака'],['throw','Метательная атака'],['twohand','Двумя руками']];
  const abilities=[['auto','По правилам оружия'],...[0,1,2,3,4,5].map(n=>[String(n),stats[n]])];
  outer.innerHTML=`<div class="v41-dialog" role="dialog" aria-modal="true" aria-labelledby="v41-editor-title"><div class="v41-head"><h2 id="v41-editor-title">Изменить оружие</h2><button type="button" onclick="V41.closeEditor()">Закрыть ×</button></div><div class="v41-fields"><label>Название записи<input id="v41-name" maxlength="100" value="${safe(w.name||'Безоружный удар')}"></label><label>Оружие${editorSelect('v41-weapon',allWeapons.map(r=>[r[0],r[1]]),selected)}</label><label>Магический бонус${editorSelect('v41-magic',[[0,'Обычное'],[1,'+1'],[2,'+2'],[3,'+3']],w.uWeaponMagic||0)}</label><label>Режим атаки${editorSelect('v41-mode',modes,w.uWeaponMode||'normal')}</label><label>Характеристика атаки${editorSelect('v41-ability',abilities,w.uAttackAbility===undefined?'auto':w.uAttackAbility)}</label><label>Владение оружием${editorSelect('v41-prof',[['auto','По правилам'],['yes','Выдано Мастером'],['no','Снято Мастером']],w.v36Proficiency||'auto')}</label></div><div class="v41-flags">${checkbox('v41-dex','Использовать Ловкость, если допустимо',w.uUseDex!==false)}${checkbox('v41-offhand','Атака второй рукой (бонусное действие)',w.uOffhandWeapon===true||w.uOffhandWeapon==='true')}${checkbox('v41-rage','Ярость',w.uRaging===true||w.uRaging==='true')}${checkbox('v41-sharp','Меткий стрелок (−5/+10)',w.uUseSharpshooter===true||w.uUseSharpshooter==='true')}${checkbox('v41-gwm','Мастер большого оружия (−5/+10)',w.uUseGWM===true||w.uUseGWM==='true')}</div><p class="muted-sm">Параметры сохраняются в выбранной записи, а не в общем редакторе. Урон, владение и эффекты пересчитываются автоматически. Не меняет остальные атаки.</p><div class="v41-footer"><button onclick="V41.closeEditor()">Отмена</button><button class="primary" onclick="V41.saveEditor(${i})">Сохранить изменения</button></div></div>`;
  document.body.appendChild(outer);outer.addEventListener('click',ev=>{if(ev.target===outer)closeEditor()});outer.querySelector('#v41-weapon').addEventListener('change',e=>{if(e.target.value==='unarmed')outer.querySelector('#v41-magic').value='0'});outer.querySelector('#v41-name').focus();
 }
 function closeEditor(){document.getElementById('v41-weapon-overlay')?.remove()}
 function saveEditor(i){const x=c(),old=x.savedWeapons?.[i],root=document.getElementById('v41-weapon-overlay');if(!old||!root)return;
 const get=id=>root.querySelector('#v41-'+id),weapon=get('weapon').value;
 const def=U_WEAPONS.find(w=>w[0]===weapon);if(!def||weapon==='none')return alert('Выберите оружие.');
 const name=get('name').value.trim();if(!name)return alert('Укажите название атаки.');
 const props=(def[5]||'').split(' ');let mode=get('mode').value;
 if(mode==='throw'&&!props.includes('thrown'))return alert('Выбранное оружие нельзя метать по стандартным правилам. Выберите обычную атаку.');
 if(mode==='twohand'&&!props.includes('versatile'))return alert('Этот вид оружия не имеет свойства «универсальное». Выберите обычную атаку.');
 const next={...old,name,uWeapon:weapon,uWeaponMagic:weapon==='unarmed'?0:Number(get('magic').value),uWeaponMode:mode,uUseDex:get('dex').checked,uOffhandWeapon:get('offhand').checked,uRaging:get('rage').checked,uUseSharpshooter:get('sharp').checked,uUseGWM:get('gwm').checked,v36Proficiency:get('prof').value};
 if(get('ability').value==='auto')delete next.uAttackAbility;else next.uAttackAbility=Number(get('ability').value);
 delete next.uWeaponProficient;
 if(weapon==='unarmed'){next.uOffhandWeapon=false;next.uWeaponMagic=0;}
 if(next.uOffhandWeapon&&typeof v31CanOffhand==='function'&&!v31CanOffhand({...x,...next})){next.uOffhandWeapon=false;alert('Для этого оружия и текущей экипировки атака второй рукой недоступна. Настройка второй руки отключена; остальные изменения сохранены.');}
 x.savedWeapons[i]=next;closeEditor();save();render();if(typeof tabSwitch==='function')tabSwitch('combat');
 }
 // The existing attack-table action calls MI.weaponLoad. Replace its previously read-only behavior.
 if(typeof MI==='object'&&MI)MI.weaponLoad=openEditor;
 window.V41={openEditor,closeEditor,saveEditor};

 registerRenderStep(function(next){normalizeLegacy(c());if(hpFull(c())&&c().uHitTarget!==undefined)delete c().uHitTarget;next();
  const battle=document.querySelector('.tab-page[data-tab="combat"]');if(!battle)return;
  const full=hpFull(c());
  const dicePanel=battle.querySelector('#uCombatPanel');
  if(dicePanel){
   for(const btn of dicePanel.querySelectorAll('button.u-die')){if(!btn.classList.contains('spent')){btn.disabled=full;btn.title=full?'Нельзя тратить кости при полном здоровье':btn.title;}}
   for(const btn of dicePanel.querySelectorAll('.v19-hits button'))if(/Потратить к\d+/.test(btn.textContent)){btn.disabled=full||btn.disabled;btn.title=full?'Нельзя тратить кости при полном здоровье':'';}
   if(full&&!dicePanel.querySelector('.v41-hit-note')){let p=document.createElement('p');p.className='v41-hit-note';p.textContent='Здоровье полное: тратить кости хитов нельзя. Возврат ошибочно потраченных костей и восстановление после отдыха доступны.';dicePanel.querySelector('h3')?.after(p);}
  }
  // Only one selectable unarmed action: the 'none' sentinel remains internal.
  for(const sel of battle.querySelectorAll('select')){
   for(const opt of [...sel.options])if(opt.value==='none'&&/Без оружия|Оружие не выбрано/i.test(opt.textContent))opt.textContent='— Оружие не выбрано —';
  }
  const newSelect=battle.querySelector('#v21WeaponSelect');newSelect?.querySelector('option[value="none"]')?.remove();
 });
 render();
})();

