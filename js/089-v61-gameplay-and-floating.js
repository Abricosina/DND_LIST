
/* v61: spell-driven effective size and floating section/hero access.
   No image or inventory changes. D&D 5e 2014 rules. */
(function(){
  'use strict';
  const SIZE_ORDER=['tiny','small','medium','large','huge','gargantuan'];
  const SIZE_RU={tiny:'Крошечный',small:'Маленький',medium:'Средний',large:'Большой',huge:'Огромный',gargantuan:'Громадный'};
  const sanitize=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function baseSize(x){
    const custom=String(x?.v59CombatSize||'auto');
    if(SIZE_ORDER.includes(custom))return custom;
    return typeof window.V59?.defaultSize==='function' ? window.V59.defaultSize(x) : 'medium';
  }
  function modifiers(x){
    const effects=Array.isArray(x?.activeEffects)?x.activeEffects:[];
    // These are self-targeted active spell presets; merely learning or preparing
    // a spell does not change size. Disabled/other-target effects do not apply.
    let enlarge=false, reduce=false;
    for(const effect of effects){
      if(!effect||effect.enabled===false)continue;
      if(['ally','enemy','auraBuff','auraDebuff'].includes(String(effect.target||'self')))continue;
      if(effect.presetId==='enlarge')enlarge=true;
      if(effect.presetId==='reduce')reduce=true;
    }
    return {enlarge,reduce};
  }
  function effectiveSize(x){
    const base=baseSize(x);
    const {enlarge,reduce}=modifiers(x);
    const delta=Number(enlarge)-Number(reduce);
    const i=SIZE_ORDER.indexOf(base);
    return SIZE_ORDER[Math.max(0,Math.min(SIZE_ORDER.length-1,Math.max(0,i)+delta))];
  }
  function sizeExplanation(x){
    const base=baseSize(x),after=effectiveSize(x);
    const {enlarge,reduce}=modifiers(x);
    if(enlarge&&reduce)return 'Увеличение и Уменьшение: изменения размера компенсируются ('+SIZE_RU[after]+')';
    if(enlarge)return 'Увеличение: '+SIZE_RU[base]+' → '+SIZE_RU[after];
    if(reduce)return 'Уменьшение: '+SIZE_RU[base]+' → '+SIZE_RU[after];
    return 'Текущий размер: '+SIZE_RU[after];
  }
  window.V61={baseSize,effectiveSize,sizeExplanation,modifiers};

  const css=document.createElement('link');css.id='v61-interface-style';
  css.rel='stylesheet';css.href='css/089-v61-gameplay-and-floating.css';
  document.head.appendChild(css);

  let opened='',lastTrigger=null,sidebarAnchor=null;
  function ensureFloating(){
    if(document.getElementById('v61-floating'))return;
    const floating=document.createElement('div');floating.id='v61-floating';floating.hidden=true;
    floating.innerHTML='<button type="button" id="v61-nav-button" aria-haspopup="dialog" aria-expanded="false">☷ Разделы</button><button type="button" id="v61-hero-button" aria-haspopup="dialog" aria-expanded="false">♟ Герой</button>';
    document.body.appendChild(floating);
    document.getElementById('v61-nav-button').addEventListener('click',()=>show('menu'));
    document.getElementById('v61-hero-button').addEventListener('click',()=>show('hero'));
    const overlay=document.createElement('div');overlay.id='v61-overlay';overlay.hidden=true;
    overlay.innerHTML='<section id="v61-dialog" role="dialog" aria-modal="true" aria-label="Быстрый доступ"><header id="v61-dialog-header"><strong id="v61-dialog-title"></strong><button type="button" id="v61-close" aria-label="Закрыть панель">×</button></header><div id="v61-dialog-content"></div></section>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
    document.getElementById('v61-close').addEventListener('click',close);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();close()} });
    window.addEventListener('scroll',syncVisibility,{passive:true});
    window.addEventListener('resize',syncVisibility,{passive:true});
  }
  function syncVisibility(){
    const floating=document.getElementById('v61-floating');if(!floating)return;
    const nav=document.getElementById('tab-nav');
    floating.hidden=!(window.scrollY>100 && nav && nav.getBoundingClientRect().bottom<0);
  }
  function restoreSidebar(){
    const sidebar=document.getElementById('quick-sidebar');
    if(sidebarAnchor && sidebar && sidebar.parentElement?.id==='v61-hero-holder'){
      sidebarAnchor.replaceWith(sidebar);
    }
    sidebarAnchor=null;
  }
  function close(){
    const overlay=document.getElementById('v61-overlay');if(!overlay||!opened)return;
    if(opened==='hero')restoreSidebar();
    overlay.hidden=true;opened='';
    document.getElementById('v61-dialog-content').replaceChildren();
    for(const id of ['v61-nav-button','v61-hero-button'])document.getElementById(id)?.setAttribute('aria-expanded','false');
    lastTrigger?.focus({preventScroll:true});
    lastTrigger=null;
  }
  function show(mode){
    ensureFloating();
    if(opened===mode){close();return;}
    if(opened)close();
    opened=mode;
    lastTrigger=document.activeElement;
    const overlay=document.getElementById('v61-overlay');
    const body=document.getElementById('v61-dialog-content');
    const title=document.getElementById('v61-dialog-title');
    title.textContent=mode==='menu'?'Перейти в раздел':'Панель героя';
    const button=document.getElementById(mode==='menu'?'v61-nav-button':'v61-hero-button');
    button?.setAttribute('aria-expanded','true');
    if(mode==='hero'){
      const sidebar=document.getElementById('quick-sidebar');
      if(!sidebar){opened='';return;}
      sidebarAnchor=document.createElement('div');sidebarAnchor.id='v61-sidebar-anchor';sidebarAnchor.style.minHeight='1px';
      sidebar.replaceWith(sidebarAnchor);
      body.innerHTML='<div id="v61-hero-holder"></div>';
      document.getElementById('v61-hero-holder').append(sidebar);
    }else{
      body.innerHTML='<div id="v61-menu-list"></div>';
      const list=document.getElementById('v61-menu-list');
      for(const tab of TAB_ITEMS){
        const b=document.createElement('button');b.type='button';b.textContent=tab.label;
        if(tabSelected===tab.key)b.setAttribute('aria-current','page');
        b.addEventListener('click',()=>{close();tabSwitch(tab.key);document.getElementById('tab-title')?.scrollIntoView({block:'start',behavior:'auto'});syncVisibility();});
        list.append(b);
      }
    }
    overlay.hidden=false;
    document.getElementById('v61-close').focus({preventScroll:true});
  }
  window.V61.open=show;window.V61.close=close;
  window.V61.syncVisibility=syncVisibility;

  registerRenderStep(function(next){
    next();
    ensureFloating();
    syncVisibility();
  });
  ensureFloating();
  syncVisibility();
  // Repaint immediately: old saves can already contain an active size spell.
  render();
})();

