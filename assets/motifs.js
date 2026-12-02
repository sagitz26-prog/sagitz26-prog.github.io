// Invitation frames for the couple's editor. 
/* Hero frames ("motifs"), drawn in a 420x300 box. Strokes with class .ap draw themselves in;
   ornaments with class .lf bloom one after another (see site.css, html.mo). */
const MOTIFS = ['arch', 'wreath', 'deco', 'botanic', 'minimal'];
function drawArch(svg, motif) {
 motif = MOTIFS.includes(motif) ? motif : (svg.dataset.motif || 'arch');
 let s = 7, r = () => (s = s * 16807 % 2147483647) / 2147483647, n = 0, h = '';
 const f = v => v.toFixed(1);
 const leaf = (x, y, rot, sc) => `<g class="lf" style="--i:${n++}"><g transform="translate(${f(x)} ${f(y)}) rotate(${rot.toFixed(0)}) scale(${sc.toFixed(2)})"><use href="#leaf"/></g></g>`;
 const dot = (x, y, rr, o = .55) => `<circle class="lf" style="--i:${n++}" cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="currentColor" opacity="${o}"/>`;
 const line = (d, w = 1.2, o = 1) => `<path class="ap" pathLength="1" d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${o}"/>`;
 const flower = (x, y, sc) => { let p = ''; for (let k = 0; k < 5; k++) p += `<ellipse cx="0" cy="-7" rx="4.2" ry="7" transform="rotate(${k * 72})" fill="currentColor" opacity=".8"/>`; return `<g class="lf" style="--i:${n++}"><g transform="translate(${f(x)} ${f(y)}) scale(${sc.toFixed(2)})">${p}<circle r="3.2" fill="currentColor"/><circle r="1.6" fill="var(--i-bg,#fff)" opacity=".7"/></g></g>`; };
 if (motif === 'arch') {
  h += line('M60 300V170a150 150 0 0 1 300 0v130') + line('M74 300V172a136 136 0 0 1 272 0v128', .6, .7);
  for (const side of [-1, 1]) for (let i = 0; i < 26; i++) { const a = Math.PI * (i / 25) * .92, ang = side > 0 ? a : Math.PI - a; const x = 210 + 150 * Math.cos(Math.PI - ang) * (side > 0 ? -1 : 1), y = 170 - 150 * Math.sin(ang);
   if (i < 4 || i > 21) continue; h += leaf(x, y, (side > 0 ? -1 : 1) * (i * 7) + r() * 60 - 30, .5 + r() * .6); if (i % 5 === 0) h += dot(x, y, 3 + r() * 3); }
  for (const side of [-1, 1]) for (let k = 0; k < 7; k++) h += leaf(210 + side * (150 + r() * 10), 300 - k * 20 - r() * 10, (side > 0 ? -60 : 240) + r() * 50, .5 + r() * .5);
 } else if (motif === 'wreath') {
  // a laurel wreath around a round window, tied with a small bow
  h += line('M210 42a118 118 0 1 1 -0.1 0', .7, .55) + line('M210 56a104 104 0 1 1 -0.1 0', 1.1);
  for (const side of [-1, 1]) for (let i = 0; i < 22; i++) { const t = .12 + i * .039, ang = Math.PI / 2 + side * (Math.PI * t * 1.0); const R = 118 + (i % 2 ? 6 : -4);
   const x = 210 + R * Math.cos(ang) * -1, y = 160 + R * Math.sin(ang); const tang = ang * 180 / Math.PI + (side > 0 ? 180 : 0);
   h += leaf(x, y, -tang + (i % 2 ? 35 : -35) * side, .55 + r() * .3); if (i % 6 === 3) h += dot(x, y, 2.6 + r() * 2, .6); }
  h += `<g class="lf" style="--i:${n++}"><path d="M210 282c-14-12-30-12-34-4s12 12 34 4c22 8 38 4 34-4s-20-8-34 4z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M210 282l-12 16M210 282l12 16" stroke="currentColor" stroke-width="1.2" fill="none"/><circle cx="210" cy="282" r="3" fill="currentColor"/></g>`;
 } else if (motif === 'deco') {
  // art deco: a stepped frame, a sunburst and fine diamonds
  h += line('M92 300V64l14-14h208l14 14v236', 1.4) + line('M104 300V70l10-10h192l10 10v230', .6, .8);
  for (let k = 0; k < 17; k++) { const a = Math.PI + Math.PI * (k / 16); const x1 = 210 + 30 * Math.cos(a), y1 = 50 + 30 * Math.sin(a) * .8, x2 = 210 + (k % 2 ? 62 : 82) * Math.cos(a), y2 = 50 + (k % 2 ? 62 : 82) * Math.sin(a) * .8;
   h += `<path class="lf" style="--i:${n++}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="currentColor" stroke-width="${k % 2 ? .6 : 1.1}" opacity=".9"/>`; }
  h += `<g class="lf" style="--i:${n++}"><path d="M210 20l10 14-10 14-10-14z" fill="currentColor"/><path d="M210 4l5 8-5 8-5-8z" fill="currentColor" opacity=".6"/></g>`;
  for (const side of [-1, 1]) { h += `<g class="lf" style="--i:${n++}">` + [0, 1, 2].map(k => `<path d="M${210 + side * (128 + k * 10)} ${120 + k * 22}h${side * 16}" stroke="currentColor" stroke-width=".9"/>`).join('') + '</g>';
   h += `<path class="lf" style="--i:${n++}" d="M${210 + side * 118} ${270}l6 10-6 10-6-10z" fill="currentColor" opacity=".8"/>`;
   for (let k = 0; k < 6; k++) h += dot(210 + side * 98, 96 + k * 34, 1.6, .7); }
 } else if (motif === 'botanic') {
  // an oval frame with clusters of flowers and leaves
  h += line('M210 30a112 135 0 1 1 -0.1 0', 1.1) + line('M210 42a100 123 0 1 1 -0.1 0', .6, .7);
  const cluster = (cx, cy, dir) => { for (let k = 0; k < 9; k++) h += leaf(cx + dir * (r() * 50 - 10), cy + r() * 50 - 25, r() * 360, .55 + r() * .45);
   h += flower(cx, cy, 1.25) + flower(cx + dir * 26, cy + 18, .9) + flower(cx - dir * 14, cy - 24, .75); for (let k = 0; k < 5; k++) h += dot(cx + dir * (r() * 60 - 20), cy + r() * 60 - 30, 1.8 + r() * 1.5, .6); };
  cluster(300, 70, 1); cluster(122, 252, -1);
  for (let k = 0; k < 6; k++) h += leaf(318 + r() * 12, 120 + k * 18, 70 + r() * 40, .5 + r() * .3) + leaf(100 - r() * 12, 200 - k * 18, 250 + r() * 40, .5 + r() * .3);
 } else {
  // minimal: two fine lines and a single diamond
  h += line('M92 300V46a16 16 0 0 1 16-16h204a16 16 0 0 1 16 16v254', 1) + line('M104 300V54a12 12 0 0 1 12-12h188a12 12 0 0 1 12 12v246', .5, .7);
  h += `<g class="lf" style="--i:${n++}"><rect x="203" y="23" width="14" height="14" transform="rotate(45 210 30)" fill="var(--i-bg,#fff)" stroke="currentColor" stroke-width="1"/><circle cx="210" cy="30" r="2.2" fill="currentColor"/></g>`;
  h += `<path class="lf" style="--i:${n++}" d="M150 30h40M230 30h40" stroke="currentColor" stroke-width=".6"/>`;
 }
 svg.dataset.motif = motif; svg.innerHTML = h;
}

window.drawArch = drawArch; window.MOTIFS = MOTIFS;
