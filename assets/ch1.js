{
  const { channels, sectors } = window.CH1;

  // $1,000 in each channel, by subscribers and by weekly views. Full colour for the winner.
  const worth = key => channels.map(c => ({ name: c.name, start: c.start, faint: c.key !== 'pewdiepie', pic: `assets/img/${c.key}.jpg`, v: c[key].map(x => 1000 * x / c[key][0]) }));
  const dollars = v => '$' + fmt(Math.round(v / 10) * 10);
  for (const [id, key] of [['#fig-subs', 'subs'], ['#fig-views', 'views']])
    logLines($(id), worth(key), {
      color: 'var(--yt)', domain: [260, 8000], ticks: [500, 1000, 2000, 4000, 8000], base: 1000, format: dollars, height: 360, pics: true,
      years: [['2018-01-01', '2018'], ['2019-01-01', '2019']]
    });

  // One bar for all channels: the part we keep, and what each rule removes
  const n0 = 133516, n1 = 120297, n2 = 89734, pc = n => Math.round(100 * n / n0) + '%';
  const parts = [['keep', n2, 'Kept: at least 52 weeks of abnormal growth'],
    ['next', n1 - n2, 'Removed next: fewer than 52 weeks of abnormal growth'],
    ['first', n0 - n1, 'Removed first: not 52 weeks of history with 10,000 subscribers, October 2016 to August 2019']];
  $('#fig-funnel').innerHTML = `<p class="total">${fmt(n0)} channels with a weekly subscriber count</p>
    <div class="split-bar" role="img" aria-label="${esc(parts.map(p => `${p[2]}: ${fmt(p[1])}`).join('; '))}">${parts.map(([k, n], i) => `<i class="${k}" style="flex:${n} 1 0">${i ? '' : `${fmt(n)} · ${pc(n)}`}</i>`).join('')}</div>
    <ul>${parts.map(([k, n, l]) => `<li><span class="sw ${k}"></span><span>${esc(l)}</span><b>${fmt(n)} <span>${pc(n)}</span></b></li>`).join('')}</ul>`;

  const draw = (id, { rows, total }, color, unit, top) => bars($(id),
    rows.map(([k, n], i) => [k, n, { faint: i >= top, tip: `${k}\n${fmt(n)} ${unit}` }]),
    { max: 0.19 * total, color, value: n => (100 * n / total).toFixed(1) + '%' });
  draw('#fig-yt', sectors.youtube, 'var(--yt)', 'channels', 4);
  draw('#fig-sp', sectors.sp500, 'var(--sp)', 'companies', 99);
}
