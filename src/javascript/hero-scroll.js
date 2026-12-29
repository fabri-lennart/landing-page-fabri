(() => {
  const prologue = document.querySelector('[data-hero-prologue]');
  const stage = prologue?.querySelector('[data-hero-stage]');
  if (!stage) return;

  const videoFrame = stage.querySelector('[data-hero-intro-frame]');

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tallEnough = matchMedia('(min-height: 620px)');
  const clamp = (value) => Math.max(0, Math.min(value, 1));
  let frame = null;

  function ease(start, end, value) {
    const fraction = clamp((value - start) / (end - start));
    return fraction * fraction * (3 - 2 * fraction);
  }

  function draw() {
    frame = null;
    if (!prologue.hasAttribute('data-hero-motion')) return;
    const distance = prologue.clientHeight - stage.clientHeight;
    const progress = clamp(-prologue.getBoundingClientRect().top / Math.max(1, distance));
    const copy = ease(.09, .74, progress);
    prologue.style.setProperty('--hero-copy-out', String(copy));
    prologue.style.setProperty('--hero-title-out-first', String(ease(.07, .7, progress)));
    prologue.style.setProperty('--hero-title-out-last', String(ease(.18, .83, progress)));
    prologue.toggleAttribute('data-hero-faded', copy >= .98);
  }

  function queue() {
    if (frame === null && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function configureMotion() {
    const enabled = !reduced.matches && tallEnough.matches && stage.offsetHeight <= innerHeight + 1;
    prologue.toggleAttribute('data-hero-motion', enabled);
    if (!enabled) {
      for (const property of ['--hero-copy-out', '--hero-title-out-first', '--hero-title-out-last']) {
        prologue.style.removeProperty(property);
      }
      prologue.removeAttribute('data-hero-faded');
    }
    queue();
  }

  function fitRoomToVideo() {
    if (!videoFrame) return;
    const room = stage.getBoundingClientRect();
    const frame = videoFrame.getBoundingClientRect();
    if (!frame.width || !frame.height) return;

    stage.style.setProperty('--room-top', `${frame.top - room.top}px`);
    stage.style.setProperty('--room-height', `${frame.height}px`);
    stage.style.setProperty('--room-left', `${frame.left - room.left}px`);
    stage.style.setProperty('--room-width', `${frame.width}px`);
  }

  function onResize() {
    fitRoomToVideo();
    configureMotion();
  }

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(onResize);
    observer.observe(stage);
    if (videoFrame) observer.observe(videoFrame);
  }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', queue);
  reduced.addEventListener('change', configureMotion);
  tallEnough.addEventListener('change', configureMotion);
  onResize();
})();
