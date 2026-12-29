(() => {
  const intro = document.querySelector('[data-hero-intro]');
  if (!intro) return;

  const video = intro.querySelector('video');
  const button = intro.querySelector('button');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let inFrame = !('IntersectionObserver' in window);
  let triedAutoSound = false;
  let playAttempt = 0;
  let pending = false;

  function canPlayHere() {
    return inFrame && !document.hidden;
  }

  function setSound(active) {
    video.muted = !active;
    video.loop = !active;
    button.textContent = active ? 'Mute intro' : 'Play intro with sound';
  }

  function interruptPlayback() {
    playAttempt++;
    pending = false;
  }

  function play(withSound, restart = false) {
    const attempt = ++playAttempt;
    pending = true;
    setSound(withSound);
    if (restart) video.currentTime = 0;

    video.play().then(() => {
      if (attempt === playAttempt) pending = false;
    }, () => {
      if (attempt !== playAttempt) return;
      pending = false;
      if (!withSound) return;

      setSound(false);
      if (canPlayHere() && !reducedMotion.matches) play(false);
    });
  }

  function syncPlayback() {
    if (!canPlayHere()) {
      interruptPlayback();
      video.pause();
      setSound(false);
      return;
    }

    if (reducedMotion.matches) {
      if (video.muted) {
        interruptPlayback();
        video.pause();
      }
      return;
    }

    if (pending || !video.paused) return;
    const withSound = !triedAutoSound;
    triedAutoSound = true;
    play(withSound);
  }

  function toggleSound() {
    triedAutoSound = true;
    if (video.muted || video.paused) {
      play(true, true);
      return;
    }

    interruptPlayback();
    setSound(false);
    syncPlayback();
  }

  video.controls = false;
  button.hidden = false;
  setSound(false);

  button.addEventListener('click', toggleSound);
  video.addEventListener('click', toggleSound);
  video.addEventListener('ended', () => {
    setSound(false);
    if (canPlayHere() && !reducedMotion.matches) play(false, true);
  });
  video.addEventListener('error', () => {
    video.controls = true;
    button.hidden = true;
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inFrame = entry.intersectionRatio >= .2;
      syncPlayback();
    }, { threshold: .2 }).observe(intro);
  }

  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);
  syncPlayback();
})();
