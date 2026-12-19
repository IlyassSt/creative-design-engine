// Shared data and behaviour for the dashboard comparison pages. Same snapshot as the
// engine-guided operations dashboard (Rivergate Water, 14:32:08), rendered as neutral
// semantic markup that each comparison level styles in its own way.
(function () {
  'use strict';
  const alarms = [
    { id: 'ALM-2291', sev: 'critical', title: 'Pressure below minimum', where: 'Eastfield DMA 14', reading: '1.2 bar', limit: 'min 2.0 bar', at: '14:21' },
    { id: 'ALM-2288', sev: 'warning', title: 'Pump vibration high', where: 'Crane Hill Booster · PS-02', reading: '7.4 mm/s', limit: 'limit 7.1', at: '14:09' },
    { id: 'ALM-2285', sev: 'warning', title: 'Reservoir level below band', where: 'Ashby Tank', reading: '57.9 %', limit: 'band 60–90', at: '13:52' },
    { id: 'ALM-2279', sev: 'advisory', title: 'Telemetry latency', where: 'Quarry Lane RTU', reading: '46 s', limit: 'expected 4 s', at: '13:30' },
    {
      id: 'ALM-2270',
      sev: 'advisory',
      title: 'Chlorine residual low-normal',
      where: 'Hollins WTW outlet',
      reading: '0.42 mg/L',
      limit: 'target 0.5',
      at: '12:58',
      ack: 'J. Okafor 13:11',
    },
  ];
  const stations = [
    ['PS-01', 'Hollins Intake', 'ok', '', 612.4, 6.8, 418, 4],
    ['PS-02', 'Crane Hill Booster', 'warning', 'Vibration 7.4 mm/s', 188.0, 3.1, 142, 4],
    ['PS-03', 'Eastfield Booster', 'critical', 'Tripped · motor overload', 0, 1.2, 0, 8],
    ['PS-04', 'Ashby Lift', 'ok', '', 244.7, 4.6, 171, 4],
    ['PS-05', 'Millbrook Transfer', 'advisory', 'Maintenance window 16:00', 301.2, 5.2, 209, 4],
    ['PS-06', 'Quarry Lane', 'advisory', 'Telemetry 46 s late', 97.5, 3.9, 64, 46],
    ['PS-07', 'Northgate Booster', 'ok', '', 156.3, 4.4, 118, 4],
    ['PS-08', 'Saltmarsh Lift', 'ok', '', 72.8, 2.9, 51, 4],
  ];
  const crews = [
    ['C-04', 'Mains repair', 'R. Haddad', 'Dispatched', 'Eastfield DMA 14 · ETA 12 min'],
    ['C-07', 'Mechanical', 'S. Mensah', 'On site', 'Crane Hill Booster · since 13:48'],
    ['C-02', 'Leak detection', 'A. Byrne', 'Dispatched', 'Ashby Tank inlet · ETA 26 min'],
    ['C-09', 'Electrical', 'T. Novak', 'Available', 'Depot North'],
    ['C-11', 'Mains repair', 'K. Osei', 'Available', 'Depot South'],
    ['C-05', 'Meters & valves', 'L. Ferreira', 'On break', 'Depot South · until 15:00'],
  ];
  const hollins = [82.5, 83.2, 82.9, 83.9, 82.5, 82.2, 80.6, 80.6, 78.2, 76.7, 74.7, 73, 71.9, 71.3, 70.4, 70.2, 69.4, 70, 71.3, 72.6, 73.8, 75.3, 75.8, 77.7, 74.2];
  const LABEL = { critical: 'Critical', warning: 'Warning', advisory: 'Advisory', ok: 'Normal' };
  const fmt = (v, d) => v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const h = (tag, cls, text) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, text != null ? { textContent: text } : {});

  const list = document.getElementById('alarms');
  const status = document.getElementById('announce');
  function renderAlarms() {
    list.textContent = '';
    for (const a of alarms) {
      const li = h('li', `alarm sev-${a.sev}${a.ack ? ' is-ack' : ''}`);
      const body = h('div', 'alarm-body');
      body.append(
        h('span', `badge badge-${a.sev}`, LABEL[a.sev]),
        h('span', 'alarm-id', `${a.id} · ${a.at}`),
        h('p', 'alarm-title', a.title),
        h('p', 'alarm-meta', `${a.reading} (${a.limit}) · ${a.where}`),
      );
      li.append(body);
      if (a.ack) li.append(h('p', 'alarm-ack', `Acknowledged ${a.ack}`));
      else {
        const b = h('button', 'ack', 'Acknowledge');
        b.type = 'button';
        b.setAttribute('aria-label', `Acknowledge ${a.id}: ${a.title}`);
        b.addEventListener('click', () => {
          a.ack = 'you 14:32';
          renderAlarms();
          status.textContent = `${a.id} acknowledged.`;
        });
        li.append(b);
      }
      list.append(li);
    }
    const open = alarms.filter((a) => !a.ack).length;
    document.querySelectorAll('[data-open-alarms]').forEach((n) => (n.textContent = String(open)));
  }

  const tbody = document.getElementById('stations');
  for (const [id, name, st, note, flow, pres, power, upd] of stations) {
    const tr = h('tr', `row-${st}`);
    const th = h('th');
    th.scope = 'row';
    th.append(h('span', 'st-name', name), h('span', 'st-id', ` ${id}`));
    if (note) th.append(h('span', 'st-note', note));
    const sc = h('td');
    sc.append(h('span', `badge badge-${st}`, LABEL[st]));
    tr.append(th, sc, h('td', 'n', fmt(flow, 1)), h('td', 'n', fmt(pres, 2)), h('td', 'n', String(power)), h('td', 'n', `${upd} s ago`));
    tbody.append(tr);
  }

  const crewList = document.getElementById('crews');
  for (const [id, team, lead, state, where] of crews) {
    const li = h('li', 'crew');
    li.append(
      h('span', 'crew-id', id),
      h('span', 'crew-team', `${team} · ${lead}`),
      h('span', `crew-state state-${state.toLowerCase().replace(/\s/g, '-')}`, state),
      h('span', 'crew-where', where),
    );
    crewList.append(li);
  }

  // Reservoir chart: 25 hourly readings, band 62–92 %, alarms at 50 and 96 %.
  const svg = document.getElementById('chart');
  if (svg) {
    const W = 600,
      H = 220,
      P = 30,
      lo = 40,
      hi = 100;
    const x = (i) => P + (i / 24) * (W - P * 2);
    const y = (v) => H - P - ((v - lo) / (hi - lo)) * (H - P * 2);
    const ns = 'http://www.w3.org/2000/svg';
    const add = (tag, attrs) => svg.appendChild(Object.entries(attrs).reduce((n, [k, v]) => (n.setAttribute(k, v), n), document.createElementNS(ns, tag)));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    add('rect', { class: 'band', x: P, y: y(92), width: W - P * 2, height: y(62) - y(92) });
    for (const [v, cls] of [
      [96, 'limit'],
      [50, 'limit'],
    ])
      add('line', { class: cls, x1: P, x2: W - P, y1: y(v), y2: y(v) });
    for (const v of [40, 60, 80, 100]) add('text', { class: 'tick', x: 4, y: y(v) + 4 }).textContent = String(v);
    add('polyline', { class: 'line', points: hollins.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ') });
    add('circle', { class: 'now', cx: x(24), cy: y(74.2), r: 4 });
  }
  renderAlarms();
})();
