/* LuxDex : recherche, filtres (dans l'URL), grille, découvertes (localStorage) et fiche détaillée. */
window.LR = window.LR || {};
LR.luxdex = (() => {
  const $ = (s) => document.querySelector(s);
  const KEY = 'luxrush.found';
  const CATS = ['Villages', 'Monuments', 'Food & Drinks', 'History', 'Jokers'];
  const LVLS = ['facile', 'moyen', 'difficile', 'joker'];
  const AMBIANCE = { facile: ['eau'], moyen: ['eclaboussure'], difficile: ['feu', 'eclairs'] };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let cards, found, list = [], idx = 0, stopFx = () => {};
  const state = { q: '', cat: '', level: '', sort: 'num' };
  let grid, sheet;

  const chip = (key, val, label) =>
    `<button type="button" class="chip${key === 'level' && val ? ' lv-' + val : ''}" data-key="${key}" data-val="${LR.esc(val)}"${key === 'level' && val ? ' data-level' : ''} aria-pressed="false">${LR.esc(label)}</button>`;

  function init(all) {
    cards = all;
    found = new Set(LR.store.get(KEY, []));
    grid = $('#dex-grid');
    sheet = $('#sheet');
    $('#dex-cats').innerHTML = chip('cat', '', 'Toutes') + CATS.map((c) => chip('cat', c, c)).join('');
    $('#dex-levels').innerHTML = chip('level', '', 'Tous') + LVLS.map((l) => chip('level', l, LR.LEVELS[l])).join('');
    $('#dex-total').textContent = cards.length;

    document.querySelectorAll('#dex-cats, #dex-levels').forEach((g) => g.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      state[b.dataset.key] = b.dataset.val;
      sync(); render();
    }));
    $('#dex-q').addEventListener('input', (e) => { state.q = e.target.value; sync(); render(true); });
    $('#dex-sort').addEventListener('change', (e) => { state.sort = e.target.value; sync(); render(); });
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('.thumb');
      if (b) open(+b.dataset.i);
    });
    LR.fx.tilt(grid);

    // Fiche
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
    sheet.addEventListener('close', () => { stopFx(); stopFx = () => {}; });
    sheet.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    });
    $('.sheet-close').onclick = () => sheet.close();
    $('#sheet-prev').onclick = () => step(-1);
    $('#sheet-next').onclick = () => step(1);
    $('#sheet-reveal').onclick = () => {
      $('#sheet-answer').hidden = false;
      $('#sheet-reveal').hidden = true;
      $('#sheet-answer').focus();
    };
    $('#sheet-found').onclick = () => {
      const c = list[idx];
      found.has(c.id) ? found.delete(c.id) : found.add(c.id);
      LR.store.set(KEY, [...found]);
      foundBtn(c); render(true);
    };
    $('#sheet-answer').tabIndex = -1;
  }

  // Lecture des filtres depuis l'URL (#luxdex?cat=…&level=…&q=…&sort=…). params = null quand on quitte le LuxDex.
  function route(params) {
    if (!params) { if (sheet.open) sheet.close(); return; }
    state.q = params.get('q') || '';
    state.cat = CATS.includes(params.get('cat')) ? params.get('cat') : '';
    state.level = LVLS.includes(params.get('level')) ? params.get('level') : '';
    state.sort = ['num', 'name', 'points'].includes(params.get('sort')) ? params.get('sort') : 'num';
    $('#dex-q').value = state.q;
    $('#dex-sort').value = state.sort;
    render();
  }

  // Écrit les filtres dans l'URL sans déclencher de navigation.
  function sync() {
    const p = new URLSearchParams();
    for (const k of ['cat', 'level', 'q']) if (state[k]) p.set(k, state[k]);
    if (state.sort !== 'num') p.set('sort', state.sort);
    const s = p.toString();
    history.replaceState(null, '', '#luxdex' + (s ? '?' + s : ''));
  }

  function render(calm) {
    const q = norm(state.q.trim());
    const by = {
      num: (a, b) => a.id - b.id,
      name: (a, b) => a.name.localeCompare(b.name, 'fr'),
      points: (a, b) => b.points - a.points || a.id - b.id,
    };
    list = cards
      .filter((c) => (!state.cat || c.category === state.cat) && (!state.level || c.level === state.level) && (!q || norm(c.name).includes(q) || norm(c.key).includes(q)))
      .sort(by[state.sort]);

    grid.classList.toggle('calm', !!calm);
    grid.innerHTML = list.map((c, i) => {
      const ok = found.has(c.id);
      return `<li style="--i:${i}"><button type="button" class="thumb" data-i="${i}" aria-label="${LR.esc(`${c.num} ${c.name}, ${LR.LEVELS[c.level]}, ${ok ? 'découverte' : 'pas encore découverte'}`)}">
        <span class="thumb-img"><img src="${LR.img(c.image)}" alt="" width="600" height="960" loading="lazy" decoding="async"><span class="holo"></span><span class="mark${ok ? ' ok' : ''}" aria-hidden="true">${ok ? '✓' : '?'}</span></span>
        <span class="thumb-meta" aria-hidden="true"><span class="num">${c.num}</span><span class="badge lv-${c.level}">${LR.LEVELS[c.level]}</span><span class="name">${LR.esc(c.name)}</span></span>
      </button></li>`;
    }).join('');
    $('#dex-empty').hidden = list.length > 0;
    document.querySelectorAll('#dex-cats .chip, #dex-levels .chip').forEach((b) =>
      b.setAttribute('aria-pressed', state[b.dataset.key] === b.dataset.val));

    const n = cards.filter((c) => found.has(c.id)).length;
    $('#dex-found').textContent = n;
    const bar = $('#dex-bar');
    bar.style.setProperty('--p', (100 * n / cards.length) + '%');
    bar.setAttribute('aria-valuemax', cards.length);
    bar.setAttribute('aria-valuenow', n);
  }

  function open(i) {
    idx = i;
    if (!sheet.open) sheet.showModal();
    fill();
  }
  function step(d) { idx = (idx + d + list.length) % list.length; fill(); }

  function foundBtn(c) {
    const b = $('#sheet-found'), ok = found.has(c.id);
    b.textContent = ok ? 'Retirer des découvertes' : 'Marquer comme découverte';
    b.setAttribute('aria-pressed', ok);
  }

  function fill() {
    const c = list[idx], joker = c.level === 'joker';
    const img = $('#sheet-img'), wrap = $('.sheet-card');
    img.src = LR.img(c.image);
    img.alt = `Carte ${c.num} : ${c.name}`;
    wrap.classList.remove('land'); void wrap.offsetWidth; wrap.classList.add('land');

    $('#sheet-num').textContent = c.num;
    $('#sheet-name').textContent = c.name;
    $('#sheet-cat').textContent = c.category;
    $('#sheet-level').innerHTML = `<span class="badge lv-${c.level}">${LR.LEVELS[c.level]}</span>`;
    $('#sheet-loc').textContent = c.location;
    $('#sheet-loc-row').hidden = !c.location;

    $('#sheet-desc').textContent = c.description || '';
    $('#sheet-facts').innerHTML = (c.facts || []).map((f) => `<li>${LR.esc(f)}</li>`).join('');
    $('#sheet-desc-box').hidden = !c.description && !(c.facts || []).length;

    const hasQ = !joker && !!c.question;
    $('#sheet-q-box').hidden = !hasQ;
    if (hasQ) LR.fx.type($('#sheet-q'), c.question);
    $('#sheet-a').textContent = c.answer || '';
    $('#sheet-answer').hidden = true;
    $('#sheet-reveal').hidden = joker || !c.answer;
    foundBtn(c);
    $('#sheet-pos').textContent = `${idx + 1} / ${list.length}`;

    stopFx();
    const kinds = joker ? [] : (c.effects && c.effects.length ? c.effects : AMBIANCE[c.level] || []);
    stopFx = LR.fx.particles(sheet.querySelector('.sheet-fx'), kinds);
  }

  return { init, route };
})();
