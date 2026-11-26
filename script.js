(() => {
  'use strict';

  const progressBar = document.getElementById('progressBar');
  const revealItems = document.querySelectorAll('.reveal');
  const celebrateButton = document.getElementById('celebrateButton');
  const wishReveal = document.getElementById('wishReveal');
  const canvas = document.getElementById('confettiCanvas');
  const context = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress indicator.
  const updateProgress = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Reveal sections gently as they enter the viewport.
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Confetti is drawn on a canvas, so no extra libraries are needed.
  let particles = [];
  let animationFrame = null;
  const palette = ['#f2cf66', '#f06b4f', '#6f91c8', '#f0eee5', '#93aa91'];

  const resizeCanvas = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  window.addEventListener('resize', resizeCanvas, { passive: true });
  resizeCanvas();

  const drawConfetti = () => {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter((particle) => particle.y < window.innerHeight + 30 && particle.life > 0);
    particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.055;
      particle.rotation += particle.spin;
      particle.life -= 1;
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.fillStyle = particle.color;
      context.globalAlpha = Math.min(1, particle.life / 45);
      context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
      context.restore();
    });
    if (particles.length) {
      animationFrame = window.requestAnimationFrame(drawConfetti);
    } else {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      animationFrame = null;
    }
  };

  const celebrate = () => {
    if (reduceMotion) {
      wishReveal.classList.add('visible');
      return;
    }
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    particles = [];
    const originX = window.innerWidth / 2;
    const originY = Math.min(window.innerHeight * 0.58, 520);
    for (let index = 0; index < 150; index += 1) {
      const angle = (Math.PI * 2 * index) / 150 + (Math.random() - 0.5) * 0.6;
      const speed = 2 + Math.random() * 6;
      particles.push({
        x: originX + (Math.random() - 0.5) * 100,
        y: originY + (Math.random() - 0.5) * 35,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        width: 4 + Math.random() * 7,
        height: 7 + Math.random() * 9,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.22,
        life: 100 + Math.random() * 70,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
    wishReveal.classList.add('visible');
    animationFrame = window.requestAnimationFrame(drawConfetti);
  };

  celebrateButton.addEventListener('click', celebrate);
})();
