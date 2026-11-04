// ── HEADER AND ACTIVE SECTION ───────────────
const header = document.getElementById('site-header');
const sections = ['hero','experience','tech-stack','systems','activity'];
const navLinks = document.querySelectorAll('.nav-links a');
let scrollQueued = false;
function updateScrollUI() {
  header.classList.toggle('scrolled', window.scrollY > 20);
  const y = window.scrollY + 120;
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (!el || y < el.offsetTop || y >= el.offsetTop + el.offsetHeight) return;
    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
  });
  scrollQueued = false;
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(updateScrollUI);
  }
}, { passive: true });
updateScrollUI();

// ── MOBILE MENU ────────────────────────────
const mobileBtn  = document.getElementById('mobile-toggle');
const mobileMenu = document.getElementById('mobile-menu');

mobileBtn.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  mobileBtn.setAttribute('aria-expanded', String(open));
  mobileBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
document.querySelectorAll('.mob-link').forEach(l =>
  l.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileBtn.setAttribute('aria-label', 'Open menu');
  })
);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileMenu.classList.contains('open')) {
    mobileMenu.classList.remove('open');
    mobileBtn.setAttribute('aria-expanded', 'false');
    mobileBtn.setAttribute('aria-label', 'Open menu');
    mobileBtn.focus();
  }
});

// ── WORD BY WORD MANIFESTO REVEAL ──────────
const manifesto = document.getElementById('manifesto-line');
if (manifesto) {
  const words = manifesto.textContent.trim().split(/\s+/);
  manifesto.replaceChildren(...words.flatMap((word, index) => {
    const span = document.createElement('span');
    span.className = 'manifesto-word';
    span.textContent = word;
    return index ? [document.createTextNode(' '), span] : [span];
  }));
  const wordEls = [...manifesto.querySelectorAll('.manifesto-word')];
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    wordEls.forEach(word => word.classList.add('is-lit'));
  } else {
    const manifestoObserver = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      wordEls.forEach((word, index) => {
        window.setTimeout(() => word.classList.add('is-lit'), index * 85);
      });
      manifestoObserver.disconnect();
    }, { threshold: .5 });
    manifestoObserver.observe(manifesto);
  }
}

// ── INTERACTIVE SYSTEMS SHOWCASE ────────────
const systemExamples = {
  operations: {
    title: 'Your data is everywhere. Decisions are late.',
    description: 'Sales, support and operations tell different stories. I connect the sources, make definitions consistent and surface the signals teams can act on.',
    input: 'Fragmented operational data',
    system: 'Trusted pipelines and shared metrics',
    output: 'A clear view of what needs attention'
  },
  vision: {
    title: 'Important details hide inside images.',
    description: 'I design computer vision workflows that turn visual evidence into structured information people can review and use.',
    input: 'Images, video or scanned documents',
    system: 'Vision models with human review',
    output: 'Searchable findings and faster inspection'
  },
  knowledge: {
    title: 'The answer exists. Finding it takes too long.',
    description: 'I organize the right context around an AI system, connect it to trusted sources and make its answers traceable.',
    input: 'Documents, policies and product data',
    system: 'Retrieval, context and evaluation',
    output: 'Useful answers grounded in your sources'
  }
};
const systemTabs = [...document.querySelectorAll('.system-tab')];
const systemPanel = document.getElementById('system-panel');
function selectSystem(tab) {
  const example = systemExamples[tab.dataset.system];
  if (!example || !systemPanel) return;
  systemTabs.forEach(item => {
    const selected = item === tab;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  systemPanel.setAttribute('aria-labelledby', tab.id);
  document.getElementById('system-title').textContent = example.title;
  document.getElementById('system-description').textContent = example.description;
  document.getElementById('flow-input').textContent = example.input;
  document.getElementById('flow-system').textContent = example.system;
  document.getElementById('flow-output').textContent = example.output;
  systemPanel.classList.remove('is-changing');
  void systemPanel.offsetWidth;
  systemPanel.classList.add('is-changing');
}
systemTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectSystem(tab));
  tab.addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? systemTabs.length - 1 :
      (index + (event.key === 'ArrowRight' ? 1 : -1) + systemTabs.length) % systemTabs.length;
    selectSystem(systemTabs[next]);
    systemTabs[next].focus();
  });
});

// ── CONTACT FORM ──────────────────────────
const contactForm = document.getElementById('contact-form');
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const subject = 'Portfolio inquiry';
  const body = [
    `Name: ${formData.get('name')}`,
    `Email: ${formData.get('email')}`,
    '',
    formData.get('message')
  ].join('\n');

  window.location.href = `mailto:fabrilennart@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// ── REVEAL ON SCROLL ───────────────────────
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// ── LANGUAGE BARS ──────────────────────────
const langObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.width = (parseFloat(e.target.dataset.w) * 100) + '%';
      langObs.unobserve(e.target);
    }
  });
}, { threshold: 0.3 });
document.querySelectorAll('.lang-fill').forEach(f => langObs.observe(f));
