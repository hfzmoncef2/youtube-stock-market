// Extras for the whole story: reading bar, figures that slide in,
// and two games: call the next week (chapter 5), pull the ads (chapter 6). The basket bet of chapter 4 is in ch4.js.
// Everything is added from here, so the text of the chapters stays untouched.
{
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  // ---------- Game 1, chapter 5: call the next week ----------
  // Real abnormal weekly growth of MrBeast (views per week, CH5.views.mrbeast) and Netflix (price, CH1.guess), same weeks.
  const g = window.CH1 && window.CH5 && { netflix: window.CH1.guess.netflix, mrbeast: window.CH5.views.mrbeast }, ch5 = document.getElementById('full-5');
  if (g && ch5) {
    const ROUNDS = 12, START = 92, series = [['mrbeast', 'MrBeast', 'yt', 'a channel'], ['netflix', 'Netflix', 'sp', 'a stock']];
    const fig = make(`<figure class="wide game" id="call">
      <figcaption><h3>Your turn. Can you call next week better than a coin?</h3>
        <p>Each bar is one real week: MrBeast’s weekly views on the left, Netflix’s share price on the right. The line is each one’s usual pace, the average of its last 12 weeks. Will next week’s bar be <b>above</b> or <b>below</b> the line? Not higher or lower than the last bar: above or below the line. Make a call for both. ${ROUNDS} weeks to play.</p></figcaption>
      <div class="pair">${series.map(([k, name, c, what]) => `<div class="desk-${c}" data-k="${k}">
        <h4 class="${c}">${name} <span>${what}</span></h4><div class="mini"></div>
        <div class="calls"><button type="button" data-v="1">▲ Above the line</button><button type="button" data-v="-1">▼ Below the line</button></div>
        <p class="tally"></p></div>`).join('')}</div>
      <div id="call-end" role="status"></div></figure>`);
    // Shown only through the "Predict MrBeast's next week" button, not a second time in the notes.
    const shelf = document.createElement('div');
    shelf.hidden = true;
    shelf.append(fig);
    ch5.append(shelf);
    let locked = false, round = 0, picks = {}, right = { mrbeast: 0, netflix: 0 }, last = {};
    const draw = () => series.forEach(([k, , c]) => {
      const box = fig.querySelector(`[data-k="${k}"]`), v = g[k].slice(START - 16, START + round + 1), m = Math.max(...g[k].filter(Number.isFinite).map(Math.abs));
      const w = 100 / 30;
      box.querySelector('.mini').innerHTML = `<svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" x2="100" y1="25" y2="25"/>${v.map((x, i) => { const h = Math.max(.4, Math.abs(x) / m * 24);
          return `<rect class="${i === v.length - 1 && round ? 'new' : ''}" x="${(i * w).toFixed(2)}" width="${(w * .74).toFixed(2)}" y="${(x > 0 ? 25 - h : 25).toFixed(2)}" height="${h.toFixed(2)}"/>`; }).join('')}
        <rect class="next" x="${(v.length * w).toFixed(2)}" width="${(w * .74).toFixed(2)}" y="2" height="46"/></svg>`;
      box.querySelector('.tally').innerHTML = round ? `${last[k] ? '<b class="ok">✓ Right</b>' : '<b class="no">✗ Wrong</b>'} on the last week. Right ${right[k]} times out of ${round}.` : 'Your first call';
      box.querySelectorAll('.calls button').forEach(b => b.setAttribute('aria-pressed', picks[k] === +b.dataset.v));
    });
    fig.addEventListener('click', e => {
      const b = e.target.closest('.calls button'); if (!b || locked || round >= ROUNDS) return;
      picks[b.closest('[data-k]').dataset.k] = +b.dataset.v; draw();
      if (picks.mrbeast && picks.netflix) { locked = true; setTimeout(() => {
        series.forEach(([k]) => { last[k] = Math.sign(g[k][START + round + 1]) === picks[k]; if (last[k]) right[k]++; });
        round++; locked = false; picks = {}; draw();
        if (round === ROUNDS) {
          fig.querySelectorAll('.calls button').forEach(x => x.disabled = true);
          const hint = s => { let same = 0; for (let i = START + 1; i <= START + ROUNDS; i++) same += Math.sign(s[i]) === Math.sign(s[i - 1]); return same; };
          $('#call-end').innerHTML = `<p class="said">MrBeast: ${right.mrbeast}/${ROUNDS}. Netflix: ${right.netflix}/${ROUNDS}.</p>
            <p>For comparison, bet that next week goes the same way as this week. Over these ${ROUNDS} weeks it would have scored <b class="yt">${hint(g.mrbeast)}/${ROUNDS}</b> on MrBeast and <b class="sp">${hint(g.netflix)}/${ROUNDS}</b> on Netflix. Over all weeks from April 2017 to August 2019, it is right ${window.CH5.views.same}% of the time on MrBeast, and 45% on Netflix: close to a coin for both. That is what a price looks like: last week tells you almost nothing about the next one, for a channel’s views as for a stock.</p>`;
        }
      }, 350); }
    });
    draw();
  }

  // ---------- Game 3, chapter 6: pull the ads ----------
  const twin = document.getElementById('fig-twin');
  if (twin) {
    const fig = twin.closest('figure');
    const wrap = make('<div class="pullwrap"></div>'); twin.before(wrap); wrap.append(twin);
    const cover = make(`<div class="cover"><button type="button">Reveal the outcome →</button><span>20 March 2017</span></div>`);
    wrap.append(cover);
    let started = false;
    const place = () => { if (started) return; const l = twin.querySelector('svg line[stroke-width="1.5"]'); if (l) cover.style.left = (+l.getAttribute('x1')) + 'px'; };
    new ResizeObserver(place).observe(twin); new MutationObserver(place).observe(twin, { childList: true }); place();
    // keep the answer for after the button: the title asks the question first
    const h3 = fig.querySelector('figcaption h3');
    const title = () => {
      const metric = $('#ad-tabs [aria-pressed="true"]').textContent;
      h3.textContent = started ? 'News & Politics vs. benchmark · ' + metric.toLowerCase() :
        'After the boycott, what happens to ' + metric.toLowerCase() + '?';
    };
    $('#ad-tabs').addEventListener('click', title);
    title();
    cover.querySelector('button').addEventListener('click', () => {
      started = true; cover.classList.add('go');
      requestAnimationFrame(() => { cover.style.left = wrap.clientWidth + 'px'; });
      const label = cover.querySelector('span'), t0 = performance.now(), D = 3200, shock = Date.UTC(2017, 2, 20);
      const tick = () => {
        const f = motion ? Math.min(1, (performance.now() - t0) / D) : 1, day = new Date(shock + f * 32 * 7 * 864e5);
        label.textContent = day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
        if (f < 1) requestAnimationFrame(tick);
        else { cover.remove(); title(); h3.insertAdjacentHTML('afterend', '<p class="said pulled">The shaded weeks follow the boycott. Select a dot to see the gap.</p>'); }
      };
      requestAnimationFrame(tick);
    });
  }

}
