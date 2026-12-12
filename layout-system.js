/* Responsive presentation only: all original lesson text remains in the DOM. */
(() => {
  const outcomes = [...document.querySelectorAll('.layout-outcomes, .layout-context')];
  const narrow = window.matchMedia('(max-width: 700px)');
  const setDefault = () => outcomes.forEach(panel => { panel.open = !narrow.matches; });
  setDefault();
  narrow.addEventListener('change', setDefault);
  // Keep the current subject/system visible within its own horizontal strip;
  // never scroll the document or override a section anchor.
  const revealCurrent = () => {
    document.querySelectorAll('.subject-switch, .product-navigation').forEach(strip => {
      const current = strip.querySelector('a[aria-current="page"]');
      if (current && strip.scrollWidth > strip.clientWidth) {
        strip.scrollLeft = Math.max(0, current.offsetLeft - strip.offsetLeft - 12);
      }
    });
  };
  revealCurrent();
  narrow.addEventListener('change', revealCurrent);
  let printState = [];
  window.addEventListener('beforeprint', () => {
    printState = [...document.querySelectorAll('.layout-outcomes, .layout-context, .layout-footer-note')]
      .map(panel => [panel, panel.open]);
    printState.forEach(([panel]) => { panel.open = true; });
  });
  window.addEventListener('afterprint', () => {
    printState.forEach(([panel, wasOpen]) => { panel.open = wasOpen; });
  });
})();
