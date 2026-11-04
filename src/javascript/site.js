(() => {
  const $ = (selector) => document.querySelector(selector);
  const menuButton = $('.menu-toggle');
  const nav = $('#site-nav');
  const heroVideo = $('#hero-video');
  const motionButton = $('#motion-toggle');
  const rail = $('.rail-track');
  const storyTrack = $('#story-track');
  const steps = [...document.querySelectorAll('.story-step')];
  const storyVideos = [...document.querySelectorAll('.story-video')];
  const storyCount = $('#story-count');
  const storyProgress = $('#story-progress-fill');
  let motionPaused = false;
  let scheduled = false;

  $('#year').textContent = String(new Date().getFullYear());

  function closeMenu() {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
  }
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

  const clamp = (number, minimum, maximum) => Math.min(maximum, Math.max(minimum, number));
  function updateScene() {
    scheduled = false;
    const viewHeight = window.innerHeight;
    const scrollRange = Math.max(1, document.documentElement.scrollHeight - viewHeight);
    document.documentElement.style.setProperty('--scroll-progress', `${100 * window.scrollY / scrollRange}%`);

    const railBounds = rail.getBoundingClientRect();
    const railProgress = clamp((viewHeight - railBounds.top) / (viewHeight + railBounds.height), 0, 1);
    const excess = Math.max(0, rail.scrollWidth - window.innerWidth);
    rail.style.setProperty('--rail-shift', `${-excess * railProgress}px`);

    const heroProgress = clamp(window.scrollY / viewHeight, 0, 1);
    heroVideo.style.transform = `scale(${(1.08 + heroProgress * 0.12).toFixed(3)})`;

    const storyBounds = storyTrack.getBoundingClientRect();
    if (storyBounds.top > viewHeight || storyBounds.bottom < 0) return;
    const readingLine = viewHeight * 0.53;
    let index = steps.findIndex((step) => {
      const bounds = step.getBoundingClientRect();
      return bounds.top <= readingLine && bounds.bottom > readingLine;
    });
    if (index < 0) index = steps[0].getBoundingClientRect().top > readingLine ? 0 : steps.length - 1;
    steps.forEach((step, stepIndex) => step.classList.toggle('active', stepIndex === index));
    storyCount.textContent = `0${index + 1} / 0${steps.length}`;

    const stepBounds = steps[index].getBoundingClientRect();
    const stepProgress = clamp((readingLine - stepBounds.top) / stepBounds.height, 0, 1);
    const totalProgress = (index + stepProgress) / steps.length;
    storyProgress.style.width = `${(totalProgress * 100).toFixed(1)}%`;
    const activeFilm = steps[index].dataset.film;
    storyVideos.forEach((video) => {
      const active = video.dataset.film === activeFilm;
      video.classList.toggle('active', active);
      if (!active || motionPaused) video.pause();
      else if (video.paused) video.play().catch(() => {});
    });
    if (motionPaused) return;
    const video = storyVideos.find((item) => item.dataset.film === activeFilm);
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    const targetTime = clamp(stepProgress * (video.duration - 0.05), 0, video.duration - 0.05);
    if (Math.abs(video.currentTime - targetTime) > 0.12) {
      try { video.currentTime = targetTime; } catch { /* Poster remains visible until metadata is ready. */ }
    }
  }
  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateScene);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  storyVideos.forEach((video) => video.addEventListener('loadedmetadata', scheduleUpdate));

  motionButton.addEventListener('click', () => {
    motionPaused = !motionPaused;
    motionButton.setAttribute('aria-pressed', String(motionPaused));
    motionButton.textContent = motionPaused ? 'Play film ▶' : 'Pause film Ⅱ';
    if (motionPaused) {
      heroVideo.pause();
      storyVideos.forEach((video) => video.pause());
    }
    else {
      heroVideo.play().catch(() => {});
      scheduleUpdate();
    }
  });
  heroVideo.play().catch(() => {});
  updateScene();
})();
