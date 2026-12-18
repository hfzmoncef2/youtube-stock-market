{ // Chapter 4: eight fingerprints, the full sheet, then baskets and size.
  const { cards, cols, grid, curve, rho, baskets, size } = window.CH4;

  // ---------- Eight checks: the reader forecasts the typical channel on a scale where the typical stock is marked ----------
  const verdictWord = { different: 'Not like a stock', abit: 'A bit like a stock', similar: 'Like a stock' };
  const val = x => parseFloat(x.replace('−', '-').replace('+', '').replace('%', ''));
  const scales = [[0, 10, .1], [-1, 1, .01], [-1, 1, .01], [0, 100, 1], [0, 20, .1], [-60, 5, 1], [0, 100, 1], [-3, 3, .1]];
  const unitOf = c => c.sp.endsWith('%') ? '%' : '';
  const show = (x, u, signed) => x === 0 ? '0' + u : (x < 0 ? '−' : signed && x > 0 ? '+' : '') + Math.abs(x).toFixed(u === '%' && Math.abs(x) >= 10 ? 0 : Math.abs(x) < 1 && !u ? 2 : 1) + u;
  const deck = $('#prints'), START = 1000;
  let wallet = START, done = 0, fees = [];
  deck.innerHTML = cards.map((c, i) => { const [lo, hi, st] = scales[i], P = v => (100 * (v - lo) / (hi - lo)).toFixed(2), u = unitOf(c), mid = (lo + hi) / 2;
    return `<div class="print" data-i="${i}">
      <p class="q" tabindex="-1"><span>Forecast ${i+1} of ${cards.length}</span>${esc(c.q)}</p>
      <p class="unit">${esc(c.unit)}, from ${show(lo, u, i === 5 || i === 7)} to ${show(hi, u, i === 5 || i === 7)}</p>
      <div class="scale" style="--stock-pos:${P(val(c.sp))}%;--channel-pos:${P(val(c.yt))}%">
        <span class="mk sp"><b>${c.sp}</b>stock</span><span class="mk yt"><b>${c.yt}</b>channel</span>
        <input type="range" min="${lo}" max="${hi}" step="${st}" value="${mid}" aria-label="Your forecast for the typical channel">
      </div>
      <p class="mine">Your forecast: <b>${show(mid, u, i === 5 || i === 7)}</b></p>
      <button type="button" class="lock">Check my forecast →</button>
      <div class="back" hidden><p class="won"></p><p class="tag ${c.v}">${verdictWord[c.v]}</p><p class="say">${esc(c.say)}</p>
        <button type="button" class="next">${i + 1 < cards.length ? `Forecast ${i+2} of ${cards.length} →` : 'See all eight'}</button></div></div>`; }).join('')
    + `<div class="recap" hidden><table><thead><tr><th>Check</th><th>Channel</th><th>Stock</th><th></th></tr></thead><tbody>${cards.map(c => `<tr><td>${esc(c.q)}</td><td class="yt">${c.yt}</td><td class="sp">${c.sp}</td><td><span class="tag ${c.v}">${verdictWord[c.v]}</span></td></tr>`).join('')}</tbody></table></div>`;
  deck.classList.add('one');
  const goto = k => { deck.querySelectorAll('.print').forEach(p => p.classList.toggle('current', +p.dataset.i === k)); };
  function focusForecast(node){
    node.focus({preventScroll:true});
    const box=node.getBoundingClientRect();
    // On short screens the next question can be entirely above the button.
    // Move only the nearest reading surface, and only enough to show the question.
    const frame=node.closest('#reader-body');
    const bounds=frame?frame.getBoundingClientRect():{top:0,bottom:innerHeight};
    if(box.bottom<bounds.top || box.top>bounds.bottom){
      const top=box.top<bounds.top?box.top-bounds.top-12:box.bottom-bounds.bottom+12;
      (frame||window).scrollBy({top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    }
  }
  const recap = () => { deck.querySelectorAll('.print').forEach(p => p.classList.remove('current')); deck.querySelector('.recap').hidden = false; $('#again-checks').hidden=false; deck.querySelector('.recap').tabIndex=-1;focusForecast(deck.querySelector('.recap')); $('#prints-all').hidden = true; };
  goto(0);
  const original = deck.innerHTML;
  const score = () => {
    const w = `<span class="wallet">Balance <b>$${wallet.toLocaleString('en-US')}</b></span>` + (done < cards.length ? ` <span class="step-no">${done} answered.</span>` : '');
    $('#prints-score').innerHTML = done < cards.length ? `${w} ${fees.length ? `$${fees.reduce((a, b) => a + b, 0)} in fees so far.` : 'Up to $100 per check.'}`
      : `${w} ${fees.length ? `$${fees.reduce((a, b) => a + b, 0)} in fees out of $${100 * fees.length}. ` : ''}Four checks came close to a stock. The four that matter most to an investor did not.`;
  };
  const focusQuestion=()=>{
    focusForecast(deck.querySelector('.current .q'));
  };
  $('#again-checks').onclick=()=>{
    wallet=START;fees=[];done=0;deck.innerHTML=original;
    $('#prints-all').hidden=false;$('#again-checks').hidden=true;score();focusQuestion();
  };
  const open = (card, guess) => {
    if (card.classList.contains('open')) return;
    const i = +card.dataset.i, c = cards[i], [lo, hi] = scales[i];
    if (guess !== undefined) { const err = Math.abs(guess - val(c.yt)) / (hi - lo), fee = Math.round(Math.max(0, 1 - 4 * err) * 10) * 10;
      fees.push(fee); wallet += fee; card.querySelector('.won').textContent = fee >= 70 ? `+$${fee}: sharp forecast` : fee > 0 ? `+$${fee}: not far` : '+$0: way off'; card.classList.add(fee >= 70 ? 'ok' : 'miss'); }
    card.classList.add('open'); card.querySelector('input').disabled = true; card.querySelector('.lock').hidden = true; card.querySelector('.back').hidden = false;
    done++; score();
    if(guess!==undefined){
      card.querySelector('.back').setAttribute('tabindex','-1');
      card.querySelector('.back').focus({preventScroll:true});
    }
  };
  deck.addEventListener('input', e => { const card = e.target.closest('.print'), i = +card.dataset.i, u = unitOf(cards[i]);
    card.querySelector('.mine b').textContent = show(+e.target.value, u, i === 5 || i === 7); card.style.setProperty('--me', (100 * (e.target.value - scales[i][0]) / (scales[i][1] - scales[i][0])) + '%'); });
  deck.addEventListener('click', e => {
    const b = e.target.closest('.lock'); if (b) { const card = b.closest('.print'); open(card, +card.querySelector('input').value); return; }
    const n = e.target.closest('.next'); if (n) { const k = +n.closest('.print').dataset.i + 1; if(k<cards.length){goto(k);focusQuestion()}else recap(); }
  });
  $('#prints-all').addEventListener('click', () => { deck.querySelectorAll('.print').forEach(c => open(c)); recap(); });
  score();

  // ---------- The full sheet: every row against its own stocks ----------
  const arrow = (v, ref) => { const n = s => parseFloat(s.replace('−', '-').replace('+', '')); return v === ref ? '' : n(v) > n(ref) ? ' ▲' : ' ▼'; };
  const label = { ref: 'reference', similar: 'similar', abit: 'a bit different', different: 'different', plain: 'by construction' };
  let ref = null;
  $('#sheet').innerHTML = `<table><thead><tr><th></th>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${grid.map(row => {
    if (!row) return '<tr class="gap"><td colspan="9"></td></tr>';
    const [name, kind, cells] = row; if (kind === 'ref') ref = cells;
    return `<tr class="${kind}"><th scope="row">${esc(name)}</th>${cells.map(([v, s], j) => `<td class="${s}" tabindex="0" data-tip="${esc(`${name}: ${v}\n${cols[j]}\n${s === 'ref' ? 'The reference for the rows below.' : `Against stocks: ${label[s]}${s === 'plain' ? '. Views cannot fall once the corrections are removed (chapter 3).' : '.'}`}`)}"><b>${v}</b><span>${s === 'ref' ? 'reference' : label[s] + (s === 'abit' || s === 'different' ? arrow(v, ref[j][0]) : '')}</span></td>`).join('')}</tr>`;
  }).join('')}</tbody></table>`;
  $('#sheet').addEventListener('pointermove', e => { const t = e.target.closest('td[data-tip]'); t ? tip.show(t.dataset.tip, e.clientX, e.clientY) : tip.hide(); });
  $('#sheet').addEventListener('pointerleave', tip.hide);
  
  const num = (v, d = 2) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(d);
  const pct = v => Math.round(100 * v) + '%';

  // ---------- Diversification curve, with a slider for the basket size ----------
  const Ns = curve.yt.map(r => r[0]);
  const at = (rows, n) => rows.find(r => r[0] === n);
  const slider = $('#basket-n');
  slider.max = Ns.length - 1;
  slider.value = Ns.indexOf(10);
  const floor = { yt: Math.sqrt(rho.yt[0]), sp: Math.sqrt(rho.sp[0]) };

  let geo = null;                       // last drawing, to turn a pointer position into a basket size
  // The reader bets first: how much risk do 100 stocks and 100 channels keep? The curves appear after the bet.
  const bet = { sp: .5, yt: .5 };
  let revealed = false;
  const drawCurve = W => {
    const H = monitorHeight(el,380,.47), L = 46, R = W < 520 ? 70 : 150, T = 14, B = 40, small = W < 520;
    geo = { W, L, R };
    const lx = Math.log(1), hx = Math.log(100);
    const X = n => L + (Math.log(n) - lx) / (hx - lx) * (W - L - R), Y = v => T + (1 - v) * (H - T - B);
    const line = (rows, k) => 'M' + rows.map(r => X(r[0]).toFixed(1) + ' ' + Y(r[k]).toFixed(1)).join('L');
    const band = rows => line(rows, 3) + 'L' + [...rows].reverse().map(r => X(r[0]).toFixed(1) + ' ' + Y(r[2]).toFixed(1)).join('L') + 'Z';
    const n = Ns[+slider.value], yt = at(curve.yt, n), sp = at(curve.sp, n);
    const end = (rows, c, name) => { const r = rows.at(-1); return `<text class="name" x="${X(100) + 10}" y="${Y(r[1]) + 5}" style="fill:${c}">${name}${small ? '' : `<tspan class="value" dx="6">${num(r[1])}</tspan>`}</text>`; };
    return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Volatility of a basket, as a share of one series. With ${n}: channels ${num(yt[1])}, stocks ${num(sp[1])}. With 100: channels ${num(curve.yt.at(-1)[1])}, stocks ${num(curve.sp.at(-1)[1])}.">
      ${[0, .2, .4, .6, .8, 1].map(v => `<line class="grid ${v ? '' : 'base'}" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end">${pct(v)}</text>`).join('')}
      ${[1, 2, 5, 10, 20, 50, 100].map(v => `<text x="${X(v)}" y="${H - 16}" text-anchor="middle">${v}</text>`).join('')}
      <text x="${(L + W - R) / 2}" y="${H}" text-anchor="middle">series in the basket</text>
      ${(() => { // the bet: one hollow marker per market at 100, kept after the reveal
        const ys = { sp: Y(bet.sp), yt: Y(bet.yt) }, ly = { ...ys };
        if (Math.abs(ly.sp - ly.yt) < 18) { const up = ly.sp <= ly.yt ? 'sp' : 'yt', dn = up === 'sp' ? 'yt' : 'sp', m = (ly.sp + ly.yt) / 2; ly[up] = m - 9; ly[dn] = m + 9; }
        return [['sp', 'var(--sp)'], ['yt', 'var(--yt)']].map(([k, c]) => `<circle cx="${X(100)}" cy="${ys[k]}" r="8" fill="var(--bg)" stroke="${c}" stroke-width="2.5" stroke-dasharray="${revealed ? '3 3' : ''}"/>
          ${revealed ? '' : `<text x="${X(100) + 14}" y="${ly[k] + 5}" style="fill:${c}">${(small ? '' : (k === 'sp' ? 'Stocks ' : 'Channels ')) + pct(bet[k])}</text>`}`).join(''); })()}
      ${revealed ? '' : `<text x="${(L + W - R) / 2}" y="${Y(.55)}" text-anchor="middle" class="soft">The curves appear after your bet.</text>`}
      ${!revealed ? '' : [['sp', 'var(--sp)'], ['yt', 'var(--yt)']].map(([k, c]) => `
        <line x1="${L}" x2="${W - R}" y1="${Y(floor[k])}" y2="${Y(floor[k])}" stroke="${c}" stroke-dasharray="4 5" stroke-opacity=".7"/>
        <path d="${band(curve[k])}" fill="${c}" fill-opacity=".14"/>
        <path d="${line(curve[k], 1)}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`).join('')}
      ${small || !revealed ? '' : `<text x="${W - R - 4}" y="${Y(floor.sp) - 7}" text-anchor="end">floor of stocks: the market</text>
        <text x="${W - R - 4}" y="${Y(floor.yt) + 18}" text-anchor="end">floor of channels</text>`}
      ${!revealed ? '' : `${end(curve.sp, 'var(--sp)', 'Stocks')}${end(curve.yt, 'var(--yt)', 'Channels')}
      <line x1="${X(n)}" x2="${X(n)}" y1="${T}" y2="${H - B}" stroke="currentColor" stroke-opacity=".35"/>
      ${[[sp, 'var(--sp)'], [yt, 'var(--yt)']].map(([r, c]) => `<circle cx="${X(n)}" cy="${Y(r[1])}" r="6" fill="${c}" stroke="var(--bg)" stroke-width="2"/>`).join('')}`}
    </svg>`;
  };
  const el = $('#fig-diversify');
  let width = 0;
  const redraw = () => {
    if (!el.clientWidth) return;
    width = el.clientWidth; el.innerHTML = drawCurve(width);
    const n = Ns[+slider.value], yt = at(curve.yt, n), sp = at(curve.sp, n);
    slider.setAttribute('aria-valuetext',n+' holdings');
    $('#basket-out').innerHTML = !revealed ? '' : n === 1
      ? 'With a single series, the basket keeps all of its risk.'
      : `With <b>${n}</b> series, a basket of channels keeps <b class="yt">${pct(yt[1])}</b> of the risk of one channel, a basket of stocks <b class="sp">${pct(sp[1])}</b> of the risk of one stock.`;
  };
  new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== width) redraw(); }).observe(el);
  slider.addEventListener('input', redraw);
  // Pointer on the chart (mouse, pen or finger): nearest basket size on the log axis.
  const follow = e => {
    if (!geo || !revealed) return;
    const box = el.getBoundingClientRect(), x = (e.clientX - box.left) * geo.W / box.width;
    const t = Math.max(0, Math.min(1, (x - geo.L) / (geo.W - geo.L - geo.R))), n = Math.exp(t * Math.log(100));
    let k = 0; Ns.forEach((m, i) => { if (Math.abs(Math.log(m / n)) < Math.abs(Math.log(Ns[k] / n))) k = i; });
    if (k !== +slider.value) { slider.value = k; redraw(); }
  };
  const betBox = $('#basket-bet');
  betBox.addEventListener('input', e => {
    const k = e.target.id === 'bet-sp' ? 'sp' : 'yt';
    bet[k] = +e.target.value / 100;
    e.target.nextElementSibling.textContent = e.target.value + '%';
    redraw();
  });
  betBox.querySelector('.reveal').addEventListener('click', () => {
    revealed = true; betBox.hidden = true; slider.disabled = false; redraw();
    const real = { sp: curve.sp.at(-1)[1], yt: curve.yt.at(-1)[1] }, close = k => Math.abs(bet[k] - real[k]) <= .07;
    const say = {
      // "a bit" or "much", from the size of the gap between the bet and the data
      sp: close('sp') ? 'Spot on for stocks.' : bet.sp < real.sp
        ? `Stocks keep ${real.sp - bet.sp > .2 ? 'much' : 'a bit'} more than you thought: the market hits all of them at once, so no basket removes it.`
        : `Stocks keep ${bet.sp - real.sp > .2 ? 'much' : 'a bit'} less than you thought, but the market part never goes away.`,
      yt: close('yt') ? 'Spot on for channels.' : bet.yt > real.yt
        ? `Channels go ${bet.yt - real.yt > .2 ? 'much' : 'a bit'} lower than you thought: they hardly move together, so their bad weeks cancel out.`
        : `Channels keep ${real.yt - bet.yt > .2 ? 'much' : 'a bit'} more than you thought, but far less than stocks.`,
    };
    $('#bet-result').innerHTML = `<p>Your bet: stocks <b class="sp">${pct(bet.sp)}</b>, channels <b class="yt">${pct(bet.yt)}</b>. In the data: stocks <b class="sp">${pct(real.sp)}</b>, channels <b class="yt">${pct(real.yt)}</b>. Your bets are the dotted circles on the right of the chart.</p><p>${say.sp} ${say.yt}</p>`;
  });
  slider.disabled = true;
  el.addEventListener('pointermove', follow);
  el.addEventListener('pointerdown', follow);
  el.style.touchAction = 'pan-y';
  el.style.cursor = 'crosshair'; // only does something once the curves are shown
  redraw();

  // ---------- Choice of basket: four ways to pick ten series, in each market ----------
  const choiceLabel = { 'one category': 'All in one category or sector', 'spread over categories': 'Spread over categories or sectors',
    'random': 'Picked at random', 'picked for low past correlation': 'Picked for low correlation in 2016–2017' };
  const order = ['one category', 'spread over categories', 'random', 'picked for low past correlation'];
  for (const k of ['yt', 'sp']) responsive($('#fig-choice-' + k), W => {
    const rows = order.map(c => baskets[k].find(r => r[0] === c)), row = 52, T = 6, H = T + row * rows.length + 28, small = W < 360;
    const L = 12, R = 52, X = v => L + v / .8 * (W - L - R), c = k === 'yt' ? 'var(--yt)' : 'var(--sp)';
    return `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${k === 'yt' ? 'Channels' : 'Stocks'}, baskets of ten: ${rows.map(r => `${choiceLabel[r[0]]} ${num(r[1])}`).join('; ')}">
      ${[0, .2, .4, .6, .8].map(v => `<line class="grid ${v ? '' : 'base'}" x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - 24}"/><text x="${X(v)}" y="${H - 6}" text-anchor="middle">${pct(v)}</text>`).join('')}
      ${rows.map((r, i) => { const y = T + row * i; return `<text x="0" y="${y + 15}">${choiceLabel[r[0]]}</text>
        <rect x="${X(0)}" y="${y + 22}" width="${X(r[1]) - X(0)}" height="14" fill="${c}" ${i < 2 ? '' : 'fill-opacity=".55"'}/>
        <line x1="${X(r[2])}" x2="${X(r[3])}" y1="${y + 29}" y2="${y + 29}" stroke="var(--ink)" stroke-width="1.5"/>
        <text class="name" x="${X(Math.max(r[1], r[3])) + 6}" y="${y + 34}">${pct(r[1])}</text>`; }).join('')}
    </svg>`;
  });

  // ---------- Size and volatility: how much steadier when ten times bigger, 1 - 10^(-beta) ----------
  const steadier = b => 100 * (1 - 10 ** -b);
  bars($('#fig-size'), [
    ['Independent shops (theory)', steadier(.5), { faint: true, color: 'var(--sp)', tip: 'Many small shops that share nothing: exponent 0.5' }],
    ['Firms', steadier(.2), { color: 'var(--sp)', tip: 'Yearly sales of firms: exponent about 0.2 (Stanley et al., 1996)' }],
    ['Channels, subscribers', steadier(size.beta_subs), { faint: true, tip: `Exponent ${num(size.beta_subs)}` }],
    ['Channels, views', steadier(size.beta), { tip: `Exponent ${num(size.beta)}, 95% interval ${num(size.ci[0])} to ${num(size.ci[1])}: ${Math.round(steadier(size.ci[0]))}% to ${Math.round(steadier(size.ci[1]))}% steadier` }],
  ], { max: 80, color: 'var(--yt)', value: n => Math.round(n) + '%' });
}
