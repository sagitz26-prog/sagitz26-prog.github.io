// Reads Excel (.xlsx) and CSV files in the browser, with no outside library. 
// Z.readSheet(file) -> Promise<string[][]> (first worksheet, rows of cell text)
// Z.mapColumns(rows, spec) -> { items, headerFound } using Hebrew/English header names
(function () {
const td = new TextDecoder('utf-8');

/* ---------- zip (xlsx is a zip of XML files) ---------- */
async function inflateRaw(bytes) {
  if (typeof DecompressionStream === 'undefined') throw new Error('old_browser');
  const ds = new DecompressionStream('deflate-raw');
  const buf = await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(buf);
}
async function unzip(buf, wanted) {
  const u = new Uint8Array(buf), dv = new DataView(buf);
  let eocd = -1;
  for (let i = u.length - 22; i >= Math.max(0, u.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not_zip');
  const n = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
  const out = {};
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const fnl = dv.getUint16(p + 28, true), exl = dv.getUint16(p + 30, true), cml = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = td.decode(u.subarray(p + 46, p + 46 + fnl));
    p += 46 + fnl + exl + cml;
    if (!wanted(name)) continue;
    const lfn = dv.getUint16(off + 26, true), lex = dv.getUint16(off + 28, true);
    const data = u.subarray(off + 30 + lfn + lex, off + 30 + lfn + lex + csize);
    out[name] = td.decode(method === 0 ? data : await inflateRaw(data));
  }
  return out;
}
const xml = s => new DOMParser().parseFromString(s, 'application/xml');
const colIdx = ref => { const m = /^([A-Z]+)/.exec(ref || ''); if (!m) return -1; let n = 0; for (const c of m[1]) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1; };
const tagged = (el, name) => [...el.getElementsByTagName('*')].filter(x => x.localName === name);

async function readXlsx(buf) {
  const files = await unzip(buf, n => /^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/sheet\d+\.xml)$/.test(n));
  // first sheet in workbook order
  let sheetPath = 'xl/worksheets/sheet1.xml';
  try {
    const wb = xml(files['xl/workbook.xml']); const first = tagged(wb, 'sheet')[0];
    const rid = first?.getAttribute('r:id') || [...(first?.attributes || [])].find(a => a.localName === 'id')?.value;
    const rel = tagged(xml(files['xl/_rels/workbook.xml.rels']), 'Relationship').find(r => r.getAttribute('Id') === rid);
    if (rel) { const t = rel.getAttribute('Target').replace(/^\/?(xl\/)?/, ''); sheetPath = 'xl/' + t; }
  } catch (e) { /* default */ }
  const shared = files['xl/sharedStrings.xml'] ? tagged(xml(files['xl/sharedStrings.xml']), 'si').map(si => tagged(si, 't').map(t => t.textContent).join('')) : [];
  const sheet = files[sheetPath] || Object.entries(files).find(([k]) => k.startsWith('xl/worksheets/'))?.[1];
  if (!sheet) throw new Error('no_sheet');
  const rows = [];
  for (const r of tagged(xml(sheet), 'row')) {
    const row = [];
    for (const c of tagged(r, 'c')) {
      const i = colIdx(c.getAttribute('r')); const t = c.getAttribute('t');
      const v = tagged(c, 'v')[0]?.textContent ?? '';
      let val = '';
      if (t === 's') val = shared[+v] ?? '';
      else if (t === 'inlineStr') val = tagged(c, 't').map(x => x.textContent).join('');
      else if (t === 'b') val = v === '1' ? 'TRUE' : 'FALSE';
      else val = v;
      row[i >= 0 ? i : row.length] = String(val).trim();
    }
    rows.push(Array.from(row, x => x ?? ''));
  }
  return rows;
}

/* ---------- CSV (Excel in Hebrew often saves as windows-1255) ---------- */
function parseCsv(text) {
  const firstLine = text.split(/\r?\n/)[0] || '';
  const d = [',', ';', '\t'].map(c => [c, firstLine.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === d) { row.push(cur.trim()); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur.trim()); rows.push(row); row = []; cur = ''; }
    else cur += ch;
  }
  if (cur || row.length) { row.push(cur.trim()); rows.push(row); }
  return rows;
}
function decodeText(buf) {
  let t = new TextDecoder('utf-8').decode(buf);
  if (t.includes('�')) { try { t = new TextDecoder('windows-1255').decode(buf); } catch (e) { /* keep utf-8 */ } }
  return t.replace(/^﻿/, '');
}

async function readSheet(file) {
  const buf = await file.arrayBuffer();
  const u = new Uint8Array(buf, 0, 4);
  let rows;
  if (u[0] === 0x50 && u[1] === 0x4b) rows = await readXlsx(buf);
  else if (u[0] === 0xD0 && u[1] === 0xCF) throw new Error('xls_old');
  else rows = parseCsv(decodeText(buf));
  return rows.filter(r => r.some(c => String(c || '').trim()));
}

/* ---------- column mapping by header names ---------- */
const norm = s => String(s || '').replace(/["'״׳()\-_.:]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
function mapColumns(rows, spec) {
  // spec: { key: [header words...] }, first key is the required one
  const keys = Object.keys(spec);
  let hdr = -1, map = {};
  for (let r = 0; r < Math.min(rows.length, 6) && hdr < 0; r++) {
    const m = {};
    rows[r].forEach((h, i) => { const n = norm(h); if (!n) return; for (const k of keys) if (m[k] === undefined && spec[k].some(w => n === w || n.includes(w))) { m[k] = i; break; } });
    if (m[keys[0]] !== undefined && Object.keys(m).length >= 2) { hdr = r; map = m; }
  }
  if (hdr < 0) { keys.forEach((k, i) => map[k] = i); }
  const items = rows.slice(hdr + 1).map(r => Object.fromEntries(keys.map(k => [k, map[k] === undefined ? '' : String(r[map[k]] ?? '').trim()]))).filter(x => x[keys[0]]);
  return { items, headerFound: hdr >= 0, map };
}

window.Z = window.Z || {};
Z.readSheet = readSheet; Z.mapColumns = mapColumns;
})();
