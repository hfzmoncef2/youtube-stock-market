{
  const { persistence: p, falls, hills, pass, corrections } = window.CH3;
  const num = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);

  // Logan Paul: the total (a line) and the views of each week (bars), with one week picked by the reader
  { const { start, weekly } = window.CH3.logan, t0 = Date.parse(start), n = weekly.length;
    let tot = 0; const total = weekly.map(v => tot += v || 0) .map(v => v / 1000);       // billions
    const date = i => new Date(t0 + i * 7 * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const mil = v => (v >= 10 ? Math.round(v) : v.toFixed(1)) + ' million';
    let pick = 48;                                                                    // mid-January 2018: views halve in one week
    const slider = $('#odo-week');
    slider.max = n - 1;
    slider.addEventListener('input', () => { pick = +slider.value; draw(); });
    const frame = (W, H, L, B) => ({ X: i => L + (i + .5) / n * (W - L - 8), H, B });
    const years = (X, H) => [['2018', (Date.UTC(2018, 0, 1) - t0) / 6048e5], ['2019', (Date.UTC(2019, 0, 1) - t0) / 6048e5]].map(([y, i]) => `<line class="grid" x1="${X(i)}" x2="${X(i)}" y1="8" y2="${H - 26}"/><text x="${X(i)}" y="${H - 6}" text-anchor="middle">${y}</text>`).join('');
    const draw = () => {
      if (!$('#fig-speed').clientWidth) return;
      slider.value = pick;
      slider.setAttribute('aria-valuetext',date(pick));
      $('#odo-date').textContent = date(pick);
      $('#fig-odometer').innerHTML = odo($('#fig-odometer').clientWidth); $('#fig-speed').innerHTML = spd($('#fig-speed').clientWidth);
      const a = weekly[pick - 1], b = weekly[pick];
      $('#odo-out').innerHTML = a && b ? `<b>${mil(b)} views</b> this week, compared with ${mil(a)} the week before. That’s <b class="yt">${b >= a ? '+' : '−'}${Math.round(Math.abs(100 * (b / a - 1)))}%</b>. The running total reached ${total[pick].toFixed(2)} billion.` : 'YouTube corrected the counter in one of these two weeks. Move to another week to compare.';
    };
    const odo = W => { const { X, H } = frame(W, 190, 52, 26), top = 5, Y = v => 12 + (1 - v / top) * (H - 38);
      return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Total views gained by Logan Paul since February 2017: about ${total.at(-1).toFixed(1)} billion by August 2019, always going up.">
        ${[0, 1, 2, 3, 4, 5].map(v => `<line class="grid ${v ? '' : 'base'}" x1="52" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}"/><text x="44" y="${Y(v) + 5}" text-anchor="end">${v ? v + ' bn' : '0'}</text>`).join('')}${years(X, H)}
        <path d="M${total.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}" fill="none" stroke="var(--yt)" stroke-width="3"/>
        <line x1="${X(pick)}" x2="${X(pick)}" y1="8" y2="${H - 26}" stroke="currentColor" stroke-opacity=".35"/><circle cx="${X(pick)}" cy="${Y(total[pick])}" r="6" fill="var(--yt)" stroke="var(--bg)" stroke-width="2"/></svg>`; };
    const spd = W => { const { X, H } = frame(W, 190, 52, 26), top = 120, Y = v => 12 + (1 - v / top) * (H - 38), bw = Math.max(1, (W - 60) / n - 1);
      return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Views per week of Logan Paul: from about 13 million in February 2017 to a peak of 108 million in August 2017, then down to under 10 million.">
        ${[0, 40, 80, 120].map(v => `<line class="grid ${v ? '' : 'base'}" x1="52" x2="${W - 8}" y1="${Y(v)}" y2="${Y(v)}"/><text x="44" y="${Y(v) + 5}" text-anchor="end">${v ? v + ' m' : '0'}</text>`).join('')}${years(X, H)}
        ${weekly.map((v, i) => v === null ? '' : `<rect x="${(X(i) - bw / 2).toFixed(1)}" width="${bw.toFixed(1)}" y="${Y(v).toFixed(1)}" height="${(Y(0) - Y(v)).toFixed(1)}" fill="var(--yt)" fill-opacity="${i === pick || i === pick - 1 ? 1 : .35}"/>`).join('')}
        <rect class="hit" x="52" y="0" width="${W - 60}" height="${H - 26}" fill="transparent"/></svg>`; };
    const move = e => { const r = e.currentTarget.getBoundingClientRect(), i = Math.round((e.clientX - r.left - 52) / (r.width - 60) * n - .5); if (i >= 1 && i < n && i !== pick) { pick = i; draw(); } };
    for (const id of ['#fig-odometer', '#fig-speed']) { $(id).addEventListener('pointermove', move); $(id).addEventListener('click', move); }
    let w = 0; new ResizeObserver(() => { const x = $('#fig-speed').clientWidth; if (x && x !== w) { w = x; draw(); } }).observe($('#fig-speed'));
  }

  bars($('#fig-corrections'), corrections, { max: 100, color: 'var(--yt)', value: n => (n === 2 ? 'about ' : '') + n + '%' });

  // Round 1: one line per candidate, the channels (red) and their stocks (blue) piled up by persistence
  const keys = [['subscribers', 'Subscribers'], ['views', 'Total views'], ['weekly', 'Views per week']];
  const share = v => v < 1 ? 'under 1%' : Math.round(v) + '%';
  $('#fig-hills').classList.add('hills');
  responsive($('#fig-hills'), W => {
    const small = W < 805, L = small ? 0 : 170, R = small ? 0 : 190, row = small ? 148 : 122, hill = 84, T = 8, H = T + row * keys.length + 52, top = Math.max(...Object.values(hills).flat());
    const X = v => L + (v + 1) / 2 * (W - L - R), base = i => T + row * i + row - 14;
    const path = (h, y) => { const a = h.findIndex(v => v > 0), b = h.findLastIndex(v => v > 0); let d = `M${X(-1 + a * .05).toFixed(1)} ${y}`; for (let i = a; i <= b; i++) d += `V${(y - h[i] / top * hill).toFixed(1)}H${X(-1 + (i + 1) * .05).toFixed(1)}`; return d + `V${y}Z`; };
    return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Persistence of every channel and every stock. ${keys.map(([k, n]) => `${n}: typical channel ${num(p[k])}, typical stock ${num(p.stocks)}, ${share(pass[k])} of channels could pass for a stock`).join('. ')}.">
      ${[-1, -.5, 0, .5, 1].map(v => `<line class="grid ${v ? '' : 'base'}" x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - 48}"/><text x="${X(v)}" y="${H - 30}" text-anchor="${v === -1 && small ? 'start' : v === 1 && small ? 'end' : 'middle'}">${v ? String(v).replace('-', '−') : '0'}</text>`).join('')}
      <text x="${X(0)}" y="${H - 8}" text-anchor="middle">${small ? 'no idea' : 'a good week says nothing'}</text><text x="${X(1)}" y="${H - 8}" text-anchor="end">${small ? 'a good one' : 'it announces another one'}</text><text x="${X(-1)}" y="${H - 8}">${small ? 'a bad one' : 'it announces a bad one'}</text>
      ${keys.map(([k, n], i) => { const y = base(i), a = p[k], b = p.stocks;
        const tag = (v, c, right) => `<line x1="${X(v)}" x2="${X(v)}" y1="${y - hill - 2}" y2="${y}" stroke="var(--${c})" stroke-width="1.5" stroke-dasharray="4 4"/><text class="num ${c === 'yt' ? 'r' : 'b'}" x="${X(v) + (right ? 6 : -6)}" y="${y - hill + 8}" text-anchor="${right ? 'start' : 'end'}">${num(v)}</text>`;
        return `<line class="grid" x1="${small ? 0 : L}" x2="${W - R}" y1="${y}" y2="${y}"/>
        <path d="${path(hills.stocks, y)}" fill="var(--sp)" fill-opacity=".38"/><path d="${path(hills[k], y)}" fill="var(--yt)" fill-opacity=".55"/>
        ${tag(b, 'sp', false)}${tag(a, 'yt', k === 'weekly')}
        <text class="name" x="0" y="${small ? y - hill - 20 : y - 36}">${n}</text>
        <text class="own" x="${small ? W : W - R + 22}" y="${small ? y - hill - 20 : y - 36}" ${small ? 'text-anchor="end"' : ''}>${share(pass[k])}${small ? ' pass' : ''}</text>
        ${small ? '' : `<text x="${W - R + 22}" y="${y - 17}">could pass for a stock</text>`}`; }).join('')}</svg>`;
  });

  // Round 2: weeks that go down
  bars($('#fig-falls'), [['Stocks', falls.stocks, { color: 'var(--sp)' }], ['Views per week', falls.weekly], ['Subscribers', falls.subscribers]], { max: 60, color: 'var(--yt)', value: n => Math.round(n) });
}
