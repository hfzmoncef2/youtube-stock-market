{ // Chapter 5: spikes, the lead after a spike, can the data fake it, momentum.
  const { scenarios, spikes: subSpikes, views } = window.CH5;
  // Since chapter 3 the price of a channel is its views per week. Subscribers only appear in the fakes game (its own box).
  const lead = { yt: views.lead, sp: window.CH5.lead.sp, avg: window.CH5.lead.avg };
  const momentum = { yt: views.momentum, sp: window.CH5.momentum.sp };
  const sv = views.spikes, ss = subSpikes;
  const one = v => v.toFixed(1);

  // ---------- How often, and do bursts come alone? ----------
  bars($('#fig-spikes'), [['Channels', sv.yt.spike_week_share], ['Stocks', ss.sp.spike_week_share, { faint: true }], ['Stocks, weekly averages', sv.avg.spike_week_share, { faint: true }], ['Pure noise', ss.noise.spike_week_share, { faint: true }]],
    { max: 6, color: 'var(--yt)', value: n => one(n) + '%' });
  bars($('#fig-follow'), [['Channels', sv.yt.continuation_share], ['Stocks', ss.sp.continuation_share, { faint: true }], ['Stocks, weekly averages', sv.avg.continuation_share, { faint: true }], ['Pure noise', ss.noise.continuation_share, { faint: true }]],
    { max: 20, color: 'var(--yt)', value: n => Math.round(n) + '%' });

  // ---------- The lead after a spike, with a slider on the weeks ----------
  const week = $('#lead-week');
  const leadChart = $('#fig-lead');
  let lw = 0;
  const drawLead = () => {
    if (!leadChart.clientWidth) return;
    const W = leadChart.clientWidth, H = monitorHeight(leadChart,380,.455), L = 40, R = W < 520 ? 16 : 190, T = 14, B = 40, small = W < 520, h = +week.value;
    const X = k => L + k / 12 * (W - L - R), Y = v => T + (2.5 - v) / 2.5 * (H - T - B);
    const path = (rows, k) => 'M' + rows.map(r => X(r[0]).toFixed(1) + ' ' + Y(r[k]).toFixed(1)).join('L');
    const band = rows => path(rows, 3) + 'L' + [...rows].reverse().map(r => X(r[0]).toFixed(1) + ' ' + Y(r[2]).toFixed(1)).join('L') + 'Z';
    const lines = [['avg', 'var(--sp)', 'Stocks, weekly averages', '6 5'], ['sp', 'var(--sp)', 'Stocks', ''], ['yt', 'var(--yt)', 'Channels', '']];
    const ends = lines.map(([k, c, name]) => ({ k, c, name, y: Y(lead[k][12][1]) })).sort((a, b) => a.y - b.y);
    ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 42); });
    const fit = Math.max(0, ends.at(-1).y + 22 - (H - B)); ends.forEach(e => e.y -= fit);
    leadChart.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lead after a spike, as a multiple of the jump. After 12 weeks: channels ${one(lead.yt[12][1])}, stocks ${one(lead.sp[12][1])}, stocks with weekly averages ${one(lead.avg[12][1])}.">
      ${[0, .5, 1, 1.5, 2, 2.5].map(v => `<line class="grid ${v === 1 ? 'base' : ''}" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end">${v}×</text>`).join('')}
      ${small ? '' : `<text x="${W - R - 4}" y="${Y(1) + 18}" text-anchor="end">1× = the jump is kept, nothing more</text>`}
      ${[0, 2, 4, 6, 8, 10, 12].map(k => `<text x="${X(k)}" y="${H - 16}" text-anchor="middle">${k}</text>`).join('')}
      <text x="${(L + W - R) / 2}" y="${H}" text-anchor="middle">weeks after the spike</text>
      ${lines.map(([k, c, , dash]) => `<path d="${band(lead[k])}" fill="${c}" fill-opacity=".13"/><path d="${path(lead[k], 1)}" fill="none" stroke="${c}" stroke-width="3" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linejoin="round"/>`).join('')}
      ${small ? '' : ends.map(e => `<text class="name" x="${X(12) + 10}" y="${e.y + 5}" style="fill:${e.c}">${e.name}</text><text x="${X(12) + 10}" y="${e.y + 22}">${one(lead[e.k][12][1])}× after 12 weeks</text>`).join('')}
      <line x1="${X(h)}" x2="${X(h)}" y1="${T}" y2="${H - B}" stroke="currentColor" stroke-opacity=".35"/>
      ${lines.map(([k, c]) => `<circle cx="${X(h)}" cy="${Y(lead[k][h][1])}" r="6" fill="${c}" stroke="var(--bg)" stroke-width="2"/>`).join('')}
    </svg>`;
    const yt = 2 * lead.yt[h][1], sp = 2 * lead.sp[h][1];
    $('#lead-out').innerHTML = h === 0
      ? 'The week of the spike: both are 2 points ahead of their usual path.'
      : `<b>${h} week${h > 1 ? 's' : ''}</b> later, the channel’s weekly views are <b class="yt">${one(yt)} points</b> ahead of the path they were on. The stock is <b class="sp">${one(sp)} points</b> ahead.`;
    lw = W;
  };
  new ResizeObserver(() => { if (leadChart.clientWidth && leadChart.clientWidth !== lw) drawLead(); }).observe(leadChart);
  week.addEventListener('input', drawLead);
  // Pointer on the chart (mouse, pen or finger): nearest week. The range input stays for keyboards and screen readers.
  const followWeek = e => {
    if (!lw) return;
    const box = leadChart.getBoundingClientRect(), x = (e.clientX - box.left) * lw / box.width, R = lw < 520 ? 16 : 190;
    const k = Math.max(0, Math.min(12, Math.round((x - 40) / (lw - 40 - R) * 12)));
    if (k !== +week.value) { week.value = k; week.dispatchEvent(new Event('input')); }
  };
  leadChart.addEventListener('pointermove', followWeek);
  leadChart.addEventListener('pointerdown', followWeek);
  leadChart.style.touchAction = 'pan-y';
  leadChart.style.cursor = 'crosshair';
  drawLead();

  // ---------- Can you fake YouTube? Pick a way to rebuild the stocks ----------
  const [yt, ...fakes] = scenarios;
  const picker = $('#fakes'), result = $('#fake-result');
  picker.innerHTML = fakes.map((f, i) => `<button type="button" data-i="${i}" aria-pressed="false">${esc(f[0])}</button>`).join('');
  const gauge = (label, v, target, max, unit, ok) => `<div class="gauge"><p>${label}</p>
      <div class="meter"><i style="width:${Math.min(100, v / max * 100).toFixed(1)}%"></i><span class="target" style="left:${(target / max * 100).toFixed(1)}%"></span></div>
      <p class="read"><b class="${ok ? 'hit' : 'off'}">${unit(v)}</b> <span>YouTube: ${unit(target)}</span></p></div>`;
  const show = i => {
    const [name, lead12, rep] = fakes[i];
    const leadOk = Math.abs(lead12 - yt[1]) < 1, repOk = Math.abs(rep - yt[2]) < 2;
    [...picker.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    result.innerHTML = `${gauge('Lead 12 weeks after a spike', lead12, yt[1], 8, v => v.toFixed(1) + '×', leadOk)}
      ${gauge('Weeks whose gain repeats the gain of the week before', rep, yt[2], 60, v => v.toFixed(1) + '%', repOk)}
      <p class="said">${leadOk && repOk ? 'Perfect fake.' : leadOk ? 'The lead matches, but the counts give it away: real counts almost never repeat the same weekly gain.' : repOk ? 'The weekly gains look real, but the lead is far too small.' : 'Neither number matches YouTube.'}</p>`;
  };
  picker.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
  show(1);

  // ---------- Momentum: past winners and past losers, next 13 weeks ----------
  const pctOf = x => Math.exp(x) - 1;
  for (const [k, c] of [['yt', 'var(--yt)'], ['sp', 'var(--sp)']]) responsive($('#fig-mom-' + k), W => {
    const rows = momentum[k], H = monitorHeight($('#fig-mom-' + k),300,.52), L = 46, R = 70, T = 12, B = 30, lo = -.55, hi = .75;
    const t = d => Date.parse(d), t0 = t(rows[0][0]), t1 = t(rows.at(-1)[0]);
    const X = d => L + (t(d) - t0) / (t1 - t0) * (W - L - R), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    const line = (j, dash) => `<path d="M${rows.map(r => X(r[0]).toFixed(1) + ' ' + Y(pctOf(r[j])).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${j === 1 ? 3 : 2}" ${dash ? 'stroke-dasharray="5 5" stroke-opacity=".7"' : ''}/>`;
    const last = j => pctOf(rows.at(-1)[j]);
    return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${k === 'yt' ? 'Channels' : 'Stocks'}: growth over the next 13 weeks of past winners and past losers, formed each week of 2018 and 2019.">
      ${[-.5, -.25, 0, .25, .5, .75].map(v => `<line class="grid ${v ? '' : 'base'}" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.round(Math.abs(v) * 100)}%</text>`).join('')}
      <text x="${X('2018-01-01')}" y="${H - 6}">${W < 320 ? 'Jan 18' : 'January 2018'}</text><text x="${X(rows.at(-1)[0])}" y="${H - 6}" text-anchor="end">mid-2019</text>
      ${line(2, true)}${line(1, false)}
      ${(() => { const yw = Y(last(1)) + 5, yl = Y(last(2)) + 5, up = yw <= yl, gap = 19; // keep the two labels apart, in their own order
        const [a, z] = up ? [yw, Math.max(yl, yw + gap)] : [Math.max(yw, yl + gap), yl];
        return `<text class="name" x="${W - R + 8}" y="${a}" style="fill:${c}">Winners</text><text x="${W - R + 8}" y="${z}">Losers</text>`; })()}
    </svg>`;
  });
}
