
const KEY='dnd5e2014-dungeon-single-v1';const stats=['СИЛ','ЛОВ','ТЕЛ','ИНТ','МДР','ХАР'];const skillDefs=[['Акробатика',1],['Анализ',3],['Атлетика',0],['Внимательность',4],['Выживание',4],['Выступление',5],['Запугивание',5],['История',3],['Ловкость рук',1],['Магия',3],['Медицина',4],['Обман',5],['Природа',3],['Проницательность',4],['Религия',3],['Скрытность',1],['Убеждение',5],['Уход за животными',4]];const hitDie={Варвар:12,Бард:8,Жрец:8,Друид:8,Воин:10,Монах:8,Паладин:10,Следопыт:10,Плут:8,Чародей:6,Колдун:8,Волшебник:6};const classes=Object.keys(hitDie);const saves={Варвар:[0,2],Бард:[1,5],Жрец:[4,5],Друид:[3,4],Воин:[0,2],Монах:[0,1],Паладин:[4,5],Следопыт:[0,1],Плут:[1,3],Чародей:[2,5],Колдун:[4,5],Волшебник:[3,4]};function init(i){return {name:`Герой ${i+1}`,race:'',class:'Воин',subclass:'',background:'',level:1,exp:0,ability:[10,10,10,10,10,10],hp:10,hpMax:10,tempHp:0,hpRolls:[],ac:10,speed:30,initiativeExtra:0,hitDiceSpent:0,gold:0,potions:0,saves:[0,2],skills:[],expertise:[],inspiration:false,features:'',spells:'',equipment:'',notes:'',deathSuccess:0,deathFail:0,log:[]}}let chars=[init(0)],selected=0;
// Register extensions once. Later steps wrap earlier ones so temporary
// ability bonuses are restored before the outer panels read the character.
const renderSteps=[];
let ready=false, drawing=false, loading=false, protectedSave=false;
function registerRenderStep(step){
  if(ready) throw Error('Регистрация панелей завершена');
  renderSteps.push(step);
}
function render(){
  if(!ready || drawing)return;
  drawing=true;
  function run(i){
    if(i<0)return renderBase();
    return renderSteps[i](()=>run(i-1));
  }
  try{run(renderSteps.length-1)}finally{drawing=false}
}
function save(){
  if(!ready || loading || protectedSave)return;
  try{localStorage.setItem(KEY,JSON.stringify(c()))}
  catch(error){alert('Изменения не сохранены. Экспортируйте героя в JSON. '+error.message)}
}
function readHero(data){
  const hero=data?.character ?? (Array.isArray(data?.characters) && data.characters.length===1 ? data.characters[0] : data);
  const invalid=field=>{throw Error('Проверьте поле «'+field+'» в файле персонажа')};
  if(!Array.isArray(hero?.ability)||hero.ability.length!==6||!hero.ability.every(Number.isFinite))invalid('ability');
  const defaults=init(0);
  for(const [key,value] of Object.entries(defaults)){
    if(!Object.hasOwn(hero,key))continue;
    if(Array.isArray(value)?!Array.isArray(hero[key]):typeof hero[key]!==typeof value)invalid(key);
  }
  const x={...defaults,...hero};
  const levelOk=v=>Number.isInteger(v)&&v>=0&&v<=20;
  if(!levelOk(x.level)||(!classes.includes(x.class)&&!(x.level===0&&x.class==='')))invalid('class / level');
  if('classLevels' in x){
    const levels=x.classLevels;
    if(!levels||typeof levels!=='object'||Array.isArray(levels)||
      Object.entries(levels).some(([k,v])=>!classes.includes(k)||!levelOk(v))||
      Object.values(levels).reduce((a,b)=>a+b,0)!==x.level)invalid('classLevels');
  }
  for(const key of ['knownSpells','levelRoute','uHitSpent','extraKnownSpells','raceChosenSpells']){
    if(key in x&&!Array.isArray(x[key]))invalid(key);
  }
  for(const key of ['skills','saves','expertise']){
    if(!x[key].every(i=>Number.isInteger(i)&&i>=0&&i<(key==='saves'?6:skillDefs.length)))invalid(key);
  }
  return x;
}
// Defer writes from migration hooks until the entire sheet has rendered.
function loadHero(data, persist){
  const candidate=readHero(data), previous=chars;
  loading=true;
  try{
    chars=[candidate];
    render();
    if(persist){
      if(protectedSave && !confirm('Заменить повреждённое сохранение импортированным героем?'))throw Error('Импорт отменён');
      localStorage.setItem(KEY,JSON.stringify(c()));
      protectedSave=false;
    }
  }catch(error){
    chars=previous;
    render();
    throw error;
  }finally{loading=false}
}
async function importData(event){
  const input=event.target,file=input.files?.[0];
  if(!file)return;
  input.value='';
  input.disabled=true;
  try{loadHero(JSON.parse(await file.text()),true)}
  catch(error){alert('Импорт не выполнен. Прежний герой сохранён. '+error.message)}
  finally{input.disabled=false}
}
function startSheet(){
  ready=true;
  try{
    const raw=localStorage.getItem(KEY);
    if(raw!==null)return loadHero(JSON.parse(raw),false);
  }catch(error){
    protectedSave=true;
    alert('Не удалось загрузить героя. Автосохранение отключено для защиты данных. Импортируйте исправленный JSON. '+error.message);
  }
  render();
}

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const c=()=>chars[selected];const mod=n=>Math.floor((Number(n)-10)/2);const fmt=n=>n>=0?'+'+n:String(n);const prof=l=>2+Math.floor((l-1)/4);function set(field,value,rerender=false){c()[field]=value;save();if(rerender)render()}function setScore(i,v){let x=c(),old=mod(x.ability[2]);x.ability[i]=Math.max(1,Math.min(30,Number(v)||1));if(i===2){let delta=(mod(x.ability[2])-old)*x.level;x.hpMax=Math.max(1,x.hpMax+delta);x.hp=Math.min(x.hp,x.hpMax)}save();render()}function setClass(v){let x=c();if(x.level===1&&x.hpRolls.length===0){x.class=v;x.saves=[...(saves[v]||[])];x.hpMax=Math.max(1,hitDie[v]+mod(x.ability[2]));x.hp=x.hpMax}else{x.class=v;x.saves=[...(saves[v]||[])]}save();render()}function shiftHp(n){set('hp',Math.min(c().hpMax,Math.max(0,c().hp+Number(n))),true)}function changeLevel(dir){let x=c();if(dir===1){if(x.level>=20)return alert('Максимальный уровень — 20');let d=hitDie[x.class],method=document.getElementById('hpMethod').value,roll=method==='average'?Math.floor(d/2)+1:Math.floor(Math.random()*d)+1;let gain=Math.max(1,roll+mod(x.ability[2]));x.hpRolls.push(roll);x.level++;x.hpMax+=gain;x.hp+=gain;x.log.unshift(`Ур. ${x.level}: +${gain} хитов (${method==='average'?'среднее':'бросок'} ${roll}, ТЕЛ ${fmt(mod(x.ability[2]))}).`);if([4,8,12,16,19].includes(x.level))x.log.unshift('ВНИМАНИЕ: проверьте повышение характеристик/черту по классу.');if([3,5,11,17].includes(x.level))x.log.unshift('ВНИМАНИЕ: проверьте новые классовые умения и заклинания.')}else{if(x.level<=1)return;let roll=x.hpRolls.pop();let loss=Math.max(1,(roll??Math.floor(hitDie[x.class]/2)+1)+mod(x.ability[2]));x.level--;x.hpMax=Math.max(1,x.hpMax-loss);x.hp=Math.min(x.hp,x.hpMax);x.log.unshift(`Откат до ур. ${x.level}; −${loss} макс. хитов.`)}save();render()}
function modText(n){return fmt(mod(n))}function field(label,key,type='text',extra=''){return `<div><label>${label}</label><input type="${type}" value="${esc(c()[key])}" ${extra} onchange="set('${key}',${type==='number'?'Number(this.value)':'this.value'})"></div>`}function textarea(label,key){return `<div><label>${label}</label><textarea onchange="set('${key}',this.value)">${esc(c()[key])}</textarea></div>`}function renderBase(){const x=c(),pb=prof(x.level);document.getElementById('sheet').innerHTML=`<div class="grid"><section class="panel span8"><h2>Герой</h2><div class="triple">${field('Имя','name')}${field('Раса','race')}<div><label>Класс</label><select onchange="setClass(this.value)">${classes.map(z=>`<option ${x.class===z?'selected':''}>${z}</option>`).join('')}</select></div>${field('Подкласс','subclass')}${field('Предыстория','background')}${field('Опыт','exp','number')}</div></section><section class="panel span4"><h2>Уровень <span class="level-highlight">${x.level}</span></h2><p class="summary"><span>Мастерство <b>${fmt(pb)}</b></span><span>Кость хитов <b>к${hitDie[x.class]}</b></span></p><label>Прирост хитов при следующем уровне</label><select id="hpMethod"><option value="average">Среднее (без броска)</option><option value="roll">Бросок кости</option></select><div class="buttons"><button class="primary" onclick="changeLevel(1)">⬆ Повысить уровень</button><button onclick="changeLevel(-1)">↩ Откатить</button></div><p class="muted-sm">Новые способности и заклинания сверяйте с описанием класса.</p></section><section class="panel span12"><h2>Характеристики</h2><div class="stats">${stats.map((s,i)=>`<div class="stat"><label>${s}</label><strong>${modText(x.ability[i])}</strong><input type="number" min="1" max="30" value="${x.ability[i]}" onchange="setScore(${i},this.value)"></div>`).join('')}</div></section><section class="panel span4"><h2>Бой</h2><div class="triple">${field('КД','ac','number')}${field('Скорость (футы)','speed','number')}${field('Бонус инициативы','initiativeExtra','number')}</div><p>Инициатива <strong>${fmt(mod(x.ability[1])+Number(x.initiativeExtra||0))}</strong></p><div class="triple">${field('Текущие хиты','hp','number')}${field('Макс. хиты','hpMax','number')}${field('Врем. хиты','tempHp','number')}</div><div class="buttons"><button onclick="shiftHp(-1)">−1 HP</button><button onclick="shiftHp(-5)">−5 HP</button><button onclick="shiftHp(1)">+1 HP</button><button onclick="shiftHp(5)">+5 HP</button></div><p>Кости хитов: <b>${x.level-Number(x.hitDiceSpent||0)} / ${x.level}</b></p>${field('Потрачено костей хитов','hitDiceSpent','number')}<div class="pair">${field('Успехи спасбросков от смерти','deathSuccess','number')}${field('Провалы','deathFail','number')}</div></section><section class="panel span4"><h2>Спасброски</h2>${stats.map((s,i)=>`<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><input type="checkbox" style="width:auto" ${x.saves.includes(i)?'checked':''} onchange="toggle('saves',${i},this.checked)"><span style="flex:1">${s}</span><b>${fmt(mod(x.ability[i])+(x.saves.includes(i)?pb:0))}</b></div>`).join('')}<p class="muted-sm">Галочка = владение спасброском</p></section><section class="panel span4"><h2>Навыки</h2><div class="scroll"><table><thead><tr><th>Навык</th><th>Вл.</th><th>Эксп.</th><th>Бонус</th></tr></thead><tbody>${skillDefs.map(([s,idx],i)=>`<tr><td>${s}</td><td><input aria-label="Владение ${s}" type="checkbox" ${x.skills.includes(i)?'checked':''} onchange="toggle('skills',${i},this.checked)"></td><td><input aria-label="Экспертиза ${s}" type="checkbox" ${x.expertise.includes(i)?'checked':''} onchange="toggle('expertise',${i},this.checked)"></td><td>${fmt(mod(x.ability[idx])+(x.expertise.includes(i)?2*pb:x.skills.includes(i)?pb:0))}</td></tr>`).join('')}</tbody></table></div></section><section class="panel span6"><h2>Снаряжение и добыча</h2><div class="pair">${field('Золото','gold','number')}${field('Зелья лечения','potions','number')}</div>${textarea('Инвентарь, неопознанные магические предметы, материалы','equipment')}<div class="notice"><b>Правила подземелья</b><p class="muted-sm">Проверки навыков: «Ловкость рук» — +5% добычи за 1 ед. бонуса навыка; «Обман» или «Убеждение» — скидка 3% за единицу (используйте лучший); «Магия» — 10% за единицу бонуса при попытке опознания, либо 50 зм в городе. Используйте согласованный за столом порядок подсчёта и ограничения.</p><p><span class="pill">Добыча: ${fmt(mod(x.ability[1])+(x.expertise.includes(8)?2*pb:x.skills.includes(8)?pb:0))} Ловкость рук</span> <span class="pill">Скидка: ${Math.max(mod(x.ability[5])+(x.expertise.includes(12)?2*pb:x.skills.includes(12)?pb:0),mod(x.ability[5])+(x.expertise.includes(16)?2*pb:x.skills.includes(16)?pb:0))} лучший бонус</span> <span class="pill">Магия: ${fmt(mod(x.ability[3])+(x.expertise.includes(9)?2*pb:x.skills.includes(9)?pb:0))}</span></p></div></section><section class="panel span6"><h2>Способности, заклинания, заметки</h2>${textarea('Классовые умения, подкласс, черты','features')}${textarea('Заклинания, заговоры, ячейки','spells')}${textarea('Заметки игрока и эффекты подземелья','notes')}</section><section class="panel span12"><h2>История повышения уровня</h2><div class="log">${x.log.length?x.log.map(esc).join('\n'):'Пока нет повышений уровня.'}</div><div class="buttons no-print"><button class="small" onclick="navigator.clipboard?.writeText(JSON.stringify(c(),null,2)).then(()=>alert('Данные героя скопированы')).catch(()=>alert('Не удалось скопировать'))">Скопировать данные героя</button><button class="small danger" onclick="if(confirm('Сбросить этого героя?')){chars[0]=init(0);save();render()}">Сброс героя</button></div></section></div>`}function toggle(key,i,on){let s=new Set(c()[key]);on?s.add(i):s.delete(i);c()[key]=Array.from(s);if(key==='expertise'&&on){let q=new Set(c().skills);q.add(i);c().skills=[...q]}save();render()}function exportData(){let a=document.createElement('a'),b=new Blob([JSON.stringify({format:'dnd5e2014-dungeon-single-v1',character:c()},null,2)],{type:'application/json'});a.href=URL.createObjectURL(b);a.download='dnd_personazh.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}