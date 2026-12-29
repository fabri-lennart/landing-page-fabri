(() => {
  const timeline = document.querySelector('[data-experience-timeline]');
  if (!timeline) return;

  const rows = Array.from(timeline.children);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null;
  let currentRow = -1;

  function draw() {
    frame = null;
    if (reducedMotion.matches) return;

    const markerOffset = Number.parseFloat(getComputedStyle(rows[0], '::after').top);
    if (!Number.isFinite(markerOffset)) return;

    // The line follows a point slightly below the center of the viewport.
    const revealAt = innerHeight * .58 - timeline.getBoundingClientRect().top - markerOffset;
    const offsets = rows.map((row) => row.offsetTop);
    const start = offsets[0];
    const end = offsets[offsets.length - 1];
    const fill = Math.max(0, Math.min(revealAt, end) - start);
    const nextRow = offsets.findLastIndex((offset) => offset <= revealAt);

    timeline.style.setProperty('--timeline-fill', `${fill}px`);
    timeline.setAttribute('data-timeline-motion', '');
    if (nextRow === currentRow) return;

    rows.forEach((row, index) => {
      row.toggleAttribute('data-timeline-reached', index <= nextRow);
      row.toggleAttribute('data-timeline-current', index === nextRow);
    });
    currentRow = nextRow;
  }

  function queue() {
    if (frame === null && !reducedMotion.matches) frame = requestAnimationFrame(draw);
  }

  function updateMotionPreference() {
    if (reducedMotion.matches) timeline.removeAttribute('data-timeline-motion');
    queue();
  }

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  addEventListener('pageshow', queue);
  reducedMotion.addEventListener('change', updateMotionPreference);
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(timeline);
  queue();
})();
