/* Rivergate Water — Network Operations (simulated).
   Classic script. Seeded PRNG drives a 4 s telemetry tick; ?still=1 freezes the
   snapshot, reduced motion keeps updates but drops the 200 ms value flash. */
(function () {
  'use strict';

  var STILL = new URLSearchParams(location.search).get('still') === '1';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TICK_MS = 4000;
  var SVGNS = 'http://www.w3.org/2000/svg';

  function mulberry32(seed) {
    var a = seed;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rand = mulberry32(20261218);

  function $(id) {
    return document.getElementById(id);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fix(v, d) {
    return v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /* ---------- Simulated clock ---------- */
  var now = new Date(2026, 11, 18, 14, 32, 8);
  function hms(d) {
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function hm(d) {
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function minutesAgo(m) {
    return new Date(now.getTime() - m * 60000);
  }

  /* ---------- Severity vocabulary ---------- */
  var SEV = {
    critical: { rank: 3, label: 'Critical' },
    warning: { rank: 2, label: 'Warning' },
    advisory: { rank: 1, label: 'Advisory' },
    ok: { rank: 0, label: 'Normal' },
  };

  function sevIcon(sev) {
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'sev-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var use = document.createElementNS(SVGNS, 'use');
    use.setAttribute('href', '#sev-' + sev);
    svg.appendChild(use);
    return svg;
  }
  function sevBadge(sev, label) {
    var s = el('span', 'sev sev-' + sev);
    s.appendChild(sevIcon(sev));
    s.appendChild(document.createTextNode(label || SEV[sev].label));
    return s;
  }

  function flash(node) {
    if (STILL || reduceMotion.matches || !node) return;
    node.classList.remove('is-changed');
    void node.offsetWidth;
    node.classList.add('is-changed');
  }
  document.addEventListener('animationend', function (e) {
    if (e.target.classList) e.target.classList.remove('is-changed');
  });

  var politeRegion = $('announce-polite');
  var criticalRegion = $('announce-critical');
  function announce(msg, critical) {
    var region = critical ? criticalRegion : politeRegion;
    region.textContent = '';
    window.setTimeout(function () {
      region.textContent = msg;
    }, 60);
  }

  /* ---------- Data ---------- */
  var alarms = [
    { id: 'ALM-2291', sev: 'critical', title: 'Pressure below minimum', where: 'Eastfield DMA 14', reading: '1.2 bar', limit: 'min 2.0 bar', at: minutesAgo(11) },
    { id: 'ALM-2288', sev: 'warning', title: 'Pump vibration high', where: 'Crane Hill Booster · PS-02', reading: '7.4 mm/s', limit: 'limit 7.1', at: minutesAgo(23) },
    { id: 'ALM-2285', sev: 'warning', title: 'Reservoir level below band', where: 'Ashby Tank', reading: '57.9 %', limit: 'band 60–90', at: minutesAgo(40) },
    { id: 'ALM-2279', sev: 'advisory', title: 'Telemetry latency', where: 'Quarry Lane RTU', reading: '46 s', limit: 'expected 4 s', at: minutesAgo(62) },
    {
      id: 'ALM-2270',
      sev: 'advisory',
      title: 'Chlorine residual low-normal',
      where: 'Hollins WTW outlet',
      reading: '0.42 mg/L',
      limit: 'target 0.5',
      at: minutesAgo(94),
      ack: { by: 'J. Okafor', at: minutesAgo(81) },
    },
  ];

  /* New events the simulation injects on specific ticks (deterministic). */
  var incoming = {
    4: { id: 'ALM-2294', sev: 'warning', title: 'Pressure transient', where: 'Northgate DMA 3', reading: '+1.9 bar', limit: 'surge 1.5', at: null },
    9: { id: 'ALM-2297', sev: 'critical', title: 'Main burst suspected', where: 'Millbrook Rd, 300 mm main', reading: '+38 % flow', limit: 'night line', at: null },
  };

  var stations = [
    { id: 'PS-01', name: 'Hollins Intake', status: 'ok', flow: 612.4, pressure: 6.8, power: 418, updated: 4 },
    { id: 'PS-02', name: 'Crane Hill Booster', status: 'warning', note: 'Vibration 7.4 mm/s', flow: 188.0, pressure: 3.1, power: 142, updated: 4 },
    { id: 'PS-03', name: 'Eastfield Booster', status: 'critical', note: 'Tripped · motor overload', flow: 0, pressure: 1.2, power: 0, updated: 8 },
    { id: 'PS-04', name: 'Ashby Lift', status: 'ok', flow: 244.7, pressure: 4.6, power: 171, updated: 4 },
    { id: 'PS-05', name: 'Millbrook Transfer', status: 'advisory', note: 'Maintenance window 16:00', flow: 301.2, pressure: 5.2, power: 209, updated: 4 },
    { id: 'PS-06', name: 'Quarry Lane', status: 'advisory', note: 'Telemetry 46 s late', flow: 97.5, pressure: 3.9, power: 64, updated: 46 },
    { id: 'PS-07', name: 'Northgate Booster', status: 'ok', flow: 156.3, pressure: 4.4, power: 118, updated: 4 },
    { id: 'PS-08', name: 'Saltmarsh Lift', status: 'ok', flow: 72.8, pressure: 2.9, power: 51, updated: 4 },
  ];

  var crews = [
    { id: 'C-04', name: 'Mains repair', lead: 'R. Haddad', state: 'dispatched', where: 'Eastfield DMA 14', eta: 12, alarm: 'ALM-2291' },
    { id: 'C-07', name: 'Mechanical', lead: 'S. Mensah', state: 'onsite', where: 'Crane Hill Booster', since: '13:48', alarm: 'ALM-2288' },
    { id: 'C-02', name: 'Leak detection', lead: 'A. Byrne', state: 'dispatched', where: 'Ashby Tank inlet', eta: 26, alarm: 'ALM-2285' },
    { id: 'C-09', name: 'Electrical', lead: 'T. Novak', state: 'available', where: 'Depot North' },
    { id: 'C-11', name: 'Mains repair', lead: 'K. Osei', state: 'available', where: 'Depot South' },
    { id: 'C-05', name: 'Meters & valves', lead: 'L. Ferreira', state: 'break', where: 'Depot South', until: '15:00' },
  ];

  /* Reservoirs: 25 hourly readings generated once from the seed. */
  function series(start, end, swing, phase) {
    var out = [];
    for (var i = 0; i <= 24; i++) {
      var t = i / 24;
      var diurnal = Math.sin((i + phase) * ((Math.PI * 2) / 24)) * swing;
      var noise = (rand() - 0.5) * 1.4;
      out.push(start + (end - start) * t + diurnal + noise);
    }
    return out;
  }
  var reservoirs = [
    { id: 'hollins', name: 'Hollins', capacity: '18.4 ML', band: [62, 92], low: 50, high: 96, data: series(78, 74.2, 6, 3) },
    { id: 'crane', name: 'Crane Hill', capacity: '6.2 ML', band: [60, 90], low: 50, high: 95, data: series(71, 66.5, 8, 5) },
    { id: 'ashby', name: 'Ashby Tank', capacity: '3.1 ML', band: [60, 90], low: 50, high: 95, data: series(74, 57.9, 3, 2) },
  ];
  reservoirs.forEach(function (r) {
    r.data[24] = r.id === 'hollins' ? 74.2 : r.id === 'crane' ? 66.5 : 57.9;
  });
  var activeRes = 0;

  /* ---------- State bar + KPIs ---------- */
  function activeAlarms() {
    return alarms.filter(function (a) {
      return !a.ack;
    });
  }

  function renderState() {
    var act = activeAlarms();
    var counts = { critical: 0, warning: 0, advisory: 0 };
    act.forEach(function (a) {
      counts[a.sev]++;
    });
    var okStations = stations.filter(function (s) {
      return s.status === 'ok';
    }).length;

    var list = $('state-counts');
    list.textContent = '';
    ['critical', 'warning', 'advisory'].forEach(function (sev) {
      var li = el('li');
      if (!counts[sev]) li.className = 'zero';
      li.appendChild(sevIcon(sev)).setAttribute('class', 'sev-icon sev-' + sev);
      var strong = el('strong', null, String(counts[sev]));
      li.appendChild(strong);
      li.appendChild(document.createTextNode(' ' + SEV[sev].label.toLowerCase()));
      list.appendChild(li);
    });
    var okLi = el('li');
    okLi.appendChild(sevIcon('ok')).setAttribute('class', 'sev-icon sev-ok');
    okLi.appendChild(el('strong', null, okStations + ' of ' + stations.length));
    okLi.appendChild(document.createTextNode(' stations normal'));
    list.appendChild(okLi);

    var kpiN = $('kpi-alarms');
    if (kpiN.textContent !== String(act.length)) {
      kpiN.textContent = String(act.length);
      flash(kpiN);
    }
    var delta = $('kpi-alarms-delta');
    delta.textContent = '';
    if (counts.critical) {
      delta.appendChild(sevBadge('critical', counts.critical + ' critical'));
    } else {
      delta.textContent = 'No critical alarms';
    }
    kpiN.closest('.kpi').classList.toggle('has-critical', counts.critical > 0);

    $('alarms-meta').textContent = act.length + ' open · ' + (alarms.length - act.length) + ' acknowledged';
  }

  function renderCrewKpi() {
    var c = { dispatched: 0, onsite: 0, available: 0 };
    crews.forEach(function (x) {
      if (c[x.state] != null) c[x.state]++;
    });
    $('kpi-crews-delta').textContent = c.available + ' available · ' + (c.dispatched + c.onsite) + ' committed';
    $('crews-meta').textContent = c.dispatched + ' dispatched · ' + c.onsite + ' on site · ' + c.available + ' available';
  }

  /* ---------- Alarms ---------- */
  function sortAlarms() {
    alarms.sort(function (a, b) {
      if (!a.ack !== !b.ack) return a.ack ? 1 : -1;
      if (SEV[b.sev].rank !== SEV[a.sev].rank) return SEV[b.sev].rank - SEV[a.sev].rank;
      return b.at - a.at;
    });
  }

  function renderAlarms() {
    sortAlarms();
    var list = $('alarm-list');
    var focusedId = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.ack : null;
    list.textContent = '';
    alarms.forEach(function (a) {
      var li = el('li', 'alarm-' + a.sev + (a.ack ? ' is-acked' : ''));
      var body = el('div');
      var top = el('p', 'alarm-top');
      top.appendChild(sevBadge(a.sev));
      top.appendChild(el('span', 'alarm-id mono', a.id));
      var t = el('time', 'alarm-time mono', hm(a.at));
      t.setAttribute('datetime', a.at.toISOString());
      top.appendChild(t);
      body.appendChild(top);
      body.appendChild(el('p', 'alarm-title', a.title));
      var detail = el('p', 'alarm-detail');
      detail.appendChild(el('span', 'reading', a.reading));
      detail.appendChild(document.createTextNode(' (' + a.limit + ') · ' + a.where));
      body.appendChild(detail);
      li.appendChild(body);

      if (a.ack) {
        li.appendChild(el('p', 'alarm-acked', 'Acknowledged ' + hm(a.ack.at) + ' · ' + a.ack.by));
      } else {
        var btn = el('button', 'btn alarm-action', 'Acknowledge');
        btn.type = 'button';
        btn.dataset.ack = a.id;
        btn.setAttribute('aria-label', 'Acknowledge ' + SEV[a.sev].label.toLowerCase() + ' alarm ' + a.id + ', ' + a.title + ', ' + a.where);
        li.appendChild(btn);
      }
      list.appendChild(li);
    });
    if (focusedId) {
      var again = list.querySelector('[data-ack="' + focusedId + '"]');
      if (again) again.focus();
    }
  }

  $('alarm-list').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-ack]');
    if (!btn) return;
    var a = alarms.find(function (x) {
      return x.id === btn.dataset.ack;
    });
    if (!a) return;
    a.ack = { by: 'M. Lindqvist', at: new Date(now) };
    var idx = Array.prototype.indexOf.call(btn.closest('ol').children, btn.closest('li'));
    renderAlarms();
    renderState();
    announce('Alarm ' + a.id + ' acknowledged.', false);
    // Keep the keyboard user in the list: focus the next open alarm's button.
    var next = $('alarm-list').querySelectorAll('button[data-ack]');
    var target = next[Math.min(idx, next.length - 1)];
    if (target) target.focus();
    else $('alarms').focus();
  });

  /* ---------- Pump table ---------- */
  var sortState = { key: 'status', dir: 'descending' };
  var rowRefs = {};

  function buildPumpRows() {
    var tbody = $('pump-rows');
    stations.forEach(function (s) {
      var tr = el('tr', 'row-' + s.status);
      var th = el('th');
      th.scope = 'row';
      th.appendChild(el('span', 'station-name', s.name));
      th.appendChild(el('span', 'station-id mono', s.id));
      if (s.note) th.appendChild(el('span', 'station-note', s.note));
      tr.appendChild(th);
      var tdS = el('td');
      tdS.appendChild(sevBadge(s.status));
      tr.appendChild(tdS);
      var refs = { tr: tr };
      ['flow', 'pressure', 'power', 'updated'].forEach(function (k) {
        var td = el('td', 'n');
        var span = el('span', 'num');
        td.appendChild(span);
        tr.appendChild(td);
        refs[k] = span;
        refs[k + 'Cell'] = td;
      });
      rowRefs[s.id] = refs;
      tbody.appendChild(tr);
      paintStation(s, false);
    });
  }

  function paintStation(s, changed) {
    var r = rowRefs[s.id];
    var vals = { flow: fix(s.flow, 1), pressure: fix(s.pressure, 2), power: fix(s.power, 0), updated: s.updated + ' s ago' };
    Object.keys(vals).forEach(function (k) {
      if (r[k].textContent !== vals[k]) {
        r[k].textContent = vals[k];
        if (changed && changed.indexOf(k) !== -1) flash(r[k]);
      }
    });
    r.updatedCell.classList.toggle('stale', s.updated > 20);
  }

  function sortPumps() {
    var k = sortState.key;
    var mult = sortState.dir === 'ascending' ? 1 : -1;
    var sorted = stations.slice().sort(function (a, b) {
      var va = k === 'status' ? SEV[a.status].rank : a[k];
      var vb = k === 'status' ? SEV[b.status].rank : b[k];
      if (typeof va === 'string') return va.localeCompare(vb) * mult;
      if (va === vb) return a.name.localeCompare(b.name);
      return (va - vb) * mult;
    });
    var tbody = $('pump-rows');
    sorted.forEach(function (s) {
      tbody.appendChild(rowRefs[s.id].tr);
    });
    document.querySelectorAll('.pumps thead th').forEach(function (th) {
      th.setAttribute('aria-sort', th.dataset.key === k ? sortState.dir : 'none');
    });
  }

  document.querySelector('.pumps thead').addEventListener('click', function (e) {
    var btn = e.target.closest('button.sort');
    if (!btn) return;
    var key = btn.closest('th').dataset.key;
    if (sortState.key === key) {
      sortState.dir = sortState.dir === 'ascending' ? 'descending' : 'ascending';
    } else {
      sortState.key = key;
      sortState.dir = key === 'name' ? 'ascending' : 'descending';
    }
    sortPumps();
    announce('Pump stations sorted by ' + btn.textContent + ', ' + sortState.dir + '.', false);
  });

  /* ---------- Crews ---------- */
  var STATE_LABEL = { dispatched: 'Dispatched', onsite: 'On site', available: 'Available', break: 'On break' };

  function renderCrews() {
    var list = $('crew-list');
    var focusedCrew = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.crew : null;
    list.textContent = '';
    var unassigned = activeAlarms().filter(function (a) {
      return !crews.some(function (c) {
        return c.alarm === a.id;
      });
    });
    sortAlarmsCopy(unassigned);
    crews.forEach(function (c) {
      var li = el('li');
      var body = el('div');
      var top = el('p', 'crew-top');
      top.appendChild(el('span', 'crew-id mono', c.id));
      top.appendChild(el('span', 'crew-name', c.name));
      body.appendChild(top);
      var where = el('p', 'crew-where');
      if (c.state === 'dispatched') {
        where.appendChild(document.createTextNode('To '));
        where.appendChild(el('strong', null, c.where));
        where.appendChild(document.createTextNode(' · ETA ' + c.eta + ' min · ' + c.lead));
      } else if (c.state === 'onsite') {
        where.appendChild(el('strong', null, c.where));
        where.appendChild(document.createTextNode(' · since ' + c.since + ' · ' + c.lead));
      } else if (c.state === 'available') {
        where.textContent = c.where + ' · ' + c.lead;
      } else {
        where.textContent = c.where + ' · back ' + c.until + ' · ' + c.lead;
      }
      body.appendChild(where);
      li.appendChild(body);
      li.appendChild(el('span', 'crew-state state-' + c.state, STATE_LABEL[c.state]));
      if (c.state === 'available' && unassigned.length) {
        var target = unassigned.shift();
        var btn = el('button', 'btn', 'Assign to ' + target.id);
        btn.type = 'button';
        btn.dataset.crew = c.id;
        btn.dataset.alarm = target.id;
        btn.setAttribute('aria-label', 'Assign crew ' + c.id + ' to ' + SEV[target.sev].label.toLowerCase() + ' alarm ' + target.id + ', ' + target.where);
        li.appendChild(btn);
      }
      list.appendChild(li);
    });
    if (focusedCrew) {
      var again = list.querySelector('[data-crew="' + focusedCrew + '"]');
      if (again) again.focus();
    }
    renderCrewKpi();
  }

  function sortAlarmsCopy(arr) {
    arr.sort(function (a, b) {
      return SEV[b.sev].rank - SEV[a.sev].rank || b.at - a.at;
    });
  }

  $('crew-list').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-crew]');
    if (!btn) return;
    var c = crews.find(function (x) {
      return x.id === btn.dataset.crew;
    });
    var a = alarms.find(function (x) {
      return x.id === btn.dataset.alarm;
    });
    if (!c || !a) return;
    c.state = 'dispatched';
    c.alarm = a.id;
    c.where = a.where.split(' · ')[0];
    c.eta = 9 + Math.round(rand() * 20);
    renderCrews();
    announce('Crew ' + c.id + ' dispatched to ' + c.where + ', ETA ' + c.eta + ' minutes.', false);
    $('crews').focus();
  });

  /* ---------- Reservoir chart ---------- */
  function renderPicker() {
    var g = $('res-picker');
    reservoirs.forEach(function (r, i) {
      var b = el('button', null, r.name);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(i === activeRes));
      b.addEventListener('click', function () {
        activeRes = i;
        g.querySelectorAll('button').forEach(function (x, j) {
          x.setAttribute('aria-pressed', String(j === i));
        });
        renderChart();
      });
      g.appendChild(b);
    });
  }

  function svg(tag, attrs, text) {
    var n = document.createElementNS(SVGNS, tag);
    Object.keys(attrs).forEach(function (k) {
      n.setAttribute(k, attrs[k]);
    });
    if (text != null) n.textContent = text;
    return n;
  }

  function bandState(v, r) {
    if (v <= r.low) return 'critical';
    if (v < r.band[0] || v > r.band[1]) return 'warning';
    return 'ok';
  }

  function renderChart() {
    var r = reservoirs[activeRes];
    var host = $('res-plot');
    var W = Math.max(280, host.clientWidth || 600);
    var H = host.clientHeight || 232;
    var m = { t: 10, r: W < 480 ? 44 : 128, b: 24, l: 34 };
    var iw = W - m.l - m.r;
    var ih = H - m.t - m.b;
    var yMin = 40;
    var yMax = 100;
    function x(i) {
      return m.l + (i / 24) * iw;
    }
    function y(v) {
      return m.t + (1 - (v - yMin) / (yMax - yMin)) * ih;
    }

    var root = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': 'res-svg-title res-svg-desc' });
    root.appendChild(svg('title', { id: 'res-svg-title' }, r.name + ' reservoir level over the last 24 hours'));
    root.appendChild(svg('desc', { id: 'res-svg-desc' }, 'Line chart, percent of usable capacity. Summary follows below the chart.'));

    // Operating band
    root.appendChild(svg('rect', { x: m.l, y: y(r.band[1]), width: iw, height: y(r.band[0]) - y(r.band[1]), fill: 'var(--band)' }));

    // Gridlines + y ticks
    for (var v = yMin; v <= yMax; v += 10) {
      root.appendChild(svg('line', { x1: m.l, x2: m.l + iw, y1: y(v), y2: y(v), stroke: v === yMin ? '#97a0a8' : '#e0e4e8', 'stroke-width': 1, 'shape-rendering': 'crispEdges' }));
      root.appendChild(svg('text', { x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'tick' }, String(v)));
    }
    // x ticks every 4 h
    var start = new Date(now.getTime() - 24 * 3600000);
    start.setMinutes(0, 0, 0);
    for (var i = 0; i <= 24; i += W < 480 ? 6 : 4) {
      var d = new Date(start.getTime() + i * 3600000);
      root.appendChild(svg('line', { x1: x(i), x2: x(i), y1: m.t + ih, y2: m.t + ih + 4, stroke: '#97a0a8', 'shape-rendering': 'crispEdges' }));
      root.appendChild(
        svg('text', { x: x(i), y: H - 6, 'text-anchor': i === 0 ? 'start' : i === 24 ? 'end' : 'middle', class: 'tick' }, i === 24 ? 'Now' : pad(d.getHours()) + ':00'),
      );
    }

    // Alarm thresholds: dashed lines, labelled directly
    [
      [r.high, 'High alarm ' + r.high],
      [r.low, 'Low alarm ' + r.low],
    ].forEach(function (th) {
      root.appendChild(
        svg('line', {
          x1: m.l,
          x2: m.l + iw,
          y1: y(th[0]),
          y2: y(th[0]),
          stroke: 'var(--critical)',
          'stroke-width': 1,
          'stroke-dasharray': '5 3',
          'shape-rendering': 'crispEdges',
        }),
      );
      if (W >= 480) root.appendChild(svg('text', { x: m.l + iw + 8, y: y(th[0]) + 4, class: 'label label-crit' }, th[1] + '%'));
    });
    if (W >= 480) {
      root.appendChild(svg('text', { x: m.l + iw + 8, y: y(r.band[1]) + 12, class: 'label' }, 'Operating band'));
      root.appendChild(svg('text', { x: m.l + iw + 8, y: y(r.band[1]) + 26, class: 'tick' }, r.band[0] + '–' + r.band[1] + '%'));
    }

    // Series
    var dLine = r.data
      .map(function (val, j) {
        return (j ? 'L' : 'M') + x(j).toFixed(1) + ' ' + y(val).toFixed(1);
      })
      .join(' ');
    root.appendChild(svg('path', { d: dLine, fill: 'none', stroke: 'var(--series)', 'stroke-width': 2, 'stroke-linejoin': 'round' }));

    var last = r.data[24];
    var st = bandState(last, r);
    root.appendChild(svg('circle', { cx: x(24), cy: y(last), r: 4, fill: 'var(--panel)', stroke: 'var(--series)', 'stroke-width': 2 }));
    root.appendChild(svg('text', { x: x(24) + 8, y: y(last) + (Math.abs(y(last) - y(r.band[1]) - 12) < 14 ? 16 : 4), class: 'label label-series' }, fix(last, 1) + '%'));

    host.textContent = '';
    host.appendChild(root);

    // Readout + summary + data table
    var lo = Math.min.apply(null, r.data);
    var hi = Math.max.apply(null, r.data);
    var change = last - r.data[18];
    var readout = $('res-readout');
    readout.textContent = '';
    var big = el('p', 'big');
    var bigNum = el('span', 'num', fix(last, 1));
    big.appendChild(bigNum);
    big.appendChild(el('span', 'unit', ' % of ' + r.capacity));
    readout.appendChild(big);
    readout.appendChild(sevBadge(st, st === 'ok' ? 'Within band' : st === 'warning' ? 'Outside band' : 'Below low alarm'));
    readout.appendChild(el('p', 'readout-meta', (change >= 0 ? '▲ +' : '▼ −') + fix(Math.abs(change), 1) + ' pt in 6 h · 24 h range ' + fix(lo, 1) + '–' + fix(hi, 1) + '%'));

    $('res-summary').textContent =
      r.name +
      ' is at ' +
      fix(last, 1) +
      '% of usable capacity, ' +
      (st === 'ok' ? 'inside' : 'outside') +
      ' its operating band of ' +
      r.band[0] +
      '–' +
      r.band[1] +
      '%. Over 24 hours it ranged from ' +
      fix(lo, 1) +
      '% to ' +
      fix(hi, 1) +
      '% and ' +
      (change >= 0 ? 'rose ' : 'fell ') +
      fix(Math.abs(change), 1) +
      ' points in the last 6 hours. Alarms trigger at ' +
      r.low +
      '% and ' +
      r.high +
      '%.';

    $('res-table-caption').textContent = r.name + ' hourly level, oldest first';
    var tb = $('res-table');
    tb.textContent = '';
    r.data.forEach(function (val, j) {
      var tr = el('tr');
      var d = new Date(start.getTime() + j * 3600000);
      tr.appendChild(el('td', 'mono', j === 24 ? hm(now) : pad(d.getHours()) + ':00'));
      tr.appendChild(el('td', 'n', fix(val, 1)));
      var s = bandState(val, r);
      tr.appendChild(el('td', null, s === 'ok' ? 'In band' : s === 'warning' ? 'Outside band' : 'Low alarm'));
      tb.appendChild(tr);
    });
    return bigNum;
  }

  /* ---------- Live simulation ---------- */
  var tick = 0;
  var timer = null;
  var kpi = { supply: 412.6, demand: 398.2 };

  function step() {
    tick++;
    now = new Date(now.getTime() + TICK_MS);
    $('clock').textContent = hms(now);
    $('clock').setAttribute('datetime', now.toISOString());

    // A few stations report each tick.
    stations.forEach(function (s) {
      s.updated += TICK_MS / 1000;
    });
    var picks = [0, 1, 3, 4, 6, 7].filter(function () {
      return rand() < 0.45;
    });
    picks.forEach(function (i) {
      var s = stations[i];
      s.flow = Math.max(0, s.flow * (1 + (rand() - 0.5) * 0.02));
      s.pressure = Math.max(0, s.pressure + (rand() - 0.5) * 0.08);
      s.power = Math.round(s.power * (1 + (rand() - 0.5) * 0.015));
      s.updated = Math.round(rand() * 3);
    });
    stations.forEach(function (s, i) {
      paintStation(s, picks.indexOf(i) !== -1 ? ['flow', 'pressure', 'power'] : null);
    });
    if (sortState.key !== 'status' && sortState.key !== 'name') sortPumps();

    // KPIs drift.
    kpi.supply += (rand() - 0.5) * 0.8;
    kpi.demand += (rand() - 0.45) * 0.9;
    var sN = $('kpi-supply');
    var dN = $('kpi-demand');
    sN.textContent = fix(kpi.supply, 1);
    dN.textContent = fix(kpi.demand, 1);
    flash(sN);
    flash(dN);

    // Reservoir: nudge the current reading.
    reservoirs.forEach(function (r) {
      r.data[24] += r.id === 'ashby' ? -0.05 : (rand() - 0.5) * 0.12;
    });
    flash(renderChart());

    // Scheduled incidents.
    var inc = incoming[tick];
    if (inc) {
      inc.at = new Date(now);
      alarms.push(inc);
      renderAlarms();
      renderState();
      renderCrews();
      var msg = SEV[inc.sev].label + ' alarm ' + inc.id + ': ' + inc.title + ', ' + inc.where + ', ' + inc.reading + '.';
      announce(msg, inc.sev === 'critical');
    }
  }

  function start() {
    if (timer) return;
    timer = window.setInterval(step, TICK_MS);
    document.body.classList.remove('is-paused');
    $('feed-label').textContent = 'Live';
    $('feed-toggle').textContent = 'Pause updates';
  }
  function stop(label) {
    window.clearInterval(timer);
    timer = null;
    document.body.classList.add('is-paused');
    $('feed-label').textContent = label || 'Paused';
    $('feed-toggle').textContent = 'Resume updates';
  }

  $('feed-toggle').addEventListener('click', function () {
    if (timer) {
      stop();
      announce('Live updates paused.', false);
    } else {
      start();
      announce('Live updates resumed.', false);
    }
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(renderChart, 120);
  });

  /* ---------- Boot ---------- */
  renderState();
  renderAlarms();
  buildPumpRows();
  sortPumps();
  renderCrews();
  renderPicker();
  renderChart();

  if (STILL) {
    stop('Snapshot');
    $('feed-toggle').hidden = true;
  } else {
    start();
  }
})();
