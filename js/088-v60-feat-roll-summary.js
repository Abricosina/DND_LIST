
/* v60: persistent advantage/disadvantage summary and readable feat selections.
   No race illustrations or equipment/inventory mechanics are modified. */
(function () {
  'use strict';
  const ABILITIES = ['Сила', 'Ловкость', 'Телосложение', 'Интеллект', 'Мудрость', 'Харизма'];
  const SHORT = ['СИЛ', 'ЛОВ', 'ТЕЛ', 'ИНТ', 'МДР', 'ХАР'];
  const shortToLong = Object.fromEntries(SHORT.map((s, i) => [s, ABILITIES[i]]));
  const escapeText = text => String(text ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const singular = value => String(value ?? '').trim();
  const asArray = value => Array.isArray(value) ? value : [value];
  function humanAbility(value) {
    const s = singular(value);
    if (/^[0-5]$/.test(s)) return ABILITIES[Number(s)];
    return shortToLong[s] || s;
  }
  function readableChoice(feat, key, value) {
    if (value == null || value === '' || (Array.isArray(value) && !value.length)) return '';
    const chosen = asArray(value).map(v => singular(v)).filter(Boolean).map(humanAbility).join(', ');
    if (!chosen) return '';
    const rule = (typeof FEAT_CHOICE_RULES !== 'undefined' && FEAT_CHOICE_RULES[feat] || []).find(r => r[0] === key);
    const ruleLabel = rule?.[1] || '';
    if (key === 'ability') {
      if (/\+1/.test(ruleLabel)) {
        return chosen + ' +1' + (/спасбросок/i.test(ruleLabel) ? ' · владение спасбросками ' + chosen : '');
      }
      return 'Характеристика: ' + chosen;
    }
    const specialized = {
      focus:'Выбранный фокус', focus1:'Первый фокус', focus2:'Второй фокус',
      class:'Класс магии или ритуалов', cantrip1:'Первый заговор', cantrip2:'Второй заговор',
      cantrip3:'Третий заговор', spell1:'Заклинание 1-го круга', ritual1:'Первый ритуал',
      ritual2:'Второй ритуал', skill:'Владение навыком', expertise:'Экспертиза',
      style:'Боевой стиль', meta1:'Первый вариант метамагии', meta2:'Второй вариант метамагии',
      invocation:'Воззвание колдуна', element:'Тип стихийного урона', school:'Школа магии',
      weapon:'Оружие', language:'Язык', tool:'Инструмент'
    };
    const title = specialized[key] || (ruleLabel && !/^[a-z_-]+$/i.test(ruleLabel) ? ruleLabel : 'Выбранный параметр');
    return title + ': ' + chosen;
  }
  function readableChoices(x, slot, feat) {
    const data = (x.featChoiceData || {})[slot] || {};
    return Object.entries(data).map(([k, v]) => readableChoice(feat, k, v)).filter(Boolean);
  }
  // Include the additional DM-approved feat as a real feat source, so its
  // selected ability bonus, spells and other chosen properties are not just
  // decorative text. Older builders omitted the master slot entirely.
  const previousActiveFeatSlots = activeFeatSlots;
  activeFeatSlots = function(x) {
    const slots = previousActiveFeatSlots(x);
    const name = singular(x.featMasterChoice);
    if (name && FEAT_BY_NAME[name] && !slots.some(([slot]) => slot === 'master'))
      return [['master', name], ...slots];
    return slots;
  };
  function featSelectionsIntoUI(x) {
    // The existing feat sections already contain the right selection controls;
    // replace only debug-like chips, never the controls or feat calculations.
    const saved = (typeof activeFeatSlots === 'function' ? activeFeatSlots(x) : [])
      .filter(([, name]) => !!((typeof FEAT_CHOICE_RULES !== 'undefined' ? FEAT_CHOICE_RULES[name] : null) || []).length);
    const committed = [...document.querySelectorAll('#sheet .feat-committed')];
    committed.forEach((card, i) => {
      const feat = saved[i];
      const target = card.querySelector('div');
      if (!target || !feat) return;
      const lines = readableChoices(x, feat[0], feat[1]);
      // Deliberately keep an empty block for a feat with no selected values.
      target.innerHTML = lines.map(s => '<span class="sourcechip v60-readable-choice">' + escapeText(s) + '</span>').join(' ');
    });
    const cards = [...document.querySelectorAll('#sheet .v20-feat-card')];
    cards.forEach((card, index) => {
      const slot = /Мастера/i.test(card.querySelector('h3')?.textContent || '') ? 'master' : 'start';
      const feat = slot === 'master' ? x.featMasterChoice : x.featAtCreation;
      const box = card.querySelector('.v20-feat-detail');
      if (!box || !feat) return;
      box.querySelectorAll('.sourcechip').forEach(el => el.remove());
      const lines = readableChoices(x, slot, feat);
      if (lines.length) box.insertAdjacentHTML('beforeend', '<div class="v60-choice-inline">' + lines.map(s => '<span class="sourcechip v60-readable-choice">' + escapeText(s) + '</span>').join(' ') + '</div>');
    });
  }
  const LABELS = {
    melee:'Атаки ближнего боя', ranged:'Атаки дальнего боя',
  };
  const cacheableContexts = [
    ['melee', undefined, 'melee'], ['ranged', undefined, 'ranged'],
    ...ABILITIES.map((_, i) => ['check', i, 'check'+i]),
    ...ABILITIES.map((_, i) => ['save', i, 'save'+i])
  ];
  function flagSources(flags, which) {
    return Array.isArray(flags?.[which]) ? flags[which] : [];
  }
  function sourcesPanel(x) {
    const store = {adv: new Map(), dis: new Map()};
    function add(which, source, ctx) {
      const key = singular(source) || 'Активный эффект';
      if (!store[which].has(key)) store[which].set(key, new Set());
      store[which].get(key).add(ctx);
    }
    if (typeof window.V59EffectRollFlags === 'function') {
      for (const [ctx, ability, contextKey] of cacheableContexts) {
        const flags = window.V59EffectRollFlags(x, ctx, ability);
        for (const which of ['adv', 'dis']) {
          for (const fx of flagSources(flags, which)) {
            add(which, fx?.source || fx?.origin || fx?.name || 'Активный эффект', contextKey);
          }
        }
      }
    }
    if (window.V59 && typeof window.V59.details === 'function' && typeof window.V59.attackList === 'function') {
      for (const row of window.V59.attackList(x)) {
        const flags = window.V59.details(x, row);
        const combatCtx = row.data.isRanged || row.data.isThrow || row.data.isThrown ? 'ranged' : 'melee';
        if ((flags.size === 'small' || flags.size === 'tiny') && row.data.heavy) {
          add('dis', 'Тяжёлое оружие «' + row.name + '» при размере ' + (flags.size === 'small' ? 'Маленький' : 'Крошечный'), combatCtx);
        }
      }
    }
    function contextLabels(keys) {
      const has = key => keys.has(key);
      const result = [];
      if (has('melee') && has('ranged')) result.push('Все атаки');
      else for (const name of ['melee', 'ranged']) if (has(name)) result.push(LABELS[name]);
      for (const kind of ['check', 'save']) {
        const chosen = ABILITIES.map((_, i) => i).filter(i => has(kind+i));
        if (chosen.length === 6) result.push(kind === 'check' ? 'Все проверки характеристик' : 'Все спасброски');
        else if (chosen.length) result.push((kind === 'check' ? 'Проверки: ' : 'Спасброски: ') + chosen.map(i => ABILITIES[i]).join(', '));
      }
      return result.join(' · ');
    }
    function section(which, label) {
      const map = store[which];
      const items = [...map.entries()].map(([source, keys]) => '<li><b>' + escapeText(source) + '</b><small>' + escapeText(contextLabels(keys)) + '</small></li>').join('');
      return '<section class="v60-roll-section v60-' + which + '"><h3>' + label + '</h3><div class="v60-roll-field">' + (items ? '<ul>' + items + '</ul>' : '') + '</div></section>';
    }
    return '<div class="v60-roll-panels" aria-label="Постоянные преимущества и помехи">' + section('adv','Преимущества') + section('dis','Помехи') + '</div>';
  }
  const priorSidebar = tabSidebar;
  tabSidebar = function(x) {
    priorSidebar(x);
    const sidebar = document.getElementById('quick-sidebar');
    if (!sidebar) return;
    sidebar.querySelector('.v60-roll-panels')?.remove();
    const stats = sidebar.querySelector('.s-stats');
    const markup = sourcesPanel(x);
    if (stats) stats.insertAdjacentHTML('afterend', markup);
    else sidebar.insertAdjacentHTML('beforeend', markup);
  };

  registerRenderStep(function(next){
    next();
    const x = c();
    featSelectionsIntoUI(x);
    tabSidebar(x);
  });
  window.V60 = {readableChoice, readableChoices, sourcesPanel, featSelectionsIntoUI};
  const css = document.createElement('link');
  css.id = 'v60-ui-style';
  css.rel='stylesheet';css.href='css/088-v60-feat-roll-summary.css';
  document.head.appendChild(css);
  render();
})();

