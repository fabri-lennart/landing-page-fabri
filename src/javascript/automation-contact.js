(() => {
  const section = document.querySelector('.automation-contact');
  const art = section?.querySelector('.contact-art');
  if (!art || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    section.toggleAttribute('data-contact-highlight', entry.intersectionRatio >= .5);
  }, { threshold: .5 });
  observer.observe(art);
})();
