(() => {
  const panels = document.querySelectorAll('.awardpanel');
  const fmt = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  panels.forEach((panel) => {
    const scriptEl = panel.querySelector('script[type="application/json"]');
    if (!scriptEl) return;
    const data = JSON.parse(scriptEl.textContent);
    const search = panel.querySelector('input[type="search"]');
    const select = panel.querySelector('select');
    const exp = panel.querySelector('button');
    const out = panel.querySelector('output');
    const tbody = panel.querySelector('tbody');
    if (!search || !select || !exp || !out || !tbody) return;

    let rows = [];

    const escapeHtml = (s) =>
      String(s ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');

    function update() {
      const q = search.value.trim().toLowerCase();
      const cat = select.value;
      rows = data
        .filter(
          (r) =>
            r.join(' ').toLowerCase().includes(q) &&
            (!cat || r[1] === cat)
        )
        .sort((a, b) => Number(b.at(-1)) - Number(a.at(-1)));

      const sum = rows.reduce((acc, r) => acc + Number(r.at(-1) || 0), 0);
      out.textContent = `${rows.length} of ${data.length} awards shown · ${fmt.format(sum)} total`;

      tbody.innerHTML = rows
        .map(
          (r) =>
            '<tr>' +
            r
              .map((v, i) =>
                '<td>' +
                (i === r.length - 1 ? fmt.format(Number(v)) : escapeHtml(v)) +
                '</td>'
              )
              .join('') +
            '</tr>'
        )
        .join('');

      exp.disabled = !rows.length;
    }

    search.addEventListener('input', update);
    select.addEventListener('change', update);

    exp.addEventListener('click', () => {
      const headers = [...panel.querySelectorAll('th')].map((t) => t.textContent.trim());
      const csv = [headers, ...rows]
        .map((r) => r.map((v) => '"' + String(v ?? '').replaceAll('"', '""') + '"').join(','))
        .join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(
        new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' })
      );
      a.download = (panel.id || 'TrafficGrants-awards') + '.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });

    update();
  });
})();
