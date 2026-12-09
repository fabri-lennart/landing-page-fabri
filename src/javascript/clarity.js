(() => {
  // Track only the published portfolio. Local previews and file:// stay private.
  if (window.location.protocol !== 'https:' ||
      window.location.hostname !== 'fabri-lennart.github.io' ||
      typeof window.clarity === 'function') return;

  window.clarity = function () {
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.clarity.ms/tag/vjuo3dwytd';
  document.head.appendChild(script);
})();
