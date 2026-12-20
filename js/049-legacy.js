
/* v31: UI guard for old saves and unarmed attack annotations. */
(function(){
 const oldChoice=uHasChoice;
 uHasChoice=function(x,name){
  return oldChoice(x,name)||((x.v31FightingStyle||'')===name && chosenFeats(x).includes('Рукопашный боец'));
 };
 window.V31={chooseStyle(style){const x=c();if(!chosenFeats(x).includes('Рукопашный боец'))return;x.v31FightingStyle=style;save();render();}};

 registerRenderStep(function(next){
  next();
  try{
   const x=c();
   const combat=document.querySelector('.tab-page[data-tab="combat"]');
   if(combat){
    const el=combat.querySelector('.v25-weapon-actions');
    if(el&&chosenFeats(x).includes('Рукопашный боец')){
      const styles=['','Безоружный бой','Оборона','Дуэлянт','Стрельба','Сражение двумя оружиями'];
      const wrap=document.createElement('label');wrap.className='v31-unarmed-explanation';
      wrap.textContent='Черта «Рукопашный боец» — выбранный боевой стиль: ';
      const select=document.createElement('select');
      select.setAttribute('aria-label','Боевой стиль черты Рукопашный боец');
      for(const style of styles){const opt=document.createElement('option');opt.value=style;opt.textContent=style||'Не выбран';opt.selected=(x.v31FightingStyle||'')===style;select.appendChild(opt);}
      select.onchange=()=>V31.chooseStyle(select.value);
      wrap.appendChild(select);el.appendChild(wrap);
    }
    if(el&&x.uWeapon==='unarmed'){
      const p=document.createElement('p');p.className='v31-unarmed-explanation';
      const monk=getClassLevel(x,'Монах');
      p.textContent=monk?'Безоружный удар монаха: кость Боевых искусств зависит от уровня монаха; Ловкость возможна без доспехов и щита. Бонусная атака Боевых искусств — отдельное бонусное действие, а не оружие во второй руке.':'Безоружный удар: 1 + модификатор Силы (дробящий урон), если черта или особенность не устанавливает другие кости.';
      el.appendChild(p);
    }
   }
  }catch(err){console.warn('v31 render note',err)}
 });
 render();
})();
