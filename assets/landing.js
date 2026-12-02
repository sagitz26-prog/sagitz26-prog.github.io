// Hl landing page. 
(function () {
const { $, $$, esc, api, toast } = Z;
const S = { venue: 'אחוזת התאנה', time: '19:30' }; // for the live-broadcast preview scene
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

function playerHTML(live){
 return `<svg class="scene" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><radialGradient id="pg" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#5a2a35"/><stop offset="1" stop-color="#12060a"/></radialGradient><linearGradient id="cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7ecdd"/><stop offset="1" stop-color="#d6bfa8"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#pg)"/>
  ${Array.from({length:40},(_,i)=>`<circle cx="${(i*131)%640}" cy="${20+(i*61)%130}" r="${i%4?1.6:2.6}" fill="#f3e2b8" opacity="${.35+(i%5)*.12}"/>`).join('')}
  <path d="M0 300h640v60H0z" fill="#1d0b11"/>
  <path d="M190 120h260" stroke="#d8b878" stroke-width="3"/><path d="M190 120c40 30 220 30 260 0" fill="url(#cl)" opacity=".92"/>
  <path d="M200 120v185M440 120v185" stroke="#d8b878" stroke-width="4"/>
  ${[0,1,2,3,4,5,6].map(i=>`<circle cx="${205+i*38}" cy="${124+Math.sin(i/6*Math.PI)*18}" r="7" fill="#f2c9c4"/>`).join('')}
  <g transform="translate(286 196)"><circle cx="0" cy="0" r="13" fill="#2b1d16"/><path d="M-20 112v-72c0-22 9-28 20-28s20 6 20 28v72z" fill="#2b1d16"/></g>
  <g transform="translate(354 196)"><circle cx="0" cy="0" r="13" fill="#3d2a22"/><path d="M-30 112l12-82c2-14 8-18 18-18s16 4 18 18l12 82z" fill="#fbf6ec"/><path d="M-12 -8c4-12 20-12 24 0l6 50h-36z" fill="#fff" opacity=".55"/></g>
  ${[120,520].map(x=>`<rect x="${x-6}" y="250" width="12" height="50" fill="#f3e2b8"/><ellipse class="flicker" cx="${x}" cy="240" rx="6" ry="12" fill="#ffd27a"/><circle cx="${x}" cy="240" r="30" fill="#ffd27a" opacity=".12"/>`).join('')}
 </svg>
 <div class="hud"><div class="row"><span class="badge ${live?'':'off'}">${live?'<span class="dot" style="background:#fff"></span>LIVE':'השידור יתחיל בקרוב'}</span><span class="viewers" data-viewers>${live?'צופים 214':''}</span></div>
 <div class="cap"><b>${esc(live?'החופה מתחילה':'תצוגה מקדימה')}</b>${esc(S.venue)} · ${esc(S.time)}</div></div><div class="hearts"></div>`;
}

const DESIGNS = [
  { id: 'champagne', name: 'שמפניה', sub: 'שנהב וזהב חם', b: '#fbf6ec', i: '#2b1d16', g: '#b8924a', k: '#2b0d18', kt: '#f3e2b8', slug: 'maya-omer', pair: 'מאיה ועומר', date: '20.05.2027', m: 'arch', ph: 'm_smpmayahero00001', mono: 'M&O', ev: '2027-05-20T19:30:00+03:00', long: 'יום חמישי, 20 במאי 2027' },
  { id: 'bordeaux', name: 'בורדו', sub: 'יין עמוק וזהב', b: '#2b0d18', i: '#f7ecdd', g: '#dcbc7f', k: '#dcbc7f', kt: '#2b0d18', slug: 'shira-daniel', pair: 'שירה ודניאל', date: '24.06.2027', m: 'deco', ph: 'm_smpshirhero00001', mono: 'S&D', ev: '2027-06-24T19:00:00+03:00', long: 'יום חמישי, 24 ביוני 2027' },
  { id: 'midnight', name: 'חצות', sub: 'כחול לילה וכסף', b: '#0e1424', i: '#eef1f7', g: '#cfd6e4', k: '#cfd6e4', kt: '#0e1424', slug: 'yael-amit', pair: 'יעל ועמית', date: '09.09.2027', m: 'wreath', ph: 'm_smpyaelhero00001', mono: 'Y&A', ev: '2027-09-09T19:30:00+03:00', long: 'יום חמישי, 9 בספטמבר 2027' },
  { id: 'blush', name: 'ורד · חינה', sub: 'ורוד אבקתי וזהב ורוד', b: '#f6e8e3', i: '#3b2326', g: '#b47b6b', k: '#5a2f36', kt: '#fbe9e3', slug: 'liron-tom-henna', pair: 'לירון ותום', date: '01.07.2027', m: 'botanic', mono: 'L&T', ev: '2027-07-01T19:30:00+03:00', long: 'יום חמישי, 1 ביולי 2027', henna: 1 },
  { id: 'mono', name: 'מונוכרום', sub: 'שחור, לבן ונייר', b: '#f6f6f3', i: '#121212', g: '#1d1d1d', k: '#121212', kt: '#ffffff', slug: 'tamar-yoni', pair: 'תמר ויוני', date: '15.04.2027', m: 'minimal', mono: 'T&Y', ev: '2027-04-15T12:00:00+03:00', long: 'יום חמישי, 15 באפריל 2027' }];

/* hero phone: a real couple inside the frame; it changes design by itself until someone picks one */
let cur = null, ev = null, auto = true;
DESIGNS.filter(d => d.ph).forEach(d => { const i = new Image(); i.src = '/api/media/' + d.ph; });
function tryDesign(id, fromUser) {
  if (fromUser) auto = false;
  const d = DESIGNS.find(x => x.id === id); if (!d || d === cur) return;
  const m = $('.mini'), W = $('#miniW'), first = !cur; cur = d; ev = new Date(d.ev);
  $$('#tryd button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === id)); $('.phone').href = '/' + d.slug + '?v=2';
  const apply = () => {
    m.style.background = d.b; m.style.color = d.i; m.style.setProperty('--i-gold', d.g); m.style.setProperty('--i-bg', d.b);
    const r = $('.mini .rs'); r.style.background = d.k; r.style.color = d.kt;
    $('.mini [data-k=pair]').textContent = d.pair; $('.mini [data-k=dateLong]').textContent = d.long; $('.mini .k').textContent = d.henna ? 'הזמנה לחינה' : 'הזמנה לחתונה';
    W.dataset.motif = d.m; W.classList.toggle('has-ph', !!d.ph); if (d.ph) $('#miniImg').src = '/api/media/' + d.ph; $('#miniMono').textContent = d.mono;
    drawArch($('#miniArch'), d.m); W.classList.remove('go', 'swap'); m.classList.remove('swapping'); void W.offsetWidth; requestAnimationFrame(() => W.classList.add('go')); miniTick();
  };
  if (first) apply(); else { W.classList.add('swap'); m.classList.add('swapping'); setTimeout(apply, 450); }
}
$('#tryd').innerHTML = DESIGNS.map(d => `<button data-t="${d.id}" title="${d.name}" aria-label="סגנון ${d.name}" style="background:${d.b};box-shadow:inset 0 0 0 7px ${d.g}"></button>`).join('');
$$('#tryd button').forEach(b => b.onclick = () => tryDesign(b.dataset.t, true));
const miniTick = () => { if (!ev) return; const ms = Math.max(0, ev - Date.now()); $('#miniCd').innerHTML = [[Math.floor(ms / 864e5), 'ימים'], [Math.floor(ms / 36e5) % 24, 'שעות'], [Math.floor(ms / 6e4) % 60, 'דקות']].map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join(''); };
tryDesign('champagne'); setInterval(miniTick, 30000);
{ const order = ['champagne', 'bordeaux', 'midnight']; let k = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) setInterval(() => { if (!auto || document.hidden) return; k = (k + 1) % order.length; tryDesign(order[k]); }, 5200); }
{ const g = $('#heroGlints'); let s = 3, r = () => (s = s * 16807 % 2147483647) / 2147483647; let h = ''; for (let i = 0; i < 46; i++) h += `<circle cx="${(r() * 100).toFixed(1)}%" cy="${(r() * 100).toFixed(1)}%" r="${(.6 + r() * 1.8).toFixed(1)}" fill="#f3e2b8" opacity="${(.25 + r() * .6).toFixed(2)}"/>`; g.innerHTML = h; }

/* designs = live sample invitations */
$('#designCards').innerHTML = DESIGNS.map(d => `<a class="dcard" href="/${d.slug}?v=2" style="text-decoration:none"><div class="face" style="--b:${d.b};--i:${d.i};--g:${d.g}"><svg viewBox="0 0 420 300" class="archc" data-motif="${d.m}" style="--i-bg:${d.b}" aria-hidden="true"></svg><div class="nm">${d.pair}</div><div class="dt">${d.date}</div></div><span class="lbl">${d.name}</span><span class="sub">${d.sub} · לפתיחה</span></a>`).join('');
$$('.archc').forEach(sv => drawArch(sv, sv.dataset.motif));

/* live preview */
$('#homePlayer').innerHTML = playerHTML(true);

/* henna mandala */
{ let h = ''; for (let ring = 0; ring < 4; ring++) { const n = [8, 12, 16, 24][ring], r = [34, 70, 108, 150][ring], L = [26, 30, 32, 30][ring]; for (let i = 0; i < n; i++) h += `<g transform="rotate(${i * 360 / n}) translate(0 ${-r})"><path d="M0 ${L / 2}C${L * .45} ${L * .1} ${L * .3} ${-L * .45} 0 ${-L / 2}C${-L * .3} ${-L * .45} ${-L * .45} ${L * .1} 0 ${L / 2}z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cy="${-L / 2 - 6}" r="2.2" fill="currentColor"/></g>`; h += `<circle r="${r + L / 2 + 12}" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 5"/>`; }
  $('#mandala').innerHTML = h + '<circle r="14" fill="currentColor"/><circle r="22" fill="none" stroke="currentColor"/>'; }

/* packages */
const PK = [
  ['basic', 'אתר בסיסי', 290, 'הזמנה מלאה לאירוע אחד, עם אישורי הגעה.', ['אתר בעברית לנייד, 25 שילובים של צבע ומסגרת', 'אישורי הגעה: מגיעים או לא, וכמה יהיו', 'מעטפה עם חותם, ושיר שאתם בוחרים', 'סיפור, תמונות ולוח זמנים', 'ניווט, יומן ומתנה']],
  ['extended', 'מורחב', 450, 'מערכת אישורים מלאה, וברכות.', ['כל מה שבאתר הבסיסי', 'קישור אישי לכל אורח: רואים מי פתח ומי לא ענה', 'בחירת מנות והסעות', 'ברכות בכתב, בתמונה ובהקלטה', 'ייצוא לאקסל'], 1],
  ['henna', 'חינה', 240, 'אתר הזמנה נפרד לערב החינה.', ['הזמנה לחינה בעיצוב משלה', 'שעה, ניווט ולוח זמנים', 'קוד לבוש מסורתי ופלטת צבעים', 'בקשות שירים לערב']],
  ['bundle', 'חתונה וחינה', 590, 'חתונה וחינה באתר אחד, עם אישורים וברכות.', ['חתונה וחינה באותו קישור', 'אישורי הגעה וגם סימון לחינה', 'ברכות בכתב, בתמונה ובהקלטה', 'ניהול וייצוא לאקסל']]];
const tick = '<svg class="ico"><use href="#i-check"/></svg>';
$('#pkGrid').innerHTML = PK.map(p => `<article class="pcard${p[5] ? ' hot' : ''}">${p[5] ? '<span class="tag">המומלצת שלנו</span>' : ''}<h3>${p[1]}</h3><div class="pr"><span class="num" dir="ltr"><span class="amt">${p[2]}</span><span class="cur">₪</span></span><span class="per">תשלום אחד, בלי מנוי</span></div><p>${p[3]}</p><ul>${p[4].map(x => `<li>${tick}<span>${x}</span></li>`).join('')}</ul><button class="btn ${p[5] ? 'btn-gold' : 'btn-dark'}" data-order="${p[0]}">להזמנה</button></article>`).join('') +
  `<article class="lux"><div><span class="tag" style="background:var(--goldg);color:#2b0d18;display:inline-block;padding:3px 12px;border-radius:999px;font-size:13px;font-weight:700;margin-bottom:10px">הכי מלא</span><h3>יוקרה LIVE</h3><div class="pr"><span class="num" dir="ltr"><span class="amt gold-t">890</span><span class="cur">₪</span></span><span class="per">תשלום אחד, בלי מנוי</span></div></div><ul>${['כל מה שבחבילת חתונה וחינה', 'משדר חתונה חי בתוך ההזמנה', 'קיר תמונות של האורחים', 'מציאת שולחן לפי שם', 'בקשות שירים לדיג\'יי', 'הקלטת השידור נשארת בעמוד'].map(x => `<li>${tick}<span>${x}</span></li>`).join('')}</ul><button class="btn btn-gold" data-order="lux">להזמנה</button></article>`;
const PRICES = { basic: 290, extended: 450, henna: 240, bundle: 590, lux: 890 };
const NAMES = { basic: 'אתר בסיסי', extended: 'מורחב', henna: 'חינה', bundle: 'חתונה וחינה', lux: 'יוקרה LIVE' };

const track = (n, o) => { try { Z.track && Z.track(n, o); } catch (e) {} }, attrib = () => { try { return Z.attrib ? Z.attrib() : null; } catch (e) { return null; } };
/* guests who came from a couple's invitation get 10% off (the server checks the invitation is real) */
const GUEST = (() => { try { const a = Z.attrib ? Z.attrib() : null; const t = [a && a.last, a && a.first].find(x => x && x.utm_source === 'invite' && x.utm_campaign); return t ? t.utm_campaign : ''; } catch (e) { return ''; } })();
const priceOf = k => GUEST ? Math.round(PRICES[k] * 0.9) : PRICES[k];
if (GUEST) { const pk = $('#pkGrid'); if (pk) pk.insertAdjacentHTML('beforebegin', '<div class="gband"><b>הגעתם מהזמנה של חברים?</b> מגיעה לכם 10% הנחה על כל חבילה. ההנחה מחושבת אוטומטית בהזמנה.</div>'); }
/* budget section: the ledger fills in when it scrolls into view */
{ const lg = $('.ledger'), cp = $('.budget .bg-copy'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (lg && cp && 'IntersectionObserver' in window && !still) {
    [lg, cp].forEach(x => x.classList.add('pre'));
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.remove('pre');
      if (e.target === lg) { const v = lg.querySelector('[data-count]'), to = +v.dataset.count, t0 = performance.now(); const step = t => { const k = Math.min(1, (t - t0) / 1400), n = Math.round(to * (1 - Math.pow(1 - k, 3)) / 100) * 100; v.textContent = n.toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); } }), { threshold: .3 });
    io.observe(lg); io.observe(cp);
  } }
/* FAQ */
const FAQ = [['למה לא פשוט PDF או הזמנה מקנבה?', 'PDF הוא תמונה. הזמנה לחתונה היא מערכת: כל אורח מאשר הגעה בלחיצה, בוחר מנה והסעה, ואתם רואים הכול בלוח אחד ומייצאים לאקסל. בלי 300 טלפונים, בלי רשימות על דף, ובלי לרדוף אחרי מי שלא ענה.'], ['ומה אם לא נאהב?', 'כסף בחזרה תוך 7 ימים מהתשלום, כל עוד ההזמנה עוד לא נשלחה לאורחים. בלי שאלות.'], ['האורחים צריכים להירשם?', 'לא. הם פותחים את הקישור, מאשרים הגעה, וכותבים ברכה. בלי חשבון ובלי אפליקציה.'], ['איך מתחילים?', 'בוחרים חבילה, משלמים בביט או בפייבוקס, ותוך כמה שעות מקבלים בוואטסאפ קישור אישי לעורך. ממלאים בקצב שלכם ושולחים לאורחים.'], ['איך עובד המשדר החי?', 'מדביקים בעורך קישור לשידור של YouTube Live או של הצלם. השידור נפתח בתוך ההזמנה, ואחרי האירוע ההקלטה נשארת בעמוד.'], ['ההושבה גלויה לכולם?', 'לא. כל אורח מקליד את השם שלו ורואה רק את השולחן שלו. אפשר לפתוח את החיפוש רק ביום האירוע.'], ['מי רואה את מספרי הטלפון?', 'רק הזוג, בלוח הזוג. אפשר לייצא לאקסל. אין שימוש בפרטים מחוץ לאירוע.'], ['אפשר לבחור שיר משלנו?', 'כן. בוחרים מנגינה מקורית שלנו, או מדביקים קישור לשיר שלכם ב־YouTube או ב־Spotify. השיר מתנגן בנגן הרשמי, כך שהכול חוקי ובלי תשלום נוסף.'], ['חייבים למלא את כל החלקים?', 'לא. מכבים כל חלק שלא מתאים לכם, ומסדרים את השאר בסדר שאתם רוצים.'], ['אפשר לבנות מהטלפון?', 'כן. העורך עובד בנייד, כולל העלאת תמונות והזמנה מודפסת.'], ['אפשר לשדרג אחר כך?', 'כן. מתחילים בחבילה קטנה, ומשדרגים בכל שלב בתשלום ההפרש בלבד.'], ['מתי האתר יורד?', 'חודש אחרי תאריך האירוע. יחד איתו נמחקים אישורי ההגעה, הברכות, התמונות וההקלטות. לפני כן אפשר להוריד הכול.']];
{ const pk = $('#packages'); if (pk && 'IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); track('view_item_list', { item_list_id: 'packages' }); } }, { threshold: .25 }); io.observe(pk); } }
$('#faqList').innerHTML = FAQ.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('');

/* remind me */
$('#remindForm').onsubmit = async e => { e.preventDefault(); const n = $('#mName').value.trim(), ph = $('#mPhone').value.trim(), d = $('#mDate').value;
  if (!n || ph.replace(/\D/g, '').length < 9 || !d) { toast('חסרים שם, טלפון או תאריך'); return; }
  if (!$('#mOk').checked) { toast('צריך לאשר קבלת תזכורת'); return; }
  try { try { await api('/api/remind', { body: { name: n, phone: ph, date: d, consent: true } }); } catch (er) { window.open('https://wa.me/972528933991?text=' + encodeURIComponent(`היי, אשמח לתזכורת לפני החתונה. שם: ${n}, טלפון: ${ph}, תאריך האירוע: ${d}`), '_blank', 'noopener'); } e.target.reset(); track('generate_lead', { lead_type: 'remind' });
    const at = new Date(new Date(d + 'T12:00:00').getTime() - 60 * 864e5); toast('נזכיר לכם ב־' + new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long', year: 'numeric' }).format(at));
  } catch (err) { toast('לא נשלח, נסו שוב'); } };

/* order flow */
let method = 'bit', setup = 'self', lastFocus = null;
$('#oPkg').innerHTML = Object.keys(PRICES).map(k => `<option value="${k}">${NAMES[k]} · ${priceOf(k)} ₪</option>`).join('');
const setPrice = () => { const k = $('#oPkg').value; $('#oPrice').innerHTML = priceOf(k) + ' ₪' + (GUEST ? ` <s style="opacity:.55;font-size:.7em">${PRICES[k]} ₪</s>` : ''); };
$('#oPkg').onchange = setPrice;
function openOrder(pkg) { lastFocus = document.activeElement; $('#oPkg').value = pkg || 'extended'; setPrice(); $('#ordForm').hidden = false; $('#ordDone').hidden = true; $('#ordOv').classList.add('on'); setTimeout(() => $('#oBride').focus(), 50); const k = $('#oPkg').value; track('begin_checkout', { value: priceOf(k), item_id: k, item_name: NAMES[k] }); }
const closeOrder = () => { $('#ordOv').classList.remove('on'); lastFocus?.focus?.(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-order]'); if (b) { e.preventDefault(); openOrder(b.dataset.order); } });
$('#ordX').onclick = closeOrder; $('#ordOv').addEventListener('click', e => { if (e.target.id === 'ordOv') closeOrder(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#ordOv').classList.contains('on')) closeOrder(); });
$$('#oSetup [data-s]').forEach(b => b.onclick = () => { setup = b.dataset.s; $$('#oSetup [data-s]').forEach(x => x.setAttribute('aria-checked', x === b)); });
$$('#oMethod button').forEach(b => b.onclick = () => { method = b.dataset.m; $$('#oMethod button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
$('#ordForm').onsubmit = async e => { e.preventDefault();
  const body = { package: $('#oPkg').value, bride: $('#oBride').value.trim(), groom: $('#oGroom').value.trim(), name: $('#oName').value.trim(), phone: $('#oPhone').value.trim(), email: $('#oEmail').value.trim(), date: $('#oDate').value, method, setup, terms: $('#oTerms').checked, attrib: attrib(), guestOf: GUEST };
  if (!body.bride || !body.groom) return ($('#oErr').textContent = 'חסרים שמות הזוג.');
  if (body.phone.replace(/\D/g, '').length < 9) return ($('#oErr').textContent = 'צריך מספר טלפון תקין, לשם נשלח את הקישור.');
  if (!body.terms) return ($('#oErr').textContent = 'צריך לאשר את תנאי השימוש.');
  $('#oSend').disabled = true; $('#oErr').textContent = '';
  try {
    let r;
    try { r = await api('/api/order', { body }); }
    catch (er) { if (er.status && er.status < 500 && er.status !== 404 && er.status !== 405) throw er; // no backend on this host: local order id, details go by WhatsApp
      r = { id: 'HL' + Date.now().toString(36).toUpperCase().slice(-6), price: priceOf(body.package), payPhone: '052-893-3991' }; }
    const pay = r.payPhone || ''; track('generate_lead', { lead_type: 'order', value: r.price, item_id: body.package, item_name: NAMES[body.package], transaction_id: r.id, setup, event_id: 'lead_' + r.id });
    const wa = 'https://wa.me/972528933991?text=' + encodeURIComponent(`היי, אני רוצה להזמין. הזמנה ${r.id}\nחבילה: ${NAMES[body.package]} (${r.price} ₪)\nשמות: ${body.bride} ו${body.groom}\nתאריך אירוע: ${body.date || 'לא צוין'}\nשם: ${body.name || '-'}\nטלפון: ${body.phone}\n${body.email ? 'מייל: ' + body.email + '\n' : ''}תשלום: ${method === 'bit' ? 'ביט' : 'פייבוקס'}${setup === 'done' ? '\nבחרנו שתכינו לנו את ההזמנה.' : ''}`);
    $('#ordForm').hidden = true; $('#ordDone').hidden = false;
    $('#ordDone').innerHTML = `<h3 style="font-size:28px;margin:0 0 8px">כמעט סיימנו</h3><p>מספר ההזמנה: <b dir="ltr">${esc(r.id)}</b></p>
      <div class="panel" style="background:#faf5ea"><p style="margin:0 0 6px">העבירו <b>${r.price} ₪</b> ב${method === 'bit' ? 'ביט' : 'פייבוקס'} ${pay ? `למספר <b dir="ltr" style="font-size:22px">${esc(pay)}</b>` : 'לפי הפרטים שנשלח לכם בוואטסאפ'}</p><p class="note" style="margin:0">בהערה להעברה כתבו את מספר ההזמנה.</p></div>
      ${setup === 'done' ? '<p>אחרי התשלום שלחו לנו הודעה. נשלח לכם בוואטסאפ שאלון מסודר, אתם עונים, ואנחנו בונים את כל ההזמנה. תקבלו גם קישור אישי לעורך, אם תרצו לשנות משהו בעצמכם.</p>' : '<p>אחרי התשלום שלחו לנו הודעה, ותוך כמה שעות תקבלו בוואטסאפ קישור אישי לעורך שלכם.</p>'}
      <p><b>חשוב:</b> לחצו על הכפתור כדי לשלוח לנו את פרטי ההזמנה בוואטסאפ.</p><a class="btn btn-gold" href="${esc(wa)}" target="_blank" rel="noopener" style="width:100%">שליחת פרטי ההזמנה בוואטסאפ</a>
      <p class="note">אפשר גם להתקשר: <a href="tel:+972528933991" dir="ltr">052-893-3991</a></p>`;
  } catch (err) { $('#oErr').textContent = 'משהו השתבש. נסו שוב, או כתבו לנו בוואטסאפ 052-893-3991.'; }
  $('#oSend').disabled = false; };
})();
