// Shared pre-order behaviour for the watch comparison pages: identical logic at every
// level, so differences between the pages are design, not functionality.
(function () {
  'use strict';
  const PRICES = { steel: 7850, titanium: 8400, gold: 21900 };
  const LEFT = { steel: [37, 120], titanium: [14, 40], gold: [6, 20] };
  const NAMES = { nocturne: 'Nocturne', ardoise: 'Ardoise', vellum: 'Vellum', steel: '904L steel', titanium: 'Grade 5 titanium', gold: '18k red gold' };
  const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const form = document.getElementById('order');
  if (!form) return;
  const qty = form.querySelector('#qty');
  const $ = (id) => document.getElementById(id);

  function update() {
    const dial = form.dial.value;
    const kase = form.case.value;
    const n = Math.min(2, Math.max(1, Number(qty.value) || 1));
    qty.value = n;
    const total = euro.format(PRICES[kase] * n);
    $('summary').textContent = `${NAMES[dial]}, ${NAMES[kase]}`;
    $('total').textContent = total;
    $('cta-price').textContent = total;
    $('avail').textContent = `${LEFT[kase][0]} of ${LEFT[kase][1]} left for autumn 2027`;
    $('deposit').textContent = euro.format(500 * n);
  }
  form.addEventListener('change', update);
  form.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (!step) return;
    qty.value = Number(qty.value) + Number(step.dataset.step);
    update();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    $('order-status').textContent = `Demo only: no reservation was made for ${$('summary').textContent} (${$('total').textContent}).`;
  });
  update();
})();
