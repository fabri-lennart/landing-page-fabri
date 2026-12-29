(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  const bookingDialog = document.querySelector('#booking-dialog');
  let previousFocus = null;

  document.querySelector('#year').textContent = String(new Date().getFullYear());

  function closeMenu() {
    mobileNav.classList.remove('open');
    mobileNav.inert = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  }

  menuButton.addEventListener('click', () => {
    const open = !mobileNav.classList.contains('open');
    mobileNav.classList.toggle('open', open);
    mobileNav.inert = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  });

  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  function openBooking() {
    const openedFromMenu = mobileNav.classList.contains('open');
    previousFocus = openedFromMenu ? menuButton : document.activeElement;
    closeMenu();
    if (!bookingDialog.open) bookingDialog.showModal();
    bookingDialog.querySelector('.booking-schedule').focus();
    if (typeof window.clarity === 'function') window.clarity('event', 'booking_panel_open');
  }

  function closeBooking() {
    if (bookingDialog.open) bookingDialog.close();
  }

  document.querySelectorAll('[data-booking-open]').forEach((button) => {
    button.addEventListener('click', openBooking);
  });
  document.querySelector('[data-booking-close]').addEventListener('click', closeBooking);
  bookingDialog.addEventListener('click', (event) => {
    if (event.target === bookingDialog) closeBooking();
  });
  bookingDialog.addEventListener('close', () => {
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  });

  document.querySelector('.booking-schedule').addEventListener('click', () => {
    if (typeof window.clarity === 'function') window.clarity('event', 'booking_calendar_open');
  });

  document.querySelector('[data-cv-download]')?.addEventListener('click', () => {
    if (typeof window.clarity === 'function') window.clarity('event', 'cv_download');
  });

  document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
    link.addEventListener('click', () => {
      if (typeof window.clarity === 'function') window.clarity('event', 'contact_email_click');
    });
  });

  const film = document.querySelector('#film-dialog');
  if (film) {
    const video = film.querySelector('video');
    document.querySelectorAll('[data-film-open]').forEach((button) => {
      button.addEventListener('click', () => {
        if (!film.open) film.showModal();
        video.play().catch(() => {});
      });
    });
    film.querySelector('[data-film-close]').addEventListener('click', () => film.close());
    film.addEventListener('click', (event) => {
      if (event.target === film) film.close();
    });
    film.addEventListener('close', () => video.pause());
  }
})();
