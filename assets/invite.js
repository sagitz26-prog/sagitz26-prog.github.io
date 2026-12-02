// Hl invitation page. Renders any couple from /api/invite/<slug>. 
(function () {
const { $, $$, esc, api, toast, media } = Z;
const slug = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0] || '');
const qs = new URLSearchParams(location.search);
const PREVIEW = qs.get('p') === '1';
let S = {}, F = {}, SAMPLE = false, liveOn = false, LEFT = {}, ME = null;
const GID = /^[a-z0-9]{16}$/.test(qs.get('g') || '') ? qs.get('g') : '';
const DESIGNS = [
  { id: 'champagne', name: 'שמפניה', b: '#fbf6ec', i: '#2b1d16', g: '#b8924a' },
  { id: 'bordeaux', name: 'בורדו', b: '#2b0d18', i: '#f7ecdd', g: '#dcbc7f' },
  { id: 'midnight', name: 'חצות', b: '#0e1424', i: '#eef1f7', g: '#cfd6e4' },
  { id: 'blush', name: 'ורד', b: '#f6e8e3', i: '#3b2326', g: '#b47b6b' },
  { id: 'mono', name: 'מונוכרום', b: '#f6f6f3', i: '#121212', g: '#1d1d1d' }];
const NAV = { story: 'הסיפור', schedule: 'מהלך הערב', live: 'משדר חי', directions: 'איך מגיעים', rsvp: 'אישור הגעה', seat: 'שולחן', blessings: 'ברכות' };

/* ---------- helpers ---------- */
const first = s => String(s || '').trim().split(/\s+/)[0] || '';
const rest = s => String(s || '').trim().split(/\s+/).slice(1).join(' ');
const latin = s => { const m = { 'א':'A','ב':'B','ג':'G','ד':'D','ה':'H','ו':'V','ז':'Z','ח':'H','ט':'T','י':'Y','כ':'K','ל':'L','מ':'M','נ':'N','ס':'S','ע':'A','פ':'P','צ':'Z','ק':'K','ר':'R','ש':'S','ת':'T' }; const c = String(s || '').trim()[0] || ''; return m[c] || c.toUpperCase(); };
const evDate = () => { if (!S.date) return null; const m = +S.date.slice(5, 7); const off = (m >= 4 && m <= 10) ? '+03:00' : '+02:00'; return new Date(`${S.date}T${S.time || '19:30'}:00${off}`); };
const fmt = (d, o) => { try { return new Intl.DateTimeFormat('he-IL', Object.assign({ timeZone: 'Asia/Jerusalem' }, o)).format(d); } catch (e) { return ''; } };
const gem = n => { const L = [[400,'ת'],[300,'ש'],[200,'ר'],[100,'ק'],[90,'צ'],[80,'פ'],[70,'ע'],[60,'ס'],[50,'נ'],[40,'מ'],[30,'ל'],[20,'כ'],[10,'י'],[9,'ט'],[8,'ח'],[7,'ז'],[6,'ו'],[5,'ה'],[4,'ד'],[3,'ג'],[2,'ב'],[1,'א']]; let s = ''; for (const [v, c] of L) while (n >= v) { s += c; n -= v; } s = s.replace('יה', 'טו').replace('יו', 'טז'); return s.length < 2 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1); };
const hebDate = d => { try { const pr = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d); const g = t => (pr.find(x => x.type === t) || {}).value || ''; const dd = parseInt(g('day')), yy = parseInt(g('year')); if (!dd || !yy) return ''; return `${gem(dd)} ב${g('month').replace(/^ב/, '')} ${gem(yy % 1000)}`; } catch (e) { return ''; } };
const curD = () => DESIGNS.find(d => d.id === S.design) || DESIGNS[0];
const ytId = u => { try { const x = new URL(u); if (x.hostname.endsWith('youtu.be')) return x.pathname.slice(1, 12); if (x.searchParams.get('v')) return x.searchParams.get('v').slice(0, 11); const m = x.pathname.match(/\/(?:live|embed|shorts)\/([\w-]{11})/); return m ? m[1] : ''; } catch (e) { return ''; } };
const spEmbed = u => { try { const x = new URL(u); if (!x.hostname.endsWith('spotify.com')) return ''; const m = x.pathname.match(/\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/); return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : ''; } catch (e) { return ''; } };
const secOn = id => { const x = (S.secs || []).find(s => s.id === id); return !x || !!x.on; };
const hide = (id, cond) => { const el = document.querySelector(`[data-sec="${id}"]`); if (el && cond) el.hidden = true; };

/* ---------- drawing (arch, sample art, live scene) ---------- */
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

const ART=[
 {c:'שוק הפשפשים, יום שישי ראשון',s:g=>`<rect width="300" height="375" fill="${g.b}"/><circle cx="230" cy="80" r="40" fill="${g.g}" opacity=".35"/><path d="M0 260h300v115H0z" fill="${g.g}" opacity=".18"/>${[0,1,2,3,4].map(i=>`<rect x="${40+i*44}" y="${170-i%2*14}" width="34" height="${92+i%2*14}" rx="3" fill="${g.g}" opacity="${.5+i*.1}"/>`).join('')}<path d="M30 262h240" stroke="${g.i}" stroke-width="2"/><path d="M118 150c10-24 54-24 64 0" fill="none" stroke="${g.i}" stroke-width="1.5"/>`},
 {c:'הספר עם המתכון בעפרון',s:g=>`<rect width="300" height="375" fill="${g.b}"/><g transform="rotate(-8 150 190)"><rect x="70" y="110" width="160" height="200" rx="6" fill="${g.g}"/><rect x="80" y="110" width="150" height="200" rx="4" fill="${g.b}" opacity=".9"/>${[0,1,2,3,4,5].map(i=>`<path d="M100 ${150+i*22}h${100-i%3*20}" stroke="${g.i}" stroke-width="2" opacity=".45"/>`).join('')}<path d="M100 238c20-10 40 10 60-2" stroke="${g.g}" stroke-width="3" fill="none"/></g><path d="M196 60l50 80" stroke="${g.i}" stroke-width="6" stroke-linecap="round"/><path d="M246 140l6 10" stroke="${g.g}" stroke-width="6" stroke-linecap="round"/>`},
 {c:'האוהל שהיה קטן מדי',s:g=>`<rect width="300" height="375" fill="${g.i}"/>${Array.from({length:30},(_,i)=>`<circle cx="${(i*97)%300}" cy="${(i*53)%200}" r="${i%3?1:1.8}" fill="${g.b}" opacity=".8"/>`).join('')}<circle cx="70" cy="70" r="22" fill="${g.b}" opacity=".85"/><path d="M0 300c80-30 220-30 300 0v75H0z" fill="${g.g}" opacity=".55"/><path d="M90 300l60-100 60 100z" fill="${g.g}"/><path d="M150 200l-18 100h36z" fill="${g.i}" opacity=".6"/>`},
 {c:'הדירה הראשונה, פלורנטין',s:g=>`<rect width="300" height="375" fill="${g.b}"/><rect x="60" y="80" width="180" height="220" rx="90" fill="${g.g}" opacity=".25"/><path d="M60 200h180M150 80v220" stroke="${g.g}" stroke-width="3"/><rect x="60" y="80" width="180" height="220" rx="90" fill="none" stroke="${g.g}" stroke-width="4"/><path d="M90 320h120" stroke="${g.i}" stroke-width="3"/><path d="M120 300c0-30 20-40 30-40s30 10 30 40" fill="${g.g}"/><path d="M150 260v-30M150 240c-10-8-20-6-24 2M150 236c10-8 20-6 24 2" stroke="${g.i}" stroke-width="2" fill="none"/>`},
 {c:'ההצעה, על הגג',s:g=>`<rect width="300" height="375" fill="${g.b}"/><circle cx="150" cy="170" r="90" fill="${g.g}" opacity=".18"/><rect x="100" y="200" width="100" height="70" rx="8" fill="${g.i}"/><path d="M100 210a50 34 0 0 1 100 0" fill="${g.i}" opacity=".85"/><circle cx="150" cy="196" r="22" fill="none" stroke="${g.g}" stroke-width="5"/><path d="M150 168l8 10-8 8-8-8z" fill="${g.b}" stroke="${g.g}" stroke-width="2"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${150+Math.cos(i*.785)*44} ${180+Math.sin(i*.785)*44}l${Math.cos(i*.785)*14} ${Math.sin(i*.785)*14}" stroke="${g.g}" stroke-width="2"/>`).join('')}`}];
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

/* the wedding day in the calendar: a gold ring with a diamond */
const RING = `<svg class="ring" viewBox="0 0 100 112" aria-hidden="true">
 <defs><linearGradient id="rgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--i-gold) 35%,#fff)"/><stop offset=".45" style="stop-color:var(--i-gold)"/><stop offset=".7" style="stop-color:color-mix(in srgb,var(--i-gold) 70%,#000)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--i-gold) 45%,#fff)"/></linearGradient>
 <linearGradient id="rgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e9f1ff"/><stop offset="1" stop-color="#c9d6ea"/></linearGradient></defs>
 <circle class="rb" pathLength="1" cx="50" cy="66" r="38" fill="none" stroke="url(#rgB)" stroke-width="6.5" transform="rotate(-90 50 66)"/>
 <circle class="rb" pathLength="1" cx="50" cy="66" r="34.2" transform="rotate(-90 50 66)" fill="none" style="stroke:color-mix(in srgb,var(--i-gold) 40%,#fff)" stroke-width=".8" opacity=".8"/>
 <g class="rd"><g transform="translate(50 33) scale(1.35) translate(-50 -33)">
 <path d="M41 31 L44 37 M59 31 L56 37" style="stroke:var(--i-gold)" stroke-width="2.2" stroke-linecap="round"/>
 <path d="M40 22 L45 15 H55 L60 22 L50 35 Z" fill="url(#rgD)" style="stroke:var(--i-gold)" stroke-width="1.2" stroke-linejoin="round"/>
 <path d="M40 22 H60 M45 15 L48 22 L50 35 L52 22 L55 15 M48 22 L50 15 L52 22" fill="none" style="stroke:color-mix(in srgb,var(--i-gold) 55%,#fff)" stroke-width=".7"/></g></g>
 <g class="glint" style="stroke:var(--i-gold)" stroke-width="1.2" stroke-linecap="round"><path d="M72 8 v8 M68 12 h8"/><path d="M27 14 v5 M24.5 16.5 h5"/></g>
</svg>`;

/* ---------- render ---------- */
function render() {
  const inv = $('#v-invite');
  inv.dataset.design = curD().id;
  const d = evDate(), b = first(S.bride), g = first(S.groom), henna = S.type === 'henna';
  document.title = `${b} ו${g} · ${henna ? 'הזמנה לחינה' : 'הזמנה לחתונה'}`;
  const V = { pair: `${b} ו${g}`, bride: S.bride, groom: S.groom, mono: `${latin(b)}&${latin(g)}`, kind: henna ? 'הזמנה לחינה' : 'הזמנה לחתונה', time: S.time || '', venue: S.venue || '', address: S.address || '',
    dateLong: d ? fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '', hebDate: d ? hebDate(d) : '', bride1: b, groom1: g };
  $$('[data-k]').forEach(el => { const v = V[el.dataset.k]; if (v !== undefined) el.textContent = v; });
  $('#envK').textContent = henna ? 'הוזמנתם לחינה של' : 'הוזמנתם לחתונה של';
  $('#verse').textContent = S.verse || ''; $('#verse').hidden = !S.verse;
  if ($('#invArch').dataset.motif !== (S.motif || 'arch')) { drawArch($('#invArch'), S.motif || 'arch'); if (document.querySelector('.ihero.go')) { const H = document.querySelector('.ihero'); H.classList.remove('go'); void H.offsetWidth; H.classList.add('go'); } }
  document.querySelector('.ihero').dataset.motif = S.motif || 'arch';
  // invitation text
  const fam = S.families || `משפחות ${rest(S.bride) || b} ו${rest(S.groom) || g}`;
  $('#invText').textContent = S.inviteText || `${fam} שמחות להזמין אתכם לחגוג עם ${b} ו${g} את ${henna ? 'ערב החינה' : 'ערב כלולותיהם'}.`;
  $('#parents').innerHTML = [S.parentsGroom && `<div><span>הורי החתן</span><b>${esc(S.parentsGroom)}</b></div>`, S.parentsBride && `<div><span>הורי הכלה</span><b>${esc(S.parentsBride)}</b></div>`].filter(Boolean).join('');
  $('#parents').hidden = !S.parentsBride && !S.parentsGroom;
  $('#kosher').hidden = !S.kosher; $('#kosher').textContent = S.kosher ? 'כשרות: ' + S.kosher : '';
  { const cur = $('#rMeal').value, M = S.meals && S.meals.length ? S.meals : ['רגילה', 'צמחונית', 'טבעונית', 'ללא גלוטן', 'מנת ילדים'];
    $('#rMeal').innerHTML = M.map(m => `<option>${esc(m)}</option>`).join(''); if (M.includes(cur)) $('#rMeal').value = cur;
    $('#rMeal').closest('.fld').hidden = M.length < 2 || !F.rsvpx; $('#kosherNote').hidden = !S.kosher; $('#kosherNote').textContent = S.kosher ? 'האולם ' + S.kosher.replace(/^כשרות:?\s*/, '') : ''; }
  $('#lph').hidden = !S.heroImg; if (S.heroImg && $('#lphImg').getAttribute('src') !== media(S.heroImg)) $('#lphImg').src = media(S.heroImg);
  document.querySelector('.ihero').classList.toggle('has-ph', !!S.heroImg);
  { const I = $('#intro'); I.classList.toggle('ph', !!S.heroImg); if (S.heroImg && $('#inImg').getAttribute('src') !== media(S.heroImg)) $('#inImg').src = media(S.heroImg);
    $('#inK').textContent = (ME ? ME.n + ', ' : '') + (henna ? 'ערב החינה שלנו' : 'אנחנו מתחתנים'); $('#inL').textContent = henna ? 'ונשמח שתהיו איתנו בערב הזה' : 'ושמחים להזמין אתכם לחגוג איתנו';
    if ($('#inMotif').dataset.motif !== (S.motif || 'arch')) drawArch($('#inMotif'), S.motif || 'arch'); }
  // calendar
  if (d) { const dd = new Date(S.date + 'T12:00:00'), y = dd.getFullYear(), m = dd.getMonth(), day = dd.getDate();
    $('#calTitle').textContent = fmt(dd, { month: 'long', year: 'numeric' });
    const f = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate(), prev = new Date(y, m, 0).getDate();
    let h = ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'].map(x => `<div class="h">${x}</div>`).join('');
    for (let i = f - 1; i >= 0; i--) h += `<div class="c dim">${prev - i}</div>`;
    for (let i = 1; i <= dim; i++) h += i === day ? `<div class="c on" aria-label="יום האירוע, ${i}">${RING}<span>${i}</span></div>` : `<div class="c">${i}</div>`;
    const tail = (7 - (f + dim) % 7) % 7; for (let i = 1; i <= tail; i++) h += `<div class="c dim">${i}</div>`;
    $('#calm').innerHTML = h; }
  // story
  const st = S.story || [];
  $('#chaps').innerHTML = st.map((c, i) => `<article class="chap"><div class="n">${esc(c.n || ['פרק ראשון','פרק שני','פרק שלישי','פרק רביעי','פרק חמישי','פרק שישי','פרק שביעי','פרק שמיני'][i])}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></article>`).join('');
  $('#cNum').textContent = st.length ? `1 / ${st.length}` : '';
  $('.chnav').hidden = st.length < 2;
  // moments
  const ph = S.photos || [];
  const gd = curD();
  $('#gal').innerHTML = ph.length ? ph.map(p => `<figure style="margin:0"><img src="${esc(media(p.id))}" alt="${esc(p.cap || 'תמונה של הזוג')}" loading="lazy">${p.cap ? `<figcaption>${esc(p.cap)}</figcaption>` : ''}</figure>`).join('')
    : (SAMPLE ? ART.map(a => `<figure style="margin:0"><svg viewBox="0 0 300 375" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${a.s(gd)}</svg><figcaption>${esc(a.c)}</figcaption></figure>`).join('') : '');
  // official
  $('#official').innerHTML = S.officialImg ? `<img src="${esc(media(S.officialImg))}" alt="ההזמנה המודפסת">`
    : `<span class="bs">בס״ד</span><p>${esc(fam)}</p><p>${henna ? 'שמחות להזמינכם לערב החינה של ילדיהן' : 'מתכבדות להזמינכם לשמחת נישואי ילדיהן'}</p><div class="on2">${esc(b)} &amp; ${esc(g)}</div>${d ? `<p>שתתקיים אי״ה ביום ${esc(fmt(d, { weekday: 'long' }).replace('יום ', ''))}, ${esc(hebDate(d))}</p><p>${esc(fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }))}</p>` : ''}<div class="rule"></div><p><b>${esc(S.venue)}</b><br>${esc(S.address)}</p><p>קבלת פנים ${esc(S.time)}${!henna && S.ceremony ? ' · חופה וקידושין ' + esc(S.ceremony) : ''}</p>`;
  // schedule
  $('#tl').innerHTML = (S.schedule || []).map(t => `<li><span class="t">${esc(t.t)}</span><span class="d" aria-hidden="true"><svg viewBox="0 0 24 24"><path pathLength="1" d="${tlIcon(t.title)}"/></svg></span><div><b>${esc(t.title)}</b>${t.text ? `<span>${esc(t.text)}</span>` : ''}<em class="now" hidden>עכשיו</em></div></li>`).join('')
    + '<i class="track" aria-hidden="true"></i><i class="fill" aria-hidden="true"><i class="comet"></i></i>';
  tlSetup();
  // henna
  const H = S.henna || {};
  if (H.date) { const hd = new Date(H.date + 'T12:00:00'); $('#hHeb').textContent = hebDate(hd); $('#hWhen').textContent = `${fmt(hd, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${H.time ? ' · ' + H.time : ''}`; }
  $('#hVenue').textContent = H.venue || ''; $('#hAddr').textContent = H.address || ''; $('#hText').textContent = H.text || '';
  // directions + calendar
  const navBtns = (q, title, start, hours) => { const z = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const cal = start ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${z(start)}/${z(new Date(start.getTime() + hours * 36e5))}&location=${encodeURIComponent(q)}` : '';
    return `<a class="ib" href="https://waze.com/ul?q=${encodeURIComponent(q)}&navigate=yes" target="_blank" rel="noopener"><svg class="ico"><use href="#i-pin"/></svg>ניווט ב־Waze</a><a class="ib alt" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">גוגל מפות</a>${cal ? `<a class="ib alt" style="grid-column:1/-1" href="${esc(cal)}" target="_blank" rel="noopener"><svg class="ico"><use href="#i-cal"/></svg>הוספה ליומן</a>` : ''}`; };
  $('#wedBtns').innerHTML = navBtns(`${S.venue || ''} ${S.address || ''}`.trim(), `${henna ? 'החינה' : 'החתונה'} של ${V.pair}`, d, 5);
  if (H.date) { const m = +H.date.slice(5, 7); $('#hennaBtns').innerHTML = navBtns(`${H.venue || ''} ${H.address || ''}`.trim(), `החינה של ${V.pair}`, new Date(`${H.date}T${H.time || '18:00'}:00${m >= 4 && m <= 10 ? '+03:00' : '+02:00'}`), 4); }
  // transport, dress, know
  const leftTxt = t => !(t.cap > 0) || !F.rsvpx ? '' : (LEFT[t.id] > 0 ? `נותרו ${LEFT[t.id]} מקומות` : 'ההסעה מלאה');
  $('#transport').innerHTML = (S.transport || []).map(t => `<li><svg class="ico"><use href="#i-bus"/></svg><div><b>${esc(t.title)}</b>${t.text ? `<br><span class="small">${esc(t.text)}</span>` : ''}${leftTxt(t) ? `<br><span class="seats${LEFT[t.id] > 0 ? '' : ' full'}">${leftTxt(t)}</span>` : ''}</div></li>`).join('');
  const curBus = $('#rBus').value;
  $('#rBus').innerHTML = '<option value="">לא צריכים הסעה</option>' + (S.transport || []).map(t => { const full = t.cap > 0 && !(LEFT[t.id] > 0) && !(ME?.r?.bi === t.id); return `<option value="${esc(t.id)}"${full ? ' disabled' : ''}>${esc(t.title)}${t.text ? ' · ' + esc(t.text) : ''}${full ? ' (מלאה)' : t.cap > 0 ? ` (נותרו ${LEFT[t.id]})` : ''}</option>`; }).join('');
  { const o = curBus && $('#rBus').querySelector(`option[value="${curBus}"]`); if (o && !o.disabled) $('#rBus').value = curBus; }
  $('#busNote').hidden = !F.rsvpx;
  $('#dressText').textContent = S.dress?.text || '';
  $('#swatches').innerHTML = (S.dress?.colors || []).map(c => `<span><i style="background:${esc(c.hex)}"></i>${esc(c.name)}</span>`).join('');
  $('#know').innerHTML = (S.know || []).map(k => `<li><svg class="ico"><use href="#i-info"/></svg><span>${esc(k)}</span></li>`).join('');
  { const hg = (S.henna && S.henna.gift) || {}; $('#hGiftBtns').innerHTML = [hg.bit && `<a class="ib" href="${esc(hg.bit)}" target="_blank" rel="noopener">Bit</a>`, hg.paybox && `<a class="ib alt" href="${esc(hg.paybox)}" target="_blank" rel="noopener">PayBox</a>`].filter(Boolean).join(''); $('#hGift').hidden = !$('#hGiftBtns').children.length; }
  // gift
  $('#giftBtns').innerHTML = [S.gift?.bit && `<a class="ib" href="${esc(S.gift.bit)}" target="_blank" rel="noopener">Bit</a>`, S.gift?.paybox && `<a class="ib alt" href="${esc(S.gift.paybox)}" target="_blank" rel="noopener">PayBox</a>`].filter(Boolean).join('');
  // rsvp extras
  $('#rHennaL').hidden = !(F.henna && H.date && !henna); $('#rBusL').hidden = !(S.transport || []).length || !F.rsvpx;
  // share + footer
  const msg = `${V.pair} ${henna ? 'עושים חינה' : 'מתחתנים'}! ${V.dateLong}${S.venue ? ' ב' + S.venue : ''}. כל הפרטים ואישור הגעה:`;
  $('#waShare').href = 'https://wa.me/?text=' + encodeURIComponent(msg + ' ' + location.origin + '/' + slug);
  if (d) $('#removeLine').textContent = 'ההזמנה תוסר ' + fmt(new Date(d.getTime() + 31 * 864e5), { day: 'numeric', month: 'long', year: 'numeric' });
  // section visibility
  (S.secs || []).forEach((x, i) => { const el = document.querySelector(`[data-sec="${x.id}"]`); if (el) { el.style.order = i; el.hidden = !x.on; } });
  hide('cal', !d); hide('story', !st.length); hide('moments', !$('#gal').children.length); hide('schedule', !(S.schedule || []).length);
  hide('live', !F.live); hide('henna', henna || !F.henna || !H.date); hide('directions', !S.venue && !S.address);
  hide('transport', !(S.transport || []).length); hide('dress', !S.dress?.text && !(S.dress?.colors || []).length); hide('know', !(S.know || []).length);
  hide('rsvp', !F.rsvp); hide('seat', !F.seat || S.seatOpen === 'never'); hide('songs', !F.songs); hide('wall', !F.wall); hide('gift', !$('#giftBtns').children.length); hide('blessings', !F.bless);
  $('#fab').hidden = !F.rsvp || !secOn('rsvp');
  $('#inav').innerHTML = (S.secs || []).filter(x => NAV[x.id]).filter(x => { const el = document.querySelector(`[data-sec="${x.id}"]`); return el && !el.hidden; })
    .map(x => `<button data-go="${x.id}">${NAV[x.id]}</button>`).join('');
  $$('#inav [data-go]').forEach(bt => bt.onclick = () => document.querySelector(`[data-sec="${bt.dataset.go}"]`).scrollIntoView({ behavior: Z.RM ? 'auto' : 'smooth' }));
  renderLive(); sparkColor();
}

/* ---------- design chips (samples only) ---------- */
function chips() {
  if (!SAMPLE || qs.get('pick') === '1') return;
  $('#dChips').hidden = false;
  $('#dChips').innerHTML = DESIGNS.map(x => `<button class="chip" data-d="${x.id}" aria-pressed="${x.id === S.design}" title="${x.name}" aria-label="עיצוב ${x.name}"><span class="sw" style="background:${x.b};box-shadow:inset 0 0 0 4px ${x.g}"></span></button>`).join('');
  $$('#dChips [data-d]').forEach(bt => bt.onclick = () => { S.design = bt.dataset.d; chips(); render(); });
}

/* ---------- countdown ---------- */
function tick() {
  const d = evDate(); if (!d) { $('#cd').hidden = true; return; }
  const ms = Math.max(0, d - Date.now());
  const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
  const cd = $('#cd');
  if (!cd.children.length) cd.innerHTML = ['ימים', 'שעות', 'דקות', 'שניות'].map(l => `<div><b>0</b><span>${l}</span></div>`).join('');
  const B = cd.querySelectorAll('b');
  // the first time the numbers count up; after that each change flips in
  if (!tick.ran && MO.on) { if (!document.querySelector('.ihero.go')) return; tick.ran = true; countUp(B, v); return; }
  tick.ran = true;
  v.forEach((x, i) => { if (B[i].dataset.v !== String(x)) { B[i].dataset.v = x; B[i].textContent = x; if (MO.on) { B[i].classList.remove('flip'); void B[i].offsetWidth; B[i].classList.add('flip'); } } });
}
function countUp(B, v) {
  const t0 = performance.now(), dur = 1600;
  const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); v.forEach((x, i) => { B[i].textContent = Math.round(x * e); B[i].dataset.v = p === 1 ? x : ''; }); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- motion: hero entrance, scroll reveals, parallax ---------- */
const MO = { on: false };
/* ---------- the evening's timeline: a gold line that fills as guests scroll, each moment lights up with its own icon,
   and on the day itself the moment happening right now is marked ---------- */
function tlIcon(title) {
  const t = String(title || '');
  if (/חופה|קידושין|טקס/.test(t)) return 'M3 8c4-4 14-4 18 0M3 8h18M5 8v12M19 8v12M8.5 8v2.5M12 8v2.5M15.5 8v2.5';
  if (/קבלת פנים|קוקטייל|קבלה|בר/.test(t)) return 'M5 3h5l-.4 4.6a2.1 2.1 0 0 1-4.2 0zM7.5 10v8M5.5 18h4M14 3h5l-.4 4.6a2.1 2.1 0 0 1-4.2 0zM16.5 10v8M14.5 18h4';
  if (/ארוח|מנה|סעוד|אוכל|ערב/.test(t)) return 'M12 6.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11M3 4v5.5a1.5 1.5 0 0 0 3 0V4M4.5 11v9M20.5 4c-1.6 1-2.2 3-2.2 6.5h2.2V20';
  if (/ריקוד|מסיב|רחבה|DJ|די.?ג/i.test(t)) return 'M9 18V5.5l11-2v12.5M9 18a3 3 0 1 1-3-3a3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3a3 3 0 0 1 3 3z';
  if (/סיום|אפטר|קינוח|לילה|פרידה/.test(t)) return 'M19.5 14.5A8 8 0 1 1 9.5 4.5a6.4 6.4 0 0 0 10 10z';
  if (/חינה/.test(t)) return 'M12 3c2.5 3.5 6 6 6 10a6 6 0 0 1-12 0c0-4 3.5-6.5 6-10zM12 11v6M9.5 14.5h5';
  return 'M12 9.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11M9 4.5h6L12 9z';
}
let tlRaf = 0, tlStep = null;
function tlSetup() {
  const ol = $('#tl'), items = [...ol.querySelectorAll('li')]; if (!items.length) return;
  // on the day of the event, mark the moment that is happening now
  const now = new Date(), today = S.date && now.toISOString().slice(0, 10) === S.date;
  const mins = s => { const m = String(s || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  if (today) { const cur = now.getHours() * 60 + now.getMinutes(); let hit = -1;
    items.forEach((li, i) => { const m = mins(S.schedule[i]?.t); if (m !== null && m <= cur) hit = i; });
    if (hit >= 0) { items[hit].classList.add('is-now'); items[hit].querySelector('.now').hidden = false; } }
  const fill = ol.querySelector('.fill'), place = () => {
    const first = items[0].querySelector('.d'), last = items[items.length - 1].querySelector('.d'), o = ol.getBoundingClientRect();
    const y0 = first.getBoundingClientRect().top - o.top + first.offsetHeight / 2, y1 = last.getBoundingClientRect().top - o.top + last.offsetHeight / 2;
    ol.style.setProperty('--y0', y0 + 'px'); ol.style.setProperty('--len', Math.max(0, y1 - y0) + 'px');
    return { o, y0, y1 };
  };
  if (Z.A.still) { place(); fill.style.height = 'var(--len)'; items.forEach(li => li.classList.add('lit')); return; }
  const step = () => {
    const { o, y0, y1 } = place();
    const line = innerHeight * .62 - o.top - y0, len = Math.max(0, Math.min(y1 - y0, line));
    fill.style.height = len + 'px'; fill.classList.toggle('done', len >= y1 - y0 - 1);
    items.forEach(li => { const d = li.querySelector('.d'), c = d.getBoundingClientRect().top - o.top + d.offsetHeight / 2; li.classList.toggle('lit', c <= y0 + len + 2); });
  };
  // the page can be drawn again (design change), so one scroll listener follows whichever timeline is current
  if (!tlStep) { const ask = () => { if (!tlRaf && tlStep) tlRaf = requestAnimationFrame(() => tlStep()); }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); }
  tlStep = () => { tlRaf = 0; step(); }; requestAnimationFrame(() => tlStep());
}
function motionSetup() {
  MO.on = !Z.A.still; document.documentElement.classList.toggle('mo', MO.on);
  if (!MO.on) return;
  const H = document.querySelector('.ihero');
  [['.archw', 0], ['.mono', 1400], ['#verse', 1700], ['[data-k=kind]', 1900], ['h1', 2050], ['[data-k=hebDate]', 2700], ['.when', 2850], ['#cd', 3050]].forEach(([q, d]) => { const e = H.querySelector(q); if (e) { e.classList.add('hx'); e.style.setProperty('--d', d); } });
  H.querySelectorAll('h1 .gt').forEach((e, k) => e.style.setProperty('--b', 2100 + k * 900));
  // sections reveal as they scroll into view; their items follow one after another
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: .08 });
  document.querySelectorAll('.inv-body > .isec, .inv-body > .orn, .ifoot').forEach(sec => {
    sec.classList.add('rv'); io.observe(sec);
    let k = 0; sec.querySelectorAll('.know li, .swatches > *, .ibtns > *, .bless > *, .parents > div, .tabs2 > *').forEach(x => { if (k < 16) { x.classList.add('st'); x.style.setProperty('--s', k++); } });
    sec.querySelectorAll('.calm .c').forEach((x, i) => { x.classList.add('st'); x.style.setProperty('--s', (i * .16).toFixed(2)); });
  });
  // parallax on the arch and the soft lights
  let ticking = false; const A = H.querySelector('.archw'), L = H.querySelector('.bks');
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { const y = Math.min(scrollY, 900); A.style.translate = `0 ${(y * .18).toFixed(1)}px`; L.style.translate = `0 ${(y * .32).toFixed(1)}px`; ticking = false; }); }, { passive: true });
}
function heroGo() { const H = document.querySelector('.ihero'); if (H.classList.contains('go')) return; H.classList.add('go'); if (MO.on && !tick.ran) tick(); }

/* ---------- story + gallery scrolling ---------- */
const chI = () => Math.round(Math.abs($('#chaps').scrollLeft) / Math.max(1, $('#chaps').clientWidth));
const chGo = i => { const n = $('#chaps').children.length; if (!n) return; $('#chaps').children[Math.max(0, Math.min(n - 1, i))].scrollIntoView({ behavior: Z.RM ? 'auto' : 'smooth', block: 'nearest', inline: 'center' }); };
$('#chaps').addEventListener('scroll', () => { $('#cNum').textContent = `${chI() + 1} / ${$('#chaps').children.length}`; }, { passive: true });
$('#cNext').onclick = () => chGo(chI() + 1); $('#cPrev').onclick = () => chGo(chI() - 1);
$('#chaps').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') chGo(chI() + 1); if (e.key === 'ArrowRight') chGo(chI() - 1); });
$('#gPrev').onclick = () => $('#gal').scrollBy({ left: 280, behavior: 'smooth' }); $('#gNext').onclick = () => $('#gal').scrollBy({ left: -280, behavior: 'smooth' });
$('#gal').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') $('#gNext').click(); if (e.key === 'ArrowRight') $('#gPrev').click(); });

/* ---------- live ---------- */
let liveTimer, viewers = 214, chatI = 0, blessCache = [];
function renderLive() {
  if (!F.live) return;
  const id = S.liveUrl ? ytId(S.liveUrl) : '';
  const d = evDate();
  $('#liveOpen').hidden = !S.liveUrl; if (S.liveUrl) $('#liveOpen').href = S.liveUrl;
  $('#liveToggle').hidden = !SAMPLE;
  if (id && !SAMPLE) {
    $('#liveBox').innerHTML = `<div class="yt-wrap"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?rel=0&playsinline=1" title="שידור חי מהחתונה" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div><div class="hearts"></div>`;
    $('#liveNote').textContent = d && d > Date.now() ? `השידור יתחיל ביום האירוע, סביב ${S.ceremony || S.time}. שמרו את הקישור.` : 'צופים מכל העולם. אפשר לשלוח לב.';
  } else if (S.liveUrl && !SAMPLE) {
    $('#liveBox').innerHTML = `<div class="player">${''}</div>`; $('#liveBox .player').innerHTML = playerHTML(false);
    $('#liveNote').textContent = 'השידור ייפתח בחלון נפרד בלחיצה על "פתיחה בחלון".';
  } else {
    $('#liveBox').innerHTML = `<div class="player" id="invPlayer"></div>`; $('#invPlayer').innerHTML = playerHTML(liveOn);
    $('#liveNote').textContent = SAMPLE ? 'בהזמנה לדוגמה אפשר להפעיל הדמיה של השידור.' : `השידור יתחיל ביום האירוע, סביב ${S.ceremony || S.time}.`;
  }
}
$('#liveToggle').onclick = e => { liveOn = !liveOn; e.currentTarget.setAttribute('aria-pressed', liveOn); e.currentTarget.querySelector('span').textContent = liveOn ? 'עצירת ההדמיה' : 'הדמיית שידור חי'; renderLive(); clearInterval(liveTimer); $('#chat').innerHTML = '';
  if (liveOn) liveTimer = setInterval(() => { viewers += Math.round(Math.random() * 4); $$('[data-viewers]').forEach(v => v.textContent = 'צופים ' + viewers); const tb = blessCache.filter(x => x.t); if (!tb.length) return; const bb = tb[chatI++ % tb.length]; const dv = document.createElement('div'); dv.innerHTML = `<b>${esc(bb.n)}</b>${esc(bb.t.slice(0, 70))}`; const c = $('#chat'); c.append(dv); while (c.children.length > 5) c.firstChild.remove(); if (!Z.RM) heart(); }, 2600); };
function heart() { const box = $('#liveBox .hearts'); if (!box) return; const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.innerHTML = '<use href="#i-heart"/>'; s.style.left = (60 + Math.random() * 30) + '%'; box.append(s); setTimeout(() => s.remove(), 2700); }
$('#heartBtn').onclick = () => { for (let i = 0; i < 3; i++) setTimeout(heart, i * 180); };

/* ---------- RSVP ---------- */
let come = 'y', count = 2;
$$('#rCome button').forEach(bt => bt.onclick = () => { come = bt.dataset.v; $$('#rCome button').forEach(x => x.setAttribute('aria-pressed', x === bt)); $('#rMore').style.display = come === 'y' ? '' : 'none'; });
let seats = 2;
const busMax = () => { const id = $('#rBus').value, t = (S.transport || []).find(x => x.id === id); return t && t.cap > 0 && LEFT[id] !== undefined ? Math.max(1, LEFT[id] + (ME?.r?.bi === id ? (ME.r.bs || 0) : 0)) : 12; };
const syncSeats = () => { seats = Math.min(Math.max(1, seats), count, busMax()); $('#rSeats').textContent = seats; $('#rSeatsF').hidden = !$('#rBus').value; };
// henna: once ticked, ask how many are coming to it (follows the wedding count until changed by hand)
let hcount = 2, hTouched = false;
const syncHenna = () => { if (!hTouched) hcount = count; hcount = Math.min(12, Math.max(1, hcount)); $('#rHCount').textContent = hcount; const on = $('#rHenna').checked; $('#rHCountF').hidden = !on; };
$('#rHenna').onchange = () => { syncHenna(); if ($('#rHenna').checked && !Z.RM) $('#rHCountF').animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' }); };
$('#rHMinus').onclick = () => { hTouched = true; hcount--; syncHenna(); };
$('#rHPlus').onclick = () => { hTouched = true; hcount++; syncHenna(); };
$('#rMinus').onclick = () => { count = Math.max(1, count - 1); $('#rCount').textContent = count; syncSeats(); syncHenna(); };
$('#rPlus').onclick = () => { const was = count; count = Math.min(12, count + 1); $('#rCount').textContent = count; if (seats === was) seats = count; syncSeats(); syncHenna(); };
$('#rBus').onchange = () => { seats = count; syncSeats(); };
$('#rSMinus').onclick = () => { seats--; syncSeats(); };
$('#rSPlus').onclick = () => { seats++; syncSeats(); };
$('#rsvpForm').onsubmit = async e => {
  e.preventDefault(); const n = $('#rName').value.trim();
  if (n.length < 2) { $('#rErr').textContent = 'נשמח לשם מלא, כדי שנדע למי לשמור מקום.'; $('#rName').focus(); return; }
  const btn = e.submitter || $('#rsvpForm [type=submit]'); btn.disabled = true;
  try {
    await api('/api/rsvp/' + slug, { body: { name: n, phone: $('#rPhone').value, come, count, meal: $('#rMeal').value, henna: $('#rHenna').checked, hcount, bus: $('#rBus').value, seats, g: GID } });
    $('#rsvpBox').innerHTML = `<div class="done"><svg class="ico" style="width:54px;height:54px;color:var(--i-gold)"><use href="#i-check"/></svg><h3>${come === 'y' ? 'תודה, נתראה' : 'תודה שעדכנתם'}</h3><p class="small">${come === 'y' ? esc(`שמרנו ${count === 1 ? 'מקום אחד' : count + ' מקומות'} על השם ${n}.`) : 'נתגעגע. תמיד אפשר לשלוח ברכה למטה.'}</p>${SAMPLE ? '<p class="small">זו הזמנה לדוגמה, התשובה לא נשמרה.</p>' : ''}</div>`;
    if (come === 'y') burst();
  } catch (err) { btn.disabled = false;
    if (err.status === 409 && err.data?.error === 'bus_full') { LEFT[err.data.bus] = err.data.left; render(); $('#rErr').textContent = err.data.left > 0 ? `בהסעה הזאת נשארו רק ${err.data.left} מקומות. אפשר להקטין את מספר המקומות או לבחור הסעה אחרת.` : 'ההסעה הזאת התמלאה בינתיים. אפשר לבחור הסעה אחרת.'; return; }
    $('#rErr').textContent = 'משהו השתבש בשליחה. נסו שוב בעוד רגע.'; }
};

/* ---------- seating ---------- */
let seatT;
$('#seatQ').oninput = e => { clearTimeout(seatT); const q = e.target.value.trim(); const box = $('#seatRes'); if (q.length < 2) { box.classList.remove('on'); return; }
  seatT = setTimeout(async () => { try { const r = await api('/api/seat/' + slug + '?q=' + encodeURIComponent(q)); box.classList.add('on');
    if (!r.open) { box.innerHTML = '<span class="small">ההושבה תיפתח ביום האירוע.</span>'; return; }
    box.innerHTML = r.hit ? `<span class="small">${esc(r.hit.name)}, מחכים לכם ב</span><b>שולחן ${esc(r.hit.table)}</b>${r.hit.note ? `<span class="small">${esc(r.hit.note)}</span>` : ''}` : '<span class="small">לא מצאנו את השם הזה. נסו שם משפחה, או פנו לצוות בכניסה.</span>';
  } catch (err) { box.classList.add('on'); box.innerHTML = '<span class="small">לא הצלחנו לבדוק כרגע. נסו שוב.</span>'; } }, 300); };

/* ---------- songs ---------- */
async function loadSongs() { if (!F.songs) return; try { const r = await api('/api/songs/' + slug);
  $('#songs').innerHTML = r.items.map(s => `<li><span>${esc(s.t)}</span><button data-v="${esc(s.id)}">גם אני · ${s.v}</button></li>`).join('');
  $$('#songs [data-v]').forEach(bt => bt.onclick = async () => { bt.disabled = true; try { await api('/api/songs/' + slug, { body: { vote: bt.dataset.v } }); if (SAMPLE) { toast('בהזמנה לדוגמה ההצבעה לא נשמרת'); return; } loadSongs(); } catch (e) { bt.disabled = false; } });
} catch (e) {} }
$('#songForm').onsubmit = async e => { e.preventDefault(); const t = $('#songQ').value.trim(); if (t.length < 2) return;
  try { await api('/api/songs/' + slug, { body: { title: t } }); $('#songQ').value = ''; toast(SAMPLE ? 'בהזמנה לדוגמה הבקשה לא נשמרת' : 'הבקשה הגיעה לדיג\'יי'); loadSongs(); } catch (err) { toast('לא נשלח, נסו שוב'); } };

/* ---------- photo wall ---------- */
async function loadWall() { if (!F.wall) return; try { const r = await api('/api/wall/' + slug); const g = curD();
  $('#wall').innerHTML = r.items.length ? r.items.map(x => `<div><img src="${esc(media(x.media))}" alt="תמונה מהאורחים" loading="lazy"></div>`).join('')
    : (SAMPLE ? ART.map(a => `<div><svg viewBox="0 0 300 375" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${a.s(g)}</svg></div>`).join('') : '<p class="empty-note" style="grid-column:1/-1">התמונות הראשונות יופיעו כאן.</p>');
} catch (e) {} }
$('#wallIn').onchange = async e => { const files = [...e.target.files].slice(0, 10); if (!files.length) return; let n = 0;
  for (const f of files) { $('#wallL').textContent = `מעלים ${++n} מתוך ${files.length}...`; try { await api('/api/wall/' + slug, { body: { img: await Z.shrink(f) } }); } catch (err) { toast('תמונה אחת לא עלתה'); } }
  $('#wallL').textContent = 'העלאת תמונות'; e.target.value = ''; toast(SAMPLE ? 'בהזמנה לדוגמה התמונות לא נשמרות' : 'התמונות עלו לקיר'); loadWall(); };

/* ---------- blessings ---------- */
async function loadBless() { if (!F.bless) return; try { const r = await api('/api/bless/' + slug); blessCache = r.items;
  $('#bless').innerHTML = r.items.map(x => `<div class="bl">${x.img ? `<img src="${esc(media(x.img))}" alt="" loading="lazy">` : ''}${x.aud ? `<audio controls preload="none" src="${esc(media(x.aud))}"></audio>` : ''}${x.t ? `<p>${esc(x.t)}</p>` : ''}<b>${esc(x.n)}</b></div>`).join('');
} catch (e) {} }
let bType = 'text', bImg = null, bAud = null, rec = null, recT;
$$('#bType button').forEach(bt => bt.onclick = () => { bType = bt.dataset.t; $$('#bType button').forEach(x => x.setAttribute('aria-pressed', x === bt)); $('#bPhotoBox').hidden = bType !== 'photo'; $('#bVoiceBox').hidden = bType !== 'voice'; });
$('#bPhoto').onchange = async e => { const f = e.target.files[0]; if (!f) return; bImg = await Z.shrink(f); const p = $('#bPhotoPrev'); p.src = bImg; p.hidden = false; $('#bPhotoL').textContent = 'החלפת תמונה'; };
const setAud = async blob => { if (blob.size > 3_500_000) { toast('ההקלטה ארוכה מדי'); return; } bAud = await Z.fileToData(blob); const a = $('#audPrev'); a.src = URL.createObjectURL(blob); a.hidden = false; };
$('#bAudio').onchange = e => { const f = e.target.files[0]; if (f) setAud(f); };
$('#recBtn').onclick = async () => { const btn = $('#recBtn');
  if (rec && rec.state === 'recording') { rec.stop(); return; }
  try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const ch = []; rec = new MediaRecorder(st);
    rec.ondataavailable = e => ch.push(e.data);
    rec.onstop = () => { clearTimeout(recT); st.getTracks().forEach(t => t.stop()); setAud(new Blob(ch, { type: (rec.mimeType || 'audio/webm').split(';')[0] })); btn.classList.remove('recording'); $('#recL').textContent = 'הקלטה מחדש'; };
    rec.start(); btn.classList.add('recording'); $('#recL').textContent = 'עצירת ההקלטה'; recT = setTimeout(() => rec.state === 'recording' && rec.stop(), 60000);
  } catch (err) { $('#audFallback').hidden = false; btn.hidden = true; $('#recMsg').textContent = 'המיקרופון לא זמין. אפשר להעלות הקלטה מהטלפון.'; } };
$('#bText').oninput = e => $('#bCount').textContent = e.target.value.length + '/500';
$('#blessForm').onsubmit = async e => { e.preventDefault(); const n = $('#bName').value.trim(), t = $('#bText').value.trim();
  const img = bType === 'photo' ? bImg : null, aud = bType === 'voice' ? bAud : null;
  if (!n || !(t || img || aud)) { toast('חסר שם, או ברכה לשלוח'); return; }
  $('#bSend').disabled = true; $('#bSend').textContent = 'שולחים...';
  try { await api('/api/bless/' + slug, { body: { name: n, text: t, img, aud } }); e.target.reset(); $('#bCount').textContent = '0/500'; bImg = bAud = null; $('#bPhotoPrev').hidden = true; $('#audPrev').hidden = true; $('#bPhotoL').textContent = 'בחירת תמונה';
    toast(SAMPLE ? 'בהזמנה לדוגמה הברכה לא נשמרת' : 'הברכה נוספה לקיר'); loadBless();
  } catch (err) { toast(err.message === 'too_big' ? 'הקובץ גדול מדי' : 'לא נשלח, נסו שוב'); }
  $('#bSend').disabled = false; $('#bSend').textContent = 'שליחת ברכה'; };

/* ---------- sparkles ---------- */
const cv = $('#spark'), cx = cv.getContext('2d'); let P = [], sparkRGB = '201,163,92', raf, sparkOn = false;
function sparkColor() { sparkRGB = { champagne: '201,163,92', bordeaux: '240,214,160', midnight: '220,228,245', blush: '214,160,140', mono: '150,150,150' }[S.design] || '201,163,92'; }
function sizeCv() { const dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); P = Array.from({ length: Math.round(Math.min(70, innerWidth / 14)) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: .6 + Math.random() * 2.2, s: .4 + Math.random() * 1.4, ph: Math.random() * 6.3, vy: .05 + Math.random() * .15 })); }
const sizeObs = new ResizeObserver(sizeCv); sizeObs.observe(document.body);
function loop(t) { cx.clearRect(0, 0, innerWidth, innerHeight); for (const p of P) { const a = Math.pow(Math.max(0, Math.sin(t / 1000 * p.s + p.ph)), 3); if (a < .02) continue; p.y -= p.vy; if (p.y < -5) p.y = innerHeight + 5; cx.strokeStyle = cx.fillStyle = `rgba(${sparkRGB},${a})`; cx.lineWidth = .8; const L = p.r * 3 * a + 1; cx.beginPath(); cx.moveTo(p.x - L, p.y); cx.lineTo(p.x + L, p.y); cx.moveTo(p.x, p.y - L); cx.lineTo(p.x, p.y + L); cx.stroke(); cx.beginPath(); cx.arc(p.x, p.y, p.r * .6, 0, 7); cx.fill(); } raf = requestAnimationFrame(loop); }
function startSpark() { if (Z.RM || Z.A.still || sparkOn) return; sparkOn = true; raf = requestAnimationFrame(loop); }
function stopSpark() { sparkOn = false; cancelAnimationFrame(raf); cx.clearRect(0, 0, innerWidth, innerHeight); }
function burst() { if (Z.RM || Z.A.still) return; for (let i = 0; i < 40; i++) P.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45 + (Math.random() - .5) * 120, r: 1 + Math.random() * 2.6, s: 1 + Math.random() * 2, ph: Math.random() * 6, vy: .3 + Math.random() * .8 }); setTimeout(() => P.splice(-40), 4000); }
document.addEventListener('hl:a11y', e => { if (e.detail.still) { stopSpark(); if (musicOn) stopMusic(); } else startSpark(); });

/* ---------- music: original melodies or the couple's song in the official player ---------- */
let musicOn = false;
// the music button turns into small moving frequency bars while anything plays
function musBtn() { const bt = $('#musicBtn'); bt.setAttribute('aria-pressed', musicOn); bt.classList.toggle('playing', musicOn);
  bt.setAttribute('aria-label', musicOn ? (isLink() ? 'השיר מתנגן. הקישו להצגת הנגן' : 'עצירת המוזיקה') : 'הפעלת מוזיקה');
  bt.innerHTML = musicOn ? '<span class="eqz" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>מוזיקה</span>' : '<svg class="ico" style="width:18px;height:18px"><use href="#i-mute"/></svg><span>מוזיקה</span>'; }
const isLink = () => S.music?.mode === 'link' && !!S.music.url;
function startMusic() {
  if (isLink()) { showSong(true); return; }
  try { Z.tune.play(+S.music?.t || 0); musicOn = true; } catch (e) { musicOn = false; } musBtn();
}
function stopMusic() { Z.tune.stop(); musicOn = false; musBtn(); showSong(false); }
// the couple's own song plays in the official player, tucked away; it shows only when the guest asks for it
let songWatch = 0;
function placeSong() { const c = $('#songCard'), tb = document.querySelector('.itools'); c.style.top = Math.max(8, (tb ? tb.getBoundingClientRect().bottom : 0) + 8) + 'px'; }
function songOpen(open) { const c = $('#songCard'); placeSong(); c.classList.toggle('open', open); }
function showSong(on) {
  const c = $('#songCard'); clearTimeout(songWatch);
  if (!on) { c.className = 'songcard'; c.innerHTML = ''; return; }
  const id = ytId(S.music.url), sp = spEmbed(S.music.url);
  const player = id ? `<iframe id="songFrame" src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&playsinline=1&rel=0&enablejsapi=1${S.music.start ? `&start=${+S.music.start}` : ''}&origin=${encodeURIComponent(location.origin)}" height="180" title="השיר של הזוג" allow="autoplay; encrypted-media"></iframe>`
    : sp ? `<iframe id="songFrame" src="${esc(sp)}" height="152" title="השיר של הזוג" allow="autoplay; encrypted-media; clipboard-write"></iframe>` : `<a href="${esc(S.music.url)}" target="_blank" rel="noopener">האזנה לשיר</a>`;
  c.className = 'songcard player on';
  c.innerHTML = `<div class="hd"><span class="disc" aria-hidden="true"></span><span><small>השיר שבחרו ${esc(first(S.bride))} ו${esc(first(S.groom))}</small><b>${esc(S.music.title || 'השיר שלנו')}</b></span><span class="acts"><button type="button" id="scHide" aria-label="הסתרת הנגן, השיר ממשיך">הסתרה</button><button type="button" id="scStop" aria-label="עצירת השיר">עצירה</button></span></div><p class="small" id="scTip" hidden>הקישו על הנגן כדי להתחיל, ואחר כך אפשר להסתיר אותו. השיר ימשיך ברקע.</p>${player}`;
  $('#scHide').onclick = () => songOpen(false);
  $('#scStop').onclick = () => { musicOn = false; musBtn(); showSong(false); };
  musicOn = true; musBtn();
  // YouTube: ask the player for its state until it answers; if this phone blocked it from starting on its own,
  // the music button glows with a small hint instead of opening anything over the page
  const f = $('#songFrame');
  if (id && f) { let playing = false, tries = 0;
    const onMsg = e => { if (!/youtube/.test(e.origin)) return; try { const d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; const st = d?.info?.playerState ?? (d?.event === 'onStateChange' ? d.info : null); if (st === 1) { playing = true; hintMusic(false); } } catch (x) {} };
    addEventListener('message', onMsg);
    const ask = setInterval(() => { if (playing || ++tries > 16 || !document.body.contains(f)) return clearInterval(ask); try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'zs', channel: 'widget' }), '*'); } catch (x) {} }, 400);
    songOpen(false); songWatch = setTimeout(() => { if (!playing && $('#songCard').classList.contains('on')) { $('#scTip').hidden = false; hintMusic(true); } }, 4500);
  } else { songOpen(false); hintMusic(true); }
}
function hintMusic(on) { const b = $('#musicBtn'); b.classList.toggle('hint', on); let t = $('#musicHint');
  if (on && !t) { t = document.createElement('span'); t.id = 'musicHint'; t.className = 'mhint'; t.textContent = 'הקישו להפעלת השיר'; b.after(t); setTimeout(() => t && t.remove(), 7000); }
  if (!on && t) t.remove(); }
$('#musicBtn').onclick = () => { hintMusic(false); if (musicOn && isLink() && $('#songCard').classList.contains('on')) { const c = $('#songCard'); songOpen(!c.classList.contains('open')); return; } musicOn ? stopMusic() : startMusic(); };
addEventListener('resize', () => $('#songCard').classList.contains('open') && placeSong());
// black and white, remembered on this phone for every invitation
{ const bw = $('#bwBtn'), root = document.documentElement, sync = () => bw.setAttribute('aria-pressed', root.classList.contains('bw'));
  sync(); bw.onclick = () => { root.classList.toggle('bw'); sync(); try { localStorage.setItem('hl-bw', root.classList.contains('bw') ? '1' : '0'); } catch (e) {} }; }

/* ---------- envelope ---------- */
function openEnv() { const e = $('#env'), w = $('#envWrap'), b = $('.inv-body'); if (e.classList.contains('open') || e.classList.contains('press')) return; if (!isLink() || PREVIEW || Z.A.still) startMusic();
  if (Z.A.still) { e.classList.add('open'); w.classList.add('gone'); heroGo(); return; }
  e.classList.add('press'); w.classList.add('opening'); try { navigator.vibrate && navigator.vibrate(18); } catch (er) { }
  setTimeout(() => { e.classList.remove('press'); e.classList.add('open'); const r = e.querySelector('.seal').getBoundingClientRect(); sealBurst(r.left + r.width / 2, r.top + r.height / 2); }, 260);
  if (!PREVIEW) { setTimeout(introIn, 3500); return; }
  setTimeout(burst, 2600);
  setTimeout(() => { w.classList.add('gone'); b.classList.remove('enter'); void b.offsetWidth; b.classList.add('enter'); setTimeout(heroGo, 250); }, 4300); }
$('#env').onclick = openEnv;
/* gold flakes that burst out of the seal */
function sealBurst(x, y) {
  const c = $('#burst'), g = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; c.style.display = 'block'; g.scale(dpr, dpr);
  const gold = getComputedStyle($('#v-invite')).getPropertyValue('--i-gold').trim() || '#c9a96a';
  const P = Array.from({ length: 90 }, (_, i) => { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 7; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: 1.5 + Math.random() * 3.5, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, life: 1, k: i % 3 }; });
  const t0 = performance.now();
  const step = t => { const dt = Math.min(2, (t - (step.l || t)) / 16.7); step.l = t; g.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    P.forEach(p => { p.vy += .18 * dt; p.vx *= .985; p.vy *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= .009 * dt; if (p.life <= 0) return; alive++;
      g.save(); g.globalAlpha = Math.min(1, p.life * 1.4); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.k === 0 ? '#fff6dc' : gold;
      if (p.k === 2) { g.beginPath(); g.moveTo(0, -p.r * 1.6); g.lineTo(p.r * .7, 0); g.lineTo(0, p.r * 1.6); g.lineTo(-p.r * .7, 0); g.fill(); } else g.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9);
      g.restore(); });
    if (alive && t - t0 < 4000) requestAnimationFrame(step); else { g.clearRect(0, 0, innerWidth, innerHeight); c.style.display = 'none'; } };
  requestAnimationFrame(step);
}
/* the full-screen reveal after the envelope; tap, scroll or wait to continue */
function introIn() {
  const I = $('#intro'), w = $('#envWrap'); I.hidden = false; void I.offsetWidth; I.classList.add('on');
  setTimeout(() => w.classList.add('gone'), 700);
  const go = () => introOut(); $('#inGo').onclick = go; I.onclick = e => { if (e.target.closest('.in-go') || I.classList.contains('ready')) go(); };
  addEventListener('wheel', go, { once: true, passive: true }); addEventListener('touchmove', go, { once: true, passive: true });
  setTimeout(() => I.classList.add('ready'), 3800);
  introIn.t = setTimeout(go, 7600);
}
function introOut() {
  const I = $('#intro'); if (!I.classList.contains('on') || I.classList.contains('out')) return; clearTimeout(introIn.t);
  if (isLink() && !musicOn) startMusic();
  I.classList.add('out'); const b = $('.inv-body'); b.classList.remove('enter'); void b.offsetWidth; b.classList.add('enter'); scrollTo(0, 0);
  setTimeout(heroGo, 350); setTimeout(() => { I.hidden = true; I.classList.remove('on', 'out', 'ready'); }, 1500);
}
$('#reopen').onclick = () => { $('#env').classList.remove('open', 'press'); $('#envWrap').classList.remove('gone', 'opening'); document.querySelector('.ihero').classList.remove('go'); scrollTo(0, 0); };

/* ---------- personal link (?g=): greet the guest by name and prefill the RSVP ---------- */
function personal() {
  if (!ME) return;
  $('#rName').value = ME.n;
  const r = ME.r;
  if (r) { come = r.s; $$('#rCome button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === come)); $('#rMore').style.display = come === 'y' ? '' : 'none'; if (r.c) count = r.c; if (r.m) $('#rMeal').value = r.m; if (r.bi) { $('#rBus').value = r.bi; seats = r.bs || count; } if (r.h) { $('#rHenna').checked = true; hcount = r.h; hTouched = r.h !== r.c; } }
  else if (ME.c) count = Math.min(12, ME.c);
  $('#rCount').textContent = count; if (!r?.bi) seats = count; syncSeats(); syncHenna();
  const hi = document.createElement('p'); hi.className = 'hi-guest'; hi.textContent = `${ME.n}, ${r ? 'כבר קיבלנו את התשובה שלך. אפשר לעדכן אותה כאן.' : 'שמחים שתהיו איתנו. נשאר רק לאשר.'}`;
  $('#rsvpForm').prepend(hi);
  const k = $('#envK'); if (k) k.textContent = `${ME.n}, ${S.type === 'henna' ? 'הוזמנתם לחינה של' : 'הוזמנתם לחתונה של'}`;
}

/* ---------- boot ---------- */
async function boot() {
  if (!slug) { location.replace('/'); return; }
  try {
    const r = await api('/api/invite/' + encodeURIComponent(slug) + (GID ? '?g=' + GID : ''));
    S = r.content; F = r.features; SAMPLE = r.sample; LEFT = r.busLeft || {}; ME = r.guest || null;
  } catch (e) {
    $('#state').innerHTML = `<div><h1>${e.status === 404 ? 'ההזמנה לא נמצאה' : 'משהו השתבש'}</h1><p>${e.status === 404 ? 'יכול להיות שהקישור השתנה, או שההזמנה כבר הוסרה אחרי האירוע.' : 'נסו לרענן את העמוד בעוד רגע.'}</p><p><a href="/">לאתר הזמנה לחתונה</a></p></div>`; return;
  }
  $('#state').hidden = true; $('#v-invite').hidden = false; $('#sampleBar').hidden = !SAMPLE || qs.get('pick') === '1';
  { const gl = $('#guestLink'); if (gl) { if (SAMPLE) gl.href = '/?utm_source=sample&utm_medium=footer&utm_campaign=' + encodeURIComponent(slug); else { gl.href = '/?utm_source=invite&utm_medium=guest&utm_campaign=' + encodeURIComponent(slug); gl.textContent = 'מתחתנים גם? לאורחי החתונה 10% הנחה על הזמנה כזאת · הזמנה לחתונה'; } } }
  // a sample can open in a chosen look (?d=bordeaux&m=wreath), and the design picker page steers it live
  if (SAMPLE) { const d = qs.get('d'), m = qs.get('m'); if (DESIGNS.some(x => x.id === d)) S.design = d; if (['arch', 'wreath', 'deco', 'botanic', 'minimal'].includes(m)) S.motif = m; }
  addEventListener('message', e => { if (!SAMPLE || e.origin !== location.origin || e.data?.type !== 'hl:look') return;
    if (DESIGNS.some(x => x.id === e.data.design)) S.design = e.data.design; if (['arch', 'wreath', 'deco', 'botanic', 'minimal'].includes(e.data.motif)) S.motif = e.data.motif; chips(); render(); });
  chips(); render(); personal(); motionSetup(); tick(); setInterval(tick, 1000); startSpark();
  loadBless(); loadSongs(); loadWall();
  if (PREVIEW) { $('#envWrap').classList.add('gone'); $('#env').classList.add('open'); document.documentElement.classList.add('pv'); setTimeout(heroGo, 120); }
  if (location.hash === '#live') { $('#envWrap').classList.add('gone'); $('#env').classList.add('open'); heroGo(); setTimeout(() => document.getElementById('live').scrollIntoView(), 80); }
}
boot();
})();
