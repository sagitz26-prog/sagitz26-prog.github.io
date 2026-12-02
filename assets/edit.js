// Hl couple dashboard and editor. 
(function () {
const { $, $$, esc, api, toast, media } = Z;
const KEY = 'hl-owner-v1';
let AUTH = '', D = null, C = null, saveT = null, dirty = false, gf = 'all';

/* ---------- auth from #k=slug.token, remembered on this device ---------- */
const m = /k=([a-z0-9-]{3,40}\.[A-Za-z0-9_-]{20,64})/.exec(location.hash);
if (m) { AUTH = m[1]; Z.store.set(KEY, AUTH); history.replaceState(null, '', location.pathname); }
else AUTH = Z.store.get(KEY, '');
const call = (path, opts = {}) => api(path, { ...opts, headers: { authorization: 'Bearer ' + AUTH } });

/* ---------- small helpers ---------- */
const DESIGNS = [['champagne','שמפניה','שנהב וזהב חם. קלאסי ונצחי','#fbf6ec','#b8924a','#2b1d16','maya-omer'],['bordeaux','בורדו','יין עמוק וזהב. ערב חגיגי ודרמטי','#2b0d18','#dcbc7f','#f7ecdd','shira-daniel'],['midnight','חצות','כחול לילה וכסף. אלגנטי ומודרני','#0e1424','#cfd6e4','#eef1f7','yael-amit'],['blush','ורד','ורוד אבקתי וזהב ורוד. רך ורומנטי','#f6e8e3','#b47b6b','#3b2326','liron-tom-henna'],['mono','מונוכרום','שחור, לבן ונייר. נקי ומינימליסטי','#f6f6f3','#1d1d1d','#121212','tamar-yoni']];
const THEMES = [['קופסת נגינה','עדינה ומנצנצת, כמו פתיחת מכסה'],['ואלס החופה','שלוש פעימות, חגיגי ומרומם'],['פסנתר לילה','איטי, רומנטי וחם'],['גיטרה אקוסטית','פריטה רכה, קלילה ושמחה'],['נבל וכינורות','קלאסי ומרגש, כמו בכניסה לחופה'],['מזרחי עדין','סולם חיג׳אז, חם ומשפחתי'],['ג׳אז רך','אקורדים עשירים, אלגנטי ושקט']];
const SECN = { text: 'ההזמנה', cal: 'לוח שנה', story: 'הסיפור', moments: 'רגעים', official: 'ההזמנה הרשמית', schedule: 'מהלך הערב', live: 'משדר חי', henna: 'חינה', directions: 'איך מגיעים', transport: 'הסעות', dress: 'קוד לבוש', know: 'כדאי לדעת', rsvp: 'אישור הגעה', seat: 'שולחן', songs: 'שירים', wall: 'קיר תמונות', gift: 'מתנה', blessings: 'ברכות', share: 'שיתוף' };
const VERSES = {
  wedding: ['אֲנִי לְדוֹדִי וְדוֹדִי לִי', 'קוֹל שָׂשׂוֹן וְקוֹל שִׂמְחָה, קוֹל חָתָן וְקוֹל כַּלָּה', 'מַיִם רַבִּים לֹא יוּכְלוּ לְכַבּוֹת אֶת הָאַהֲבָה', 'וְאֵרַשְׂתִּיךְ לִי לְעוֹלָם', 'שִׂימֵנִי כַחוֹתָם עַל לִבֶּךָ', 'זֶה הַיּוֹם עָשָׂה ה׳ נָגִילָה וְנִשְׂמְחָה בוֹ', 'מָצָא אִשָּׁה מָצָא טוֹב', 'אִם אֶשְׁכָּחֵךְ יְרוּשָׁלַיִם תִּשְׁכַּח יְמִינִי', 'ובסוף, הכל מוביל אל הרגע הזה', 'מהיום, את כל הדרך ממשיכים יחד', 'שני אנשים, סיפור אחד', 'האהבה שלנו מתחילה פרק חדש'],
  henna: ['בְּסִימָן טוֹב וּבְמַזָּל טוֹב', 'בשעה טובה ומוצלחת', 'ערב של צבע, מסורת ושמחה', 'לפני החופה, חוגגים את השורשים', 'קוֹל שָׂשׂוֹן וְקוֹל שִׂמְחָה'],
};
const MEAL_POOL = ['רגילה', 'צמחונית', 'טבעונית', 'ללא גלוטן', 'מנת ילדים', 'כשר למהדרין', 'גלאט / בד״ץ', 'ללא לקטוז'], MEAL_DEF = MEAL_POOL.slice(0, 5);
const LOCKF = { live: 'live', seat: 'seat', songs: 'songs', wall: 'wall', rsvp: 'rsvp', blessings: 'bless', henna: 'henna' };
const first = s => String(s || '').trim().split(/\s+/)[0] || '';
const pair = () => `${first(C.bride)} ו${first(C.groom)}`;
const inviteUrl = () => location.origin + '/' + D.slug;
const copy = async (t, msg) => { try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('ההעתקה נחסמה בדפדפן הזה'); } };

/* ---------- saving ---------- */
function setSt(t, bad) { const s = $('#saveSt'); s.textContent = t; s.classList.toggle('err', !!bad); }
function changed() { dirty = true; setSt('שומרים...'); clearTimeout(saveT); saveT = setTimeout(save, 900); }
async function save() {
  try { const r = await call('/api/owner', { method: 'PUT', body: { content: C } }); C = r.content; D.content = C; dirty = false; setSt('נשמר'); refreshPreview(); header(); setup(); }
  catch (e) { setSt(e.status === 401 ? 'הקישור לא תקף' : 'לא נשמר, ננסה שוב', true); if (e.status !== 401) saveT = setTimeout(save, 4000); }
}
addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
function refreshPreview() { ['#prev', '#prev2'].forEach(s => { const f = $(s); if (f && f.offsetParent) f.src = '/' + D.slug + '?p=1&t=' + Date.now(); }); }

/* ---------- header + tabs ---------- */
function header() {
  $('#hPair').textContent = pair();
  const t = C.date ? Math.ceil((new Date(C.date + 'T12:00:00') - Date.now()) / 864e5) : null;
  $('#hSub').textContent = `${D.packageName || ''}${t !== null && t >= 0 ? ` · עוד ${t} ימים` : ''} · ${location.host}/${D.slug}`;
  $('#viewInv').href = '/' + D.slug;
  { const s = $('#supBtn'); if (s) { s.href = 'https://wa.me/972528933991?text=' + encodeURIComponent(`היי הזמנה לחתונה, כאן ${pair()} (הזמנה ${D.slug}). צריכים עזרה עם `); s.hidden = false; } }
}
$$('.etabs [role=tab]').forEach(b => b.onclick = () => { $$('.etabs [role=tab]').forEach(x => x.setAttribute('aria-selected', x === b)); $$('.pane').forEach(p => p.classList.toggle('on', p.dataset.pane === b.dataset.p)); if (b.dataset.p === 'content' || b.dataset.p === 'look') refreshPreview(); });
$('#copyMsg').onclick = () => copy(`${pair()} ${C.type === 'henna' ? 'עושים חינה' : 'מתחתנים'}! כל הפרטים${D.features.rsvp ? ' ואישור הגעה' : ''} כאן: ${inviteUrl()}`, 'ההודעה עם הקישור הועתקה');

/* ---------- dashboard ---------- */
function dash() {
  const G = D.guests, y = G.filter(g => g.s === 'y'), n = G.filter(g => g.s === 'n');
  const heads = y.reduce((a, g) => a + (+g.c || 0), 0), sum = f => y.filter(f).reduce((a, g) => a + (+g.c || 0), 0);
  const meals = {}; y.forEach(g => { if (g.m) meals[g.m] = (meals[g.m] || 0) + (+g.c || 0); });
  $('#kpis').innerHTML = `<div class="kpi"><span>אורחים שאישרו</span><b>${heads}</b></div><div class="kpi"><span>תשובות</span><b>${G.length}</b><span>${y.length} מגיעים · ${n.length} לא</span></div>${D.features.henna ? `<div class="kpi"><span>אנשים בחינה</span><b>${sum(g => g.h)}</b></div>` : ''}<div class="kpi"><span>מקומות בהסעה</span><b>${y.reduce((a, g) => a + (g.bi ? (+g.bs || 0) : g.b ? (+g.c || 0) : 0), 0)}</b></div><div class="kpi"><span>מנות מיוחדות</span><b>${Object.entries(meals).filter(([k]) => k !== 'רגילה').reduce((a, [, v]) => a + v, 0)}</b><span>${esc(Object.entries(meals).filter(([k]) => k !== 'רגילה').map(([k, v]) => `${k} ${v}`).join(' · ') || '—')}</span></div>`;
  const q = $('#gSearch').value.trim();
  const seatMap = Object.fromEntries((D.seating || []).map(r => [r.name.trim(), r.table]));
  const rows = G.filter(g => (gf === 'all' || g.s === gf) && (!q || g.n.includes(q) || (g.p || '').includes(q)));
  $('#gBody').innerHTML = rows.map(g => `<tr><td>${esc(g.n)}</td><td dir="ltr" style="text-align:right">${esc(g.p)}</td><td><span class="st ${g.s}">${g.s === 'y' ? 'מגיע' : 'לא מגיע'}</span></td><td class="num">${g.c || '–'}</td><td>${esc(g.m || '–')}</td><td>${g.h || '–'}</td><td>${g.bi ? esc(busName(g.bi)) + ` · ${g.bs}` : g.b ? 'כן' : '–'}</td><td class="num">${esc(seatMap[g.n.trim()] || '–')}</td><td><button class="mini-btn" data-del="${esc(g.id)}" aria-label="מחיקת ${esc(g.n)}">×</button></td></tr>`).join('') || `<tr><td colspan="9">${G.length ? 'אין תוצאות' : 'עוד אין תשובות. ברגע שאורח מאשר הגעה, הוא מופיע כאן.'}</td></tr>`;
  $$('[data-del]').forEach(b => b.onclick = async () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'בטוח?'; b.style.width = 'auto'; return; } await call('/api/owner/guest-delete', { body: { id: b.dataset.del } }); D.guests = D.guests.filter(g => g.id !== b.dataset.del); dash(); toast('נמחק'); });
  buses();
  $('#rsvpLock').hidden = !!D.features.rsvpx; $('#rsvpLock').textContent = D.features.rsvp ? 'בחבילה שלכם האורחים מאשרים הגעה וכמה יהיו. בחירת מנות, הסעות, קישור אישי לכל אורח וייצוא לאקסל זמינים בחבילה המורחבת. אפשר לשדרג ולשלם רק את ההפרש.' : 'אישורי הגעה זמינים מהחבילה הבסיסית לחתונה ומעלה. אפשר לשדרג ולשלם רק את ההפרש.';
  $('#copyCsv').hidden = !D.features.rsvpx; { const lk = $('#invLock'); if (lk) { lk.hidden = !!D.features.rsvpx; lk.parentElement.classList.toggle('locked', !D.features.rsvpx); } }
}
$$('#gTabs button').forEach(b => b.onclick = () => { gf = b.dataset.f; $$('#gTabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); dash(); });
$('#gSearch').oninput = dash;
$('#refresh').onclick = load;
$('#copyCsv').onclick = () => { const seatMap = Object.fromEntries((D.seating || []).map(r => [r.name.trim(), r.table]));
  copy(['שם\tטלפון\tסטטוס\tאורחים\tמנה\tחינה\tהסעה\tשולחן', ...D.guests.map(g => [g.n, g.p, g.s === 'y' ? 'מגיע' : 'לא מגיע', g.c, g.m, g.h || '', g.bi ? `${busName(g.bi)} (${g.bs})` : g.b ? 'כן' : '', seatMap[g.n.trim()] || ''].join('\t'))].join('\n'), 'הטבלה הועתקה. הדביקו באקסל'); };

/* ---------- transport manifest: who is on which bus ---------- */
const busName = id => (C.transport || []).find(t => t.id === id)?.title || 'הסעה';
function buses() {
  const T = C.transport || [], box = $('#busPanel'); box.hidden = !T.length; if (!T.length) return;
  const on = id => D.guests.filter(g => g.s === 'y' && g.bi === id);
  $('#busList').innerHTML = T.map(t => { const P = on(t.id), n = P.reduce((a, g) => a + (+g.bs || 0), 0), pct = t.cap ? Math.min(100, Math.round(n / t.cap * 100)) : 0;
    return `<div class="bus"><div class="bh"><b>${esc(t.title)}</b><span>${esc(t.text || '')}</span><span class="bn">${n}${t.cap ? ` / ${t.cap}` : ''} מקומות</span></div>${t.cap ? `<div class="bbar"><i style="width:${pct}%"></i></div>` : ''}
    <ol>${P.map(g => `<li><span>${esc(g.n)}</span><span dir="ltr">${esc(g.p || '')}</span><b>${g.bs}</b></li>`).join('') || '<li class="note">עוד אין נוסעים</li>'}</ol>
    <button class="mini-btn wide" data-bus="${esc(t.id)}">העתקת רשימת הנוסעים</button></div>`; }).join('');
  $$('[data-bus]').forEach(b => b.onclick = () => { const t = T.find(x => x.id === b.dataset.bus), P = on(t.id);
    copy([`${t.title}${t.text ? ' · ' + t.text : ''}`, `${P.reduce((a, g) => a + (+g.bs || 0), 0)} נוסעים`, '', ...P.map((g, i) => `${i + 1}. ${g.n} · ${g.p || ''} · ${g.bs} מקומות`)].join('\n'), 'הרשימה הועתקה. אפשר לשלוח לנהג או לרכז ההסעות'); });
}

/* ---------- content form ---------- */
const fld = (id, label, val, attrs = '') => `<div class="sfld"><label for="${id}">${label}</label><input id="${id}" value="${esc(val ?? '')}" ${attrs}></div>`;
const area = (id, label, val, attrs = '') => `<div class="sfld"><label for="${id}">${label}</label><textarea id="${id}" ${attrs}>${esc(val ?? '')}</textarea></div>`;
function listEditor(key, title, hint, fields, max, blank) {
  const items = C[key] || [];
  return `<div class="panel" data-list="${key}"><h3>${title}</h3>${hint ? `<p class="hint">${hint}</p>` : ''}${items.map((it, i) => `<div class="li" data-i="${i}"><div class="bar"><button data-mv="-1" aria-label="למעלה" ${i === 0 ? 'disabled' : ''}>↑</button><button data-mv="1" aria-label="למטה" ${i === items.length - 1 ? 'disabled' : ''}>↓</button><button data-rm aria-label="מחיקה">×</button></div>${fields.map(f => f.area ? area(`${key}_${i}_${f.k}`, f.l, typeof it === 'string' ? it : it[f.k], `data-k="${f.k}" maxlength="${f.max || 300}"`) : fld(`${key}_${i}_${f.k}`, f.l, typeof it === 'string' ? it : it[f.k], `data-k="${f.k}" maxlength="${f.max || 100}" ${f.attrs || ''}`)).join('')}</div>`).join('')}${items.length < max ? `<button type="button" class="add" data-add>+ הוספה</button>` : ''}</div>`;
}
function contentForm() {
  const F = D.features, henna = C.type === 'henna';
  $('#contentForm').innerHTML = `
  <div class="panel"><h2>הפרטים הבסיסיים</h2>
   <div class="two">${fld('bride', 'שם הכלה (שם ומשפחה)', C.bride, 'maxlength="60"')}${fld('groom', 'שם החתן (שם ומשפחה)', C.groom, 'maxlength="60"')}</div>
   <div class="three">${fld('date', 'תאריך', C.date, 'type="date"')}${fld('time', 'קבלת פנים', C.time, 'type="time"')}${henna ? '' : fld('ceremony', 'חופה', C.ceremony, 'type="time"')}</div>
   <div class="two">${fld('venue', 'שם המקום', C.venue, 'maxlength="100"')}${fld('address', 'כתובת מלאה', C.address, 'maxlength="200"')}</div>
  </div>
  ${henna && !F.rsvpx ? '' : `<div class="panel"><h2>ארוחה וכשרות</h2>
   ${fld('kosher', 'כשרות המקום (לא חובה)', C.kosher, 'maxlength="90" placeholder="כשר בהשגחת הרבנות"')}
   <p class="hint" style="margin-top:-2px">אילו מנות האורחים יכולים לבחור באישור ההגעה:</p>
   <div class="vsug" id="mealPick">${MEAL_POOL.map(m => `<button type="button" data-m="${esc(m)}" aria-pressed="${(C.meals || MEAL_DEF).includes(m)}">${esc(m)}</button>`).join('')}</div>
  </div>`}
  <div class="panel"><h2>התמונה שלכם בהזמנה</h2>
   <p class="hint">תמונה אחת שלכם, והיא תופיע בראש ההזמנה בתוך הקשת, בתנועה איטית וקולנועית עם ברק זהב. הכי יפה: תמונה לאורך, הפנים במרכז ובחלק העליון.</p>
   <div class="heropick">${C.heroImg ? `<div class="hp-prev"><img src="${esc(media(C.heroImg))}" alt="התמונה שלכם"></div>` : '<div class="hp-prev empty">אין עדיין תמונה</div>'}
    <div class="acts2"><label class="btn btn-dark upl" style="min-height:44px"><span id="heroL">${C.heroImg ? 'החלפת התמונה' : 'העלאת תמונה'}</span><input type="file" id="heroIn" accept="image/*"></label>${C.heroImg ? '<button class="btn btn-line dark" id="heroRm" style="min-height:44px">הסרה</button>' : ''}</div></div>
  </div>
  <div class="panel"><h2>נוסח ההזמנה</h2>
   ${fld('verse', 'פסוק או משפט פתיחה (לא חובה)', C.verse, 'maxlength="160"')}
   <p class="hint" style="margin-top:-2px">רעיונות, לחיצה אחת ממלאת:</p>
   <div class="vsug" id="vsug">${VERSES[henna ? 'henna' : 'wedding'].map(v => `<button type="button" data-v="${esc(v)}" aria-pressed="${C.verse === v}">${esc(v)}</button>`).join('')}<button type="button" data-v="" aria-pressed="${!C.verse}">בלי פסוק</button></div>
   ${fld('families', 'המשפחות המזמינות', C.families, 'maxlength="160" placeholder="משפחות לוי וחדד"')}
   <div class="two">${fld('parentsGroom', 'הורי החתן (יופיעו מימין)', C.parentsGroom, 'maxlength="100"')}${fld('parentsBride', 'הורי הכלה (יופיעו משמאל)', C.parentsBride, 'maxlength="100"')}</div>
   ${area('inviteText', 'נוסח חופשי (לא חובה, מחליף את הנוסח האוטומטי)', C.inviteText, 'maxlength="800"')}
  </div>
  ${listEditor('story', 'הסיפור שלנו', 'כל פרק הוא כרטיס שהאורחים מדפדפים בו. איך נפגשתם, הרגע המצחיק, ההצעה.', [{ k: 'title', l: 'כותרת הפרק', max: 80 }, { k: 'text', l: 'הטקסט', area: 1, max: 900 }], 8)}
  <div class="panel"><h3>רגעים: התמונות שלכם</h3><p class="hint">עד 24 תמונות. הן מוקטנות אוטומטית כדי שייטענו מהר.</p>
   <div class="phgrid" id="phGrid">${(C.photos || []).map((p, i) => `<div class="ph" data-i="${i}"><img src="${esc(media(p.id))}" alt=""><input data-cap value="${esc(p.cap)}" placeholder="כיתוב (לא חובה)" maxlength="100" aria-label="כיתוב לתמונה ${i + 1}"><div class="row"><button class="mini-btn" data-mv="-1" aria-label="קודם">→</button><button class="mini-btn" data-rm aria-label="מחיקה">×</button><button class="mini-btn" data-mv="1" aria-label="הבא">←</button></div></div>`).join('')}</div>
   <label class="btn btn-dark upl" style="margin-top:12px;min-height:44px"><span id="phL">העלאת תמונות</span><input type="file" id="phIn" accept="image/*" multiple></label>
  </div>
  <div class="panel"><h3>ההזמנה המודפסת</h3><p class="hint">אם יש לכם הזמנה מהדפוס, העלו אותה כתמונה. אחרת נציג גרסה מעוצבת שנבנית מהפרטים.</p>
   ${C.officialImg ? `<img src="${esc(media(C.officialImg))}" alt="ההזמנה המודפסת" style="max-width:220px;border-radius:10px;display:block;margin-bottom:10px"><button class="btn btn-line" id="offRm" style="min-height:42px;color:var(--wine);border-color:var(--line)">הסרה</button>` : ''}
   <label class="btn btn-dark upl" style="min-height:44px"><span id="offL">${C.officialImg ? 'החלפה' : 'העלאת ההזמנה'}</span><input type="file" id="offIn" accept="image/*"></label>
  </div>
  ${listEditor('schedule', 'מהלך הערב', '', [{ k: 't', l: 'שעה', attrs: 'type="time"' }, { k: 'title', l: 'מה קורה', max: 60 }, { k: 'text', l: 'פירוט (לא חובה)', max: 200 }], 12)}
  ${F.live ? `<div class="panel"><h3>משדר חי</h3><p class="hint">הדביקו קישור לשידור ב־YouTube Live (או Zoom). השידור יופיע בתוך ההזמנה.</p>${fld('liveUrl', 'קישור לשידור', C.liveUrl, 'dir="ltr" inputmode="url" placeholder="https://www.youtube.com/live/..."')}</div>` : `<div class="lock">משדר חי בתוך ההזמנה זמין בחבילת יוקרה LIVE.</div><br>`}
  ${(F.henna && !henna) ? `<div class="panel"><h3>החינה</h3><div class="three">${fld('h_date', 'תאריך', C.henna?.date, 'type="date"')}${fld('h_time', 'שעה', C.henna?.time, 'type="time"')}${fld('h_venue', 'מקום', C.henna?.venue, 'maxlength="100"')}</div>${fld('h_address', 'כתובת', C.henna?.address, 'maxlength="200"')}${area('h_text', 'כמה מילים על הערב', C.henna?.text, 'maxlength="400"')}<p class="hint" style="margin:14px 0 6px">מתנה לחינה (לא חובה). אם המתנה לחינה הולכת למקום אחר מזו של החתונה, הדביקו כאן קישור Bit או PayBox, והכפתורים יופיעו בחלק של החינה.</p><div class="two">${fld('hg_bit', 'קישור Bit לחינה', C.henna?.gift?.bit, 'dir="ltr" inputmode="url"')}${fld('hg_paybox', 'קישור PayBox לחינה', C.henna?.gift?.paybox, 'dir="ltr" inputmode="url"')}</div></div>` : ''}
  ${listEditor('transport', 'הסעות', 'כל שורה היא הסעה אחת: מאיפה עולים, מתי, וכמה מקומות יש בה. האורחים בוחרים הסעה כשהם מאשרים הגעה, וכשהיא מתמלאת היא נסגרת לבד. אם יש שני אוטובוסים מאותה נקודה, הוסיפו שתי שורות.', [{ k: 'title', l: 'נקודת עלייה', max: 80 }, { k: 'text', l: 'שעות יציאה וחזרה', max: 160 }, { k: 'cap', l: 'מספר מקומות (0 = ללא הגבלה)', attrs: 'type="number" min="0" max="500" inputmode="numeric"' }], 10)}
  <div class="panel"><h3>קוד לבוש</h3>${area('dressText', 'טקסט', C.dress?.text, 'maxlength="300"')}
   <div class="colors" id="colors">${(C.dress?.colors || []).map((c, i) => `<div class="c" data-i="${i}"><input type="color" value="${esc(c.hex)}" aria-label="צבע ${i + 1}"><input type="text" value="${esc(c.name)}" maxlength="20" placeholder="שם" aria-label="שם הצבע"><button class="mini-btn" data-rm aria-label="מחיקת צבע">×</button></div>`).join('')}${(C.dress?.colors || []).length < 6 ? '<button class="add" id="colorAdd" style="width:84px;min-height:84px">+ צבע</button>' : ''}</div></div>
  ${listEditor('know', 'כדאי לדעת', 'חניה, ילדים, כשרות, נגישות, לינה. משפט אחד לכל דבר.', [{ k: 'v', l: 'פריט', max: 300 }], 12)}
  <div class="panel"><h3>מתנה</h3><p class="hint">קישורי תשלום אישיים מ־Bit או PayBox (לא חובה).</p><div class="two">${fld('g_bit', 'קישור Bit', C.gift?.bit, 'dir="ltr" inputmode="url"')}${fld('g_paybox', 'קישור PayBox', C.gift?.paybox, 'dir="ltr" inputmode="url"')}</div></div>`;
  bindContent();
}
function bindContent() {
  const root = $('#contentForm');
  const simple = { bride: 'bride', groom: 'groom', date: 'date', time: 'time', ceremony: 'ceremony', venue: 'venue', address: 'address', verse: 'verse', families: 'families', parentsBride: 'parentsBride', parentsGroom: 'parentsGroom', inviteText: 'inviteText', liveUrl: 'liveUrl', kosher: 'kosher' };
  Object.entries(simple).forEach(([id, k]) => { const el = root.querySelector('#' + id); if (el) el.oninput = () => { C[k] = el.value; changed(); }; });
  ['date', 'time', 'venue', 'address'].forEach(k => { const el = root.querySelector('#h_' + k); if (el) el.oninput = () => { C.henna = { ...(C.henna || {}), [k]: el.value }; changed(); }; });
  $$('#vsug [data-v]').forEach(b => b.onclick = () => { C.verse = b.dataset.v; root.querySelector('#verse').value = C.verse; $$('#vsug [data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); changed(); });
  $$('#mealPick [data-m]').forEach(b => b.onclick = () => { const cur = new Set(C.meals || MEAL_DEF), m = b.dataset.m; if (cur.has(m)) { if (cur.size === 1) return toast('צריכה להישאר לפחות מנה אחת'); cur.delete(m); } else cur.add(m); C.meals = MEAL_POOL.filter(x => cur.has(x)); b.setAttribute('aria-pressed', cur.has(m)); changed(); });
  const hi = root.querySelector('#heroIn'); if (hi) hi.onchange = e => { uploadHero(e.target.files[0], $('#heroL')); e.target.value = ''; };
  const hr = root.querySelector('#heroRm'); if (hr) hr.onclick = () => { C.heroImg = ''; changed(); contentForm(); setup(); };
  ['bit', 'paybox'].forEach(k => { const el = root.querySelector('#hg_' + k); if (el) el.oninput = () => { const h = C.henna || {}; C.henna = { ...h, gift: { ...(h.gift || {}), [k]: el.value.trim() } }; changed(); }; });
  const ht = root.querySelector('#h_text'); if (ht) ht.oninput = () => { C.henna = { ...(C.henna || {}), text: ht.value }; changed(); };
  root.querySelector('#dressText').oninput = e => { C.dress = { ...(C.dress || {}), text: e.target.value }; changed(); };
  root.querySelector('#g_bit').oninput = e => { C.gift = { ...(C.gift || {}), bit: e.target.value.trim() }; changed(); };
  root.querySelector('#g_paybox').oninput = e => { C.gift = { ...(C.gift || {}), paybox: e.target.value.trim() }; changed(); };
  // lists
  $$('#contentForm [data-list]').forEach(p => {
    const key = p.dataset.list; const isStr = key === 'know';
    p.querySelectorAll('.li').forEach(li => { const i = +li.dataset.i;
      li.querySelectorAll('[data-k]').forEach(inp => inp.oninput = () => { if (isStr) C[key][i] = inp.value; else C[key][i] = { ...C[key][i], [inp.dataset.k]: inp.value }; changed(); });
      li.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const j = i + (+b.dataset.mv); [C[key][i], C[key][j]] = [C[key][j], C[key][i]]; changed(); contentForm(); });
      li.querySelector('[data-rm]').onclick = () => { C[key].splice(i, 1); changed(); contentForm(); };
    });
    const add = p.querySelector('[data-add]'); if (add) add.onclick = () => { (C[key] = C[key] || []).push(isStr ? '' : key === 'schedule' ? { t: '', title: '', text: '' } : key === 'transport' ? { title: '', text: '', cap: 50 } : { title: '', text: '' }); contentForm(); const last = $$(`#contentForm [data-list="${key}"] .li`).pop(); last?.querySelector('input,textarea')?.focus(); };
  });
  // photos
  $$('#phGrid .ph').forEach(ph => { const i = +ph.dataset.i;
    ph.querySelector('[data-cap]').oninput = e => { C.photos[i].cap = e.target.value; changed(); };
    ph.querySelector('[data-rm]').onclick = () => { C.photos.splice(i, 1); changed(); contentForm(); };
    ph.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const j = i + (+b.dataset.mv); if (j < 0 || j >= C.photos.length) return; [C.photos[i], C.photos[j]] = [C.photos[j], C.photos[i]]; changed(); contentForm(); });
  });
  $('#phIn').onchange = async e => { const files = [...e.target.files].slice(0, 24 - (C.photos || []).length); let n = 0;
    for (const f of files) { $('#phL').textContent = `מעלים ${++n} מתוך ${files.length}...`; try { const r = await call('/api/owner/upload', { body: { img: await Z.shrink(f) } }); (C.photos = C.photos || []).push({ id: r.id, cap: '' }); } catch (err) { toast('תמונה אחת לא עלתה'); } }
    changed(); contentForm(); };
  $('#offIn').onchange = async e => { const f = e.target.files[0]; if (!f) return; $('#offL').textContent = 'מעלים...'; try { const r = await call('/api/owner/upload', { body: { img: await Z.shrink(f, 2000, .88) } }); C.officialImg = r.id; changed(); } catch (err) { toast('ההעלאה נכשלה'); } contentForm(); };
  const offRm = $('#offRm'); if (offRm) offRm.onclick = () => { C.officialImg = ''; changed(); contentForm(); };
  // colours
  $$('#colors .c').forEach(c => { const i = +c.dataset.i; const [col, name] = c.querySelectorAll('input');
    col.oninput = () => { C.dress.colors[i].hex = col.value; changed(); }; name.oninput = () => { C.dress.colors[i].name = name.value; changed(); };
    c.querySelector('[data-rm]').onclick = () => { C.dress.colors.splice(i, 1); changed(); contentForm(); }; });
  const ca = $('#colorAdd'); if (ca) ca.onclick = () => { C.dress = C.dress || { text: '', colors: [] }; C.dress.colors.push({ hex: '#d9c3a0', name: '' }); changed(); contentForm(); };
}

/* ---------- look: design, music, sections ---------- */
function look() {
  const LAT = { 'א':'A','ב':'B','ג':'G','ד':'D','ה':'H','ו':'V','ז':'Z','ח':'H','ט':'T','י':'Y','כ':'K','ל':'L','מ':'M','נ':'N','ס':'S','ע':'A','פ':'P','צ':'Z','ק':'K','ר':'R','ש':'S','ת':'T' }, lat = w => { const c = String(w || '').trim()[0] || ''; return LAT[c] || c.toUpperCase(); };
  const ini = `${lat(C.bride) || 'A'}&${lat(C.groom) || 'B'}`;
  $('#dPick').innerHTML = DESIGNS.map(d => `<div class="dc${C.design === d[0] ? ' on' : ''}"><button class="face" data-d="${d[0]}" aria-pressed="${C.design === d[0]}" aria-label="בחירת עיצוב ${d[1]}" style="--b:${d[3]};--g:${d[4]};--i:${d[5]}">
    <svg viewBox="0 0 120 150" aria-hidden="true"><path d="M22 140V62a38 38 0 0 1 76 0v78" fill="none" stroke="var(--g)" stroke-width="1.6"/><path d="M28 140V63a32 32 0 0 1 64 0v77" fill="none" stroke="var(--g)" stroke-width=".7" opacity=".6"/>${[0,1,2,3,4,5].map(k => `<ellipse cx="${36 + k * 9.5}" cy="${30 - Math.sin(k / 5 * Math.PI) * 9}" rx="4.4" ry="2" transform="rotate(${-40 + k * 16} ${36 + k * 9.5} ${30 - Math.sin(k / 5 * Math.PI) * 9})" fill="var(--g)" opacity=".75"/>`).join('')}<text x="60" y="98" text-anchor="middle" direction="ltr" font-family="Pinyon Script,serif" font-size="22" fill="var(--g)">${esc(ini)}</text><text x="60" y="122" text-anchor="middle" font-family="Bellefair,serif" font-size="9.5" fill="var(--i)">${esc(pair())}</text></svg>
    ${C.design === d[0] ? '<span class="tick">נבחר</span>' : ''}</button>
    <div class="dm"><b>${d[1]}</b><span>${d[2]}</span><a href="/${d[6]}?v=2" target="_blank" rel="noopener">לראות הזמנה לדוגמה</a></div></div>`).join('');
  $$('#dPick [data-d]').forEach(b => b.onclick = () => { C.design = b.dataset.d; changed(); look(); });
  const cur = DESIGNS.find(d => d[0] === C.design) || DESIGNS[0];
  const MN = { arch: ['קשת', 'קשת פורחת עם עלים'], wreath: ['זר', 'זר דפנה עגול עם סרט'], deco: ['ארט דקו', 'מסגרת מדורגת וקרני שמש'], botanic: ['בוטני', 'אליפסה עם פרחים ועלים'], minimal: ['מינימלי', 'קווים דקים ויהלום אחד'] };
  $('#mPick').innerHTML = Object.entries(MN).map(([m, t]) => `<div class="dc${(C.motif || 'arch') === m ? ' on' : ''}"><button class="face" data-m="${m}" aria-pressed="${(C.motif || 'arch') === m}" aria-label="מסגרת ${t[0]}" style="--b:${cur[3]};--g:${cur[4]};--i:${cur[5]};color:var(--g)"><svg viewBox="0 0 420 300" class="mprev" data-motif="${m}" style="--i-bg:${cur[3]}" aria-hidden="true"></svg><span class="mnames" style="color:var(--i)">${esc(pair())}</span>${(C.motif || 'arch') === m ? '<span class="tick">נבחר</span>' : ''}</button><div class="dm"><b>${t[0]}</b><span>${t[1]}</span></div></div>`).join('');
  $$('#mPick .mprev').forEach(sv => window.drawArch && drawArch(sv, sv.dataset.motif));
  $$('#mPick [data-m]').forEach(b => b.onclick = () => { C.motif = b.dataset.m; changed(); look(); });
  const M = C.music || { mode: 'hl', t: 0 };
  $$('#mMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === (M.mode === 'link' || look.linkTab ? 'link' : 'hl')));
  const linkTab = M.mode === 'link' || look.linkTab;
  $('#mHl').hidden = linkTab; $('#mLink').hidden = !linkTab;
  $('#mHl').innerHTML = THEMES.map((t, i) => `<div class="mrow"><button class="opt" data-t="${i}" aria-pressed="${M.mode !== 'link' && +M.t === i}"><span><b>${t[0]}</b><small>${t[1]}</small></span></button><button class="mplay" data-play="${i}" aria-pressed="${Z.tune.cur === i}" aria-label="השמעה של ${t[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="M8 5.5v13l10.5-6.5z"/><g class="ps"><rect x="7" y="6" width="3.6" height="12" rx="1"/><rect x="13.4" y="6" width="3.6" height="12" rx="1"/></g></svg><span>${Z.tune.cur === i ? 'עצירה' : 'השמעה'}</span></button></div>`).join('');
  $$('#mHl [data-play]').forEach(b => b.onclick = () => { const i = +b.dataset.play; Z.tune.cur === i ? Z.tune.stop() : Z.tune.play(i, 20000); });
  $$('#mHl .opt').forEach(b => b.onclick = () => { Z.store.set(seenKey('music'), 1); C.music = { ...M, mode: 'hl', t: +b.dataset.t }; look.linkTab = false; changed(); look(); });
  $('#mUrl').value = M.url || ''; $('#mTitle').value = M.title || ''; $('#mStart').value = M.start ? `${Math.floor(M.start / 60)}:${String(M.start % 60).padStart(2, '0')}` : '';
  $('#secl').innerHTML = C.secs.map((x, i) => { const f = LOCKF[x.id]; const locked = f && !D.features[f]; return `<li><label><input type="checkbox" data-on="${i}" ${x.on ? 'checked' : ''} ${locked ? 'disabled' : ''}>${SECN[x.id]}${locked ? ' <small style="color:#8a6a3c">(לא בחבילה)</small>' : ''}</label><button data-mv="${i}" data-dd="-1" aria-label="למעלה" ${i === 0 ? 'disabled' : ''}>↑</button><button data-mv="${i}" data-dd="1" aria-label="למטה" ${i === C.secs.length - 1 ? 'disabled' : ''}>↓</button></li>`; }).join('');
  $$('#secl [data-on]').forEach(c => c.onchange = () => { C.secs[+c.dataset.on].on = c.checked ? 1 : 0; changed(); });
  $$('#secl [data-mv]').forEach(b => b.onclick = () => { const i = +b.dataset.mv, j = i + (+b.dataset.dd); [C.secs[i], C.secs[j]] = [C.secs[j], C.secs[i]]; changed(); look(); });
}
// keep the play buttons in step with what is playing
document.addEventListener('hl:tune', e => $$('#mHl [data-play]').forEach(b => { const on = +b.dataset.play === e.detail.t; b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? 'עצירה' : 'השמעה'; }));
$$('#mMode button').forEach(b => b.onclick = () => { Z.tune.stop(); Z.store.set(seenKey('music'), 1); if (b.dataset.m === 'hl') { look.linkTab = false; C.music = { ...(C.music || {}), mode: 'hl' }; changed(); } else look.linkTab = true; look(); });
const okUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)(youtube\.com|youtu\.be|spotify\.com)$/.test(x.hostname); } catch (e) { return false; } };
const musicInput = () => { const u = $('#mUrl').value.trim(), t = $('#mTitle').value.trim();
  if (u && !okUrl(u)) { setSt('צריך קישור מ־YouTube או מ־Spotify', true); return; }
  const st = $('#mStart').value.trim(), mm = st.match(/^(\d{1,2})(?::(\d{1,2}))?$/), start = mm ? (mm[2] !== undefined ? +mm[1] * 60 + +mm[2] : +mm[1]) : 0;
  C.music = { ...(C.music || {}), mode: u ? 'link' : 'hl', url: u, title: t, start: Math.min(900, start) }; changed(); };
$('#mUrl').oninput = musicInput; $('#mTitle').oninput = musicInput; $('#mStart').oninput = musicInput;

/* ---------- invitees: upload, a personal link for each guest, who opened and who answered ---------- */
let IF = 'all', PENDING = null;
const digits = p => String(p || '').replace(/\D/g, '');
const intl = p => { let d = digits(p); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '972' + d.slice(1); if (/^5\d{8}$/.test(d)) d = '972' + d; return d.length >= 11 && d.length <= 15 ? d : ''; };
const tail9 = p => digits(p).slice(-9);
const personalUrl = x => `${location.origin}/${D.slug}?g=${x.id}`;
// the RSVP of each invitee: by personal link first, then by phone, then by exact name
function answers() {
  const byId = {}, byPhone = {}, byName = {};
  D.guests.forEach(g => { if (g.g) byId[g.g] = g; else { if (tail9(g.p).length === 9) byPhone[tail9(g.p)] = g; byName[g.n.trim()] = g; } });
  return x => byId[x.id] || (tail9(x.p).length === 9 && byPhone[tail9(x.p)]) || byName[x.n.trim()] || null;
}
function state(x, ans) {
  const a = ans(x);
  if (a) return a.s === 'y' ? { k: 'y', t: `מגיעים · ${a.c}` } : { k: 'n', t: 'לא מגיעים' };
  if (D.seen[x.id]) return { k: 'seen', t: 'פתחו, עוד לא ענו' };
  return { k: 'todo', t: 'עוד לא פתחו' };
}
function invitees() {
  const L = D.list || [], has = L.length > 0, ans = answers();
  $('#iEmpty').hidden = has && !PENDING && !invitees.replacing; $('#iTable').hidden = !has;
  const st = L.map(x => state(x, ans)), cnt = k => st.filter(s => s.k === k).length;
  const heads = L.reduce((a, x) => a + (+x.c || 1), 0);
  $('#ikpis').innerHTML = has ? `<div class="kpi"><span>מוזמנים</span><b>${L.length}</b><span>כ־${heads} אנשים</span></div><div class="kpi"><span>פתחו את ההזמנה</span><b>${L.filter(x => D.seen[x.id]).length}</b><span>${cnt('todo')} עוד לא</span></div><div class="kpi"><span>ענו</span><b>${cnt('y') + cnt('n')}</b><span>${cnt('y')} מגיעים · ${cnt('n')} לא</span></div><div class="kpi"><span>עוד לא ענו</span><b>${L.length - cnt('y') - cnt('n')}</b></div>` : '';
  if (!has) return;
  // table
  const q = $('#iSearch').value.trim();
  const rows = L.map((x, i) => [x, st[i]]).filter(([x, s]) => (IF === 'all' || IF === s.k) && (!q || x.n.includes(q) || digits(x.p).includes(digits(q) || '~')));
  $('#iBody').innerHTML = rows.map(([x, s]) => {
    return `<tr><td>${esc(x.n)}${x.t ? ` <small class="note">שולחן ${esc(x.t)}</small>` : ''}</td><td dir="ltr" style="text-align:right">${esc(x.p) || '–'}</td><td class="num">${x.c || '–'}</td><td>${esc(x.grp || '–')}</td><td><span class="ist ${s.k}">${s.t}</span></td>
    <td><div class="rowacts"><button class="mini-btn" data-lnk="${esc(x.id)}" aria-label="העתקת הקישור האישי של ${esc(x.n)}" title="העתקת הקישור האישי"><svg class="ico" style="width:16px;height:16px"><use href="#i-copy"/></svg></button><button class="mini-btn" data-idel="${esc(x.id)}" aria-label="מחיקת ${esc(x.n)}">×</button></div></td></tr>`; }).join('') || '<tr><td colspan="6">אין תוצאות</td></tr>';
  $$('[data-lnk]').forEach(b => b.onclick = () => { const x = L.find(y => y.id === b.dataset.lnk); copy(personalUrl(x), `הקישור האישי של ${x.n} הועתק`); });
  $$('[data-idel]').forEach(b => b.onclick = async () => { if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'בטוח?'; b.style.width = 'auto'; return; } D.list = L.filter(x => x.id !== b.dataset.idel); await saveList(); });
  $('#iSeatSync').hidden = !D.features.seat || !L.some(x => x.t);
}
async function saveList(items = D.list) {
  try { const r = await call('/api/owner/list', { method: 'PUT', body: { items } }); D.list = r.items; invitees(); setup(); toast('הרשימה נשמרה'); }
  catch (e) { toast('הרשימה לא נשמרה, נסו שוב'); }
}
// import: Excel/CSV file or pasted text -> preview -> replace or add
const LISTCOLS = { n: ['שם', 'name', 'מוזמן', 'אורח', 'שם מלא'], p: ['טלפון', 'נייד', 'פלאפון', 'phone', 'mobile', 'סלולרי'], c: ['כמה', 'כמות', 'מספר מוזמנים', 'מוזמנים', 'מספר אורחים', 'count', 'guests'], grp: ['צד', 'קבוצה', 'group', 'side', 'שייכות'], t: ['שולחן', 'table'] };
function preview(rows) {
  const { items } = Z.mapColumns(rows, LISTCOLS);
  PENDING = items.map(x => ({ n: x.n, p: x.p, c: parseInt(x.c) || 0, grp: x.grp, t: x.t })).filter(x => x.n.length > 1);
  if (!PENDING.length) { $('#iPreview').innerHTML = '<p class="note">לא מצאנו שמות בקובץ. ודאו שיש עמודה של שם.</p>'; PENDING = null; return; }
  const noP = PENDING.filter(x => !intl(x.p)).length, has = (D.list || []).length;
  $('#iPreview').innerHTML = `<div class="prevbox"><b>מצאנו ${PENDING.length} מוזמנים</b>${noP ? ` · ${noP} בלי מספר טלפון תקין (אפשר להשלים אחר כך)` : ''}
    <div class="scroll" style="margin-top:10px"><table><thead><tr><th>שם</th><th>טלפון</th><th>כמה</th><th>צד</th><th>שולחן</th></tr></thead><tbody>${PENDING.slice(0, 6).map(x => `<tr><td>${esc(x.n)}</td><td dir="ltr" style="text-align:right">${esc(x.p)}</td><td>${x.c || ''}</td><td>${esc(x.grp)}</td><td>${esc(x.t)}</td></tr>`).join('')}</tbody></table></div>${PENDING.length > 6 ? `<p class="note">ועוד ${PENDING.length - 6}...</p>` : ''}
    <div class="acts2" style="margin-top:10px"><button class="btn btn-dark" id="iRep">${has ? 'להחליף את הרשימה הקיימת' : 'שמירת הרשימה'}</button>${has ? '<button class="btn btn-line dark" id="iMerge">להוסיף לרשימה הקיימת</button>' : ''}<button class="btn btn-line dark" id="iCancel">ביטול</button></div></div>`;
  $('#iRep').onclick = async () => { const keep = new Map((D.list || []).map(x => [tail9(x.p) || x.n, x.id])); await saveList(PENDING.map(x => ({ ...x, id: keep.get(tail9(x.p) || x.n) }))); PENDING = null; invitees.replacing = false; $('#iPreview').innerHTML = ''; invitees(); };
  const mg = $('#iMerge'); if (mg) mg.onclick = async () => { const seen = new Set((D.list || []).map(x => tail9(x.p) || x.n)); await saveList([...D.list, ...PENDING.filter(x => !seen.has(tail9(x.p) || x.n))]); PENDING = null; invitees.replacing = false; $('#iPreview').innerHTML = ''; invitees(); };
  $('#iCancel').onclick = () => { PENDING = null; invitees.replacing = false; $('#iPreview').innerHTML = ''; invitees(); };
}
async function readFileTo(file, label, done) {
  const L0 = label.textContent; label.textContent = 'קוראים את הקובץ...';
  try { done(await Z.readSheet(file)); }
  catch (e) { toast(e.message === 'xls_old' ? 'זה קובץ אקסל ישן (xls). שמרו אותו מחדש כ־xlsx או CSV ונסו שוב.' : e.message === 'old_browser' ? 'הדפדפן הזה ישן מדי לקריאת אקסל. אפשר להעתיק ולהדביק.' : 'לא הצלחנו לקרוא את הקובץ. אפשר להעתיק מהאקסל ולהדביק.'); }
  label.textContent = L0;
}
$('#iFile').onchange = e => { const f = e.target.files[0]; if (f) readFileTo(f, $('#iUpL'), preview); e.target.value = ''; };
$('#iPasteBtn').onclick = () => { $('#iPasteBox').hidden = !$('#iPasteBox').hidden; };
$('#iPasteGo').onclick = () => preview($('#iPaste').value.split(/\r?\n/).filter(l => l.trim()).map(l => l.split(/\t|,/).map(x => x.trim())));
$('#iTpl').onclick = () => { const csv = '﻿' + ['שם,טלפון,כמה מוזמנים,צד,שולחן', 'דנה ואבי כהן,050-1234567,2,כלה,', 'משפחת לוי,052-7654321,4,חתן,'].join('\r\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'רשימת מוזמנים - הזמנה לחתונה.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
$('#iReplace').onclick = () => { invitees.replacing = true; invitees(); $('#iEmpty').scrollIntoView({ behavior: 'smooth' }); };
$$('#iTabs button').forEach(b => b.onclick = () => { IF = b.dataset.f; $$('#iTabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); invitees(); });
$('#iSearch').oninput = invitees;
$('#iAddBtn').onclick = () => { $('#iAdd').hidden = !$('#iAdd').hidden; if (!$('#iAdd').hidden) $('#iaN').focus(); };
$('#iAdd').onsubmit = async e => { e.preventDefault(); const n = $('#iaN').value.trim(); if (n.length < 2) return toast('חסר שם');
  await saveList([...(D.list || []), { n, p: $('#iaP').value.trim(), c: +$('#iaC').value || 0, grp: $('#iaG').value.trim() }]); e.target.reset(); $('#iaN').focus(); };
$('#iExport').onclick = () => copy(['שם\tטלפון\tמוזמנים\tצד\tקישור אישי', ...(D.list || []).map(x => [x.n, x.p, x.c || '', x.grp, personalUrl(x)].join('\t'))].join('\n'), 'הרשימה עם הקישורים האישיים הועתקה. אפשר להדביק באקסל');
$('#iSeatSync').onclick = async () => { const rows = (D.list || []).filter(x => x.t).map(x => ({ name: x.n, table: x.t, note: '' }));
  try { const r = await call('/api/owner', { method: 'PUT', body: { seating: rows } }); D.seating = rows; seat(); toast(`הועברו ${r.seatingCount} אורחים להושבה`); } catch (e) { toast('לא נשמר'); } };

/* ---------- getting started: what is left, one step at a time, and the couple's photo ---------- */
const seenKey = k => `hl-seen-${D.slug}-${k}`;
const goTo = (tab, sel) => { const b = document.querySelector(`.etabs [data-p="${tab}"]`); if (b) b.click(); if (!sel) return; setTimeout(() => { const el = document.querySelector(sel); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); const box = el.closest('.panel') || el; box.classList.remove('highlight'); void box.offsetWidth; box.classList.add('highlight'); if (el.focus && /INPUT|TEXTAREA|SELECT/.test(el.tagName)) el.focus({ preventScroll: true }); }, 120); };
async function uploadHero(file, label) {
  if (!file) return; const L0 = label ? label.textContent : ''; if (label) label.textContent = 'מעלים...';
  try { const r = await call('/api/owner/upload', { body: { img: await Z.shrink(file, 1600, .86) } }); C.heroImg = r.id; changed(); contentForm(); setup(); toast('התמונה עלתה, והיא כבר בהזמנה'); }
  catch (err) { toast('התמונה לא עלתה, נסו תמונה אחרת'); }
  if (label) label.textContent = L0;
}
function setup() {
  const F = D.features, henna = C.type === 'henna', st = Z.store;
  const steps = [
    { k: 'basic', t: 'הפרטים של האירוע', d: 'שמות, תאריך, שעה ומקום', ok: !!(C.bride && C.groom && C.date && C.venue), go: () => goTo('content', '#venue') },
    { k: 'photo', t: 'התמונה שלכם', d: 'תופיע ברגע הפתיחה ובראש ההזמנה', ok: !!C.heroImg, go: () => $('#phcIn').click() },
    { k: 'look', t: 'מסגרת וצבעים', d: '25 שילובים, בוחרים בלחיצה', ok: !!st.get(seenKey('look'), 0), go: () => goTo('look', '#mPick') },
    { k: 'text', t: 'נוסח ופסוק פתיחה', d: 'המילים הראשונות שהאורחים יקראו', ok: !!(C.verse || C.inviteText || C.families), go: () => goTo('content', '#verse') },
    { k: 'music', t: 'השיר לפתיחת המעטפה', d: 'מנגינה מקורית או קישור לשיר שלכם', ok: !!st.get(seenKey('music'), 0), go: () => goTo('look', '#mMode') },
    ...(F.rsvpx ? [{ k: 'list', t: 'רשימת המוזמנים', d: 'קובץ אקסל אחד, וכל אורח מקבל קישור אישי', ok: (D.list || []).length > 0, go: () => goTo('inv', '#iEmpty') }] : []),
  ];
  const done = steps.filter(x => x.ok).length, pct = Math.round(done / steps.length * 100), next = steps.find(x => !x.ok);
  $('#setup').innerHTML = `<div class="panel"><div class="sg-head"><div class="sg-ring" style="--p:${pct}"><b>${pct}%</b></div><div><h2>${pct === 100 ? 'ההזמנה שלכם מוכנה' : 'עוד כמה צעדים להזמנה מושלמת'}</h2><p>${pct === 100 ? 'הכול מוכן. אפשר להמשיך לשפר ולעקוב אחרי האישורים.' : next ? `הצעד הבא: ${next.t}` : ''}</p></div></div>
    <ol class="sg-steps">${steps.map(x => `<li class="${x.ok ? 'done' : x === next ? 'sg-next' : ''}"><span class="sg-ck" aria-hidden="true">${x.ok ? '✓' : steps.indexOf(x) + 1}</span><div><b>${x.t}</b><span>${x.d}</span></div><button data-step="${x.k}">${x.ok ? 'עריכה' : x === next ? 'להתחיל' : 'מעבר'}</button></li>`).join('')}</ol></div>
   <div class="panel phcard"><div class="frame">${C.heroImg ? `<img src="${esc(media(C.heroImg))}" alt="התמונה שלכם">` : `<span class="ph0">${esc((first(C.bride)[0] || '') + '&' + (first(C.groom)[0] || ''))}</span>`}</div>
    <h2>התמונה שלכם</h2><p>${C.heroImg ? 'זו התמונה שהאורחים יראו ברגע שהמעטפה נפתחת. אפשר להחליף בכל רגע.' : 'תמונה אחת שלכם הופכת את רגע הפתיחה למרגש באמת. הכי יפה: תמונה לאורך, הפנים בחלק העליון.'}</p>
    <div class="acts2" style="justify-content:center"><label class="btn btn-dark upl" style="min-height:44px"><span id="phcL">${C.heroImg ? 'החלפת התמונה' : 'העלאת תמונה'}</span><input type="file" id="phcIn" accept="image/*"></label>${C.heroImg ? '<button class="btn btn-line dark" id="phcPrev" style="min-height:44px">לראות בהזמנה</button>' : ''}</div></div>`;
  $$('[data-step]').forEach(b => b.onclick = () => steps.find(x => x.k === b.dataset.step).go());
  $('#phcIn').onchange = e => { uploadHero(e.target.files[0], $('#phcL')); e.target.value = ''; };
  const pv = $('#phcPrev'); if (pv) pv.onclick = () => open(`/${D.slug}`, '_blank');
}
$$('.etabs [role=tab]').forEach(b => b.addEventListener('click', () => { if (b.dataset.p === 'look') { Z.store.set(seenKey('look'), 1); setTimeout(setup, 0); } }));

/* ---------- seating ---------- */
function seat() {
  const on = !!D.features.seat; $('#seatPanel').hidden = !on; $('#seatLock').hidden = on; if (!on) return;
  $('#seatText').value = (D.seating || []).map(r => [r.name, r.table, r.note].filter((x, i) => i < 2 || x).join('\t')).join('\n');
  $('#seatOpen').value = C.seatOpen || 'event'; $('#seatCount').textContent = (D.seating || []).length ? `${D.seating.length} אורחים ברשימה` : '';
}
$('#seatOpen').onchange = e => { C.seatOpen = e.target.value; changed(); };
$('#seatFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  readFileTo(f, $('#seatUpL'), rows => { const { items } = Z.mapColumns(rows, { name: ['שם', 'name', 'אורח', 'מוזמן'], table: ['שולחן', 'מספר שולחן', 'table'], note: ['הערה', 'הערות', 'note'] });
    const ok = items.filter(x => x.name && x.table); if (!ok.length) { toast('לא מצאנו עמודות של שם ושולחן בקובץ'); return; }
    $('#seatText').value = ok.map(x => [x.name, x.table, x.note].filter((v, i) => i < 2 || v).join('\t')).join('\n'); $('#seatSave').click(); }); };
$('#seatSave').onclick = async () => {
  const rows = $('#seatText').value.split(/\r?\n/).map(l => l.split(/\t|,(?=\s*\d)/).map(s => s.trim())).filter(r => r[0] && r[1]).map(r => ({ name: r[0], table: r[1], note: r[2] || '' }));
  try { const r = await call('/api/owner', { method: 'PUT', body: { seating: rows } }); D.seating = rows; $('#seatCount').textContent = `נשמרו ${r.seatingCount} אורחים`; toast('ההושבה נשמרה'); dash(); }
  catch (e) { toast('לא נשמר, נסו שוב'); }
};

/* ---------- guest content moderation ---------- */
function guestContent() {
  $('#blessList').innerHTML = D.blessings.map(b => `<li class="${b.x ? 'x' : ''}"><span><b>${esc(b.n)}</b> · ${esc(b.t || (b.aud ? 'הקלטה' : 'תמונה'))}${b.img ? ` <a href="${esc(media(b.img))}" target="_blank" rel="noopener">תמונה</a>` : ''}${b.aud ? ` <a href="${esc(media(b.aud))}" target="_blank" rel="noopener">הקלטה</a>` : ''}</span><button data-h="${esc(b.id)}">${b.x ? 'הצגה' : 'הסתרה'}</button></li>`).join('') || '<li>עוד אין ברכות.</li>';
  $$('#blessList [data-h]').forEach(x => x.onclick = async () => { const r = await call('/api/owner/hide', { body: { id: x.dataset.h, kind: 'bless' } }); D.blessings.find(b => b.id === x.dataset.h).x = r.x; guestContent(); });
  $('#songList').innerHTML = D.songs.map(s => `<li><span>${esc(s.t)}</span><b>${s.v}</b></li>`).join('') || '<li>עוד אין בקשות.</li>';
  $('#wallList').innerHTML = D.wall.map(w => `<div class="t ${w.x ? 'x' : ''}"><a href="${esc(media(w.media))}" target="_blank" rel="noopener"><img src="${esc(media(w.media))}" alt="תמונה מאורח" loading="lazy"></a><button data-w="${esc(w.id)}">${w.x ? 'הצגה' : 'הסתרה'}</button></div>`).join('') || '<p class="note">התמונות של האורחים יופיעו כאן.</p>';
  $$('#wallList [data-w]').forEach(x => x.onclick = async () => { const r = await call('/api/owner/hide', { body: { id: x.dataset.w, kind: 'wall' } }); D.wall.find(w => w.id === x.dataset.w).x = r.x; guestContent(); });
}

/* ---------- boot ---------- */
/* ---------- expenses: what the couple spends, event by event (wedding, henna, shabbat chatan), private to this dashboard ---------- */
const EVS = [['wedding', 'חתונה'], ['henna', 'חינה'], ['shabbat', 'שבת חתן']];
// the vendors a couple usually needs, per event: loaded as open slots they fill in as they close each one
const TPL = {
  wedding: ['אולם / גן אירועים', 'קייטרינג', 'צלם סטילס', 'צלם וידאו', 'מגנטים / עמדת צילום', 'די.ג׳יי והגברה', 'נגנים לחופה', 'עיצוב ופרחים', 'עיצוב חופה', 'שמלת כלה', 'חליפת חתן', 'איפור ושיער לכלה', 'איפור ושיער לאמהות', 'רב / עורך טקס', 'טבעות', 'הזמנות', 'בר ואלכוהול', 'הסעות לאורחים', 'רכב לזוג', 'לינה לליל הכלולות', 'מתנות לאורחים', 'טיפים לצוות', 'ירח דבש'],
  henna: ['מקום לחינה', 'קייטרינג / כיבוד', 'די.ג׳יי / להקה', 'תלבושות חינה', 'חינאית ומגש חינה', 'עיצוב ושולחן חינה', 'צלם', 'איפור ושיער', 'מתוקים ועוגות', 'שקיות ואביזרים לאורחים', 'הזמנות'],
  shabbat: ['בית כנסת (תרומה ועליות)', 'קידוש וכיבוד', 'סעודות שבת', 'לינה למשפחה ולאורחים', 'סוכריות ושקיות לזריקה', 'כיפות ממותגות', 'עיצוב ופרחים', 'צלם (יום שישי)', 'הסעות'],
};
let K = { budgets: {}, vendors: [] }, kT = null, kOpen = new Set(), kEv = 'wedding', kFil = 'all';
const nis = n => '₪' + Math.round(+n || 0).toLocaleString('he-IL');
const num = v => Math.max(0, Math.round(+String(v || '').replace(/[^\d.]/g, '') || 0));
const paidOf = v => (v.pays || []).reduce((a, x) => a + (+x.amt || 0), 0);
const kid = () => Math.random().toString(36).slice(2, 12).padEnd(10, '0');
const today = () => new Date().toISOString().slice(0, 10);
const fmtDay = d => d ? d.split('-').reverse().join('.') : '';
const evName = e => (EVS.find(x => x[0] === e) || EVS[0])[1];
const isPlan = v => !v.skip && !v.name && !(+v.total) && !paidOf(v);
function costsSave(now) { clearTimeout(kT); setSt('שומר...'); const go = async () => { try { const r = await call('/api/owner/costs', { method: 'PUT', body: K }); K.vendors.forEach((v, i) => { v.id = r.costs.vendors[i]?.id || v.id; }); setSt('נשמר'); } catch (e) { setSt('לא נשמר, בדקו חיבור', 1); } }; now ? go() : (kT = setTimeout(go, 700)); }
function addTemplate(ev) { const have = new Set(K.vendors.filter(v => v.ev === ev).map(v => v.cat)); const add = TPL[ev].filter(c => !have.has(c)).map(c => ({ id: kid(), ev, cat: c, name: '', phone: '', total: 0, note: '', skip: 0, pays: [] }));
  K.vendors.push(...add); costsSave(true); costs(); toast(add.length ? `נוספו ${add.length} ספקים לרשימה של ה${evName(ev)}` : 'כל הרשימה המוכנה כבר אצלכם'); }
function costs() {
  K.budgets = K.budgets || { wedding: +K.budget || 0 };
  const AV = K.vendors, V = AV.filter(v => (v.ev || 'wedding') === kEv), live = V.filter(v => !v.skip);
  const total = live.reduce((a, v) => a + (+v.total || 0), 0), paid = live.reduce((a, v) => a + paidOf(v), 0), due = Math.max(0, total - paid), B = +K.budgets[kEv] || 0;
  const closed = live.filter(v => !isPlan(v)).length;
  $('#cEv').innerHTML = EVS.map(([e, n]) => { const c = AV.filter(v => (v.ev || 'wedding') === e && !v.skip), t = c.reduce((a, v) => a + (+v.total || 0), 0); return `<button role="tab" data-ev="${e}" aria-selected="${e === kEv}">${n}${t ? `<small>${nis(t)}</small>` : ''}</button>`; }).join('');
  $$('#cEv [data-ev]').forEach(b => b.onclick = () => { kEv = b.dataset.ev; kFil = 'all'; kOpen = new Set(); costs(); });
  const en = evName(kEv);
  $('#cBudgetH').textContent = `התקציב ל${en}`; $('#cBudgetL').textContent = `כמה תכננתם להוציא על ה${en}`; $('#cListH').textContent = `הספקים ל${en}`;
  $('#cKpis').innerHTML = `<div class="kpi"><span>התקציב ל${en}</span><b>${B ? nis(B) : '–'}</b><span>${B ? (B >= total ? `נשארו ${nis(B - total)} לתכנון` : `חריגה של ${nis(total - B)}`) : 'הגדירו למטה'}</span></div><div class="kpi"><span>סגרתם עם ספקים</span><b>${nis(total)}</b><span>${closed} מתוך ${live.length} ספקים נסגרו</span></div><div class="kpi"><span>שולם</span><b>${nis(paid)}</b><span>${total ? Math.round(paid / total * 100) : 0}% מהסכום שסגרתם</span></div><div class="kpi"><span>נשאר לשלם</span><b>${nis(due)}</b></div>`;
  const base = Math.max(B, total, 1);
  $('#cBar .paid').style.width = (paid / base * 100) + '%'; $('#cBar .due').style.width = (due / base * 100) + '%';
  $('#cLegend').innerHTML = `<span>שולם <b>${nis(paid)}</b></span><span>נשאר לשלם <b>${nis(due)}</b></span>${B ? `<span class="${total > B ? 'over' : ''}">${total > B ? 'מעל התקציב' : 'פנוי בתקציב'} <b>${nis(Math.abs(B - total))}</b></span>` : ''}`;
  if (document.activeElement !== $('#cBudget')) $('#cBudget').value = B ? B.toLocaleString('he-IL') : '';
  const byCat = {}; live.filter(v => +v.total).forEach(v => { const c = v.cat || 'אחר'; byCat[c] = (byCat[c] || 0) + (+v.total || 0); });
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]), top = cats[0]?.[1] || 1;
  $('#cCats').innerHTML = cats.length ? cats.map(([c, n]) => `<div class="ccat"><span>${esc(c)}</span><b>${nis(n)}</b><div class="t"><i style="width:${n / top * 100}%"></i></div></div>`).join('') : '<p class="hint">יופיע כאן אחרי שתסגרו את הספק הראשון.</p>';
  $('#cCatL').innerHTML = TPL[kEv].map(c => `<option value="${esc(c)}">`).join('');
  $('#cTpl').hidden = !V.length;
  // filters
  const FL = [['all', 'הכול', V.length], ['plan', 'עוד לא נסגרו', live.filter(isPlan).length], ['due', 'נשאר לשלם', live.filter(v => +v.total && paidOf(v) < +v.total).length], ['done', 'שולמו', live.filter(v => +v.total && paidOf(v) >= +v.total).length], ['skip', 'לא צריך', V.filter(v => v.skip).length]];
  $('#cFil').innerHTML = V.length ? FL.filter(f => f[0] === 'all' || f[2]).map(([k, n, c]) => `<button data-fil="${k}" aria-pressed="${k === kFil}">${n} · ${c}</button>`).join('') : '';
  $$('#cFil [data-fil]').forEach(b => b.onclick = () => { kFil = b.dataset.fil; costs(); });
  const pass = v => kFil === 'all' || (kFil === 'plan' && isPlan(v)) || (kFil === 'skip' && v.skip) || (kFil === 'due' && !v.skip && +v.total && paidOf(v) < +v.total) || (kFil === 'done' && !v.skip && +v.total && paidOf(v) >= +v.total);
  const rows = V.map(v => [v, AV.indexOf(v)]).filter(([v]) => pass(v));
  $('#cList').innerHTML = !V.length
    ? `<div class="ctpl"><p>רוצים להתחיל מרשימה מוכנה של כל הספקים שזוג צריך ל${en}? אחר כך ממלאים כל אחד כשסוגרים אותו, ומוחקים או מסמנים "לא צריך" את מה שלא רלוונטי.</p><button class="btn btn-gold" id="cTpl0">טעינת הרשימה המוכנה (${TPL[kEv].length} ספקים)</button></div>`
    : rows.map(([v, i]) => { const pd = paidOf(v), t = +v.total || 0, left = Math.max(0, t - pd), open = kOpen.has(v.id), plan = isPlan(v);
    const tag = v.skip ? '<span class="tagp skip">לא צריך</span>' : plan ? '<span class="tagp plan">עוד לא נסגר</span>' : t && pd >= t ? '<span class="tagp done">שולם במלואו</span>' : pd ? '<span class="tagp part">שולם חלקית</span>' : '<span class="tagp none">עוד לא שולם</span>';
    return `<div class="vcard${plan ? ' plan' : ''}${v.skip ? ' skip' : ''}"><button class="vh" data-tog="${i}" aria-expanded="${open}"><span><small>${esc(v.cat || 'אחר')}</small><b>${esc(v.name || (plan ? 'בחרו ספק' : v.cat))}</b>${tag}</span><span class="amt"><b>${t ? nis(t) : '–'}</b><small>${left ? `נשאר ${nis(left)}` : t ? 'הכול שולם' : ''}</small></span></button><div class="vt"><i style="width:${t ? Math.min(100, pd / t * 100) : 0}%"></i></div>
      ${open ? `<div class="vb">
        <div class="vrow"><div class="sfld"><label>שם הספק</label><input data-f="name" data-i="${i}" maxlength="60" value="${esc(v.name || '')}" placeholder="עם מי סגרתם"></div><div class="sfld"><label>המחיר שסגרתם</label><div class="cur"><input data-f="total" data-i="${i}" inputmode="numeric" value="${t ? t.toLocaleString('he-IL') : ''}" placeholder="0"><span>₪</span></div></div></div>
        <div class="vrow"><div class="sfld"><label>טלפון</label><input data-f="phone" data-i="${i}" inputmode="tel" dir="ltr" style="text-align:right" maxlength="20" value="${esc(v.phone || '')}"></div><div class="sfld"><label>הערות</label><input data-f="note" data-i="${i}" maxlength="200" value="${esc(v.note || '')}" placeholder="מה כלול, מועד תשלום אחרון..."></div></div>
        ${plan ? '' : `<ul class="pays">${(v.pays || []).map((x, j) => `<li><b>${nis(x.amt)}</b><span>${esc(x.note || 'תשלום')}</span><span>${fmtDay(x.date)}</span><button class="mini-btn" data-delpay="${i}:${j}" aria-label="מחיקת התשלום">×</button></li>`).join('') || '<li style="grid-template-columns:1fr;background:none;padding:0"><span>עוד לא נרשמו תשלומים.</span></li>'}</ul>
        <form class="addpay" data-pay="${i}"><div class="sfld" style="margin:0"><label>סכום</label><input name="amt" inputmode="numeric" placeholder="${left ? left.toLocaleString('he-IL') : '0'}" required></div><div class="sfld" style="margin:0"><label>תאריך</label><input name="date" type="date" value="${today()}"></div><div class="sfld note" style="margin:0"><label>הערה</label><input name="note" maxlength="80" placeholder="מקדמה, העברה, צ׳ק..."></div><button class="btn btn-line dark" style="min-height:44px">הוספת תשלום</button></form>`}
        <div class="vrow">${v.phone ? `<a class="btn btn-line dark" style="min-height:40px" href="tel:${esc(v.phone)}">התקשרות</a>` : '<span></span>'}<span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-line dark" style="min-height:40px" data-skip="${i}">${v.skip ? 'בכל זאת צריך' : 'לא צריך'}</button><button class="btn btn-line dark" style="min-height:40px" data-delv="${i}">מחיקה</button></span></div>
      </div>` : ''}</div>`; }).join('') || '<p class="hint" style="margin:0">אין ספקים בסינון הזה.</p>';
  const t0 = $('#cTpl0'); if (t0) t0.onclick = () => addTemplate(kEv);
  $$('#cList [data-tog]').forEach(b => b.onclick = () => { const id = AV[+b.dataset.tog].id; kOpen.has(id) ? kOpen.delete(id) : kOpen.add(id); costs(); });
  $$('#cList [data-pay]').forEach(f => f.onsubmit = e => { e.preventDefault(); const v = AV[+f.dataset.pay], amt = num(f.amt.value); if (!amt) return toast('כתבו סכום');
    (v.pays = v.pays || []).push({ id: kid(), amt, date: f.date.value, note: f.note.value.trim() }); costsSave(true); costs(); toast(`נרשם תשלום של ${nis(amt)}`); });
  $$('#cList [data-delpay]').forEach(b => b.onclick = () => { const [i, j] = b.dataset.delpay.split(':').map(Number); AV[i].pays.splice(j, 1); costsSave(true); costs(); });
  // typing inside an open vendor never redraws the list (that would steal the field being typed in);
  // the totals redraw once the guest leaves the card's fields
  $$('#cList [data-f]').forEach(x => { const v = AV[+x.dataset.i], f = x.dataset.f;
    x.oninput = () => { v[f] = f === 'total' ? num(x.value) : x.value; costsSave(); costs.dirty = true;
      if (f === 'name') { const h = x.closest('.vcard').querySelector('.vh b'); if (h) h.textContent = x.value || 'בחרו ספק'; } }; });
  $$('#cList [data-skip]').forEach(b => b.onclick = () => { const v = AV[+b.dataset.skip]; v.skip = v.skip ? 0 : 1; if (v.skip) kOpen.delete(v.id); costsSave(true); costs(); });
  $$('#cList [data-delv]').forEach(b => b.onclick = () => { const v = AV[+b.dataset.delv]; if (!confirm(`למחוק את ${v.name || v.cat}${(v.pays || []).length ? ' ואת כל התשלומים שלו' : ''}?`)) return; AV.splice(+b.dataset.delv, 1); costsSave(true); costs(); });
}
$('#cTpl').onclick = () => addTemplate(kEv);
$('#cList').addEventListener('focusout', () => setTimeout(() => { if (costs.dirty && !document.activeElement?.closest('#cList .vb input')) { costs.dirty = false; costs(); } }, 0));
$('#cBudget').oninput = () => { K.budgets = K.budgets || {}; K.budgets[kEv] = num($('#cBudget').value); costsSave(); costs(); };
$('#cBudget').onblur = () => { const b = +K.budgets?.[kEv] || 0; $('#cBudget').value = b ? b.toLocaleString('he-IL') : ''; };
$('#cAdd').onsubmit = e => { e.preventDefault(); const v = { id: kid(), ev: kEv, cat: $('#cCat').value.trim() || 'אחר', name: $('#cName').value.trim(), phone: $('#cPhone').value.trim(), total: num($('#cTotal').value), note: '', skip: 0, pays: [] };
  K.vendors.unshift(v); kOpen = new Set([v.id]); kFil = 'all'; $('#cCat').value = $('#cName').value = $('#cTotal').value = $('#cPhone').value = ''; costsSave(true); costs(); toast(`${v.name || v.cat} נוסף`); $('#cList .vcard')?.scrollIntoView({ behavior: Z.RM ? 'auto' : 'smooth', block: 'center' }); };
$('#cExport').onclick = () => { const L = K.vendors.filter(v => !v.skip); copy(['אירוע\tסוג\tספק\tמחיר\tשולם\tנשאר\tטלפון\tהערות', ...L.map(v => [evName(v.ev), v.cat, v.name, +v.total || 0, paidOf(v), Math.max(0, (+v.total || 0) - paidOf(v)), v.phone, v.note].join('\t')), '', ['סה״כ', '', '', L.reduce((a, v) => a + (+v.total || 0), 0), L.reduce((a, v) => a + paidOf(v), 0)].join('\t')].join('\n'), 'הטבלה הועתקה. הדביקו באקסל'); };
async function loadCosts() { try { K = (await call('/api/owner/costs')).costs || K; K.vendors = K.vendors || []; } catch (e) {} if (C.type === 'henna' && !K.vendors.some(v => v.ev === 'wedding')) kEv = 'henna'; costs(); }
async function load() {
  if (!AUTH) { $('#login').hidden = false; return; }
  try { D = await call('/api/owner'); C = D.content; }
  catch (e) { if (e.status === 401) { Z.store.set(KEY, ''); $('#login').hidden = false; $('#app').hidden = true; return; } toast('לא הצלחנו לטעון. נסו לרענן.'); return; }
  $('#app').hidden = false; D.list = D.list || []; D.seen = D.seen || {}; header(); dash(); invitees(); contentForm(); look(); seat(); guestContent(); setup(); setSt(''); loadCosts();
  if (D.viaAdmin) $('#hSub').textContent += ' · מנוהל על ידי צוות הזמנה לחתונה';
}
load();
})();
