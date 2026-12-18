{
  const { tesla, persistence, survivors } = window.CH2;

  // Tesla: the daily price, and one value per week
  const weeks = 6, perWeek = 5, days = tesla.days.map(d => d[1]);
  const jump = (id, values, average) => responsive($(id), W => {
    const H = monitorHeight($(id),270,.55), T = 46, B = 30, L = 4, R = 4, lo = 15.5, hi = 24.5;
    const X = i => L + (i + .5) / (weeks * perWeek) * (W - L - R), Y = v => H - B - (v - lo) / (hi - lo) * (H - T - B);
    const pct = values.slice(1).map((v, k) => 100 * (v / values[k] - 1));
    const at = k => X(k * perWeek + (average ? 2 : 4));
    return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weekly changes of Tesla: ${pct.map(p => p.toFixed(0) + '%').join(', ')}">
      ${[0, 1, 2, 3, 4, 5, 6].map(k => `<line class="grid" x1="${L + k / weeks * (W - L - R)}" x2="${L + k / weeks * (W - L - R)}" y1="${T - 14}" y2="${H - B}"/>`).join('')}
      <path fill="none" stroke="var(--soft)" stroke-opacity=".7" stroke-width="1.5" d="M${days.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}"/>
      ${days.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="2" fill="var(--soft)"/>`).join('')}
      ${values.map((v, k) => average ? `<line x1="${X(k * perWeek) - 4}" x2="${X(k * perWeek + 4) + 4}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--sp)" stroke-width="5" stroke-linecap="round"/>`
        : `<circle cx="${at(k)}" cy="${Y(v)}" r="6" fill="var(--sp)" stroke="var(--bg)" stroke-width="2"/>`).join('')}
      ${pct.map((p, k) => `<text class="pct ${p > 10 ? 'hot' : ''}" ${W < 420 ? 'style="font-size:15px"' : ''} text-anchor="middle" x="${L + (k + 1.5) / weeks * (W - L - R)}" y="20">${(p < 0 ? '−' : '+') + Math.abs(p).toFixed(Math.abs(p) < 1 ? 1 : 0)}%</text>`).join('')}
      <text x="${L}" y="${H - 8}">8 October 2018</text><text x="${W - R}" y="${H - 8}" text-anchor="end">16 November</text></svg>`;
  });
  jump('#fig-last', tesla.last, false);
  jump('#fig-average', tesla.average, true);

  // Placebo: median persistence of the three groups
  responsive($('#fig-placebo'), W => {
    const small = W < 770, [stock, placebo, yt] = persistence.map(p => p[0]), row = $('#fig-placebo').closest('#exhibit') ? (small ? 72 : 65) : small ? 92 : 78, T = small ? 18 : 10, H = T + row * 3 + 46;
    const L = small ? 14 : 250, R = small ? 54 : 70, X = v => L + (v + .1) / .9 * (W - L - R), y = i => T + row * i + row / 2, num = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
    const rows = [['Stocks', 'S&P 500, last price of the week', stock, 'var(--sp)'], ['Placebo stocks', 'the same stocks, weekly averages', placebo, 'var(--sp)'], ['Channels', 'subscribers, weekly averages', yt, 'var(--yt)']];
    const gap = (a, b, i, text) => `<line x1="${X(a)}" x2="${X(a)}" y1="${y(i - 1) + 12}" y2="${y(i) + 5}" stroke="var(--soft)" stroke-dasharray="3 4"/>
      <line x1="${X(a)}" x2="${X(b) - 14}" y1="${y(i)}" y2="${y(i)}" stroke="var(--soft)" stroke-width="2"/><path d="M${X(b) - 12} ${y(i)}l-9 -5v10z" fill="var(--soft)"/>
      <text text-anchor="middle" x="${(X(a) + X(b)) / 2 - 6}" y="${y(i) + 22}">${text}</text>`;
    return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Persistence: stocks ${num(stock)}, placebo stocks ${num(placebo)}, channels ${num(yt)}">
      ${[0, .2, .4, .6, .8].map(v => `<line class="grid ${v ? '' : 'base'}" x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - 40}"/><text x="${X(v)}" y="${H - 20}" text-anchor="middle">${v || '0'}</text>`).join('')}
      ${small ? '' : `<text x="${X(0)}" y="${H - 2}" text-anchor="middle">last week tells nothing</text><text x="${X(.8)}" y="${H - 2}" text-anchor="middle">looks like last week</text>`}
      ${gap(stock, placebo, 1, small ? 'averaging' : 'averaging: +' + (placebo - stock).toFixed(2))}${gap(placebo, yt, 2, (small ? 'not explained: +' : 'not explained by averaging: +') + (yt - placebo).toFixed(2))}
      ${rows.map(([name, sub, v, c], i) => `<text class="name" font-size="17" x="${small ? 0 : 0}" y="${small ? y(i) - 30 : y(i) - 2}" style="font-size:17px">${name}</text><text x="0" y="${small ? y(i) - 14 : y(i) + 17}">${sub.replace('&', '&amp;')}</text>
        <circle cx="${X(v)}" cy="${y(i)}" r="9" fill="${c}" stroke="var(--bg)" stroke-width="2"/><text class="value-big" x="${X(v) + 17}" y="${y(i) + 7}">${num(v)}</text>`).join('')}</svg>`;
  });

  // Who is in the data: a sketch, not data
  responsive($('#fig-list'), W => {
    const H = 270, T = 26, B = 30, line = 118, E = 92, X = t => 4 + t * (W - E - 8);
    const curve = (a, b, k) => Array.from({ length: 25 }, (_, i) => [X(i / 24), a + (b - a) * Math.pow(i / 24, k)]);
    const path = p => 'M' + p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L');
    const inside = [[196, 34, 1.7], [222, 70, 2.2], [176, 92, 1.3]], out = [[206, 168, 1.1], [184, 190, 1], [232, 206, 1.4], [214, 228, 1]];
    return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sketch: channels that pass 10,000 subscribers are in the data, the others are missing">
      <line x1="4" x2="${X(1) + 8}" y1="${line}" y2="${line}" stroke="var(--ink)" stroke-width="1.5"/><text x="4" y="${line - 8}">10,000 subscribers</text>
      ${out.map(c => `<path d="${path(curve(...c))}" fill="none" stroke="var(--soft)" stroke-width="2" stroke-dasharray="5 5" stroke-opacity=".75"/>`).join('')}
      ${inside.map(c => `<path d="${path(curve(...c))}" fill="none" stroke="var(--yt)" stroke-width="3"/><circle cx="${X(1)}" cy="${c[1]}" r="5" fill="var(--yt)"/>`).join('')}
      <text class="name" x="${X(1) + 14}" y="66">In the</text><text class="name" x="${X(1) + 14}" y="84">data</text><text x="${X(1) + 14}" y="196">Missing</text>
      <text x="4" y="${H - 8}">2017</text><text x="${X(1)}" y="${H - 8}" text-anchor="end">September 2019</text></svg>`;
  });

  // Growth of one year: the pale part is the start, the rest is what was gained
  const max = 3;
  $('#fig-grow').innerHTML = [['Channels that start below 10,000 subscribers', survivors[0]], ['Channels that start at 10,000 or more', survivors[1]]].map(([label, g]) =>
    `<div><p>${label}</p><div class="row"><i style="width:calc((100% - 84px) * ${(1 / max).toFixed(3)})"></i><i style="width:calc((100% - 84px) * ${((g - 1) / max).toFixed(3)})"></i><b>${fmt(Math.round(1000 * g))}</b></div></div>`).join('');
}
