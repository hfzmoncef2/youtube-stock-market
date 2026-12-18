// Shared by all chapters: navigation, opening, tooltip, bars, line charts on a log axis.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fmt = n => n.toLocaleString('en-US');
const short = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '') + ' million' : fmt(n);

const tip = {
  show(text, x, y) {
    const t = $('#tip'); t.textContent = text; t.hidden = false;
    t.style.left = Math.max(8, Math.min(x + 14, innerWidth - t.offsetWidth - 8)) + 'px';
    t.style.top = Math.max(8, y - t.offsetHeight - 12) + 'px';
  },
  hide() { $('#tip').hidden = true; }
};

// rows: [label, count, optional {faint, tip}] ; max: end of the scale ; value: text at the end of the bar
function bars(el, rows, { max, color, value }) {
  el.style.setProperty('--c', color);
  el.innerHTML = rows.map(([label, n, o = {}]) =>
    `<div class="bar ${o.faint ? 'faint' : ''}" data-tip="${esc(o.tip || '')}"${o.color ? ` style="--c:${o.color}"` : ''}><span>${esc(label)}</span>
     <span class="track"><i style="width:calc((100% - 64px) * ${(n / max).toFixed(4)})"></i><b>${esc(value(n))}</b></span></div>`).join('');
  el.addEventListener('pointermove', e => {
    const b = e.target.closest('.bar'); b && b.dataset.tip ? tip.show(b.dataset.tip, e.clientX, e.clientY) : tip.hide();
  });
  el.addEventListener('pointerleave', tip.hide);
}

// draws a chart again each time its width changes: draw(width) returns the SVG
const responsive = (el, draw) => { let w; const run = () => { if (el.clientWidth && el.clientWidth !== w) { w = el.clientWidth; el.innerHTML = draw(w); } }; new ResizeObserver(run).observe(el); run(); };

// series: [{name, start:'YYYY-MM-DD', v:[weekly values], faint}] ; names are written at the end of the lines
// With pics, each line ends on the channel's picture, and the lines draw themselves when the chart comes into view.
function logLines(el, series, { color, domain, ticks, base, format = short, height = 420, years, pics = false }) {
  const DAY = 864e5, t0 = s => Date.parse(s.start), at = (s, i) => t0(s) + i * 7 * DAY, L = 54, T = 12, B = 30;
  const from = Math.min(...series.map(t0)), to = Math.max(...series.map(s => at(s, s.v.length - 1)));
  const ly = Math.log(domain[0]), hy = Math.log(domain[1]); let H = height;
  let W, R, prog = pics && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1;
  const upto = s => Math.max(1, Math.round(prog * (s.v.length - 1)));
  const X = t => L + (t - from) / (to - from) * (W - L - R);
  const Y = v => H - B - (Math.log(v) - ly) / (hy - ly) * (H - T - B);
  function draw() {
    W = el.clientWidth; if(!W)return; H = el.closest('#reader[data-kind="comparison"]') && innerWidth >= 891
      ? Math.max(220,Math.min(height, Math.floor(innerHeight * .31)))
      : monitorHeight(el,height,.57);
    const small = W < 420; R = (small ? 104 : 156) + (pics ? 14 : 0);
    const names = series.map(s => ({ s, y: Y(s.v.at(-1)) })).sort((a, b) => a.y - b.y);
    names.forEach((n, i) => { if (i) n.y = Math.max(n.y, names[i - 1].y + 18); });      // no overlap
    el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart: ${esc(series.map(s => `${s.name} from ${format(s.v[0])} to ${format(s.v.at(-1))}`).join('; '))}">
      ${ticks.map(v => `<line class="grid ${v === base ? 'base' : ''}" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end">${format(v)}</text>`).join('')}
      ${years.map(([d, label]) => [X(Date.parse(d)), label]).map(([x, label]) => `<line class="grid" x1="${x}" x2="${x}" y1="${H - B}" y2="${H - B + 6}"/><text x="${x}" y="${H - 6}" text-anchor="middle">${label}</text>`).join('')}
      ${[...series].sort((a, b) => !!b.faint - !!a.faint).map(s => `<path fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" ${s.faint ? 'stroke-opacity=".5"' : ''} d="M${s.v.slice(0, upto(s) + 1).map((v, i) => X(at(s, i)).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}"/>`).join('')}
      ${pics ? series.map((s, j) => [s, j]).sort(([a], [b]) => !!b.faint - !!a.faint).map(([s, j]) => { const k = upto(s), x = X(at(s, k)), y = Y(s.v[k]), id = `${el.id}-pic${j}`;
        return `<g class="pic${s.faint ? ' faint' : ''}"><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="9"/></clipPath><circle cx="${x}" cy="${y}" r="11" fill="${color}"/>
          <image href="${s.pic}" x="${x - 9}" y="${y - 9}" width="18" height="18" clip-path="url(#${id})"/></g>`; }).join('') : ''}
      ${names.map(({ s, y }) => `<text class="name${prog < 1 ? ' later' : ''}" x="${W - R + (pics ? 22 : 10)}" y="${y + 5}">${esc(s.name)}${small ? '' : `<tspan class="value" dx="6">${format(s.v.at(-1))}</tspan>`}</text>`).join('')}
      <g class="dots"></g></svg>`;
  }
  el.addEventListener('pointermove', e => {
    const x = (e.clientX - el.getBoundingClientRect().left)*W/el.getBoundingClientRect().width;
    const t = from + Math.max(0, Math.min(1, (x - L) / (W - L - R))) * (to - from);
    const hit = series.map(s => ({ s, i: Math.round((t - t0(s)) / DAY / 7) })).filter(h => h.i >= 0 && h.i < h.s.v.length)
      .sort((a, b) => b.s.v[b.i] - a.s.v[a.i]);
    if (!hit.length) return tip.hide();
    el.querySelector('.dots').innerHTML = `<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${H - B}" stroke="currentColor" stroke-opacity=".35"/>` +
      hit.map(h => `<circle cx="${X(at(h.s, h.i))}" cy="${Y(h.s.v[h.i])}" r="4.5" fill="${color}" stroke="var(--bg)" stroke-width="2"/>`).join('');
    const day = new Date(t).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    tip.show(day + '\n' + hit.map(h => `${h.s.name}: ${format(h.s.v[h.i])}`).join('\n'), e.clientX, e.clientY);
  });
  el.addEventListener('pointerleave', () => { tip.hide(); const dots=el.querySelector('.dots'); if(dots)dots.innerHTML = ''; });
  new ResizeObserver(() => { if (el.clientWidth !== W) draw(); }).observe(el);
  draw();
  if (prog < 1) new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect();
    const t0 = performance.now(), D = 2600, step = t => { prog = Math.min(1, (t - t0) / D); draw(); if (prog < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); }, { threshold: .18 }).observe(el);
}


// Draw at the height of the current device, keeping text and hover targets at 1:1.
function monitorHeight(el, natural, fraction) {
  return el.closest('#exhibit') ? Math.max(198,Math.min(natural, Math.floor($('#display').clientHeight*fraction))) : natural;
}
