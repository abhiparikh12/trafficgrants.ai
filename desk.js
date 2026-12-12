(() => {
  const $ = (id) => document.getElementById(id);
  const all = Array.isArray(window.TG_PROGRAMS) ? window.TG_PROGRAMS : [];
  if (!all.length || !$('rows')) return;

  const getPTDate = () =>
    new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles' }).format(new Date());

  let today = getPTDate();
  let saved = new Set();
  let status = 'Open';
  let limit = 10;

  try {
    saved = new Set(JSON.parse(localStorage.getItem('tg-favorites') || '[]'));
  } catch (e) {}

  const formatDate = (iso) =>
    new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

  const exactCutoffs = {
    '2026-12-17': '2026-12-17T17:00:00-08:00',
    '2026-12-18': '2026-12-18T16:00:00-08:00',
    '2026-12-28': '2026-12-28T17:00:00-05:00',
    '2027-01-07': '2027-01-07T17:00:00-05:00',
    '2027-01-19': '2027-01-19T23:59:59-05:00',
    '2027-01-25': '2027-01-25T23:59:59-05:00',
    '2027-02-04': '2027-02-04T17:00:00-05:00',
    '2027-02-09': '2027-02-09T23:59:59-05:00',
    '2027-02-28': '2027-02-28T23:59:59-05:00',
    '2027-09-01': '2027-09-01T17:00:00-04:00'
  };

  const todayMs = new Date(today + 'T00:00:00').getTime();

  for (const x of all) {
    if (x.due) {
      // Phased NHTSA ITSE rollover from Phase 2 (Mar 1) to Phase 3 (Sep 1)
      if (x.due === '2027-03-01' && Date.now() > Date.parse('2027-03-01T17:00:00-05:00')) {
        x.due = '2027-09-01';
      }
      const cutoff = x.title.startsWith('CALeVIP')
        ? '2027-01-14T17:00:00-08:00'
        : exactCutoffs[x.due];

      if (x.due < today || (cutoff && Date.now() > Date.parse(cutoff))) {
        x.status = 'Closed';
      }

      const daysLeft = Math.round((new Date(x.due + 'T00:00:00').getTime() - todayMs) / 86400000);
      x.daysLeft = x.status === 'Open' ? daysLeft : null;

      const ptTime = cutoff
        ? ' · ' +
          new Date(Date.parse(cutoff)).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            timeZone: 'America/Los_Angeles'
          }) +
          ' PT'
        : '';

      x.note =
        (x.status === 'Closed'
          ? 'Closed '
          : x.due === today
            ? 'Due today · '
            : 'Due ') +
        formatDate(x.due) +
        (x.status === 'Open' ? ptTime : '');
    }
  }

  // Update dynamic hero counters if present
  const openCountEl = $('heroOpenCount');
  if (openCountEl) {
    openCountEl.textContent = String(all.filter((x) => x.status === 'Open').length);
  }
  const totalCountEl = $('heroTotalCount');
  if (totalCountEl) {
    totalCountEl.textContent = String(all.length);
  }

  const filterDefs = [
    { key: 'Open', label: 'Open now' },
    { key: 'Local', label: 'Local agency open' },
    { key: 'Upcoming', label: 'Upcoming' },
    { key: 'Results', label: 'Awards out' },
    { key: 'Closed', label: 'Closed' },
    { key: 'Milestone', label: 'Milestone' },
    { key: 'Reference', label: 'Formula & portals' },
    { key: 'Safety', label: 'Safety' },
    { key: 'All', label: 'All programs' },
    { key: 'Saved', label: '★ Saved' }
  ];

  const statusOrder = ['Open', 'Upcoming', 'Milestone', 'Results', 'Closed', 'Reference'];

  const matches = (x, key) => {
    if (key === 'All') return true;
    if (key === 'Local') return x.status === 'Open' && x.localEligible !== false;
    if (key === 'Saved') return saved.has(x.title);
    if (key === 'Safety') return Boolean(x.safety);
    return x.status === key;
  };

  if (!all.some((x) => x.status === 'Open')) status = 'All';

  let currentItems = [];

  const levelLabels = {
    federal: 'Federal',
    state: 'California State',
    regional: 'Regional / MPO',
    county: 'County CMA'
  };

  const escapeHtml = (s) =>
    String(s || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');

  function draw() {
    const rawQuery = $('query').value.toLowerCase().trim();
    const words = rawQuery ? rawQuery.split(/\s+/) : [];
    const selectedLevel = $('level').value;

    const base = all.filter(
      (x) =>
        (!selectedLevel || x.level === selectedLevel) &&
        words.every((w) =>
          [x.title, x.agency, x.desc, x.meta, x.note, x.scope, levelLabels[x.level]]
            .join(' ')
            .toLowerCase()
            .includes(w)
        )
    );

    $('filters').innerHTML = filterDefs
      .map(
        (f) =>
          `<button type="button" aria-pressed="${status === f.key}" data-key="${f.key}">${f.label} <span>${
            base.filter((x) => matches(x, f.key)).length
          }</span></button>`
      )
      .join('');

    const sortMode = $('sort').value;
    currentItems = base
      .filter((x) => matches(x, status))
      .sort((a, b) => {
        if (sortMode === 'due') {
          const sDiff = statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status);
          if (sDiff !== 0) return sDiff;
          if (a.due && b.due) return a.due.localeCompare(b.due);
          if (a.due) return -1;
          if (b.due) return 1;
        }
        return a.title.localeCompare(b.title);
      });

    $('total').textContent =
      currentItems.length +
      ' matching ' +
      (currentItems.length === 1 ? 'program' : 'programs') +
      (saved.size ? ` · ${saved.size} saved` : '');

    $('rows').innerHTML =
      currentItems
        .slice(0, limit)
        .map((x) => {
          const idx = all.indexOf(x);
          const isSaved = saved.has(x.title);
          let urgencyHtml = '';
          if (x.status === 'Open' && typeof x.daysLeft === 'number') {
            if (x.daysLeft === 0) {
              urgencyHtml = '<span class="urgency">Closes today</span>';
            } else if (x.daysLeft > 0 && x.daysLeft <= 10) {
              urgencyHtml = `<span class="urgency">${x.daysLeft}d left</span>`;
            } else if (x.daysLeft > 10 && x.daysLeft <= 35) {
              urgencyHtml = `<span class="urgency soon">${x.daysLeft}d left</span>`;
            }
          }
          const flagLabel = x.status === 'Results' ? 'Awards Out' : x.status;
          const scopeHtml = x.scope
            ? `<span class="scope-pill${x.localEligible === false ? ' restricted' : ''}">${escapeHtml(x.scope)}</span>`
            : '';

          return `<article>
            <div class="status-col">
              <strong class="flag ${escapeHtml(x.status)}">${escapeHtml(flagLabel)}</strong>
              <div class="when">${escapeHtml(x.note)}</div>
              ${urgencyHtml}
            </div>
            <div class="info">
              <div class="info-top">
                <small>${escapeHtml(levelLabels[x.level] || x.level)} &nbsp;/&nbsp; ${escapeHtml(x.agency)}</small>
                ${scopeHtml}
              </div>
              <h3><a href="${escapeHtml(x.url)}" target="_blank" rel="noopener">${escapeHtml(x.title)} ↗</a></h3>
              <p>${escapeHtml(x.desc)}</p>
              ${x.meta ? `<span class="info-meta">${escapeHtml(x.meta)}</span>` : ''}
            </div>
            <button type="button" class="save-btn" data-n="${idx}" aria-label="Save ${escapeHtml(x.title)}" aria-pressed="${isSaved}">${
              isSaved ? '★ Saved' : '☆ Save'
            }</button>
          </article>`;
        })
        .join('') ||
      `<p class="empty">${
        status === 'Saved'
          ? 'No saved grants yet. Click "☆ Save" beside any program to build a shortlist in your browser.'
          : 'No matching grant programs in this view. Try switching to "All programs" or resetting your filters.'
      }</p>`;

    $('more').hidden = limit >= currentItems.length;
    if (!$('more').hidden) {
      $('more').textContent = `Show more programs (${currentItems.length - limit} remaining) ↓`;
    }
  }

  function reset() {
    limit = 10;
    draw();
  }

  $('filters').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    status = b.dataset.key;
    reset();
    $('filters').querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  });

  $('rows').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-n]');
    if (!btn) return;
    const i = Number(btn.dataset.n);
    const key = all[i]?.title;
    if (!key) return;
    if (saved.has(key)) saved.delete(key);
    else saved.add(key);
    try {
      localStorage.setItem('tg-favorites', JSON.stringify([...saved]));
    } catch (err) {}
    draw();
    $('rows').querySelector(`[data-n="${i}"]`)?.focus({ preventScroll: true });
  });

  $('query').addEventListener('input', () => {
    if ($('query').value.trim()) status = 'All';
    reset();
  });

  $('level').addEventListener('change', reset);
  $('sort').addEventListener('change', reset);

  $('clear').addEventListener('click', () => {
    $('query').value = '';
    $('level').value = '';
    $('sort').value = 'due';
    status = 'All';
    reset();
  });

  $('more').addEventListener('click', () => {
    limit += 15;
    draw();
  });

  const exportBtn = $('exportGrants');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      if (!currentItems.length) return;
      const headers = ['Status', 'Deadline / Milestone', 'Level', 'Agency', 'Program', 'Eligible Applicants', 'Funding & Match', 'URL'];
      const rows = currentItems.map((x) => [
        x.status === 'Results' ? 'Awards Announced' : x.status,
        x.due || x.note || '',
        levelLabels[x.level] || x.level,
        x.agency,
        x.title,
        x.scope || '',
        x.meta || '',
        x.url
      ]);
      const csv = [headers, ...rows]
        .map((r) => r.map((v) => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(','))
        .join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
      a.download = `TrafficGrants-${status.toLowerCase()}-${today}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }

  function applyHash() {
    const raw = location.hash.replace('#dir-', '');
    if (['federal', 'state', 'regional', 'county'].includes(raw)) {
      status = 'All';
      $('query').value = '';
      $('level').value = raw;
      reset();
      $('active-grants')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && today !== getPTDate()) location.reload();
  });

  draw();
  applyHash();
  window.addEventListener('hashchange', applyHash);
})();
