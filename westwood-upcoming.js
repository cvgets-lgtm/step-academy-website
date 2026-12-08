(() => {
  const registrationEnds = Date.parse('2026-12-13T00:00:00+05:00');
  const testDayEnds = Date.parse('2026-12-14T00:00:00+05:00');
  const update = () => {
    const now = Date.now();
    document.querySelectorAll('[data-whiz-window]').forEach(node => {
      node.hidden = now >= testDayEnds;
    });
    document.querySelectorAll('[data-whiz-registration]').forEach(node => {
      node.hidden = now >= registrationEnds;
    });
    document.querySelectorAll('[data-whiz-test-day]').forEach(node => {
      node.hidden = now < registrationEnds || now >= testDayEnds;
    });
  };
  update();
  window.addEventListener('pageshow', update);
})();
