/* App : chargement des données, navigation par hash, écran de démarrage, accueil et règles. */
window.LR = window.LR || {};
(() => {
  const $ = (s) => document.querySelector(s);
  const PAGES = ['accueil', 'luxdex', 'regles', 'defi', 'apropos', 'resultats'];
  const TITLES = { accueil: 'Accueil', luxdex: 'LuxDex', regles: 'Comment jouer', defi: 'Défi rapide', apropos: 'À propos', resultats: 'Résultats' };

  LR.LEVELS = { facile: 'Facile +1', moyen: 'Moyen +2', difficile: 'Difficile +3', joker: 'Joker' };
  LR.CATS = { Villages: 'maison', Monuments: 'chateau', 'Food & Drinks': 'fourchette', History: 'parchemin' };
  LR.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Le site affiche la version WebP légère (assets/cards/web/) des PNG listés dans cards.json.
  LR.img = (p) => p.replace('assets/cards/', 'assets/cards/web/').replace(/\.png$/, '.webp');
  LR.store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible : on continue sans */ } },
  };

  async function load() {
    if (location.protocol !== 'file:') {
      try { const r = await fetch('data/cards.json'); if (r.ok) return await r.json(); } catch { /* repli ci-dessous */ }
    }
    return window.LUXRUSH;
  }

  // ---------- Navigation ----------
  let current;
  const setTitle = () => { if (unlocked) document.title = `${TITLES[current]} – LuxRush`; };
  function route() {
    const [p, q = ''] = location.hash.slice(1).split('?');
    if (p && !PAGES.includes(p)) return; // ex. #main (lien d'évitement)
    const page = p || 'accueil';
    const show = () => {
      PAGES.forEach((id) => ($('#' + id).hidden = id !== page));
      document.body.dataset.page = page;
      document.querySelectorAll('.menu a, .foot-links a').forEach((a) =>
        a.getAttribute('href') === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      setTitle();
      window.scrollTo(0, 0);
    };
    if (page !== current) {
      const first = !current;
      current = page;
      if (first) show(); else LR.fx.transition(() => { show(); $('#main').focus({ preventScroll: true }); });
    }
    LR.luxdex.route(page === 'luxdex' ? new URLSearchParams(q) : null);
    LR.resultats.route(page === 'resultats');
  }

  function burger() {
    const btn = $('.burger'), menu = $('#menu');
    const set = (open) => {
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    btn.addEventListener('click', () => set(!menu.classList.contains('open')));
    menu.addEventListener('click', (e) => e.target.closest('a') && set(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); }
    });
  }

  // ---------- Écran d'entrée : mot de passe à chaque chargement ----------
  // shortcut: vérification côté navigateur, le mot de passe se lit dans ce fichier ; pour un vrai secret, il faut un serveur.
  const PASSWORD = 'luxrush';
  let unlocked = false;
  const okPassword = (v) => v.trim().toLowerCase() === PASSWORD;
  console.assert(okPassword(' LuxRush ') && okPassword('LUXRUSH') && !okPassword('lux'), 'mot de passe');

  function boot(then) {
    const el = $('#boot'), form = $('#boot-form'), input = $('#boot-pass'), err = $('#boot-error');
    document.body.style.overflow = 'hidden';
    input.focus();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!okPassword(input.value)) {
        err.hidden = false;
        form.classList.remove('wrong'); void form.offsetWidth; form.classList.add('wrong');
        input.select();
        return;
      }
      unlocked = true;
      el.hidden = true;
      document.body.style.overflow = '';
      document.querySelectorAll('[inert]').forEach((x) => (x.inert = false));
      setTitle();
      $('#main').focus({ preventScroll: true });
      then();
    });
  }

  // ---------- Avis des étudiants (cœur / dislike), totaux gardés sur cet appareil ----------
  // La boîte se referme en bulle vers le bouton en bas à droite, qui la rouvre quand on veut.
  // Chaque vote part aussi dans le formulaire Google « Avis » (résultats : Google Forms > Réponses).
  const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScJOtpALYL3gZz4yXIAJEHjZjDx296meJcThup15lYbGOenoA/formResponse';
  const sendVote = (vote) => fetch(FORM_URL, {
    method: 'POST', mode: 'no-cors', // Google ne renvoie pas de réponse lisible : on envoie sans attendre
    body: new URLSearchParams({ 'entry.506996965': vote === 'like' ? 'Like' : 'Dislike' }),
  }).catch(() => { /* hors ligne ou bloqué : le vote reste compté sur l'appareil */ });

  function avis() {
    const d = $('#avis'), fab = $('#avis-fab'), merci = $('#avis-merci');
    const votes = d.querySelectorAll('[data-vote]');
    let closing = false;

    const open = () => {
      votes.forEach((x) => { x.disabled = false; x.classList.remove('chosen'); });
      merci.hidden = true;
      fab.hidden = true;
      d.showModal();
    };

    const toBubble = () => {
      if (closing || !d.open) return;
      closing = true;
      fab.hidden = false;
      const done = () => {
        d.close(); d.classList.remove('shrink');
        fab.style.visibility = '';
        fab.classList.remove('pop'); void fab.offsetWidth; fab.classList.add('pop');
        fab.focus({ preventScroll: true });
        closing = false;
      };
      if (LR.fx.reduced || !d.animate) return done();
      const a = d.getBoundingClientRect(), f = fab.getBoundingClientRect();
      const dx = f.left + f.width / 2 - (a.left + a.width / 2), dy = f.top + f.height / 2 - (a.top + a.height / 2);
      const mid = 130; // taille de la bulle au milieu de l'animation
      fab.style.visibility = 'hidden';
      d.classList.add('shrink');
      let bg;
      try { bg = d.animate({ opacity: [1, 0] }, { duration: 450, fill: 'forwards', pseudoElement: '::backdrop' }); } catch { /* navigateur sans animation du fond */ }
      d.animate([
        { transform: 'none', borderRadius: '12px', backgroundColor: '#fff' },
        { transform: `scale(${mid / a.width}, ${mid / a.height})`, borderRadius: '50%', backgroundColor: '#d32f2f', offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(${f.width / a.width}, ${f.height / a.height})`, borderRadius: '50%', backgroundColor: '#d32f2f' },
      ], { duration: 650, easing: 'cubic-bezier(.55, 0, .3, 1)' }).onfinish = () => { done(); if (bg) bg.cancel(); };
    };

    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-vote]');
      if (!b || b.disabled) return;
      const t = LR.store.get('luxrush.avis', { like: 0, dislike: 0 });
      t[b.dataset.vote] = (t[b.dataset.vote] || 0) + 1;
      LR.store.set('luxrush.avis', t);
      sendVote(b.dataset.vote);
      b.classList.add('chosen');
      votes.forEach((x) => (x.disabled = true));
      merci.hidden = false;
      setTimeout(toBubble, LR.fx.reduced ? 600 : 1100);
    });
    d.addEventListener('cancel', (e) => { e.preventDefault(); toBubble(); }); // touche Échap
    $('#avis-later').onclick = toBubble;
    fab.onclick = open;
    if (current === 'resultats') fab.hidden = false; // pas de sondage par-dessus les résultats
    else open();
  }

  // ---------- Accueil ----------
  function home(cards) {
    const q = cards.filter((c) => c.level !== 'joker');
    const counts = {
      cards: cards.length,
      cats: new Set(q.map((c) => c.category)).size,
      levels: new Set(q.map((c) => c.level)).size,
      jokers: cards.length - q.length,
    };
    $('#home-cats').innerHTML = Object.entries(LR.CATS).map(([cat, icon]) => `
      <li><a class="cat" href="#luxdex?cat=${encodeURIComponent(cat)}">
        <img src="assets/icons/${icon}.svg" alt="" width="56" height="56">
        <b>${LR.esc(cat)}</b><span>${q.filter((c) => c.category === cat).length} cartes</span>
      </a></li>`).join('');

    // Carte qui se retourne en boucle, une face au hasard à chaque tour.
    const flip = $('#hero-flip'), front = flip.querySelector('.flip-front');
    const pick = () => { front.src = LR.img(cards[Math.floor(Math.random() * cards.length)].image); };
    pick();
    if (LR.fx.reduced) flip.classList.add('show');
    else setInterval(() => {
      if (document.hidden || $('#accueil').hidden) return;
      flip.classList.toggle('show');
      if (!flip.classList.contains('show')) setTimeout(pick, 700);
    }, 2600);

    // Parallaxe légère des nuages.
    const clouds = $('.clouds');
    let ticking = 0;
    addEventListener('scroll', () => {
      if (ticking || LR.fx.reduced) return;
      ticking = requestAnimationFrame(() => { ticking = 0; clouds.style.transform = `translateY(${scrollY * 0.3}px)`; });
    }, { passive: true });

    return () => document.querySelectorAll('[data-count]').forEach((el) => LR.fx.count(el, counts[el.dataset.count]));
  }

  // ---------- Règles ----------
  function rules(cards) {
    const colour = { facile: 'bleu', moyen: 'violet', difficile: 'orange' };
    $('#rules-scale').innerHTML = Object.keys(colour).map((l) => {
      const c = cards.find((x) => x.level === l);
      return `<li><img src="${LR.img(c.image)}" alt="Exemple de carte ${l} : ${LR.esc(c.name)}" width="600" height="960" loading="lazy">
        <span class="badge lv-${l}">Cadre ${colour[l]} = ${LR.LEVELS[l]}</span></li>`;
    }).join('');
    $('#rules-jokers').innerHTML = cards.filter((c) => c.level === 'joker').map((c) => `
      <li class="reveal"><img src="${LR.img(c.image)}" alt="Carte ${LR.esc(c.name)}" width="600" height="960" loading="lazy">
        <div><b>${LR.esc(c.name)}</b><p>${LR.esc(c.description)}</p></div></li>`).join('');
    LR.fx.reveal();
  }

  // ---------- Démarrage ----------
  (async () => {
    const data = await load();
    if (!data || !Array.isArray(data.cards)) {
      $('#main').insertAdjacentHTML('afterbegin', '<p class="rpg wrap">Impossible de charger les cartes (data/cards.json).</p>');
      return;
    }
    LR.cards = data.cards;
    const startCounters = home(LR.cards);
    rules(LR.cards);
    LR.team.render();
    LR.luxdex.init(LR.cards);
    LR.defi.init(LR.cards);
    LR.resultats.init();
    burger();
    addEventListener('hashchange', route);
    route();
    boot(() => { startCounters(); avis(); });
  })();
})();
