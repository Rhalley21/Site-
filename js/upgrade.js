/* INETRIS — rotação das citações */
(function () {
  const slides = Array.from(document.querySelectorAll(".quote-slide"));
  const dots = Array.from(document.querySelectorAll(".quotes-dots button"));
  if (!slides.length) return;
  let i = 0, timer;
  const show = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
    dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
  };
  const start = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearInterval(timer);
    timer = setInterval(() => show(i + 1), 6000);
  };
  dots.forEach((d, k) => d.addEventListener("click", () => { show(k); start(); }));
  start();
})();

/* Contador animado (+800) */
(function () {
  const els = document.querySelectorAll(".count-up");
  if (!els.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const run = (el) => {
    const to = +el.dataset.to, dur = 1600, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
})();

/* Faíscas douradas atrás do retrato */
(function () {
  const box = document.querySelector(".hero-sparkles");
  if (!box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let html = "";
  for (let i = 0; i < 18; i++) {
    html += `<i style="left:${(8 + rnd() * 84).toFixed(1)}%;--s:${(2 + rnd() * 4).toFixed(1)}px;--d:${(7 + rnd() * 7).toFixed(1)}s;--delay:${(rnd() * 9).toFixed(1)}s;--x:${(-40 + rnd() * 80).toFixed(0)}px"></i>`;
  }
  box.innerHTML = html;
})();

/* Constelação de logos INETRIS orbitando o retrato (camadas atrás e na frente) */
(function () {
  const back = document.querySelector(".hero-logo-orbit:not(.hero-logo-orbit-front)");
  const front = document.querySelector(".hero-logo-orbit-front");
  if (!back || !front) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cb = back.getContext("2d"), cf = front.getContext("2d");
  const logo = new Image();
  let W = 0, H = 0, dpr = 1, t0 = 0, mx = 0, my = 0, tmx = 0, tmy = 0, raf = null, visible = true;

  // três órbitas inclinadas, como anéis em volta da figura
  const rings = [
    { rx: 0.40, ry: 0.10, cy: 0.30, tilt: -0.10, speed: 0.00011, n: 6, size: 26 },
    { rx: 0.47, ry: 0.13, cy: 0.52, tilt: 0.08, speed: -0.00008, n: 7, size: 22 },
    { rx: 0.36, ry: 0.09, cy: 0.74, tilt: -0.05, speed: 0.00014, n: 5, size: 18 },
  ];
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const nodes = [];
  rings.forEach((r, ri) => {
    for (let k = 0; k < r.n; k++) {
      nodes.push({ ring: ri, a0: (k / r.n) * Math.PI * 2 + rnd() * 0.5, tw: rnd() * Math.PI * 2, born: 300 + nodes.length * 110 });
    }
  });
  // estrelas soltas (pontos) para dar profundidade
  const stars = Array.from({ length: 22 }, () => ({ x: rnd(), y: rnd() * 0.9, r: 0.6 + rnd() * 1.4, tw: rnd() * 6.28 }));

  const resize = () => {
    const r = back.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    [back, front].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    cb.setTransform(dpr, 0, 0, dpr, 0, 0);
    cf.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const pos = (n, t) => {
    const r = rings[n.ring];
    const a = n.a0 + t * r.speed;
    const cx = W / 2 + mx * (12 + n.ring * 6);
    const cy = H * r.cy + my * (8 + n.ring * 4);
    const ex = Math.cos(a) * W * r.rx;
    const ey = Math.sin(a) * H * r.ry;
    const x = cx + ex;
    const y = cy + ey + ex * r.tilt;
    const depth = Math.sin(a); // >0 = na frente da figura
    return { x, y, depth, a };
  };

  const ease = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

  const frame = (now) => {
    if (!t0) t0 = now;
    const t = reduce ? 4000 : now - t0;
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    cb.clearRect(0, 0, W, H); cf.clearRect(0, 0, W, H);

    // estrelas
    stars.forEach((s) => {
      const al = 0.1 + 0.15 * (0.5 + 0.5 * Math.sin(t * 0.0015 + s.tw));
      cb.fillStyle = `rgba(244,198,107,${al * ease((t - 200) / 1500)})`;
      cb.beginPath(); cb.arc(s.x * W + mx * 4, s.y * H + my * 4, s.r, 0, 6.283); cb.fill();
    });

    const P = nodes.map((n) => ({ n, ...pos(n, t) }));

    // linhas: vizinhos no mesmo anel + ligações entre anéis
    const link = (p, q, w) => {
      const born = ease((t - Math.max(p.n.born, q.n.born) - 300) / 900);
      if (born <= 0) return;
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      const lim = W * 0.42;
      if (d > lim) return;
      const al = (1 - d / lim) * 0.22 * born * w;
      const g = cb.createLinearGradient(p.x, p.y, q.x, q.y);
      g.addColorStop(0, `rgba(244,198,107,${al * (p.depth > 0 ? 1 : 0.55)})`);
      g.addColorStop(1, `rgba(244,198,107,${al * (q.depth > 0 ? 1 : 0.55)})`);
      cb.strokeStyle = g;
      cb.lineWidth = 1;
      cb.beginPath();
      // desenho progressivo da linha na entrada
      const k = Math.min(1, born * 1.2);
      cb.moveTo(p.x, p.y);
      cb.lineTo(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k);
      cb.stroke();
      // pulso de luz percorrendo a linha
      if (born >= 1 && w === 1) {
        const ph = ((t * 0.00025 + p.n.tw) % 1);
        cb.fillStyle = `rgba(255,236,190,${0.3 * (1 - d / lim)})`;
        cb.beginPath(); cb.arc(p.x + (q.x - p.x) * ph, p.y + (q.y - p.y) * ph, 1.6, 0, 6.283); cb.fill();
      }
    };
    rings.forEach((r, ri) => {
      const ring = P.filter((p) => p.n.ring === ri);
      ring.forEach((p, k) => link(p, ring[(k + 1) % ring.length], 1));
    });
    for (let i = 0; i < P.length; i++) {
      for (let j = i + 1; j < P.length; j++) {
        if (P[i].n.ring !== P[j].n.ring && Math.abs(P[i].n.ring - P[j].n.ring) === 1) link(P[i], P[j], 0.5);
      }
    }

    // logos: atrás (menores, mais apagadas) e na frente (maiores, com brilho)
    P.sort((a, b) => a.depth - b.depth).forEach((p) => {
      const r = rings[p.n.ring];
      const pop = ease((t - p.n.born) / 700);
      if (pop <= 0 || !logo.naturalWidth) return;
      const front3d = p.depth > 0;
      const scale = (0.72 + 0.42 * (p.depth + 1) / 2) * pop;
      const tw = 0.85 + 0.15 * Math.sin(t * 0.002 + p.n.tw);
      const sz = r.size * scale * tw;
      const ctx = cb;
      ctx.save();
      ctx.globalAlpha = (0.16 + 0.14 * (p.depth + 1)) * pop;
      ctx.shadowColor = "rgba(244,198,107,0.35)";
      ctx.shadowBlur = front3d ? 6 : 3;
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.sin(t * 0.0006 + p.n.tw) * 0.25);
      ctx.drawImage(logo, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    });

    if (!reduce && visible) raf = requestAnimationFrame(frame);
  };

  const start = () => { resize(); if (raf) cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
  logo.onload = start;
  logo.src = new URL("assets/logo-sm.png", document.baseURI).href;
  if (logo.complete && logo.naturalWidth) start();

  window.addEventListener("resize", () => { resize(); if (reduce) requestAnimationFrame(frame); });
  const hero = document.querySelector(".hero-solo");
  if (hero && !reduce) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      tmx = (e.clientX - r.left) / r.width - 0.5;
      tmy = (e.clientY - r.top) / r.height - 0.5;
    });
    new IntersectionObserver((en) => {
      visible = en[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
      if (!visible && raf) { cancelAnimationFrame(raf); raf = null; }
    }).observe(hero);
  }
})();
