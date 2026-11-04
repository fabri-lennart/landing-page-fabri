(() => {
  const $ = (selector) => document.querySelector(selector);
  const tabs = [...document.querySelectorAll('.lab-tab')];
  const runButton = $('#run-demo');
  const scene = $('#vision-scene');
  const textScene = $('#text-scene');
  const log = $('#demo-log');
  let venue = 'restaurant';
  let active = 'vision';
  let timer;
  const demos = {
    vision: {
      label: 'CAMERA 01 / RESTAURANT', kicker: 'COMPUTER VISION / USE CASE', title: 'Know when a queue is forming.',
      description: 'Imagine a restaurant camera estimating arrivals and wait time, then alerting staff before the line becomes a problem.',
      button: 'Inspect sample', initial: 'Simulated camera feed active', waiting: 'Tracking movement and wait time',
      running: 'Reading sample movement data', results: ['6 people tracked in sample scene', 'Queue increasing → staff attention suggested'], note: 'Animated sample data. No live camera or model inference.'
    },
    agents: {
      label: 'WORKFLOW 02 / ORDER SUPPORT', kicker: 'AI AGENTS / USE CASE', title: 'An answer with a source.',
      description: 'Imagine a support agent looking up an order, drafting a helpful update, and asking a person to approve it.',
      button: 'Run agent flow', initial: 'Request received', waiting: 'Waiting for grounded response',
      running: 'Looking up sample order record', results: ['Sample order record retrieved', 'Customer update drafted → human approval'], note: 'Illustrative flow. No external service or AI model is connected.',
      sceneKicker: 'REQUEST → ORDER RECORD → HUMAN REVIEW', input: '“Where is order #1042?”', source: 'Sample record: delivery delayed', output: 'Draft update → approve before sending'
    },
    automation: {
      label: 'WORKFLOW 03 / QUEUE ALERT', kicker: 'AUTOMATION / USE CASE', title: 'Turn a signal into action.',
      description: 'When a sample queue passes its wait threshold, route a clear task to the right person.',
      button: 'Run workflow', initial: 'New event received', waiting: 'Awaiting rule evaluation',
      running: 'Checking sample wait threshold', results: ['Wait threshold exceeded in sample', 'Staff review task created'], note: 'Illustrative browser based workflow, not a connected business system.',
      sceneKicker: 'VISION SIGNAL → RULE → STAFF HANDOFF', input: 'Queue wait exceeds threshold', source: 'Sample rule: wait > 5 minutes', output: 'Alert staff member for review'
    }
  };
  const row = (message, className = '') => {
    const el = document.createElement('span');
    el.className = `log-row ${className}`.trim();
    const arrow = document.createElement('span');
    arrow.textContent = '›';
    el.append(arrow, document.createTextNode(message));
    return el;
  };
  function selectDemo(key, focus = false) {
    clearTimeout(timer);
    active = key;
    const data = demos[key];
    tabs.forEach((tab) => {
      const selected = tab.dataset.demo === key;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    $('#lab-panel').setAttribute('aria-labelledby', `tab-${key}`);
    $('#stage-label').textContent = data.label;
    $('#stage-state').textContent = 'READY';
    $('#stage-counter').textContent = `${String(Object.keys(demos).indexOf(key) + 1).padStart(2, '0')} / 03`;
    $('#control-kicker').textContent = data.kicker;
    $('#demo-title').textContent = data.title;
    $('#demo-description').textContent = data.description;
    $('#demo-note').textContent = data.note;
    $('#venue-controls').hidden = key !== 'vision';
    runButton.firstChild.textContent = `${data.button} `;
    runButton.disabled = false;
    log.replaceChildren(row(data.initial), row(data.waiting, 'muted'));
    scene.classList.remove('scanning', 'scanned');
    scene.hidden = key !== 'vision';
    textScene.hidden = key === 'vision';
    textScene.classList.remove('processing', 'complete');
    if (key !== 'vision') {
      $('#text-scene-kicker').textContent = data.sceneKicker;
      $('#flow-input').textContent = data.input;
      $('#flow-source').textContent = data.source;
      $('#flow-output').textContent = data.output;
    }
  }
  window.addEventListener('vision:venuechange', (event) => {
    venue = event.detail;
    const isStation = venue === 'station';
    Object.assign(demos.vision, isStation ? {
      label: 'CAMERA 02 / FUEL STATION', title: 'See the wait before the driver does.',
      description: 'Imagine detecting vehicles at each pump, estimating dwell time, and surfacing the next bottleneck to staff.',
      initial: 'Simulated pump feed active', waiting: 'Tracking vehicle dwell time',
      running: 'Reading sample vehicle movement', results: ['4 vehicles tracked in sample scene', 'Pump 02 dwell time increasing → review suggested']
    } : {
      label: 'CAMERA 01 / RESTAURANT', title: 'Know when a queue is forming.',
      description: 'Imagine a restaurant camera estimating arrivals and wait time, then alerting staff before the line becomes a problem.',
      initial: 'Simulated camera feed active', waiting: 'Tracking movement and wait time',
      running: 'Reading sample movement data', results: ['6 people tracked in sample scene', 'Queue increasing → staff attention suggested']
    });
    if (active === 'vision') selectDemo('vision');
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectDemo(tab.dataset.demo));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectDemo(tabs[next].dataset.demo, true);
    });
  });
  runButton.addEventListener('click', () => {
    const key = active;
    const data = demos[key];
    runButton.disabled = true;
    $('#stage-state').textContent = 'PROCESSING';
    log.replaceChildren(row(data.initial), row(data.running));
    if (key !== 'vision') textScene.classList.add('processing');
    timer = setTimeout(() => {
      if (active !== key) return;
      $('#stage-state').textContent = 'COMPLETE';
      log.replaceChildren(...data.results.map((result) => row(result)));
      if (key !== 'vision') { textScene.classList.remove('processing'); textScene.classList.add('complete'); }
      runButton.disabled = false;
      runButton.firstChild.textContent = `Run again `;
    }, 1350);
  });
  const menuButton = $('.menu-toggle');
  const menu = $('#site-nav');
  const closeMenu = () => { menu.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Open menu'); };
  menuButton.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  $('#year').textContent = String(new Date().getFullYear());
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scrollQueued = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    document.documentElement.style.setProperty('--page-progress', `${max > 0 ? (window.scrollY / max) * 100 : 0}%`);
    if (!reduceMotion.matches && window.innerWidth > 700) {
      $('.hero-visual').style.setProperty('--hero-parallax', `${Math.min(window.scrollY * .18, 120)}px`);
    }
    scrollQueued = false;
  };
  window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateScroll); } }, { passive: true });
  updateScroll();
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
    }, { threshold: .08 });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
    const steps = [...document.querySelectorAll('.process-step')];
    const process = $('.process-section');
    const labels = ['Understand the signal', 'Connect the system', 'Improve the outcome'];
    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const number = Number(entry.target.dataset.step);
        process.dataset.active = String(number);
        $('.orbit-core').textContent = String(number).padStart(2, '0');
        $('#process-display-label').textContent = labels[number - 1];
        steps.forEach((step) => step.classList.toggle('active', step === entry.target));
      });
    }, { rootMargin: '-35% 0px -35% 0px' });
    steps.forEach((step) => stepObserver.observe(step));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
  }
})();
