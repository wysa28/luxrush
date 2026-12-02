/* Effets visuels : transition de page, inclinaison 3D, machine à écrire, compteurs, apparition au scroll, particules. */
window.LR = window.LR || {};
(() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const fx = (LR.fx = { get reduced() { return mq.matches; } });

  // Flash blanc + bandes qui se ferment puis s'ouvrent (~350 ms au total).
  fx.transition = (swap) => {
    const w = document.getElementById('wipe');
    if (fx.reduced || !w) return swap();
    w.classList.add('on');
    setTimeout(() => { swap(); w.classList.remove('on'); }, 180);
  };

  // Inclinaison 3D qui suit la souris, déléguée sur un conteneur de .thumb-img.
  fx.tilt = (root) => {
    let raf = 0, ev, cur;
    const reset = (el) => ['--rx', '--ry'].forEach((p) => el.style.removeProperty(p));
    root.addEventListener('pointermove', (e) => {
      if (fx.reduced || e.pointerType !== 'mouse') return;
      ev = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = ev.target.closest('.thumb-img');
        if (cur && cur !== el) reset(cur);
        cur = el;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((x - 0.5) * 18).toFixed(1) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y) * 18).toFixed(1) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(0) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(0) + '%');
      });
    });
    root.addEventListener('pointerleave', () => cur && reset(cur));
  };

  // Machine à écrire ; un clic termine le texte. Le texte complet reste lisible par les lecteurs d'écran.
  fx.type = (el, text) => {
    if (el._stop) el._stop();
    el.innerHTML = '<span class="sr"></span><span aria-hidden="true"></span>';
    const [sr, vis] = el.children;
    sr.textContent = text;
    if (fx.reduced) { vis.textContent = text; return; }
    let i = 0, raf, last = 0;
    const done = () => {
      cancelAnimationFrame(raf); vis.textContent = text;
      el.removeEventListener('click', done); el._stop = null;
    };
    const step = (t) => {
      if (t - last > 25) { last = t; vis.textContent = text.slice(0, ++i); }
      if (i < text.length) raf = requestAnimationFrame(step); else done();
    };
    el.addEventListener('click', done);
    el._stop = done;
    raf = requestAnimationFrame(step);
  };

  // Compteur animé de 0 à `to`.
  fx.count = (el, to, ms = 1200) => {
    if (fx.reduced) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(to * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Ajoute .in aux éléments .reveal quand ils entrent à l'écran.
  fx.reveal = (root = document) => {
    const els = root.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('in'));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { // aussi ceux dépassés par un saut de scroll
        e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    els.forEach((e, i) => { e.style.setProperty('--i', i % 5); io.observe(e); });
  };

  // Particules d'ambiance sur un canvas. kinds ⊂ eau, eclaboussure, feu, eclairs. Renvoie une fonction stop().
  const MAX = 60;
  fx.particles = (canvas, kinds) => {
    const ctx = canvas.getContext('2d');
    const r = canvas.getBoundingClientRect();
    canvas.width = r.width; canvas.height = r.height;
    if (fx.reduced || !kinds.length || !r.width) return () => {};
    const W = canvas.width, H = canvas.height, rnd = Math.random;
    let parts = [], raf, lastBurst = 0, nextBolt = performance.now() + 600, bolt = null, boltUntil = 0;
    const has = (k) => kinds.includes(k);
    const makeBolt = () => {
      const pts = [[W * (0.2 + rnd() * 0.6), 0]];
      while (pts[pts.length - 1][1] < H * 0.7) {
        const [x, y] = pts[pts.length - 1];
        pts.push([x + (rnd() - 0.5) * 60, y + 20 + rnd() * 30]);
      }
      return pts;
    };
    const frame = (t) => {
      raf = requestAnimationFrame(frame);
      ctx.clearRect(0, 0, W, H);
      // Apparition
      if (has('eclaboussure') && t - lastBurst > 900 && parts.length < MAX - 14) {
        lastBurst = t;
        const cx = rnd() * W, cy = H * (0.3 + rnd() * 0.6);
        for (let i = 0; i < 14; i++) {
          const a = rnd() * Math.PI * 2, s = 1 + rnd() * 3;
          parts.push({ k: 'eclaboussure', x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, r: 2 + rnd() * 4, life: 1 });
        }
      }
      for (const k of ['eau', 'feu']) {
        if (has(k) && parts.length < MAX && rnd() < 0.12) {
          parts.push(k === 'eau'
            ? { k, x: rnd() * W, y: H + 10, vx: 0, vy: -(0.4 + rnd() * 0.8), r: 3 + rnd() * 7, life: 1, ph: rnd() * 6 }
            : { k, x: rnd() * W, y: H + 5, vx: (rnd() - 0.5) * 0.6, vy: -(0.6 + rnd() * 1.4), r: 2 + rnd() * 3, life: 1 });
        }
      }
      // Mise à jour + dessin
      parts = parts.filter((p) => p.life > 0 && p.y > -20 && p.y < H + 20);
      for (const p of parts) {
        if (p.k === 'eau') {
          p.ph += 0.05; p.x += Math.sin(p.ph) * 0.5; p.y += p.vy;
          ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke();
        } else if (p.k === 'feu') {
          p.x += p.vx; p.y += p.vy; p.life -= 0.006;
          ctx.globalAlpha = Math.max(0, p.life) * (0.6 + rnd() * 0.4);
          ctx.fillStyle = rnd() < 0.5 ? '#f39c12' : '#ff5a1f';
          ctx.fillRect(p.x, p.y, p.r * 2, p.r * 2);
          ctx.globalAlpha = 1;
        } else {
          p.x += p.vx; p.y += p.vy; p.vy += 0.09; p.life -= 0.018;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = '#8e44ad';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      if (has('eau')) { // vagues en bas
        ctx.fillStyle = 'rgba(47,125,225,.35)';
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) ctx.lineTo(x, H - 26 + Math.sin(x / 40 + t / 600) * 8);
        ctx.lineTo(W, H); ctx.fill();
      }
      if (has('eclairs')) {
        if (t > nextBolt) { bolt = makeBolt(); boltUntil = t + 160; nextBolt = t + 1600 + rnd() * 2600; }
        if (t < boltUntil && bolt) {
          ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = '#fff6a8'; ctx.lineWidth = 4; ctx.beginPath();
          bolt.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.stroke();
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); };
  };
})();
