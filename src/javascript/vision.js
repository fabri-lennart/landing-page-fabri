(() => {
  const canvas = document.querySelector('#vision-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const scene = document.querySelector('#vision-scene');
  const venueButtons = [...document.querySelectorAll('.venue-button')];
  const pauseButton = document.querySelector('#feed-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let venue = 'restaurant';
  let paused = reducedMotion.matches;
  let elapsed = 0;
  let lastFrame = 0;
  let lastTelemetry = -1;
  let inView = true;
  const W = 720;
  const H = 400;
  const ink = '#bba3ff';
  function line(x1, y1, x2, y2, color = '#4a4458', width = 1) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  function rect(x, y, w, h, fill, stroke, lineWidth = 1) {
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.strokeRect(x, y, w, h); }
  }
  function text(value, x, y, color = '#a99db7', size = 10) {
    ctx.font = `${size}px IBM Plex Mono, monospace`; ctx.fillStyle = color; ctx.fillText(value, x, y);
  }
  function detection(x, y, w, h, label, alert = false) {
    const color = alert ? '#ffc38a' : ink;
    ctx.strokeStyle = color; ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    rect(x, y - 16, Math.max(w, label.length * 6 + 10), 15, color);
    text(label, x + 4, y - 5, '#17121e', 9);
    const k = 7;
    line(x, y, x + k, y, color, 2); line(x, y, x, y + k, color, 2);
    line(x + w - k, y + h, x + w, y + h, color, 2);
  }
  function base() {
    rect(0, 0, W, H, '#1c1c26');
    for (let x = 0; x <= W; x += 36) line(x, 0, x, H, '#292834', 1);
    for (let y = 0; y <= H; y += 36) line(0, y, W, y, '#292834', 1);
    rect(25, 45, W - 50, 277, '#22212c', '#555060', 2);
    text('ILLUSTRATIVE COMPUTER VISION SCENE', 29, 341, '#81798b', 9);
  }
  function person(x, y, id, alert = false) {
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fillStyle = alert ? '#d7a672' : '#8d89a0'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fillStyle = '#d8d2e0'; ctx.fill();
    detection(x - 17, y - 19, 34, 39, `ID ${id}`, alert);
  }
  function restaurant(t) {
    base();
    text('DINING AREA', 45, 76); text('SERVICE COUNTER', 490, 76);
    rect(462, 92, 205, 55, '#50485a', '#867a90');
    for (let i = 0; i < 3; i++) {
      const x = 95 + i * 112;
      rect(x, 115, 52, 40, '#5c5266', '#8f8499');
      rect(x + 8, 105, 13, 7, '#aaa0b1'); rect(x + 28, 105, 13, 7, '#aaa0b1');
      rect(x + 8, 158, 13, 7, '#aaa0b1'); rect(x + 28, 158, 13, 7, '#aaa0b1');
    }
    rect(42, 263, 145, 42, '#2d2937', '#635b70'); text('ENTRANCE', 71, 288, '#b7a5ce', 10);
    line(200, 245, 600, 245, '#5e526f', 2); text('WAITING ZONE', 492, 264, '#afa1c3', 9);
    const wobble = (n) => Math.sin(t * .0015 + n) * 8;
    person(247 + wobble(0), 205, '01'); person(347 + wobble(1), 203, '02');
    person(505 + wobble(2), 196, '03'); person(572 + wobble(3), 195, '04', t % 30000 > 10000);
    person(201 + wobble(4), 277, '05'); person(310 + wobble(5), 277, '06');
    const scanX = 45 + (t * .075 % 630);
    line(scanX, 57, scanX, 314, '#a68cff55', 2);
  }
  function car(x, y, id, alert = false) {
    const w = 67, h = 35;
    rect(x, y, w, h, alert ? '#947b78' : '#777687', '#c5bccd');
    rect(x + 14, y + 5, 29, 24, '#363645', '#a49aaf');
    rect(x + 5, y - 4, 13, 4, '#b5afbe'); rect(x + 47, y - 4, 13, 4, '#b5afbe');
    detection(x - 7, y - 9, w + 14, h + 18, `VEH ${id}`, alert);
  }
  function station(t) {
    base();
    text('FORECOURT / PUMP AREA', 45, 76);
    for (let i = 0; i < 3; i++) {
      const y = 105 + i * 67;
      rect(47, y - 9, 605, 57, '#292b35', '#4d4a57');
      line(47, y + 19, 652, y + 19, '#656271', 1);
      rect(337, y - 4, 34, 47, '#575061', '#a296ac');
      text(`PUMP 0${i + 1}`, 295, y - 16, '#a99bb9', 9);
    }
    const drift = (n) => Math.sin(t * .0008 + n) * 13;
    car(137 + drift(0), 110, '01'); car(457 + drift(1), 110, '02', t % 30000 > 5000);
    car(210 + drift(2), 177, '03'); car(494 + drift(3), 244, '04');
    const scanX = 45 + (t * .075 % 630);
    line(scanX, 57, scanX, 314, '#a68cff55', 2);
  }
  function updateTelemetry() {
    const seconds = Math.floor(elapsed / 1000);
    if (seconds === lastTelemetry) return;
    lastTelemetry = seconds;
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    document.querySelector('#vision-clock').textContent = `${mm}:${ss}`;
    const station = venue === 'station';
    const count = station ? 4 : 6;
    const wait = (station ? 290 : 230) + (seconds % 45) * 2;
    document.querySelector('#vision-tracked').textContent = String(count).padStart(2, '0');
    document.querySelector('#vision-wait').textContent = `${String(Math.floor(wait / 60)).padStart(2, '0')}:${String(wait % 60).padStart(2, '0')}`;
    document.querySelector('#vision-status').textContent = wait >= (station ? 300 : 250) ? 'REVIEW' : 'MONITORING';
  }
  function render(now) {
    if (!lastFrame) lastFrame = now;
    const dt = Math.min(50, now - lastFrame);
    lastFrame = now;
    if (!inView || document.visibilityState !== 'visible') {
      setTimeout(() => requestAnimationFrame(render), 250);
      return;
    }
    if (!paused) elapsed += dt;
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.min(1600, Math.round(bounds.width * dpr)));
    const height = Math.max(1, Math.min(900, Math.round(bounds.height * dpr)));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(width / W, 0, 0, height / H, 0, 0);
    if (venue === 'restaurant') restaurant(elapsed); else station(elapsed);
    updateTelemetry();
    requestAnimationFrame(render);
  }
  venueButtons.forEach((button) => button.addEventListener('click', () => {
    venue = button.dataset.venue;
    elapsed = 0; lastTelemetry = -1;
    venueButtons.forEach((item) => { const selected = item === button; item.classList.toggle('active', selected); item.setAttribute('aria-pressed', String(selected)); });
    document.querySelector('#vision-camera').textContent = venue === 'station' ? 'CAM 02 / FUEL STATION' : 'CAM 01 / RESTAURANT';
    window.dispatchEvent(new CustomEvent('vision:venuechange', { detail: venue }));
  }));
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    pauseButton.textContent = paused ? 'Play ▶' : 'Pause Ⅱ';
    pauseButton.setAttribute('aria-label', paused ? 'Play simulation' : 'Pause simulation');
  });
  if (paused) { pauseButton.textContent = 'Play ▶'; pauseButton.setAttribute('aria-label', 'Play simulation'); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { rootMargin: '150px' }).observe(scene);
  }
  requestAnimationFrame(render);
})();
