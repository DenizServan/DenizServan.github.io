// The LED matrix: Update_Particle_Positions() from main.c, with fewer particles.
(function () {
  const N = 8, PARTICLES = 22, RATES = [10, 20, 40];
  const cells = [...document.querySelectorAll(".board [data-i]")];
  const pad = [...document.querySelectorAll(".pad button")];
  const speed = document.getElementById("speed"), restart = document.getElementById("restart");
  if (cells.length !== N * N) return;

  let particles, gx = 1, gy = 1, rate = 1, timer = null, visible = true, started = false;
  const free = (g, x, y) => x >= 0 && x < N && y >= 0 && y < N && !g[y * N + x];

  function scatter() {
    const spots = [...Array(N * N).keys()];
    particles = [];
    for (let i = 0; i < PARTICLES; i++) {
      const k = spots.splice(Math.floor(Math.random() * spots.length), 1)[0];
      particles.push({ x: k % N, y: (k / N) | 0 });
    }
  }

  function step() {
    const g = new Uint8Array(N * N);
    for (const p of particles) g[p.y * N + p.x] = 1;
    for (const p of particles) {
      g[p.y * N + p.x] = 0;
      let nx = p.x + gx, ny = p.y + gy;
      if (!free(g, nx, ny)) {
        // blocked: diagonal gravity tries its two parts, straight gravity tries the two sides
        const a = gx && gy ? [p.x + gx, p.y] : [p.x + gy, p.y - gx];
        const b = gx && gy ? [p.x, p.y + gy] : [p.x - gy, p.y + gx];
        const ways = [a, b].filter(([x, y]) => free(g, x, y));
        [nx, ny] = ways.length ? ways[Math.floor(Math.random() * ways.length)] : [p.x, p.y];
      }
      p.x = nx; p.y = ny;
      g[ny * N + nx] = 1;
    }
  }

  function draw() {
    const g = new Uint8Array(N * N);
    for (const p of particles) g[p.y * N + p.x] = 1;
    cells.forEach(c => c.classList.toggle("on", !!g[c.dataset.i]));
  }

  // runs only after someone uses it, and only while it is on screen
  function run() {
    clearInterval(timer);
    timer = started && visible ? setInterval(() => { step(); draw(); }, 1000 / RATES[rate]) : null;
  }
  new IntersectionObserver(e => { visible = e[0].isIntersecting; run(); }).observe(document.querySelector(".board"));

  pad.forEach(b => b.addEventListener("click", () => {
    [gx, gy] = b.dataset.g.split(",").map(Number);
    pad.forEach(o => o.setAttribute("aria-pressed", o === b));
    started = true; run();
  }));
  speed.addEventListener("click", () => {
    rate = (rate + 1) % RATES.length;
    speed.textContent = "Speed: " + RATES[rate] + " Hz";
    started = true; run();
  });
  restart.addEventListener("click", () => { scatter(); draw(); started = true; run(); });

  // first picture: already settled at the bottom
  scatter();
  for (let i = 0; i < 60; i++) step();
  draw();
})();
