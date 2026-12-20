

/* Two new full-height race portrait pairs (top-to-bottom race order): Dwarf, Halfling. */
EXT_ART['Дварф_m']='images/races/a2ccb7a945f8639c.webp';
EXT_ART['Дварф_f']='images/races/9a31b79f1bcc2d39.webp';
EXT_ART['Полурослик_m']='images/races/2868e8dbdb51d1e5.webp';
EXT_ART['Полурослик_f']='images/races/548dd93bb060477b.webp';
/* v29: presentation-only cleanup of class descriptions; preserved calculations. */
(function(){'use strict';
  const originalDetail=classDetailFor;
  // A channel is one resource with several ways of spending it. Do not restate
  // subclass instructions or the unlock level in both the card and its heading.
  classDetailFor=function(name,cl,lv){
    const raw=originalDetail(name,cl,lv);
    if(!/^Божественный канал(?:\s*\(|$)/.test(String(name||'').trim())||!(cl==='Жрец'||cl==='Паладин')) return raw;
    const x=c(),level=getClassLevel(x,cl),sub=x.subByClass?.[cl]||x.subclass||'';
    const marker='Вариант выбранного подкласса «';
    const p=raw.lastIndexOf(marker);
    const variant=p>=0?raw.slice(p+marker.length).replace(/^[^»]+»: ?/,'').trim():'';
    const uses=cl==='Жрец'?(level>=18?3:level>=6?2:1):1;
    const recharge='Восстановление: короткий или продолжительный отдых.';
    const shared=cl==='Жрец'
      ?`Применений: ${uses}. ${recharge} Общий вариант — «Изгнание нежити» (описан отдельной способностью).`
      :`Применений: ${uses}. ${recharge}`;
    if(variant&&sub)return `${shared}\n${sub}: ${variant}`;
    if(sub)return `${shared}\nДля «${sub}» проверенные правила канала пока не внесены.`;
    return `${shared}\nВыберите ${cl==='Жрец'?'домен':'клятву'}, чтобы увидеть доступный вариант.`;
  };
  // Open cards are remembered through rerenders within this browser session.
  const expanded=new Set();
  function concise(s){
    s=String(s||'').replace(/\s+/g,' ').trim();
    // Sentences below duplicate the actual subclass detail or the level badge.
    s=s.replace(/Домен даёт дополнительные варианты канала; при применении выбирается один из доступных вариантов\.\s*/g,'')
       .replace(/Дополнительный вариант канала смотрите среди особенностей этого домена\.\s*/g,'')
       .replace(/Для применения сначала выберите клятву\.\s*/g,'');
    return s;
  }
  function simplifyClassCards(){
    const container=[...document.querySelectorAll('#sheet section')].find(el=>el.querySelector(':scope > h2')?.textContent.includes('Умения всех классов'));
    if(!container)return;
    let removed=0,collapsed=0;
    for(const classBlock of [...container.querySelectorAll(':scope > .feature')]){
      const seenChannel=new Set();
      const entries=[...classBlock.querySelectorAll(':scope > .feature')];
      for(const item of entries){
        const heading=item.querySelector(':scope > div > b');
        const level=item.querySelector(':scope > small');
        const desc=item.querySelector(':scope > .featuredetails');
        if(!heading||!desc)continue;
        const title=heading.textContent.trim();
        // At higher levels the same Channel resource gains more uses; its
        // current count is already shown by the single primary entry.
        if(/^Божественный канал(?:\s*[—–:-]|\s*\(|$)/.test(title)){
          if(seenChannel.has('channel')){item.remove();removed++;continue;}
          seenChannel.add('channel');
        }
        const levelText=level?.textContent?.trim()||'';
        const key=(classBlock.querySelector(':scope > h3')?.textContent||'')+'|'+title+'|'+levelText;
        const detail=concise(desc.textContent);
        const root=document.createElement('details');
        root.className='v29-ability';
        root.dataset.abilityKey=key;
        if(expanded.has(key))root.open=true;
        const summary=document.createElement('summary');
        summary.className='v29-ability-summary';
        const name=document.createElement('strong');name.textContent=title;
        const meta=document.createElement('small');meta.textContent=levelText;
        summary.append(name,meta);
        root.append(summary);
        const body=document.createElement('div');body.className='v29-ability-body';body.textContent=detail;
        root.append(body);
        root.addEventListener('toggle',()=>{if(root.open)expanded.add(key);else expanded.delete(key)});
        item.replaceWith(root);collapsed++;
      }
    }
    // Make the heading useful without repeating the same technical disclaimer
    // in an additional paragraph immediately above each class block.
    const explanation=container.querySelector(':scope > p.muted-sm');
    if(explanation)explanation.textContent='Нажмите на название способности, чтобы открыть её правила. Уровень указан рядом с названием.';
  }

  registerRenderStep(function(next){next();try{simplifyClassCards()}catch(err){console.error('v29 class cards:',err)}});
  render();
})();
