(function () {
  'use strict';

  // ---------- Fixed venue clock (deterministic demo) ----------
  // The congress runs Thu 17 – Sat 19 June 2027 in Lisbon (WEST, UTC+1).
  const NOW = { day: 0, min: 11 * 60 + 20 };
  const still = new URLSearchParams(location.search).has('still');
  if (still) document.documentElement.classList.add('is-still');

  const DAYS = [
    { short: 'Thu', date: '17 Jun', long: 'Thursday 17 June' },
    { short: 'Fri', date: '18 Jun', long: 'Friday 18 June' },
    { short: 'Sat', date: '19 Jun', long: 'Saturday 19 June' },
  ];

  const GLYPHS = {
    circle: '<circle cx="6" cy="6" r="5.5"/>',
    square: '<rect x="0.75" y="0.75" width="10.5" height="10.5" rx="1.5"/>',
    triangle: '<path d="M6 0.5 11.6 11H0.4Z"/>',
    diamond: '<path d="M6 0 12 6 6 12 0 6Z"/>',
    bar: '<rect x="0" y="3.5" width="12" height="5" rx="1.5"/>',
    hex: '<path d="M3 0.8h6L12 6l-3 5.2H3L0 6Z"/>',
  };
  const TRACKS = {
    plenary: { name: 'Plenary', color: 'var(--t-plenary)', glyph: 'circle' },
    hf: { name: 'Heart failure', color: 'var(--t-hf)', glyph: 'square' },
    rhythm: { name: 'Rhythm', color: 'var(--t-rhythm)', glyph: 'triangle' },
    imaging: { name: 'Imaging', color: 'var(--t-imaging)', glyph: 'diamond' },
    interv: { name: 'Interventional', color: 'var(--t-interv)', glyph: 'hex' },
    prev: { name: 'Prevention', color: 'var(--t-prev)', glyph: 'bar' },
  };

  const ROOMS = {
    tejo: { name: 'Auditorium Tejo', where: 'Ground floor, east wing', seats: 1200 },
    belem: { name: 'Hall Belém', where: 'Ground floor, centre', seats: 600 },
    r12: { name: 'Room 12', where: 'Ground floor, west corridor', seats: 180 },
    r14: { name: 'Room 14', where: 'Ground floor, west corridor', seats: 140 },
    poster: { name: 'Poster Hall', where: 'Ground floor, north', seats: null },
    expo: { name: 'Exhibition & Café', where: 'Ground floor, south', seats: null },
  };

  const SPEAKERS = {
    ao: {
      name: 'Dr Ana Oliveira-Brandt',
      role: 'Heart failure cardiologist · Coimbra',
      av: '#e8dcc8',
      bio: 'Leads an advanced heart failure clinic and a regional telemonitoring network. Her work focuses on getting guideline-directed therapy to full dose in older patients without increasing hospital visits.',
    },
    mk: {
      name: 'Prof Mikkel Kjær',
      role: 'Electrophysiologist · Aarhus',
      av: '#dfe6ee',
      bio: 'Electrophysiologist with two decades of conduction-system pacing experience. Chairs a working group on pacing outcomes registries and teaches implant technique across northern Europe.',
    },
    sr: {
      name: 'Dr Sofia Ramires',
      role: 'Cardiac imaging · Lisbon',
      av: '#f1dcd6',
      bio: 'Runs a cardiac MRI service that reports more than 4,000 scans a year. Interested in making imaging reports readable for the clinicians who act on them, not only for other imagers.',
    },
    jh: {
      name: 'Prof James Hale',
      role: 'Interventional cardiology · Leeds',
      av: '#e2e2ef',
      bio: 'Structural interventionalist and trialist. Principal investigator on two transcatheter valve trials in younger, lower-risk patients, and a regular voice in heart team debates.',
    },
    nb: {
      name: 'Dr Nadia Benali',
      role: 'Preventive cardiology · Lyon',
      av: '#d9e9e0',
      bio: 'Preventive cardiologist working on lipid clinics in primary care. Co-authored national guidance on familial hypercholesterolaemia screening in children and young adults.',
    },
    tv: {
      name: 'Dr Tomás Vidal',
      role: 'Emergency cardiology · Madrid',
      av: '#ece4d3',
      bio: 'Splits his time between the emergency department and the echo lab. Built a point-of-care echo curriculum now used by emergency residents in eleven hospitals.',
    },
    ew: {
      name: 'Prof Elin Wahlberg',
      role: 'Cardio-oncology · Uppsala',
      av: '#e6dde9',
      bio: 'Founded one of the first joint cardio-oncology clinics in Scandinavia. Her research tracks cardiac function in survivors of childhood cancer into middle age.',
    },
    rp: {
      name: 'Dr Rui Pacheco',
      role: 'Programme chair · Porto',
      av: '#dde8ea',
      bio: 'Clinical cardiologist and chair of this year’s scientific programme. Interested in how evidence moves from late-breaking slides into everyday ward rounds.',
    },
  };

  const t = (h, m) => h * 60 + (m || 0);
  const SESSIONS = [
    // Thursday
    {
      id: 's1',
      day: 0,
      start: t(8, 30),
      end: t(10),
      track: 'plenary',
      room: 'tejo',
      title: 'Opening plenary: heart failure in 2027, what changed at the bedside',
      people: ['rp', 'ao'],
      cme: 1.5,
    },
    {
      id: 's2',
      day: 0,
      start: t(8, 30),
      end: t(10),
      track: 'imaging',
      room: 'r12',
      title: 'Cardiac MRI for the non-imager: reading the report that matters',
      people: ['sr'],
      cme: 1.5,
    },
    {
      id: 's3',
      day: 0,
      start: t(10, 30),
      end: t(12),
      track: 'plenary',
      room: 'tejo',
      title: 'Late-breaking trials I: outcomes that change practice',
      people: ['rp', 'jh', 'ao'],
      cme: 1.5,
    },
    { id: 's4', day: 0, start: t(10, 30), end: t(12), track: 'rhythm', room: 'belem', title: 'Conduction system pacing: a hands-on case review', people: ['mk'], cme: 1.5 },
    { id: 's5', day: 0, start: t(11), end: t(11, 45), track: 'interv', room: 'poster', title: 'Poster rounds: valvular and structural disease', people: ['jh'], cme: 0.5 },
    { id: 's6', day: 0, start: t(12, 15), end: t(13, 15), track: 'interv', room: 'tejo', title: 'Debate: TAVI for low-risk patients under 70', people: ['jh', 'tv'], cme: 1 },
    { id: 's7', day: 0, start: t(12, 15), end: t(13, 15), track: 'prev', room: 'belem', title: 'Lipid lowering beyond statins: who needs what, and when', people: ['nb'], cme: 1 },
    { id: 's8', day: 0, start: t(14), end: t(15, 30), track: 'rhythm', room: 'r14', title: 'Atrial fibrillation screening: who, when and how', people: ['mk', 'nb'], cme: 1.5 },
    {
      id: 's9',
      day: 0,
      start: t(14),
      end: t(15, 30),
      track: 'imaging',
      room: 'r12',
      title: 'Echo in the emergency department: five views, five decisions',
      people: ['tv', 'sr'],
      cme: 1.5,
    },
    { id: 's10', day: 0, start: t(16), end: t(17, 30), track: 'hf', room: 'belem', title: 'Cardio-oncology: building a shared care pathway', people: ['ew', 'ao'], cme: 1.5 },
    { id: 's11', day: 0, start: t(16), end: t(17), track: 'plenary', room: 'tejo', title: 'Young Investigator Award finalists', people: ['rp'], cme: 1 },
    // Friday
    { id: 'f1', day: 1, start: t(8, 30), end: t(10), track: 'hf', room: 'tejo', title: 'Titrating to target dose in patients over 80', people: ['ao'], cme: 1.5 },
    { id: 'f2', day: 1, start: t(8, 30), end: t(10), track: 'imaging', room: 'r12', title: 'CT coronary angiography as the first test', people: ['sr'], cme: 1.5 },
    { id: 'f3', day: 1, start: t(10, 30), end: t(12), track: 'plenary', room: 'tejo', title: 'Late-breaking trials II', people: ['rp', 'mk'], cme: 1.5 },
    { id: 'f4', day: 1, start: t(10, 30), end: t(12), track: 'prev', room: 'belem', title: 'Familial hypercholesterolaemia: finding the family', people: ['nb'], cme: 1.5 },
    { id: 'f5', day: 1, start: t(14), end: t(15, 30), track: 'interv', room: 'tejo', title: 'Complex PCI: when the heart team says no', people: ['jh'], cme: 1.5 },
    { id: 'f6', day: 1, start: t(14), end: t(15, 30), track: 'rhythm', room: 'r14', title: 'Ablation after 75: benefit, risk and expectation', people: ['mk'], cme: 1.5 },
    { id: 'f7', day: 1, start: t(16), end: t(17), track: 'hf', room: 'belem', title: 'Survivorship clinics: the heart after cancer', people: ['ew'], cme: 1 },
    // Saturday
    { id: 'a1', day: 2, start: t(9), end: t(10, 30), track: 'imaging', room: 'r12', title: 'Strain imaging: useful number or nice picture?', people: ['sr', 'tv'], cme: 1.5 },
    { id: 'a2', day: 2, start: t(9), end: t(10, 30), track: 'hf', room: 'belem', title: 'Remote monitoring that clinicians actually read', people: ['ao'], cme: 1.5 },
    {
      id: 'a3',
      day: 2,
      start: t(11),
      end: t(12, 30),
      track: 'plenary',
      room: 'tejo',
      title: 'Guidelines in one hour: what is new this year',
      people: ['rp', 'nb', 'mk'],
      cme: 1.5,
    },
    { id: 'a4', day: 2, start: t(12, 45), end: t(13, 15), track: 'plenary', room: 'tejo', title: 'Closing remarks and 2028 announcement', people: ['rp'], cme: 0 },
  ];

  const ALERTS = [
    {
      kind: 'live',
      label: 'Live now',
      at: t(11),
      title: 'Poster rounds: valvular and structural disease',
      text: 'Rounds have started at board row C in the Poster Hall.',
      session: 's5',
      isNew: true,
    },
    {
      kind: 'change',
      label: 'Room change',
      at: t(10, 52),
      title: 'Atrial fibrillation screening moves to Room 14',
      text: 'Today 14:00 WEST. Previously Hall Belém; Room 14 is next to Room 12 on the west corridor.',
      session: 's8',
      isNew: true,
    },
    {
      kind: 'live',
      label: 'Live now',
      at: t(10, 30),
      title: 'Late-breaking trials I',
      text: 'Auditorium Tejo. Seats remain at the back left; overflow screening in the Exhibition café.',
      session: 's3',
    },
    {
      kind: 'info',
      label: 'Starting soon',
      at: t(8, 15),
      title: 'Opening plenary starts in 15 minutes',
      text: 'Doors to Auditorium Tejo are open. Headsets for Portuguese interpretation are at the east entrance.',
      session: 's1',
    },
  ];

  // ---------- helpers ----------
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const byId = (id) => SESSIONS.find((s) => s.id === id);
  const glyph = (trackId) => {
    const tr = TRACKS[trackId];
    return `<span class="glyph" style="--tc:${tr.color}" aria-hidden="true"><svg viewBox="0 0 12 12">${GLYPHS[tr.glyph]}</svg></span>`;
  };
  const initials = (n) =>
    n
      .replace(/^(Dr|Prof)\s+/, '')
      .split(/[\s-]+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join('');

  const ICON = {
    pin: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    clock: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    check:
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8h8M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    star: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l1.9 4.2 4.6.5-3.4 3.1 1 4.5L8 11.5l-4.1 2.3 1-4.5L1.5 6.2l4.6-.5Z"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17L12 16.5l-5.5 4Z"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2Z"/><path d="M10 21h4"/></svg>',
    swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.6v.2"/></svg>',
  };

  function status(s) {
    if (s.day < NOW.day || (s.day === NOW.day && s.end <= NOW.min)) return 'ended';
    if (s.day === NOW.day && s.start <= NOW.min) return 'live';
    if (s.day === NOW.day) {
      const nextStart = Math.min(...SESSIONS.filter((x) => x.day === NOW.day && x.start > NOW.min).map((x) => x.start));
      return s.start === nextStart ? 'next' : 'later';
    }
    return 'later';
  }
  function badge(st, s) {
    if (st === 'live') return '<span class="status status-live"><span class="live-dot" aria-hidden="true"></span>Live now</span>';
    if (st === 'next') return `<span class="status status-next">${ICON.next}Up next</span>`;
    if (st === 'ended') return `<span class="status status-ended">${ICON.check}Ended</span>`;
    const inMin = s && s.day === NOW.day ? s.start - NOW.min : null;
    return inMin ? `<span class="status status-later">Later today</span>` : '';
  }

  // ---------- state ----------
  const state = { day: 0, track: 'all', selected: 's3', room: 'tejo', view: 'schedule', agenda: new Set(['s3', 's8']) };
  const wide = window.matchMedia('(min-width: 56.25em)');
  let lastTrigger = null;

  // ---------- schedule ----------
  function renderDays() {
    $('#days').innerHTML = DAYS.map(
      (d, i) =>
        `<button type="button" class="seg" data-day="${i}" aria-pressed="${i === state.day}"><b>${d.short}</b><small>${d.date}${i === NOW.day ? ' · today' : ''}</small><span class="sr">, ${d.long}</span></button>`,
    ).join('');
  }
  function renderTracks() {
    const all = `<button type="button" class="chip" data-track="all" aria-pressed="${state.track === 'all'}">All tracks</button>`;
    $('#tracks').innerHTML =
      all +
      Object.entries(TRACKS)
        .map(([id, tr]) => `<button type="button" class="chip" data-track="${id}" aria-pressed="${state.track === id}">${glyph(id)}${tr.name}</button>`)
        .join('');
  }

  function rowHTML(s, opts) {
    const st = status(s);
    const tr = TRACKS[s.track];
    const cur = opts && opts.noSelect ? '' : ` aria-current="${s.id === state.selected}"`;
    const saved = state.agenda.has(s.id) ? `<span class="saved">${ICON.star}In agenda</span>` : '';
    return `<button type="button" class="row${st === 'ended' ? ' is-ended' : ''}" data-session="${s.id}"${cur} style="--tc:${tr.color}">
      <span class="row-tick" aria-hidden="true"></span>
      <span class="row-body">
        <span class="row-top">${badge(st, s)}${saved}</span>
        <span class="row-title">${esc(s.title)}</span>
        <span class="row-meta">
          <span class="room">${ICON.pin}${ROOMS[s.room].name}</span>
          <span>${ICON.clock}${hhmm(s.start)}–${hhmm(s.end)}<span class="sr"> WEST</span></span>
          <span>${glyph(s.track)}${tr.name}</span>
        </span>
      </span>
    </button>`;
  }

  function renderLive() {
    const host = $('#live-region');
    const live = state.day === NOW.day ? SESSIONS.filter((s) => s.day === NOW.day && status(s) === 'live') : [];
    if (!live.length) {
      host.innerHTML = '';
      return;
    }
    host.innerHTML = `<section class="live-card" aria-labelledby="live-h">
      <div class="live-card-head">
        <h3 id="live-h" class="status status-live"><span class="live-dot" aria-hidden="true"></span>Live now</h3>
        <span class="live-card-count">${live.length} sessions in progress</span>
      </div>
      <div class="live-items">${live
        .map((s) => {
          const pct = (NOW.min - s.start) / (s.end - s.start);
          const left = s.end - NOW.min;
          return `<button type="button" class="live-item" data-session="${s.id}" aria-current="${s.id === state.selected}">
            <span class="live-item-title">${esc(s.title)}</span>
            <span class="live-item-meta"><b>${ROOMS[s.room].name}</b><span>until ${hhmm(s.end)} WEST</span></span>
            <span class="progress"><span class="progress-track" aria-hidden="true"><span class="progress-fill" style="transform:scaleX(${pct.toFixed(3)})"></span></span><span class="progress-label">${left} min left</span></span>
          </button>`;
        })
        .join('')}</div>
    </section>`;
  }

  function renderList() {
    const list = SESSIONS.filter((s) => s.day === state.day && (state.track === 'all' || s.track === state.track)).sort((a, b) => a.start - b.start);
    const host = $('#session-list');
    if (!list.length) {
      host.innerHTML = `<div class="empty"><p>No ${TRACKS[state.track].name.toLowerCase()} sessions on ${DAYS[state.day].long}.</p><button type="button" class="btn btn-secondary" data-track="all">Show all tracks</button></div>`;
      return;
    }
    const groups = [];
    list.forEach((s) => {
      const g = groups[groups.length - 1];
      if (g && g.start === s.start) g.items.push(s);
      else groups.push({ start: s.start, items: [s] });
    });
    let nowPlaced = state.day !== NOW.day;
    let html = '';
    groups.forEach((g) => {
      if (!nowPlaced && g.start > NOW.min) {
        html += `<div class="nowline" role="separator" aria-label="Now, ${hhmm(NOW.min)} WEST"><span aria-hidden="true">${hhmm(NOW.min)}</span><span class="nowline-rule" aria-hidden="true"><span>Now</span></span></div>`;
        nowPlaced = true;
      }
      const past = g.items.every((s) => status(s) === 'ended');
      html += `<section class="slot${past ? ' is-past' : ''}" aria-label="${hhmm(g.start)} WEST">
        <div class="slot-time" aria-hidden="true">${hhmm(g.start)}<small>WEST</small></div>
        <ul class="slot-items">${g.items.map((s) => `<li>${rowHTML(s)}</li>`).join('')}</ul>
      </section>`;
    });
    host.innerHTML = html;
  }

  function renderDetail() {
    const host = $('#detail');
    const s = byId(state.selected);
    if (!s) {
      host.innerHTML = '<p class="detail-empty">Select a session to see room, time and speakers.</p>';
      return;
    }
    const st = status(s);
    const tr = TRACKS[s.track];
    const room = ROOMS[s.room];
    const inAgenda = state.agenda.has(s.id);
    const dur = s.end - s.start;
    let when = DAYS[s.day].long;
    if (st === 'live') when = `${s.end - NOW.min} min remaining`;
    else if (st === 'next' || st === 'later')
      when =
        s.day === NOW.day
          ? `Starts in ${Math.floor((s.start - NOW.min) / 60) ? Math.floor((s.start - NOW.min) / 60) + ' h ' : ''}${(s.start - NOW.min) % 60} min`
          : DAYS[s.day].long;
    host.innerHTML = `<div class="detail-bar"><button type="button" class="back" data-action="back">${ICON.back}Schedule</button></div>
      <div class="detail-body">
        <div class="detail-kicker">${badge(st, s)}<span class="track-label">${glyph(s.track)}${tr.name}</span></div>
        <h3 class="detail-title" id="detail-title" tabindex="-1">${esc(s.title)}</h3>
        <dl class="facts">
          <div class="fact"><dt>Time · WEST</dt><dd>${hhmm(s.start)}–${hhmm(s.end)}<small>${when}</small></dd></div>
          <div class="fact"><dt>Room</dt><dd>${room.name}<small>${room.where}</small></dd></div>
          <div class="fact"><dt>Format</dt><dd>${dur} min<small>${s.cme ? s.cme + (s.cme === 1 ? ' CME credit' : ' CME credits') : 'No CME credits'}</small></dd></div>
        </dl>
        <div class="actions">
          <button type="button" class="btn btn-primary" data-action="agenda" aria-pressed="${inAgenda}">${ICON.bookmark}${inAgenda ? 'In my agenda' : 'Add to my agenda'}</button>
          <button type="button" class="btn btn-secondary" data-action="map" data-room="${s.room}">${ICON.map}Show on map</button>
        </div>
        <div class="prose">
          <h4 class="section-label">Faculty</h4>
          <ul class="people">${s.people.map((p) => `<li>${personHTML(p)}</li>`).join('')}</ul>
        </div>
        <div class="where">
          <div class="where-map">${mapSVG(s.room)}</div>
          <p><b>${room.name}</b> · ${room.where}. About ${s.room === 'tejo' || s.room === 'expo' ? 2 : 3} minutes on foot from Registration, step-free.</p>
        </div>
        <div class="prose">
          <h4 class="section-label">About this session</h4>
          <p>${esc(abstractFor(s))}</p>
        </div>
      </div>`;
  }
  function abstractFor(s) {
    const tr = TRACKS[s.track].name.toLowerCase();
    return `A ${s.end - s.start}-minute ${tr} session built around real cases. Each speaker presents for twelve minutes, followed by moderated questions from the floor and from the app. Slides are available in the app for 30 days after the congress.`;
  }
  function personHTML(id) {
    const p = SPEAKERS[id];
    return `<button type="button" class="person" data-speaker="${id}" aria-haspopup="dialog">
      <span class="avatar" style="--av:${p.av}" aria-hidden="true">${initials(p.name)}</span>
      <span><span class="person-name">${p.name}</span><br /><span class="person-role">${p.role}</span></span>
      ${ICON.chev}
    </button>`;
  }

  function renderSchedule() {
    renderDays();
    renderTracks();
    renderLive();
    renderList();
    renderDetail();
  }

  function openDetail(id, trigger) {
    state.selected = id;
    lastTrigger = trigger || null;
    document.querySelectorAll('.row[data-session], .live-item').forEach((r) => r.setAttribute('aria-current', String(r.dataset.session === id)));
    renderDetail();
    if (!wide.matches) {
      $('#detail').classList.add('is-open');
      $('#pane-list').inert = true;
      requestAnimationFrame(() => $('#detail-title').focus({ preventScroll: true }));
    }
  }
  function closeDetail() {
    $('#detail').classList.remove('is-open');
    $('#pane-list').inert = false;
    const target = lastTrigger && document.contains(lastTrigger) ? lastTrigger : document.querySelector(`.row[data-session="${state.selected}"]`);
    if (target) target.focus();
  }

  // ---------- map ----------
  const MAP_ROOMS = [
    { id: 'tejo', x: 196, y: 20, w: 144, h: 176, label: ['Auditorium', 'Tejo'] },
    { id: 'belem', x: 92, y: 20, w: 96, h: 120, label: ['Hall', 'Belém'] },
    { id: 'r12', x: 20, y: 20, w: 64, h: 76, label: ['Room', '12'] },
    { id: 'r14', x: 20, y: 104, w: 64, h: 76, label: ['Room', '14'] },
    { id: 'poster', x: 92, y: 148, w: 96, h: 48, label: ['Poster Hall'] },
    { id: 'expo', x: 20, y: 256, w: 220, h: 84, label: ['Exhibition & Café'] },
  ];
  function mapSVG(sel, attrs) {
    const liveRooms = new Set(SESSIONS.filter((s) => s.day === NOW.day && status(s) === 'live').map((s) => s.room));
    const rooms = MAP_ROOMS.map((r) => {
      const on = r.id === sel;
      const cx = r.x + r.w / 2;
      const lines = r.label.length;
      const ty = r.y + r.h / 2 - (lines - 1) * 9 + 5;
      const text = r.label.map((l, i) => `<tspan x="${cx}" y="${ty + i * 18}">${esc(l)}</tspan>`).join('');
      const dot = liveRooms.has(r.id) ? `<circle cx="${r.x + r.w - 12}" cy="${r.y + 12}" r="5" fill="#b83a2b"/>` : '';
      return `<g><rect class="room-shape" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="6" fill="${on ? '#fbe9e5' : '#eef1f3'}" stroke="${on ? '#b83a2b' : '#b9c3ca'}" stroke-width="${on ? 3 : 1.25}"/>
        <text text-anchor="middle" font-size="14" font-weight="${on ? 700 : 600}" fill="#14202b">${text}</text>${dot}</g>`;
    }).join('');
    const selName = ROOMS[sel] ? ROOMS[sel].name : '';
    const a11y = attrs
      ? '<title id="map-title">Floor plan, Riverside Congress Centre ground floor</title><desc id="map-desc">Selected room: ' +
        esc(selName) +
        '. Auditorium Tejo is on the east side; Hall Belém and the Poster Hall are in the centre; Rooms 12 and 14 are on the west corridor; the Exhibition and Café is to the south, next to Registration and the main entrance.</desc>'
      : '';
    return `<svg viewBox="0 0 360 400" ${attrs || 'aria-hidden="true" focusable="false"'}>${a11y}
      <rect x="8" y="8" width="344" height="384" rx="14" fill="#fbfcfc" stroke="#5b6770" stroke-width="2"/>
      <path d="M20 212h320M248 212v128" stroke="#d9dfe3" stroke-width="16" stroke-linecap="round"/>
      ${rooms}
      <rect x="252" y="256" width="88" height="84" rx="6" fill="#ffffff" stroke="#b9c3ca" stroke-width="1.25"/>
      <text x="296" y="294" text-anchor="middle" font-size="14" font-weight="600" fill="#14202b">Registration</text>
      <text x="296" y="312" text-anchor="middle" font-size="12" fill="#5b6770">Badges · Cloakroom</text>
      <rect x="250" y="226" width="22" height="22" rx="4" fill="#ffffff" stroke="#b9c3ca"/><text x="261" y="241.5" text-anchor="middle" font-size="11" font-weight="700" fill="#2c3a46">WC</text>
      <circle cx="296" cy="232" r="9" fill="#1f5e7a" stroke="#e3eef3" stroke-width="5"/>
      <text x="312" y="237" font-size="12" font-weight="700" fill="#1f5e7a">You</text>
      <path d="M150 392v-16h60v16" fill="#ffffff" stroke="#5b6770" stroke-width="2"/>
      <text x="180" y="368" text-anchor="middle" font-size="12" font-weight="700" fill="#2c3a46" letter-spacing=".06em">MAIN ENTRANCE</text>
    </svg>`;
  }
  function renderMap() {
    const sel = state.room;
    $('#map-svg').innerHTML = mapSVG(sel, 'role="img" aria-labelledby="map-title map-desc"');
    $('#room-list').innerHTML = Object.entries(ROOMS)
      .map(([id, r]) => {
        const nowS = SESSIONS.find((s) => s.day === NOW.day && s.room === id && status(s) === 'live');
        const nextS = SESSIONS.filter((s) => s.day === NOW.day && s.room === id && s.start > NOW.min).sort((a, b) => a.start - b.start)[0];
        const line = nowS ? esc(nowS.title) : nextS ? `Next at ${hhmm(nextS.start)} WEST` : 'Open all day';
        return `<li><button type="button" class="room-btn" data-room="${id}" aria-pressed="${id === sel}">
          <span class="room-name">${r.name}</span>
          <span class="room-now">${line}</span>
          ${nowS ? badge('live') : ''}
        </button></li>`;
      })
      .join('');
  }

  // ---------- speakers ----------
  function renderSpeakers() {
    const ids = Object.keys(SPEAKERS).sort((a, b) => SPEAKERS[a].name.replace(/^(Dr|Prof) /, '').localeCompare(SPEAKERS[b].name.replace(/^(Dr|Prof) /, '')));
    $('#speaker-count').textContent = ids.length;
    $('#speaker-list').innerHTML = ids.map((id) => `<li>${personHTML(id)}</li>`).join('');
  }
  const dlg = $('#bio');
  let bioTrigger = null;
  function openBio(id, trigger) {
    const p = SPEAKERS[id];
    bioTrigger = trigger;
    $('#bio-avatar').textContent = initials(p.name);
    $('#bio-avatar').style.setProperty('--av', p.av);
    $('#bio-name').textContent = p.name;
    $('#bio-role').textContent = p.role;
    $('#bio-text').textContent = p.bio;
    $('#bio-sessions').innerHTML = SESSIONS.filter((s) => s.people.includes(id))
      .map((s) => `<li>${rowHTML(s, { noSelect: true }).replace('<span class="row-body">', `<span class="row-body"><span class="sr">${DAYS[s.day].long}, </span>`)}</li>`)
      .join('');
    dlg.showModal();
    $('#bio-close').focus();
  }
  function closeBio() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener('close', () => {
    if (bioTrigger && document.contains(bioTrigger)) bioTrigger.focus();
  });
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) closeBio(); // backdrop
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = [...dlg.querySelectorAll('button')];
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
  $('#bio-close').addEventListener('click', closeBio);

  // ---------- alerts ----------
  function renderAlerts() {
    const icon = { live: ICON.bell, change: ICON.swap, info: ICON.info };
    $('#alert-list').innerHTML = ALERTS.map(
      (a) => `<li class="alert k-${a.kind}${a.isNew ? ' is-new' : ''}">
        <span class="alert-icon" aria-hidden="true">${icon[a.kind]}</span>
        <div>
          <div class="alert-head"><span class="alert-kind">${a.label}${a.isNew ? '<span class="new-tag">New</span>' : ''}</span><time>${hhmm(a.at)} WEST</time></div>
          <p class="alert-title">${esc(a.title)}</p>
          <p class="alert-text">${esc(a.text)}</p>
          <button type="button" class="link-btn" data-goto="${a.session}">Open session</button>
        </div>
      </li>`,
    ).join('');
  }

  // ---------- navigation ----------
  const VIEWS = ['schedule', 'map', 'speakers', 'alerts'];
  function show(view, focus) {
    if (!VIEWS.includes(view)) view = 'schedule';
    state.view = view;
    document.querySelectorAll('.tab').forEach((tab) => {
      if (tab.dataset.view === view) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
    document.querySelectorAll('.view').forEach((v) => (v.hidden = v.dataset.view !== view));
    if (view === 'map') renderMap();
    if (view === 'alerts') $('#alert-count').hidden = true;
    if (view !== 'schedule') {
      $('#detail').classList.remove('is-open');
      $('#pane-list').inert = false;
    }
    if (focus) $(`#t-${view}`).closest('.view').querySelector('h2').focus();
    if (!wide.matches) window.scrollTo(0, 0);
  }
  VIEWS.forEach((v) => $(`#t-${v}`).setAttribute('tabindex', '-1'));

  window.addEventListener('hashchange', () => show(location.hash.slice(1), true));

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-day],[data-track],[data-session],[data-speaker],[data-action],[data-room],[data-goto]');
    if (!el) return;
    if (el.dataset.day) {
      state.day = Number(el.dataset.day);
      renderSchedule();
      $(`.seg[data-day="${state.day}"]`).focus();
    } else if (el.dataset.track) {
      state.track = el.dataset.track;
      renderTracks();
      renderList();
      const chip = $(`.chip[data-track="${state.track}"]`);
      if (chip) chip.focus();
    } else if (el.dataset.session) {
      if (el.closest('#bio')) {
        closeBio();
        state.day = byId(el.dataset.session).day;
        renderSchedule();
        location.hash = 'schedule';
      }
      openDetail(el.dataset.session, el.closest('#bio') ? null : el);
    } else if (el.dataset.speaker) {
      openBio(el.dataset.speaker, el);
    } else if (el.dataset.action === 'back') {
      closeDetail();
    } else if (el.dataset.action === 'agenda') {
      if (state.agenda.has(state.selected)) state.agenda.delete(state.selected);
      else state.agenda.add(state.selected);
      renderList();
      renderDetail();
      $('[data-action="agenda"]').focus();
    } else if (el.dataset.room) {
      state.room = el.dataset.room;
      if (el.dataset.action === 'map') {
        location.hash = 'map';
      } else {
        renderMap();
        $(`.room-btn[data-room="${state.room}"]`).focus();
      }
    } else if (el.dataset.goto) {
      const s = byId(el.dataset.goto);
      state.day = s.day;
      state.track = 'all';
      location.hash = 'schedule';
      renderSchedule();
      openDetail(s.id);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#detail').classList.contains('is-open') && !dlg.open) closeDetail();
  });
  wide.addEventListener('change', () => {
    $('#detail').classList.remove('is-open');
    $('#pane-list').inert = false;
  });

  // ---------- boot ----------
  renderSchedule();
  renderSpeakers();
  renderAlerts();
  show(location.hash.slice(1) || 'schedule', false);
})();
