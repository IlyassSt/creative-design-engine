// Meridian — loaded in <head> (classic script) so ?still=1 and the motion preference
// are applied before first paint; DOM work waits for DOMContentLoaded.
(function () {
  'use strict';

  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var still = params.get('still') === '1';
  if (still) root.classList.add('still');

  // One source of truth for motion: the in-page toggle wins, otherwise the OS setting.
  var KEY = 'meridian-motion';
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stored = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    stored = null;
  }
  function motionMode() {
    if (stored === 'reduce' || stored === 'full') return stored;
    return mq.matches ? 'reduce' : 'full';
  }
  root.dataset.motion = motionMode();

  // Native scroll-driven animation when available; ?fallback=1 forces the JS path for testing.
  var sda = window.CSS && CSS.supports('animation-timeline: view()') && params.get('fallback') !== '1';
  if (!sda) root.classList.add('no-sda');

  var PRICES = { steel: 7850, titanium: 8400, gold: 21900 };
  var SERIES = {
    steel: { left: 37, of: 120 },
    titanium: { left: 14, of: 40 },
    gold: { left: 6, of: 20 },
  };
  var NAMES = {
    nocturne: 'Nocturne',
    ardoise: 'Ardoise',
    vellum: 'Vellum',
    steel: '904L steel',
    titanium: 'Grade 5 titanium',
    gold: '18k red gold',
  };
  var DEPOSIT = 500;
  var euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

  function init() {
    initExplodedFallback();
    initMotionToggle();
    initOrder();
  }

  // Fallback for browsers without animation-timeline: drive --p from scroll, one rAF per scroll event.
  var scene,
    stage,
    view,
    track,
    ticking = false;
  function updateScene() {
    ticking = false;
    if (!scene) return;
    // Large screens pin the whole stage; phones pin only the diagram inside its track.
    var pin = getComputedStyle(stage).position === 'sticky' ? scene : view && getComputedStyle(view).position === 'sticky' ? track : null;
    if (root.dataset.motion !== 'full' || still || !pin) {
      scene.style.removeProperty('--p');
      return;
    }
    var r = pin.getBoundingClientRect();
    // The phone track completes at 80% (as the CSS range does) so the finished diagram holds before release.
    var range = (r.height - window.innerHeight) * (pin === track ? 0.8 : 1);
    var p = range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 1;
    scene.style.setProperty('--p', p.toFixed(4));
  }
  function requestScene() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScene);
    }
  }
  function initExplodedFallback() {
    scene = document.querySelector('.x-scene');
    stage = document.querySelector('.x-stage');
    view = document.querySelector('.x-view');
    track = document.querySelector('.x-track');
    if (!scene || !stage || sda) return;
    window.addEventListener('scroll', requestScene, { passive: true });
    window.addEventListener('resize', requestScene, { passive: true });
    updateScene();
  }

  function initMotionToggle() {
    var btn = document.querySelector('.motion-toggle');
    if (!btn) return;
    function sync() {
      btn.setAttribute('aria-pressed', String(root.dataset.motion === 'reduce'));
    }
    btn.addEventListener('click', function () {
      stored = root.dataset.motion === 'reduce' ? 'full' : 'reduce';
      try {
        localStorage.setItem(KEY, stored);
      } catch {
        /* private mode: the choice lasts for this page view */
      }
      root.dataset.motion = stored;
      sync();
      if (!sda) updateScene();
    });
    mq.addEventListener('change', function () {
      if (!stored) {
        root.dataset.motion = motionMode();
        sync();
        if (!sda) updateScene();
      }
    });
    sync();
  }

  function initOrder() {
    var form = document.getElementById('order');
    if (!form) return;
    var qty = document.getElementById('qty');
    var total = document.getElementById('total');
    var ctaPrice = document.getElementById('cta-price');
    var deposit = document.getElementById('deposit');
    var summary = document.getElementById('summary');
    var avail = document.getElementById('avail');
    var status = document.getElementById('order-status');

    function choice(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : null;
    }
    function quantity() {
      var n = parseInt(qty.value, 10);
      if (isNaN(n)) n = 1;
      return Math.min(2, Math.max(1, n));
    }
    function render() {
      var dial = choice('dial');
      var metal = choice('case');
      var n = quantity();
      var series = SERIES[metal];
      // Every watch on the page takes the chosen dial and case together.
      root.dataset.dial = dial;
      root.dataset.case = metal;
      total.textContent = euro.format(PRICES[metal] * n);
      ctaPrice.textContent = euro.format(PRICES[metal] * n);
      deposit.textContent = euro.format(DEPOSIT * n);
      summary.textContent = NAMES[dial] + ', ' + NAMES[metal] + (n > 1 ? ' × ' + n : '');
      avail.innerHTML = '<span class="num">' + series.left + '</span> of ' + series.of + ' left for autumn 2027';
      status.textContent = '';
    }

    form.addEventListener('change', function (e) {
      if (e.target === qty) qty.value = quantity();
      render();
    });
    form.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        qty.value = Math.min(2, Math.max(1, quantity() + Number(btn.dataset.step)));
        render();
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var metal = choice('case');
      var n = quantity();
      var first = SERIES[metal].of - SERIES[metal].left + 1;
      var numbers = n > 1 ? 'Nos ' + first + ' and ' + (first + 1) : 'No ' + first;
      status.textContent =
        'Held for 48 hours: ' + numbers + ' of ' + SERIES[metal].of + ', ' + summary.textContent + ', ' + euro.format(PRICES[metal] * n) + '. Demo only — nothing was charged.';
    });
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
