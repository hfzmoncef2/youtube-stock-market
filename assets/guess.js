{ // Stock or channel? Real abnormal growth of Netflix and MrBeast, two series close to the median of their market.
  const { guess } = window.CH1;
  const CARDS = [
    { key: 'netflix', cls: 'sp-card', name: 'Netflix, a stock', text: 'Good and bad weeks come in any order.' },
    { key: 'mrbeast', cls: 'yt-card', name: 'MrBeast, a channel', text: 'Good weeks come in a row, and so do bad ones.' }
  ];
  const bars = v => {
    const m = Math.max(...v.map(Math.abs)), w = 1000 / v.length;
    return `<svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">${v.map((x, i) => { const h = Math.max(.8, Math.abs(x) / m * 98);
      return `<rect x="${(i * w).toFixed(1)}" width="${(w * .78).toFixed(1)}" y="${(x > 0 ? 100 - h : 100).toFixed(1)}" height="${h.toFixed(1)}"/>`; }).join('')}<line x1="0" x2="1000" y1="100" y2="100"/></svg>`;
  };
  const el = $('#suspects');
  el.innerHTML = CARDS.map((c, i) => `<button type="button" data-key="${c.key}">${bars(guess[c.key])}<b>Choose ${'AB'[i]} →</b><span></span></button>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const right = b.dataset.key === 'mrbeast';
    [...el.children].forEach((x, i) => { const c = CARDS[i]; x.disabled = true; x.classList.add(c.cls); x.querySelector('b').textContent = c.name; x.querySelector('span').textContent = c.text; });
    $('#guess-answer').innerHTML = `<p class="said">${right ? 'Correct. Series B is MrBeast.' : 'Series A is Netflix. MrBeast is B.'}</p>
      <p>MrBeast’s good weeks tend to come in runs. His week-to-week correlation is <b class="yt">0.71</b>. For Netflix it’s <b class="sp">−0.04</b>, close to zero. We call this correlation persistence.</p>
      <p>The same pattern turns up across our sample. Median persistence is 0.73 for 89,734 channels and −0.05 for 473 stocks.</p>`;
    $('#guess-title').textContent='MrBeast had longer runs of good weeks';
    $('#guess-title').focus({ preventScroll: true });
  });
}
