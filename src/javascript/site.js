(() => {
  const $ = (selector) => document.querySelector(selector);
  const tabs = [...document.querySelectorAll('.lab-tab')];
  const runButton = $('#run-demo');
  const scene = $('#vision-scene');
  const textScene = $('#text-scene');
  const log = $('#demo-log');
  let active = 'vision';
  let timer;
  const demos = {
    vision: {
      label: 'CAMERA 01 / PACKAGE INSPECTION', kicker: 'COMPUTER VISION', title: 'Make images actionable.',
      description: 'Inspect a frame, identify what matters, and send uncertain cases to a human.',
      button: 'Run inspection', initial: 'Camera feed connected', waiting: 'Awaiting inspection',
      running: 'Scanning frame and locating objects', results: ['3 packages located', '1 low confidence result → human review'], note: 'This visual demonstrates an inspection workflow, not a live model inference.'
    },
    agents: {
      label: 'WORKFLOW 02 / CONTEXTUAL RESPONSE', kicker: 'AI AGENTS', title: 'Give agents real context.',
      description: 'A useful agent checks its source, chooses a tool, and knows when to hand off.',
      button: 'Run agent flow', initial: 'Request received', waiting: 'Waiting for grounded response',
      running: 'Checking source and selecting action', results: ['Relevant policy found in knowledge base', 'Response drafted → approval required'], note: 'Illustrative flow. No external service or AI model is connected.',
      sceneKicker: 'SOURCE → REASONING → ACTION', input: '“Can we refund this order?”', output: 'Policy matched → draft for review'
    },
    automation: {
      label: 'WORKFLOW 03 / EVENT TO ACTION', kicker: 'AUTOMATION', title: 'Close the loop.',
      description: 'Connect an event to the right decision, then make the next step visible.',
      button: 'Run workflow', initial: 'New event received', waiting: 'Awaiting rule evaluation',
      running: 'Validating event and applying rule', results: ['Event validated', 'Review task created → owner notified'], note: 'Illustrative browser based workflow, not a connected business system.',
      sceneKicker: 'TRIGGER → VALIDATION → ACTION', input: 'Inspection requires review', output: 'Task created for human operator'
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
    runButton.firstChild.textContent = `${data.button} `;
    runButton.disabled = false;
    log.replaceChildren(row(data.initial), row(data.waiting, 'muted'));
    scene.classList.remove('scanning', 'scanned');
    scene.hidden = key !== 'vision';
    textScene.hidden = key === 'vision';
    if (key !== 'vision') {
      $('#text-scene-kicker').textContent = data.sceneKicker;
      $('#flow-input').textContent = data.input;
      $('#flow-output').textContent = data.output;
    }
  }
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
    if (key === 'vision') {
      scene.classList.remove('scanned', 'scanning');
      void scene.offsetWidth;
      scene.classList.add('scanning');
    }
    timer = setTimeout(() => {
      if (active !== key) return;
      $('#stage-state').textContent = 'COMPLETE';
      log.replaceChildren(...data.results.map((result) => row(result)));
      if (key === 'vision') {
        scene.classList.remove('scanning');
        scene.classList.add('scanned');
      }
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
