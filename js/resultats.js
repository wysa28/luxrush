/* Résultats du sondage (#resultats) : combat LIKE contre DISLIKE, lus depuis la feuille Google publiée en CSV. */
window.LR = window.LR || {};
LR.resultats = (() => {
  // Lien CSV de l'onglet « Réponses au formulaire 1 » (Google Sheets > Fichier > Partager > Publier sur le Web > .csv).
  const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRRpYzMRO8mxy_vHq2avNzt5s1D0dn_TLDEJOyrLkWji5U2EFuz4rjyD7_b82-BNbK7Ph7LK-B_nlH6/pub?gid=1031377952&single=true&output=csv';
  const REFRESH_MS = 15000;
  const $ = (s) => document.querySelector(s);
  let timer = 0, last = '';

  // Compte les lignes dont la dernière colonne vaut Like / Dislike (la 1re ligne est l'en-tête).
  const count = (csv) => {
    const r = { like: 0, dislike: 0 };
    for (const line of csv.split(/\r?\n/).slice(1)) {
      const v = line.split(',').pop().replace(/"/g, '').trim().toLowerCase();
      if (v in r) r[v]++;
    }
    return r;
  };
  console.assert(JSON.stringify(count('Horodateur,Avis\n02/12/2026 10:00:00,Like\n"02/12/2026",Dislike\n02/12/2026,Like\n')) === '{"like":2,"dislike":1}', 'comptage des votes');

  const say = (t) => LR.fx.type($('#res-text'), t);

  function bar(key, n, total) {
    const p = total ? Math.round((100 * n) / total) : 0;
    const el = $('#res-bar-' + key);
    el.className = 'bar ' + (p > 50 ? 'hp-high' : p > 20 ? 'hp-mid' : 'hp-low');
    el.style.setProperty('--p', p + '%');
    $('#res-' + key).textContent = n;
    $('#res-pct-' + key).textContent = p + '\u00a0%';
    return p;
  }

  function render(r) {
    $('#res-time').textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const key = r.like + '/' + r.dislike;
    if (key === last) return; // rien de nouveau : on ne relance pas l'animation
    last = key;
    const total = r.like + r.dislike;
    $('#res-total').textContent = total;
    const pl = bar('like', r.like, total), pd = bar('dislike', r.dislike, total);
    document.querySelectorAll('.sprite').forEach((s) => s.classList.remove('hit'));
    let msg;
    if (!total) msg = "Aucun vote pour l'instant… Sortez vos téléphones et scannez le QR code !";
    else if (r.like > r.dislike) { msg = `LIKE l'emporte avec ${pl} % des votes ! C'est super efficace ! Merci à tous ♥`; $('.foe-sprite').classList.add('hit'); }
    else if (r.like < r.dislike) { msg = `DISLIKE l'emporte avec ${pd} % des votes… Merci pour vos retours, on va s'améliorer !`; $('.me-sprite').classList.add('hit'); }
    else msg = `Égalité parfaite : ${r.like} partout ! Le combat continue…`;
    say(msg);
  }

  async function load() {
    if (!CSV_URL) { if (last !== 'off') { last = 'off'; say('Les résultats ne sont pas encore branchés : ajoute le lien CSV dans js/resultats.js.'); } return; }
    try {
      const res = await fetch(CSV_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      render(count(await res.text()));
    } catch {
      if (!last) say('Impossible de lire les résultats pour le moment. Vérifie la connexion Internet.');
    }
  }

  function route(on) {
    clearInterval(timer);
    if (!on) return;
    load();
    if (CSV_URL) timer = setInterval(load, REFRESH_MS);
  }

  function init() { $('#res-refresh').onclick = load; }

  return { init, route, render, count };
})();
