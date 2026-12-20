

/* v23 finishing patch: full-length portraits for supported additional peoples and concise inline racial notes. */
Object.assign(EXT_ART, {"Гном_m":"images/races/ca22a6dcd8659e19.webp","Гном_f":"images/races/ea6377588ddfe0a8.webp","Фея_m":"images/races/a824dba27a3ab0d1.webp","Фея_f":"images/races/3d7bf923bcd1c215.webp","Гифф_m":"images/races/5b853aca8556822e.webp","Гифф_f":"images/races/44d79ab19fadfca0.webp","Хадози_m":"images/races/148a85845dfc86f4.webp","Хадози_f":"images/races/30d2d890bd9c3321.webp"});
const v23PriorRacePanel=extRacePanel;
extRacePanel=function(x){
 let html=v23PriorRacePanel(x);
 if(!V23_RACE_DATA[x.race]){
   let note=V_RACE_NOTES.find(([re])=>re.test(x.race))?.[1];
   let specific=vSpecificRaceVariant(x.race);
   const info={...(note||{}),...(specific||{})};
   let sourceSummary=EXTRA_RACES[x.race]?.[0]||RACES[x.race]?.[0]||'';
   let items=[
      ['Особенности',info.pass||sourceSummary||'Для этого варианта точные свойства не внесены; их нельзя автоматически применять без подтверждения Мастера.'],
      ['Владения',info.pro||'Точные владения для данного варианта пока не внесены.'],
      ['Сопротивления',info.res||'Подтверждённые сопротивления для данного варианта пока не внесены.']
   ];
   const block='<div class="v23-headlines">'+items.map(([name,desc])=>'<div><b>'+esc(name)+'</b><span>'+esc(desc)+'</span></div>').join('')+'</div>';
   html=html.replace(/<div class="v23-headlines"><div><b>Известные особенности<\/b>[\s\S]*?<\/div><\/div>/,block);
 }
 return html;
};
const v23OldImageSet=v23ImageSet;
v23ImageSet=function(race,group){
 if(group==='Гном'||race==='Фея'||race==='Гифф'||race==='Хадози'){
   let g=group==='Гном'?'Гном':race;
   const a=[EXT_ART[g+'_m'],EXT_ART[g+'_f']];
   if(a.every(Boolean))return '<div class="ext-arts v23-arts">'+a.map((url,i)=>'<div><img class="ext-art" src="'+url+'" alt="'+(i?'Женский':'Мужской')+' образ: '+esc(race)+'" onclick="extZoom(this.src)"><p class="ext-muted">'+(i?'Женский':'Мужской')+' образ</p></div>').join('')+'</div>';
 }
 return v23OldImageSet(race,group);
};
render();

