(() => {
  const sequence = document.querySelector('[data-sequence]');
  if (!sequence) return;

  const stage = sequence.querySelector('[data-sequence-stage]');
  const canvas = sequence.querySelector('[data-sequence-canvas]');
  const chapters = [...sequence.querySelectorAll('[data-sequence-chapter]')];
  const counter = sequence.querySelector('[data-sequence-count]');
  const art = window.PortfolioSequenceArt?.create(canvas);
  if (!art || !stage || chapters.length !== 3) return;

  const allowMotion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 460px)');
  const clamp = (n) => Math.max(0, Math.min(n, 1));
  const turns = [.325, .695];
  let frame = null;
  let visible = true;
  let chapter = -1;

  function present() {
    frame = null;
    if (!visible || document.hidden || !allowMotion.matches) return;

    const bounds = sequence.getBoundingClientRect();
    const distance = bounds.height - stage.clientHeight;
    const progress = clamp(-bounds.top / Math.max(1, distance));
    const current = progress < turns[0] ? 0 : progress < turns[1] ? 1 : 2;
    const tone = current === 1 ? 'dark' : 'light';

    if (current !== chapter) {
      chapter = current;
      stage.dataset.tone = tone;
      chapters.forEach((step, index) => step.toggleAttribute('data-active', index === current));
      if (counter) counter.textContent = `0${current + 1} / 03`;
    }

    const turn = progress < .51 ? turns[0] : turns[1];
    const delta = (progress - turn) / .072;
    const within = Math.abs(delta) < 1;
    stage.style.setProperty('--sequence-progress', String(progress));
    stage.style.setProperty('--shutter-position', String(clamp((delta + 1) / 2)));
    stage.style.setProperty('--shutter-opacity', String(within ? .54 * (1 - Math.abs(delta)) : 0));
    stage.style.setProperty('--copy-shift', `${within ? 17 * delta * (1 - Math.abs(delta)) : 0}px`);
    art.render(progress, tone);
  }

  function queue() {
    if (frame === null && visible && allowMotion.matches && !document.hidden) {
      frame = requestAnimationFrame(present);
    }
  }

  function applyMotion() {
    sequence.toggleAttribute('data-sequence-playing', allowMotion.matches);
    if (allowMotion.matches) {
      queue();
    } else {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      chapter = -1;
      stage.removeAttribute('data-tone');
      art.clear();
    }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      queue();
    }).observe(sequence);
  }
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(stage);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  document.addEventListener('visibilitychange', queue);
  allowMotion.addEventListener('change', applyMotion);
  applyMotion();
})();
