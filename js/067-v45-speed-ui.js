
(function(){

 registerRenderStep(function(next){next();const x=c(),parts=window.__v45SpeedParts?.(x);
 if(!parts)return;
 const page=document.querySelector('#sheet .tab-page[data-tab="effects"]');
 if(!page)return;
 let target=page.querySelector('#v45-speed-breakdown');
 if(target)target.remove();
 const esc5=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
 target=document.createElement('section');target.className='panel span12';target.id='v45-speed-breakdown';
 let details='<p>Базовая скорость: <b>'+parts.base+' фт.</b></p>';
 details+=parts.additions.map(e=>'<p>'+esc5(e.label)+': <b>'+(e.value>=0?'+':'')+e.value+' фт.</b></p>').join('');
 details+=parts.multipliers.map(e=>'<p>'+esc5(e.label)+': <b>×'+e.value+'</b></p>').join('');
 if(parts.stopped)details+='<p>Состояние или истощение обнуляет скорость.</p>';
 else if(parts.exhaustion>=2)details+='<p>Истощение: скорость делится на 2.</p>';
 target.innerHTML='<h2>🏃 Расчёт скорости</h2>'+details+'<p><strong>Итого: '+parts.total+' футов</strong></p>';
 page.prepend(target);
 });
 render();
})();
