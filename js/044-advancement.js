
/* v26: ASI and feat are mutually exclusive branches of a level reward. */
(function(){'use strict';
const names26=['Сила','Ловкость','Телосложение','Интеллект','Мудрость','Харизма'];
const esc26=(s)=>String(s??'').replace(/[&<>"']/g, a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
function slotData26(x,slot){const d=x.v25Asi?.[slot];return d?{mode:d.mode==='split'?'split':'single',a:d.a===null||d.a===undefined?null:Number(d.a),b:d.b===null||d.b===undefined?null:Number(d.b)}:{mode:'single',a:null,b:null};}
function validStat26(v){return Number.isInteger(v)&&v>=0&&v<=5;}
function valid26(d){return validStat26(d.a)&&(d.mode==='single'||(validStat26(d.b)&&d.a!==d.b));}
function form26(x,slot,applied){
 const d=slotData26(x,slot),p=encodeURIComponent(slot),options=(value,exclude)=>`<option value="">— Выберите характеристику —</option>`+names26.map((n,i)=>`<option value="${i}" ${value===i?'selected':''} ${exclude===i?'disabled':''}>${n}</option>`).join('');
 const sum=valid26(d)?(d.mode==='single'?`${names26[d.a]} +2`:`${names26[d.a]} +1; ${names26[d.b]} +1`):'Выберите характеристику для распределения';
 return `<div class="v26-asi-choice" data-asi-slot="${esc26(slot)}"><b>${applied?'Распределение повышения характеристик':'Повышение характеристик — без выбора черты'}</b><p class="v26-description">${applied?'Изменения автоматически пересчитывают персонажа.':'Выберите распределение и подтвердите повышение. До подтверждения бонус не начисляется.'} Максимум 20, если отдельное правило не устанавливает иной предел.</p><div class="v26-fields"><label>Способ распределения<select onchange="V26.setMode(decodeURIComponent('${p}'),this.value)"><option value="single" ${d.mode==='single'?'selected':''}>+2 к одной характеристике</option><option value="split" ${d.mode==='split'?'selected':''}>+1 к двум разным</option></select></label><label>${d.mode==='single'?'Характеристика +2':'Первая характеристика +1'}<select onchange="V26.setStat(decodeURIComponent('${p}'),'a',this.value)">${options(d.a,null)}</select></label>${d.mode==='split'?`<label>Вторая характеристика +1<select onchange="V26.setStat(decodeURIComponent('${p}'),'b',this.value)">${options(d.b,d.a)}</select></label>`:''}</div><div class="v26-result">${esc26(sum)}</div>${!valid26(d)?'<p class="v26-warning">Распределение ещё не завершено.</p>':''}${!applied?`<div class="v26-actions"><button type="button" class="primary" ${valid26(d)?'':'disabled'} onclick="V26.confirm(decodeURIComponent('${p}'))">Подтвердить повышение характеристик</button></div>`:''}</div>`;
}
const olderFeatPanels26=featPanels;
featPanels=function(x){
 const root=document.createElement('div');root.innerHTML=olderFeatPanels26(x);
 // v25 appended a separate ASI section; the unified editor now lives inside each level reward.
 root.querySelectorAll('section.v25-asi-panel').forEach(el=>el.remove());
 for(const selector of root.querySelectorAll('select[onchange^="setASI("]')){
  const call=selector.getAttribute('onchange')||'',match=call.match(/setASI\('([^']+)'/);if(!match)continue;
  const slot=match[1],value=x.featSelections?.[slot]||'',item=selector.closest('.feature');if(!item)continue;
  if(value==='ASI'||!value){const host=document.createElement('div');host.innerHTML=form26(x,slot,value==='ASI');item.append(...host.children)}
  // All feat-only UI comes from the legacy builder when that branch is selected.
 }
 return root.innerHTML;
};
const olderSetASI26=setASI;
setASI=function(slot,mode){
 const x=c();
 if(x.pendingFeatDraft?.slot===slot)delete x.pendingFeatDraft;
 if(mode!=='asi'&&mode!=='feat'&&mode!==''){mode='';}
 const oldFeat=x.featSelections?.[slot];
 if(mode!=='feat'){
  if(x.featChoiceData)delete x.featChoiceData[slot];
  // Tough directly changed max HP when selected; undo that adjustment on replacement.
  if(oldFeat==='Крепкий'){
   const delta=-2*x.level;
   x.hpMax=Math.max(1,x.hpMax+delta);
   x.hp=Math.max(0,Math.min(x.hpMax,x.hp+delta));
  }
 }
 if(mode!=='asi'&&mode!==''){if(x.v25Asi)delete x.v25Asi[slot];}
 if(mode==='asi'){
  // Choosing ASI cannot retain an unfinished feat editor or a previously selected feat.
  x.v25Asi??={};
  if(!valid26(slotData26(x,slot))){x.featSelections[slot]='';save();render();return;}
 }
 olderSetASI26(slot,mode);
};
window.V26={
 setMode(slot,mode){const x=c();x.v25Asi??={};let d=slotData26(x,slot);d.mode=mode==='split'?'split':'single';if(d.mode==='split'&&d.a===d.b)d.b=null;x.v25Asi[slot]=d;save();render();},
 setStat(slot,key,value){const x=c();x.v25Asi??={};const d=slotData26(x,slot);d[key]=value===''?null:Number(value);if(d.a!==null&&d.a===d.b)d[key==='a'?'b':'a']=null;x.v25Asi[slot]=d;save();render();},
 confirm(slot){const x=c(),d=slotData26(x,slot);if(!valid26(d))return alert('Выберите допустимое распределение характеристик.');if(x.pendingFeatDraft?.slot===slot)delete x.pendingFeatDraft;x.v25Asi??={};x.v25Asi[slot]=d;x.featSelections[slot]='ASI';if(x.featChoiceData)delete x.featChoiceData[slot];save();render();}
};
// When changing from an already applied ASI to a feat, old ASI modifiers are immediately removed.
// Existing old saves with a valid v25 ASI allocation remain supported.
render();
})();
