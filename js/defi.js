/* Défi rapide : 10 cartes au hasard, carte face cachée jusqu'à la révélation, score + série, meilleur score en localStorage. */
window.LR = window.LR || {};
LR.defi = (() => {
  const $ = (s) => document.querySelector(s);
  const N = 10, KEY = 'luxrush.best';
  const RANKS = [[0.8, 'Légende du Grand-Duché'], [0.5, 'Vrai Luxembourgeois'], [0.25, 'Explorateur'], [0, 'Touriste']];
  let pool, deck, i, score, max, streak, flip, front;

  // Rang selon la part des points gagnés.
  const rank = (s, m) => RANKS.find(([min]) => (m ? s / m : 0) >= min)[1];
  console.assert(rank(0, 20) === 'Touriste' && rank(10, 20) === 'Vrai Luxembourgeois' && rank(20, 20) === 'Légende du Grand-Duché', 'rang du défi');

  function shuffle(a) {
    for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
    return a;
  }
  const show = (id) => ['intro', 'play', 'end'].forEach((x) => ($('#defi-' + x).hidden = x !== id));

  function init(cards) {
    pool = cards.filter((c) => c.level !== 'joker' && c.question && c.answer);
    if (!pool.length) { $('#defi-intro').hidden = true; $('#defi-soon').hidden = false; return; }
    flip = $('#defi-flip');
    front = flip.querySelector('.flip-front');
    $('#defi-best').textContent = LR.store.get(KEY, 0);
    $('#defi-start').onclick = $('#defi-again').onclick = start;
    $('#defi-reveal').onclick = reveal;
    $('#defi-ok').onclick = () => answer(true);
    $('#defi-ko').onclick = () => answer(false);
    $('#defi-answer').tabIndex = -1;
  }

  function start() {
    deck = shuffle([...pool]).slice(0, N);
    i = score = streak = 0;
    max = deck.reduce((s, c) => s + c.points, 0);
    show('play');
    round();
    $('#defi-reveal').focus();
  }

  function round() {
    const c = deck[i], wasShown = flip.classList.contains('show');
    flip.classList.remove('show', 'wrong');
    front.setAttribute('aria-hidden', 'true');
    // On change la face seulement une fois la carte retournée côté dos, pour ne rien dévoiler.
    setTimeout(() => { front.src = LR.img(c.image); front.alt = `Carte ${c.name}`; }, wasShown && !LR.fx.reduced ? 450 : 0);
    $('#defi-round').textContent = `Carte ${i + 1}/${deck.length}`;
    const lv = $('#defi-level');
    lv.className = `badge lv-${c.level}`;
    lv.textContent = LR.LEVELS[c.level];
    LR.fx.type($('#defi-q'), c.question);
    $('#defi-a').textContent = c.answer;
    $('#defi-answer').hidden = true;
    $('#defi-reveal').hidden = false;
    $('#defi-ok').hidden = $('#defi-ko').hidden = true;
    hud();
  }

  function reveal() {
    flip.classList.add('show');
    front.removeAttribute('aria-hidden');
    $('#defi-answer').hidden = false;
    $('#defi-reveal').hidden = true;
    $('#defi-ok').hidden = $('#defi-ko').hidden = false;
    $('#defi-ok').focus();
  }

  function answer(ok) {
    if (ok) { score += deck[i].points; streak++; } else { streak = 0; flip.classList.add('wrong'); }
    $('#defi-ok').hidden = $('#defi-ko').hidden = true;
    hud();
    i++;
    setTimeout(() => {
      if (i < deck.length) { round(); $('#defi-reveal').focus(); } else end();
    }, LR.fx.reduced ? 0 : 500);
  }

  function hud() {
    $('#defi-score').textContent = score;
    const bar = $('#defi-bar');
    bar.style.setProperty('--p', (100 * score / max) + '%');
    bar.setAttribute('aria-valuemax', max);
    bar.setAttribute('aria-valuenow', score);
    $('#defi-streak').textContent = `🔥 ${streak}`;
  }

  function end() {
    const best = LR.store.get(KEY, 0);
    if (score > best) LR.store.set(KEY, score);
    $('#defi-final').textContent = score;
    $('#defi-max').textContent = max;
    $('#defi-rank').textContent = rank(score, max);
    $('#defi-record').textContent = score > best ? '★ Nouveau record ! ★' : `Meilleur score : ${best}`;
    $('#defi-best').textContent = Math.max(best, score);
    show('end');
    $('#defi-again').focus();
  }

  return { init };
})();
