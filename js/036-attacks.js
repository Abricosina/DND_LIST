
/* v21: functional attack entry, death saves, hit dice recovery, detailed class abilities. */
(function(){'use strict';
const h=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function n(v){return Number.isFinite(Number(v))?Number(v):0}
const CLASS_EXPLANATIONS={
 'Божественный канал':'Начиная со 2-го уровня жрец направляет силу божества действием. Универсальный вариант — «Изгнание нежити»: каждая нежить в пределах 30 футов, видящая или слышащая жреца, совершает спасбросок Мудрости против Сл заклинаний жреца (8 + бонус мастерства + модификатор Мудрости). При провале существо изгнано на 1 минуту или до получения урона: должно пытаться удалиться, не может добровольно приблизиться на 30 футов и не может совершать реакции. Домен даёт дополнительные варианты канала; при применении выбирается один из доступных вариантов. Применений: 1 со 2-го уровня жреца, 2 с 6-го, 3 с 18-го; восстанавливаются после короткого либо продолжительного отдыха.',
 'Изгнание нежити':'Действием предъявите священный символ и произнесите молитву. Нежить в пределах 30 футов, которая может видеть или слышать вас, совершает спасбросок Мудрости против Сл ваших заклинаний. При провале она изгнана на 1 минуту либо до получения урона: должна пытаться уйти, не может добровольно сблизиться до 30 футов и не может совершать реакции. С 5-го уровня жреца часть слабой нежити при провале уничтожается согласно таблице класса.',
 'Уничтожение нежити':'Если нежить проваливает спасбросок против вашего «Изгнания нежити», существо с достаточно низким показателем опасности уничтожается вместо изгнания. Предел ПО: жрец 5-го уровня — 1/2, 8-го — 1, 11-го — 2, 14-го — 3, 17-го — 4. При более высоком ПО срабатывает обычное изгнание.',
 'Божественное вмешательство':'С 10-го уровня жреца действием обратитесь к своему божеству и опишите желаемую помощь. Бросьте процентные кости: если результат не превышает ваш уровень жреца, вмешательство происходит (точную форму определяет Мастер). После успеха нельзя обращаться снова 7 дней; после неудачи можно попытаться после продолжительного отдыха. С 20-го уровня вмешательство срабатывает автоматически.',
 'Божественная кара':'Когда попадёте атакой оружием ближнего боя, можете потратить ячейку заклинания для дополнительного урона излучением: 2к8 за ячейку 1-го круга и ещё +1к8 за каждый более высокий круг, максимум 5к8. Против исчадий и нежити ещё +1к8 (суммарно максимум 6к8). Объявляется после попадания, не требует действия и не является заклинанием.',
 'Божественное чутьё':'Действием до конца следующего хода обнаружьте присутствие небожителей, исчадий и нежити в радиусе 60 футов, не находящихся за полным укрытием. Вы узнаёте тип, но не конкретную личность. Также определяете осквернённые и освящённые места/предметы. Число применений: 1 + модификатор Харизмы за продолжительный отдых.',
 'Наложение рук':'Запас целительной энергии = 5 × уровень паладина. Действием при касании восстановите выбранное количество HP из оставшегося запаса или потратьте 5 HP запаса, чтобы излечить одну болезнь либо нейтрализовать один яд. Не действует на нежить и конструктов; весь запас восполняется после продолжительного отдыха.',
 'Боевой стиль':'Выберите один доступный стиль боя; его условия применяются постоянно. «Оборона»: +1 КД при ношении доспехов. «Стрельба»: +2 к броскам атаки дальнобойным оружием. «Дуэлянт»: +2 к урону при атаке одноручным рукопашным оружием, если в другой руке нет оружия. «Сражение двумя оружиями»: к урону бонусной атаки второй рукой прибавляется модификатор характеристики. Точное число вариантов зависит от класса и источника.',
 'Второе дыхание':'Бонусным действием восстановите 1к10 + уровень воина HP. Одно применение восстанавливается после короткого либо продолжительного отдыха. Результат броска к10 вводится вручную.',
 'Всплеск действий':'В свой ход можете получить одно дополнительное действие сверх обычного действия и возможного бонусного действия. Со 2-го уровня воина: 1 применение между короткими/продолжительными отдыхами; с 17-го: 2 применения, но не чаще одного за ход.',
 'Дополнительная атака':'При использовании действия Атака совершайте несколько атак вместо одной. Для большинства боевых классов со своего 5-го уровня — две; воин делает три атаки с 11-го уровня воина и четыре с 20-го. Дополнительные атаки от разных классов не суммируются.',
 'Несгибаемый':'После провала спасброска можете перебросить к20 и обязаны использовать новый результат. Доступно воину с 9-го уровня: 1 применение, с 13-го — 2, с 17-го — 3. Все восстанавливаются после продолжительного отдыха.',
 'Дикий облик':'Со 2-го уровня друида действием примите облик знакомого зверя. Два использования на короткий или продолжительный отдых. Предел ПО и доступ к скоростям: 2-й уровень — ПО 1/4, без плавания/полёта; 4-й — ПО 1/2, без полёта; 8-й — ПО 1, разрешён полёт. Срок пребывания — половина уровня друида в часах (округление вниз). Особенности круга могут изменять ограничения.',
 'Ярость':'Бонусным действием впадите в ярость на срок до 1 минуты при соблюдении условий поддержания. Даёт преимущество на проверки и спасброски Силы, сопротивление дробящему, колющему и рубящему урону, дополнительный урон от ближних атак оружием с использованием Силы (+2 на уровнях варвара 1–8, +3 на 9–15, +4 на 16–20). Во время ярости нельзя накладывать заклинания или концентрироваться на них.',
 'Безрассудная атака':'При первой атаке в свой ход можете объявить безрассудную атаку: до конца этого хода получаете преимущество на броски атаки оружием ближнего боя с использованием Силы. До начала следующего вашего хода атаки против вас совершаются с преимуществом.',
 'Скрытая атака':'Один раз за ход при попадании фехтовальным или дальнобойным оружием добавьте к урону 1к6 за первый уровень плута и ещё 1к6 за каждые два следующих уровня. Нужно преимущество на атаке либо враг цели в пределах 5 футов от неё (если у вас нет помехи и враг не недееспособен).',
 'Вдохновение барда':'Бонусным действием дайте слышащему вас союзнику в 60 футах кость вдохновения на 10 минут. Существо может один раз добавить её к проверке характеристики, броску атаки или спасброску после броска к20, но до объявления результата. Кость: к6, с 5-го уровня барда — к8, с 10-го — к10, с 15-го — к12. Число применений зависит от модификатора Харизмы.',
 'Метамагия':'С 3-го уровня чародей выбирает варианты изменения своих заклинаний и тратит на них очки чародейства. Например, «Ускоренное заклинание» меняет действие на бонусное действие за 2 очка, а «Аккуратное заклинание» защищает выбранные цели от части эффектов. Конкретную стоимость и допустимость совмещения определяет описание выбранного варианта.',
 'Ци':'Монах со 2-го уровня получает число очков ци, равное уровню монаха. Расходует их на «Шквал ударов», «Терпеливую оборону», «Шаг ветра» и другие классовые приёмы. Очки восстанавливаются после короткого или продолжительного отдыха при условии не менее 30 минут медитации.',
 'Восстановление магии':'Раз за день после короткого отдыха волшебник восстанавливает использованные ячейки суммарных кругов не более половины уровня волшебника (с округлением вверх). Ни одна восстановленная ячейка не может быть 6-го круга или выше.',
 'Магия договора':'Колдун получает ограниченное число ячеек магии договора одного круга, указанного для его уровня колдуна; все эти ячейки восстанавливаются после короткого или продолжительного отдыха. Известные заклинания и число ячеек определяются отдельно от других классов при мультиклассировании.'
};
// Add domain/oath context while retaining the existing class/subclass compendium.
const previousDetail=classDetailFor;
classDetailFor=function(name,cl,lvl){let base=String(name||'').replace(/\s*\([^)]*\)$/,'').trim();let txt=CLASS_EXPLANATIONS[base]||CLASS_EXPLANATIONS[name];let old=previousDetail(name,cl,lvl);if(!txt)return old;
 if(base==='Божественный канал'&&cl==='Паладин'){
  const oath=c().subByClass?.['Паладин']||c().subclass||'';
  return 'С 3-го уровня паладин получает один Божественный канал, который восстанавливается после короткого или продолжительного отдыха. Действием или бонусным действием (указано в варианте клятвы) примените один из двух вариантов своей священной клятвы. Следуйте дальности, длительности и спасброскам конкретного варианта.'+(oath?' Выбрана клятва: '+oath+'.':' Для применения сначала выберите клятву.');
 }
 if(base==='Божественный канал'&&cl==='Жрец'){
  const domain=c().subByClass?.['Жрец']||c().subclass||'';
  const suffix=domain?' Выбранный домен: '+domain+'. Дополнительный вариант канала смотрите среди особенностей этого домена.':' Выберите домен, чтобы получить его отдельный вариант канала.';
  return txt+suffix;
 }
 return txt;
};
// Weapon selection is now adjacent to the attack list; no hidden prerequisites or prompt.
window.V21={
 addWeapon(id){let w=U_WEAPONS.find(z=>z[0]===id);if(!w||id==='none')return alert('Выберите оружие из списка.');let x=c();if(!Array.isArray(x.savedWeapons))x.savedWeapons=[];
 const conf={uWeapon:id,uWeaponMagic:0,uWeaponMode:'normal',uUseDex:true,uWeaponProficient:false,uOffhandWeapon:false,uRaging:false,uUseSharpshooter:false,uUseGWM:false};
 x.savedWeapons.push({id:'v21_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),name:w[1],...conf});
 x.uWeapon=id;save();render();if(typeof tabSwitch==='function')tabSwitch('combat');
 },
 startDeath(){if(!confirm('Перевести персонажа на 0 HP и начать спасброски от смерти?'))return;let x=c();x.hp=0;x.deathSuccess=0;x.deathFail=0;x.vDeathHistory=[];save();render()},
 deathRoll(){let e=document.getElementById('v21DeathRoll'),v=e?.value.trim();if(!v||!/^\d+$/.test(v)||+v<1||+v>20)return alert('Укажите результат настоящего к20 от 1 до 20.');let x=c();if(n(x.hp)>0)return alert('Спасброски от смерти совершаются при 0 HP. Нажмите «Начать при 0 HP».');if(n(x.deathSuccess)>=3||n(x.deathFail)>=3)return alert('Броски закончены. Для нового эпизода нажмите «Сбросить счётчики».');
 x.vDeathHistory??=[];x.vDeathHistory.push([n(x.deathSuccess),n(x.deathFail),n(x.hp)]);
 const roll=+v;if(roll===20){x.hp=1;x.deathSuccess=0;x.deathFail=0;}else if(roll===1)x.deathFail=Math.min(3,n(x.deathFail)+2);else if(roll>=10)x.deathSuccess=Math.min(3,n(x.deathSuccess)+1);else x.deathFail=Math.min(3,n(x.deathFail)+1);save();render();},
 deathAdjust(k,delta){let x=c();if(n(x.hp)>0&&delta>0)return alert('Для спасбросков сначала установите 0 HP.');x.vDeathHistory??=[];x.vDeathHistory.push([n(x.deathSuccess),n(x.deathFail),n(x.hp)]);let key=k==='success'?'deathSuccess':'deathFail';x[key]=Math.max(0,Math.min(3,n(x[key])+delta));save();render()},
 deathReset(){let x=c();x.deathSuccess=0;x.deathFail=0;x.vDeathHistory=[];save();render()},
 hitUndo(type){let x=c(),pool=uEnsureHitPool(x);let idx=pool.findIndex((die,i)=>die.type===Number(type)&&x.uHitSpent[i]);if(idx<0)return; x.uHitSpent[idx]=false;x.hitDiceSpent=x.uHitSpent.filter(Boolean).length;delete x.uHitTarget;save();render()},
 hitRecover(mode){let x=c(),pool=uEnsureHitPool(x);let allowed=mode==='all'?pool.length:Math.max(1,Math.floor(pool.length/2));let recovered=0;
 for(let i=0;i<pool.length&&recovered<allowed;i++)if(x.uHitSpent[i]){x.uHitSpent[i]=false;recovered++}
 x.hitDiceSpent=x.uHitSpent.filter(Boolean).length;delete x.uHitTarget;save();render();if(!recovered)alert('Все кости хитов уже доступны.');},
};
// Use the original grouped spend flow; make restoration both visible and reliable.
V19.hitUndo=function(type){V21.hitUndo(type)};
uLongRestDice=function(){V21.hitRecover('long')};
const oldWeaponStore=MI.weaponStore;
MI.weaponStore=function(){let weapon=c().uWeapon;if(!weapon||weapon==='none'){const picker=document.querySelector('#v21WeaponSelect');weapon=picker?.value;}if(!weapon||weapon==='none')return alert('Выберите оружие из списка атак.');V21.addWeapon(weapon)};
function applyUIPatch(){const battle=document.querySelector('.tab-page[data-tab="combat"]');if(!battle)return;const x=c();
 const table=battle.querySelector('#miAttackTable');if(table){
  table.querySelector('.v19-add-weapon')?.remove();
  let old=table.querySelector('.v21-weapons');if(old)old.remove();
  const block=document.createElement('div');block.className='v21-weapons';block.innerHTML='<label for="v21WeaponSelect"><b>Новое оружие / атака</b></label><div class="v21-row"><select id="v21WeaponSelect" aria-label="Выбрать оружие для добавления"><option value="">— Выберите оружие —</option>'+U_WEAPONS.filter(w=>w[0]!=='none').map(w=>'<option value="'+h(w[0])+'">'+h(w[1])+' · '+h(w[2])+'</option>').join('')+'</select><button type="button" class="primary" onclick="V21.addWeapon(document.getElementById(\'v21WeaponSelect\').value)">+ Добавить атаку</button></div><p class="muted-sm">Атака сразу появится в списке. «Изменить» открывает настройки сохранённого оружия.</p>';
  table.querySelector('h2')?.after(block);
  const editorButton=[...battle.querySelectorAll('button')].find(b=>/Добавить выбранное оружие в краткий список/.test(b.textContent));if(editorButton){editorButton.textContent='Добавить оружие из редактора';editorButton.onclick=()=>MI.weaponStore();}
 }
 const panel=battle.querySelector('#extDeathPanel');if(panel){const s=Math.min(3,Math.max(0,n(x.deathSuccess))),f=Math.min(3,Math.max(0,n(x.deathFail))),hp=n(x.hp);const outcome=hp>0?'Персонаж в сознании. Спасброски от смерти не нужны.':f===3?'Персонаж погиб: 3 провала.':s===3?'Персонаж стабилизировался: 3 успеха.':'Броски активны при 0 HP.';
  panel.innerHTML=`<h2>☠ Спасброски от смерти</h2><p class="muted-sm">${h(outcome)} Бросьте настоящий к20 и внесите результат. 1 = два провала, 20 = 1 HP; 10–19 = успех, 2–9 = провал.</p><div class="v21-deathbar"><span><b>Успехи</b> ${'●'.repeat(s)}${'○'.repeat(3-s)} (${s}/3)</span><span><b>Провалы</b> ${'●'.repeat(f)}${'○'.repeat(3-f)} (${f}/3)</span></div><div class="v21-row"><label>Результат к20 <input id="v21DeathRoll" inputmode="numeric" type="number" min="1" max="20" placeholder="1–20"></label><button type="button" class="primary" onclick="V21.deathRoll()" ${hp>0||s===3||f===3?'disabled':''}>Применить бросок</button></div><div class="v21-row"><button type="button" onclick="V21.startDeath()" ${hp===0?'disabled':''}>Начать при 0 HP</button><button type="button" onclick="V21.deathAdjust('success',1)" ${hp>0||s===3||f===3?'disabled':''}>+ успех</button><button type="button" onclick="V21.deathAdjust('fail',1)" ${hp>0||s===3||f===3?'disabled':''}>+ провал</button><button type="button" onclick="vDeathUndo()" ${(x.vDeathHistory||[]).length?'':'disabled'}>Отменить бросок</button><button type="button" onclick="V21.deathReset()">Сбросить счётчики</button></div>`;
 }
 const dice=battle.querySelector('#uCombatPanel');if(dice){const old=dice.querySelector('.v21-dicerest');if(old)old.remove();const spent=uEnsureHitPool(x).filter((d,i)=>x.uHitSpent[i]).length,all=uHitPool(x).length;const rest=document.createElement('div');rest.className='v21-dicerest';rest.innerHTML=`<p><b>Потрачено костей:</b> ${spent} из ${all}. После продолжительного отдыха восстанавливается до половины общего числа костей (минимум 1), а не обязательно все.</p><div class="v21-row"><button type="button" onclick="V21.hitRecover('long')" ${spent?'':'disabled'}>↺ Продолжительный отдых: вернуть до ${Math.max(1,Math.floor(all/2))} костей</button><button type="button" onclick="if(confirm('Вернуть все кости хитов по решению Мастера?'))V21.hitRecover('all')" ${spent?'':'disabled'}>Вернуть все (Мастер)</button></div>`;dice.append(rest);
  const original=[...dice.querySelectorAll('button')].find(b=>b.textContent.includes('Восстановить кости за продолжительный отдых'));if(original)original.style.display='none';
 }
}

registerRenderStep(function(next){next();try{applyUIPatch()}catch(err){console.error('v21 render:',err)}});
render();
})();

