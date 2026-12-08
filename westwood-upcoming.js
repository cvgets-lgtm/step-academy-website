(() => {
  const testDayStarts = Date.parse('2026-12-13T00:00:00+05:00');
  const testDayEnds = Date.parse('2026-12-14T00:00:00+05:00');
  const windows = document.querySelectorAll('[data-whiz-window]');
  const registration = document.querySelectorAll('[data-whiz-registration]');
  const testDay = document.querySelectorAll('[data-whiz-test-day]');
  const clock = document.querySelector('[data-whiz-clock]');
  const value = clock?.querySelector('[data-whiz-clock-value]');
  const toggle = clock?.querySelector('[data-whiz-clock-toggle]');
  let clockHidden = false;
  let timer;
  const unit = (number, word) => number + ' ' + word + (number === 1 ? '' : 's');
  const update = () => {
    window.clearTimeout(timer);
    const now = Date.now();
    windows.forEach(node => { node.hidden = now >= testDayEnds; });
    registration.forEach(node => { node.hidden = now >= testDayStarts; });
    testDay.forEach(node => { node.hidden = now < testDayStarts || now >= testDayEnds; });
    if (clock && value && toggle) {
      clock.hidden = now >= testDayStarts;
      value.hidden = clockHidden;
      toggle.textContent = clockHidden ? 'Show countdown' : 'Hide countdown';
      if (!clock.hidden && !clockHidden) {
        const minutes = Math.ceil((testDayStarts - now) / 60000);
        const days = Math.floor(minutes / 1440);
        const hours = Math.floor(minutes / 60) % 24;
        value.textContent = [days ? unit(days, 'day') : '', days || hours ? unit(hours, 'hour') : '', unit(minutes % 60, 'minute')].filter(Boolean).join(' ');
      }
    }
    if (now < testDayEnds && !document.hidden) {
      const wake = now < testDayStarts && clock && !clockHidden
        ? 60000 - (now % 60000)
        : (now < testDayStarts ? testDayStarts : testDayEnds) - now;
      timer = window.setTimeout(update, Math.min(wake + 20, 2147483647));
    }
  };
  toggle?.addEventListener('click', () => { clockHidden = !clockHidden; update(); });
  update();
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
})();
