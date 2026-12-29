(() => {
  const prologue = document.querySelector('[data-hero-prologue]');
  if (!prologue) return;
  const stage = prologue.querySelector('[data-hero-stage]');
  const video = prologue.querySelector('[data-hero-video]');
  const toggle = prologue.querySelector('[data-hero-video-toggle]');
  if (!stage || !video || !toggle) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tallEnough = matchMedia('(min-height: 620px)');
  const clamp = (value) => Math.max(0, Math.min(value, 1));
  let visible = true;
  let playingWanted = !reduced.matches;
  let frame = null;

  function ease(start, end, value) {
    const fraction = clamp((value - start) / (end - start));
    return fraction * fraction * (3 - 2 * fraction);
  }

  function updateControl() {
    const playing = !video.paused && !video.ended;
    toggle.toggleAttribute('data-playing', playing);
    const label = playing ? 'Pause background video' : 'Play background video';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  function syncVideo() {
    if (playingWanted && visible && !document.hidden) {
      if (video.paused) video.play().catch(updateControl);
    } else if (!video.paused) {
      video.pause();
    }
  }

  function draw() {
    frame = null;
    if (!visible || !prologue.hasAttribute('data-hero-motion')) return;
    const distance = prologue.clientHeight - stage.clientHeight;
    const progress = clamp(-prologue.getBoundingClientRect().top / Math.max(1, distance));
    const copy = ease(.09, .74, progress);
    prologue.style.setProperty('--hero-copy-out', String(copy));
    prologue.style.setProperty('--hero-title-out-first', String(ease(.07, .7, progress)));
    prologue.style.setProperty('--hero-title-out-last', String(ease(.18, .83, progress)));
    prologue.style.setProperty('--hero-exit', String(progress));
    prologue.toggleAttribute('data-hero-faded', copy >= .98);
  }

  function queue() {
    if (frame === null && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function configureMotion() {
    const enabled = !reduced.matches && tallEnough.matches;
    prologue.toggleAttribute('data-hero-motion', enabled);
    if (!enabled) {
      for (const property of ['--hero-copy-out', '--hero-title-out-first', '--hero-title-out-last', '--hero-exit']) {
        prologue.style.removeProperty(property);
      }
      prologue.removeAttribute('data-hero-faded');
    }
    queue();
  }

  toggle.addEventListener('click', () => {
    playingWanted = video.paused;
    syncVideo();
  });
  video.addEventListener('play', updateControl);
  video.addEventListener('pause', updateControl);
  video.addEventListener('error', () => { toggle.hidden = true; });
  toggle.hidden = false;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVideo();
      queue();
    }, { threshold: .02 }).observe(stage);
  } else {
    syncVideo();
  }
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(stage);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  document.addEventListener('visibilitychange', () => { syncVideo(); queue(); });
  reduced.addEventListener('change', () => {
    playingWanted = !reduced.matches;
    configureMotion();
    syncVideo();
  });
  tallEnough.addEventListener('change', configureMotion);
  configureMotion();
  updateControl();
})();
