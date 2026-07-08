(function () {
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  const toggle = document.getElementById("toggle");
  const particles = [];
  const colors = ["#ffd1e4", "#ff78a7", "#ff2f75", "#ffd36b", "#ffffff"];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let paused = false;
  let raf = 0;
  let lastTime = performance.now();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticle() {
    const spread = width * 0.72;
    const center = width / 2;
    const radius = 1.4 + Math.random() * 4.8;
    return {
      x: center + (Math.random() - 0.5) * spread,
      y: height * (0.78 + Math.random() * 0.18),
      vx: (Math.random() - 0.5) * 24,
      vy: -(34 + Math.random() * 78),
      radius,
      alpha: 0.42 + Math.random() * 0.58,
      life: 0,
      ttl: 1.7 + Math.random() * 2.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      wobble: Math.random() * Math.PI * 2,
    };
  }

  function seedParticles(count) {
    for (let i = 0; i < count; i += 1) {
      const particle = createParticle();
      particle.life = Math.random() * particle.ttl;
      particles.push(particle);
    }
  }

  function drawParticle(particle) {
    const t = particle.life / particle.ttl;
    const fade = Math.sin(Math.PI * t) * particle.alpha;
    const glow = particle.radius * (3.2 + 2.8 * (1 - t));

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.shadowBlur = glow;
    ctx.shadowColor = particle.color;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius * (1 - t * 0.45), 0, Math.PI * 2);
    ctx.fill();

    if (particle.radius > 3.8) {
      ctx.globalAlpha = fade * 0.38;
      ctx.beginPath();
      ctx.moveTo(particle.x, particle.y - particle.radius * 2.5);
      ctx.lineTo(particle.x + particle.radius * 1.8, particle.y);
      ctx.lineTo(particle.x, particle.y + particle.radius * 2.5);
      ctx.lineTo(particle.x - particle.radius * 1.8, particle.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function update(delta) {
    const targetCount = width < 380 ? 92 : 126;
    while (particles.length < targetCount) particles.push(createParticle());

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life += delta;
      p.wobble += delta * 3.2;
      p.x += (p.vx + Math.sin(p.wobble) * 18) * delta;
      p.y += p.vy * delta;
      p.vy -= 5 * delta;

      if (p.life >= p.ttl || p.y < height * 0.28) {
        particles.splice(i, 1);
      }
    }
  }

  function render(now) {
    const delta = Math.min(0.04, (now - lastTime) / 1000 || 0);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);
    if (!paused) update(delta);

    const gradient = ctx.createRadialGradient(width / 2, height * 0.85, 8, width / 2, height * 0.85, width * 0.58);
    gradient.addColorStop(0, "rgba(255, 120, 167, 0.24)");
    gradient.addColorStop(0.42, "rgba(255, 47, 117, 0.11)");
    gradient.addColorStop(1, "rgba(255, 47, 117, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, height * 0.48, width, height * 0.52);

    particles.forEach(drawParticle);
    raf = requestAnimationFrame(render);
  }

  toggle.addEventListener("click", () => {
    paused = !paused;
    document.body.classList.toggle("is-paused", paused);
    toggle.setAttribute("aria-label", paused ? "播放" : "暂停");
  });

  window.addEventListener("resize", resize);
  resize();
  seedParticles(120);
  raf = requestAnimationFrame(render);

  window.addEventListener("pagehide", () => cancelAnimationFrame(raf));
})();
