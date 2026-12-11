// Kerstsfeer: vallende sneeuw en een laagje sneeuw onderaan het scherm.
// Tijdelijk: haal na de feestdagen de regel met christmas.js uit index.html weg.
(function () {
  const stage = document.getElementById('stage');
  if (!stage) return;

  const css = document.createElement('style');
  css.textContent = `
    .xmas-snow { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5; }
    .xmas-bank { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 13vh; pointer-events: none; z-index: 6;
                 filter: drop-shadow(0 -0.4vh 0.8vh rgba(10, 10, 10, 0.12)); }
    .slide { z-index: 4; }
    .slide .foot { bottom: 13vh; }
  `;
  document.head.appendChild(css);

  // Laagje sneeuw onderaan: golvende witte heuvels
  const bank = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  bank.setAttribute('class', 'xmas-bank');
  bank.setAttribute('viewBox', '0 0 1000 100');
  bank.setAttribute('preserveAspectRatio', 'none');
  bank.innerHTML =
    '<path fill="#eef3ff" d="M0 30 C 90 0, 170 10, 250 28 S 410 -2, 500 22 S 660 44, 760 14 S 900 0, 1000 26 L1000 100 L0 100 Z"/>' +
    '<path fill="#ffffff" d="M0 52 C 60 30, 140 30, 220 48 S 360 22, 450 42 S 600 62, 700 36 S 880 24, 1000 46 L1000 100 L0 100 Z"/>';
  stage.appendChild(bank);

  // Vallende sneeuw op een canvas
  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-snow';
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let W, H, dpr, flakes = [];
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((W * H) / 9000);  // dichtheid schaalt mee met het scherm
    while (flakes.length < count) flakes.push(makeFlake(true));
    flakes.length = count;
  }
  function makeFlake(anywhere) {
    const depth = Math.random();  // 0 = ver weg, 1 = dichtbij
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: (0.8 + depth * 2.8) * (W / 1920) * 1.6,
      vy: 0.4 + depth * 1.3,
      sway: 0.3 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      a: 0.55 + depth * 0.45,
    };
  }
  resize();
  addEventListener('resize', resize);

  let last = performance.now();
  function frame(t) {
    const dt = Math.min((t - last) / 16.7, 3);
    last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.shadowColor = 'rgba(10, 10, 10, 0.18)';  // zachte rand, zodat sneeuw ook op geel zichtbaar is
    ctx.shadowBlur = 3;
    for (const f of flakes) {
      f.phase += 0.012 * dt;
      f.y += f.vy * dt * (H / 1080);
      f.x += Math.sin(f.phase) * f.sway * dt * 0.6;
      if (f.y > H + 10) Object.assign(f, makeFlake(false));
      if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
      ctx.globalAlpha = f.a;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
