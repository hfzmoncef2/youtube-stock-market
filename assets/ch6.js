{ // Chapter 6: the Adpocalypse. The twin, the line-up of categories, and the crash we could have missed.
  const { paths, lineup, perm, weeksAfter } = window.CH6;
  const pts = v => (v < 0 ? '−' : '+') + Math.abs(100 * v).toFixed(2);
  const outcomes = ['Subscribers', 'Views', 'Videos'];
  let outcome = 'Subscribers';
  // Display names: "Views" is the growth of total views here, not the views per week of chapters 3 to 5.
  const label = o => ({ Views: 'Total views', Videos: 'Uploads' })[o] || o;

  const tabs = $('#ad-tabs');
  tabs.innerHTML = outcomes.map(o => `<button type="button" data-o="${o}" aria-pressed="${o === outcome}">${label(o)}</button>`).join('');

  // ---------- News & Politics minus its benchmark, week by week ----------
  const twin = $('#fig-twin');
  let tw = 0;
  const drawTwin = () => {
    if (!twin.clientWidth) {tw=0;return;}
    const rows = paths[outcome], W = twin.clientWidth, H = monitorHeight(twin,330,.53), L = 58, R = 16, T = 34, B = 34;
    // Fit each metric, including the +1.697 point video week. Keep a symmetric scale.
    const peak = Math.max(...rows.map(r => Math.abs(r[1])));
    const step = peak <= .005 ? .002 : peak <= .01 ? .004 : .008;
    const lim = Math.max(step * 2.5, peak * 1.05);
    const dates = W < 432 ? [[-22, 'Oct 16'], [0, 'Mar 17'], [32, 'Oct 17']] :
      [[-22, 'Oct 2016'], [-11, 'Jan 2017'], [0, '20 March'], [15, 'July'], [32, 'Oct 2017']];
    const k0 = -22, k1 = 32, X = k => L + (k - k0) / (k1 - k0) * (W - L - R), Y = v => T + (lim - v) / (2 * lim) * (H - T - B);
    const seg = rows.map((r,i) => (i && rows[i-1][0]+1 === r[0] ? 'L' : 'M') + X(r[0]).toFixed(1) + ' ' + Y(r[1]).toFixed(1)).join('');
    const elect = [X(-20), X(-7)];
    twin.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${outcome}: weekly gap between News and Politics and its synthetic benchmark, from October 2016 to October 2017.">
      <rect x="${X(-.5)}" y="${T}" width="${X(k1) - X(-.5)}" height="${H - T - B}" fill="var(--tint)"/>
      <rect x="${elect[0]}" y="${T}" width="${elect[1] - elect[0]}" height="${H - T - B}" fill="var(--sp)" fill-opacity=".07"/>
      <text x="${(elect[0] + elect[1]) / 2}" y="${T - 10}" text-anchor="middle">${W < 520 ? 'Election' : 'US election to inauguration'}</text>
      <text x="${X(-.5) + 8}" y="${T - 10}">${W < 520 ? 'After boycott' : 'after the advertisers leave'}</text>
      ${[-2*step, -step, 0, step, 2*step].map(v => `<line class="grid ${v ? '' : 'base'}" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end">${v ? pts(v) : '0'}</text>`).join('')}
      ${dates.map(([k, t]) => `<text x="${X(k)}" y="${H - 10}" text-anchor="${k===32?'end':'middle'}">${t}</text>`).join('')}
      <line x1="${X(-.5)}" x2="${X(-.5)}" y1="${T}" y2="${H - B}" stroke="var(--ink)" stroke-width="1.5"/>
      <path d="${seg}" fill="none" stroke="var(--yt)" stroke-width="2.5" stroke-linejoin="round"/>
      ${rows.map(r => `<circle class="pt" data-tip="${esc(`Week ${r[0] >= 0 ? '+' : ''}${r[0]}: News & Politics ${pts(r[1])} points of weekly growth ${r[1] >= 0 ? 'above' : 'below'} its benchmark`)}" cx="${X(r[0])}" cy="${Y(r[1])}" r="3.5" fill="var(--yt)"/>`).join('')}
    </svg>`;
    tw = W;
  };
  twin.addEventListener('pointermove', e => { const p = e.target.closest('.pt'); p ? tip.show(p.dataset.tip, e.clientX, e.clientY) : tip.hide(); });
  twin.addEventListener('pointerleave', tip.hide);
  new ResizeObserver(() => { if (twin.clientWidth && twin.clientWidth !== tw) drawTwin(); }).observe(twin);

  // ---------- The line-up: every category gets the same treatment ----------
  const line = $('#fig-lineup');
  let lw = 0;
  const drawLineup = () => {
    if (!line.clientWidth) {lw=0;return;}
    const rows = [...lineup[outcome]].sort((a, b) => a[1] - b[1]), W = line.clientWidth, row = line.closest('#exhibit') ? 21 : 30, T = 8, H = T + row * rows.length + 30;
    const small = W < 520, L = small ? 128 : 190, R = 16, lim = .006, X = v => L + (v + lim) / (2 * lim) * (W - L - R);
    line.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${outcome}: estimate for each category given the treatment. News and Politics is inside the spread of the others.">
      ${(W < 340 ? [-.006,0,.006] : [-.006,-.003,0,.003,.006]).map(v => `<line class="grid ${v ? '' : 'base'}" x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - 26}"/><text x="${X(v)}" y="${H - 6}" text-anchor="middle">${v ? pts(v) : '0'}</text>`).join('')}
      ${rows.map((r, i) => { const y = T + row * i + row / 2, news = r[0] === 'News & Politics', c = news ? 'var(--yt)' : 'var(--soft)';
        return `<text x="${L - 12}" y="${y + 5}" text-anchor="end" class="${news ? 'name' : ''}" ${news ? 'style="fill:var(--yt)"' : ''}>${esc(small ? r[0].replace(' and Animation', '').replace(' & Technology', ' & Tech') : r[0])}</text>
          <line x1="${X(r[2])}" x2="${X(r[3])}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${news ? 3 : 2}" stroke-opacity="${news ? 1 : .55}"/>
          <circle cx="${X(r[1])}" cy="${y}" r="${news ? 7 : 5}" fill="${c}" stroke="var(--bg)" stroke-width="2"/>`; }).join('')}
    </svg>`;
    const p = perm[outcome], n = lineup[outcome].length;
    const r = Math.round(p * n), nth = r + (r === 1 ? 'st' : r === 2 ? 'nd' : r === 3 ? 'rd' : 'th');
    $('#lineup-out').textContent = `${label(outcome)}: of the ${n} categories, News & Politics has ${r === n ? 'the smallest gap' : `the ${nth} largest gap`}. Nothing sets it apart from categories that were never targeted.`;
    lw = W;
  };
  new ResizeObserver(() => { if (line.clientWidth && line.clientWidth !== lw) drawLineup(); }).observe(line);

  tabs.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    outcome = b.dataset.o; [...tabs.children].forEach(x => x.setAttribute('aria-pressed', x === b));
    drawTwin(); drawLineup();
  });
  drawTwin(); drawLineup();

  // ---------- How big a crash could we have missed? ----------
  const news = lineup.Subscribers.find(r => r[0] === 'News & Politics'), low = news[2];
  const missable = 1 - Math.exp(weeksAfter * low);
  const crash = $('#crash'), scale = $('#fig-crash');
  const drawCrash = () => {
    if (!scale.clientWidth) return;
    const x = +crash.value / 100, effect = Math.log(1 - x) / weeksAfter, seen = effect < low;
    const W = scale.clientWidth, H = 96, L = 8, R = 8, lo = -.016, hi = .006, X = v => L + (v - lo) / (hi - lo) * (W - L - R);
    scale.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="A drop of ${Math.round(100 * x)}% ${seen ? 'would' : 'would not'} stand out from our interval.">
      <rect x="${X(news[2])}" y="20" width="${X(news[3]) - X(news[2])}" height="28" fill="var(--yt)" fill-opacity=".18"/>
      <circle cx="${X(news[1])}" cy="34" r="6" fill="var(--yt)"/>
      <text x="${(X(news[2]) + X(news[3])) / 2}" y="14" text-anchor="middle">what we measured</text>
      <line x1="${X(0)}" x2="${X(0)}" y1="16" y2="56" stroke="var(--ink)" stroke-opacity=".5"/>
      <path d="M${X(effect)} 58l-7 12h14z" fill="${seen ? 'var(--ink)' : 'var(--soft)'}"/>
      <text x="${Math.max(42,X(effect))}" y="88" text-anchor="middle" class="name">a ${Math.round(100 * x)}% drop</text>
    </svg>`;
    $('#crash-out').innerHTML = x === 0 ? 'Move the slider to imagine a crash.'
      : seen ? `<b>Outside the 95% interval.</b> Ending October with ${Math.round(100 * x)}% fewer subscribers than without the shock falls outside our interval.`
             : `<b>We could have missed it.</b> Ending October with ${Math.round(100 * x)}% fewer subscribers than without the shock still fits inside our interval.`;
  };
  crash.addEventListener('input', drawCrash);
  new ResizeObserver(drawCrash).observe(scale);
  $('#crash-limit').textContent = Math.round(100 * missable) + '%';
}
