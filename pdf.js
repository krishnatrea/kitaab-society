// Reads a PDF, or photos of a paper, on the phone itself. Only the text of the pages you pick is sent, and pictures of those pages stay here as proof.
// Many Hindi PDFs lose letters when their text is copied, and old books are photos of pages. Those pages are read by eye (OCR):
// by Sarvam's Document AI when the server has credits, which sends a picture of each such page, otherwise on the phone.
// Every page gets an honest mark (how), so the reader can see what was read and what was not:
//   text    its words came straight from the file        look    not read yet, it needs eyes
//   sarvam  read by Document AI   phone  read by this phone   weak  read, but the phone is unsure
//   blank   nothing is on it      none   something is there, but no words were found   failed  reading it broke
// The two readers come from jsDelivr, at fixed versions, and only when somebody opens a PDF.
const PDF = (() => {
  const MOST = 30;  // pages one book can bring
  const READER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/', EYES = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
  const EYE = {hi: 'hin', en: 'eng', bn: 'ben', mr: 'mar', te: 'tel', ta: 'tam', gu: 'guj', kn: 'kan', ml: 'mal', pa: 'pan', od: 'ori'};
  const COMMON = new Set('the and of to in a is was he she it that for on with as his her at by you not be had but they this are have from i hai ka ki ke ko se mein aur nahi kya ne to bhi ek par'.split(' '));
  const words = s => s.trim().split(/\s+/).filter(Boolean);
  class Bad extends Error {}

  // Some Hindi PDFs store the small i before its letter, the way it looks. Real Hindi never starts a word with it.
  const swapped = text => { const all = (text.match(/\u093f/g) || []).length; return all > 0 && (text.match(/(^|[^\u0900-\u097f])\u093f/g) || []).length / all > .05; };
  const hindi = text => text.replace(/\u093f((?:[\u0915-\u0939\u0958-\u095f]\u093c?\u094d)*[\u0915-\u0939\u0958-\u095f]\u093c?)/g, '$1\u093f');

  // Old Hindi fonts (Kruti Dev and others) hold English letters that only look like Hindi. Nobody can read that text.
  function readable(text) {
    const letters = text.match(/[\p{L}\p{M}]/gu) || [], latin = text.match(/[a-z]/gi) || [];
    if ((text.match(/[\0\uE000-\uF8FF\uFFFD]/g) || []).length > letters.length * .01) return false;
    if (latin.length < letters.length * .6) return true;
    const w = text.toLowerCase().match(/[a-z]+/g) || [];
    return w.filter(x => COMMON.has(x)).length > w.length * .12;
  }

  // Letters that no font can explain. One such page in a good book is read by eye.
  const broken = text => (text.match(/[\0\uE000-\uF8FF\uFFFD]/g) || []).length > (text.match(/[\p{L}\p{M}]/gu) || []).length * .01;

  // The lines of one page, top to bottom. box: where the line is, as parts of the page from its top left corner.
  function lines(items, view) {
    const out = []; let now = null;
    for (const i of items) {
      if (i.str === undefined) continue;
      const x = i.transform[4], y = i.transform[5], h = i.height || now?.h || 10;
      if (now && i.str.trim() && Math.abs(y - now.y) > h * .6) { out.push(now); now = null; }
      now ??= {y, h, text: '', a: 1e9, b: -1e9}; now.text += i.str; if (i.str.trim()) { now.y = y; now.h = h; now.a = Math.min(now.a, x); now.b = Math.max(now.b, x + i.width); }
      if (i.hasEOL) { out.push(now); now = null; }
    }
    if (now) out.push(now);
    return out.map(({a, b, ...l}) => {
      l.text = l.text.replace(/\s+/g, ' ').trim(); if (!l.text || !view || b < a) return l;
      const [p, q] = [view.convertToViewportPoint(a, l.y + l.h * .95), view.convertToViewportPoint(b, l.y - l.h * .3)];
      return {...l, box: [Math.min(p[0], q[0]) / view.width, Math.min(p[1], q[1]) / view.height, Math.abs(q[0] - p[0]) / view.width, Math.abs(q[1] - p[1]) / view.height]};
    }).filter(l => l.text);
  }

  // The name of the book on every page, and the page numbers, are not part of the story.
  function clean(pages) {
    const key = s => s.toLowerCase().replace(/[\d\u0966-\u096f\W_]+/gu, m => /[\p{L}\p{M}]/u.test(m) ? m.replace(/[\d\u0966-\u096f\s]+/g, '') : ''), seen = new Map();
    const edge = p => [...new Set([...p.slice(0, 2), ...p.slice(-2)])];
    for (const p of pages) for (const k of new Set(edge(p).map(l => key(l.text)))) seen.set(k, (seen.get(k) || 0) + 1);
    const often = Math.max(3, pages.length * .3);
    return pages.map(p => {
      const e = edge(p), keep = p.filter(l => !(e.includes(l) && (/^[\W\d\u0966-\u096f]*$/u.test(l.text.replace(/[\p{L}\p{M}]/gu, 'x')) || words(l.text).length < 12 && seen.get(key(l.text)) >= often)));
      const gaps = keep.slice(1).map((l, i) => Math.abs(l.y - keep[i].y)).sort((a, b) => a - b), usual = gaps[gaps.length >> 1] || 0;
      return keep.reduce((s, l, i) => { if (!i) return l.text; const gap = Math.abs(l.y - keep[i - 1].y); return /[a-z]-$/.test(s) && /^[a-z]/.test(l.text) ? s.slice(0, -1) + l.text : s + (gap > usual * 1.4 ? '\n\n' : ' ') + l.text; }, '').replace(/\[(पेज|page)\s*\d+\]/gi, '');
    });
  }

  // Where the book really starts: skip the cover, the contents list and other thin pages.
  function begin(pages) {
    const full = p => { const n = words(p).length; return n >= 80 && (p.match(/\.{4,}|…{2,}|(\. ){4,}/g) || []).length < 4 && !/\b(isbn|all rights reserved|contents)\b|विषय[- ]?सूची|अनुक्रम/i.test(p.slice(0, 1200)); };
    const i = pages.findIndex((p, k) => full(p) && (k + 1 >= pages.length || full(pages[k + 1]) || pages.length < 4));
    return Math.max(0, i);
  }

  // ================= opening =================
  let open = null; // {draw, count, lines: [page] -> lines with their boxes, end}
  const shut = () => { open?.end?.(); open = null; };
  async function read(file, tell = () => {}) {
    if (!file.size) throw new Bad('empty'); if (file.size > 200e6) throw new Bad('big');
    if (!new TextDecoder('latin1').decode(await file.slice(0, 1024).arrayBuffer()).includes('%PDF')) throw new Bad('notpdf');
    let lib; try { lib = await import(READER + 'legacy/build/pdf.min.mjs'); } catch { throw new Bad('net'); }
    lib.GlobalWorkerOptions.workerSrc = READER + 'legacy/build/pdf.worker.min.mjs'; shut();
    const task = lib.getDocument({data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, enableXfa: false, cMapUrl: READER + 'cmaps/', cMapPacked: true, standardFontDataUrl: READER + 'standard_fonts/', wasmUrl: READER + 'wasm/', iccUrl: READER + 'iccs/'});
    let doc; try { doc = await task.promise; } catch (e) { throw new Bad(e?.name === 'PasswordException' ? 'locked' : /worker|fetch|import/i.test(e?.message) ? 'net' : 'broken'); }
    const n = Math.min(doc.numPages, 600), raw = []; if (!n) throw new Bad('empty');
    open = {count: n, lines: [], end: () => task.destroy(), async draw(i, width) {
      const p = await doc.getPage(i), view = p.getViewport({scale: width / p.getViewport({scale: 1}).width}), c = document.createElement('canvas');
      c.width = Math.round(view.width); c.height = Math.round(view.height);
      await p.render({canvas: c, viewport: view}).promise; p.cleanup(); return c;
    }};
    for (let i = 1; i <= n; i++) {
      try { const p = await doc.getPage(i); raw.push(lines((await p.getTextContent()).items, p.getViewport({scale: 1}))); p.cleanup(); } catch { raw.push([]); }  // one damaged page does not lose the book
      if (i % 5 === 0) tell(i, n);
    }
    let pages = clean(raw); const all = pages.join('\n'), good = words(all).length >= Math.min(200, n * 15) && readable(all), fix = swapped(all) ? hindi : x => x;
    const how = pages.map((p, i) => good && words(p).length >= 20 && !broken(p) ? 'text' : 'look');
    pages = pages.map((p, i) => how[i] === 'text' ? fix(p) : ''); open.lines = raw.map((r, i) => how[i] === 'text' ? r.map(l => ({...l, text: fix(l.text)})) : []);
    const title = String((await doc.getMetadata().catch(() => null))?.info?.Title || '').trim();
    return {count: doc.numPages, last: n, pages, how, title: /^(untitled|microsoft word|.*\.(docx?|indd|pdf|html?))/i.test(title) ? '' : title.slice(0, 80)};
  }
  // Photos of a paper: each photo is a page.
  async function photos(files) {
    shut(); const all = [];
    for (const f of files.slice(0, 10)) { try { all.push(await createImageBitmap(f, {imageOrientation: 'from-image'})); } catch { throw new Bad('photo'); } }
    open = {count: all.length, lines: [], end: () => all.forEach(b => b.close()), async draw(i, width) {
      const b = all[i - 1], k = Math.min(width / b.width, width * 2 / b.height), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
      c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c;
    }};
    return {count: all.length, last: all.length, pages: all.map(() => ''), how: all.map(() => 'look'), title: ''};
  }
  const draw = (n, width) => open.draw(n, width);
  const jpeg = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Bad('broken')), 'image/jpeg', q));

  // ================= reading by eye =================
  // A page with next to no ink is blank. Nobody has to pay to read it.
  function blank(c) {
    const s = document.createElement('canvas'); s.width = 120; s.height = Math.max(1, Math.round(120 * c.height / c.width)); const g = s.getContext('2d', {willReadFrequently: true}); g.drawImage(c, 0, 0, s.width, s.height);
    const d = g.getImageData(0, 0, s.width, s.height).data, v = []; for (let i = 0; i < d.length; i += 4) v.push(d[i] + d[i + 1] + d[i + 2]);
    const paper = [...v].sort((a, b) => a - b)[v.length >> 1]; return v.filter(x => Math.abs(x - paper) > 60).length < v.length * .0008;
  }
  const rows = list => { let y = 0; return list.flatMap(({text, box}) => text.split('\n').flatMap(l => { y -= l.trim() ? 10 : 8; return l.trim() ? [{y, h: 10, text: l.replace(/\s+/g, ' ').trim(), box}] : []; })); };
  async function eyes(lang) {
    if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = EYES; s.onload = ok; s.onerror = () => no(new Bad('net')); document.head.append(s); });
    try { return await Tesseract.createWorker([EYE[lang], lang === 'en' ? 'hin' : 'eng'], 1); } catch { throw new Bad('net'); }
  }
  // Reads these pages of `pdf` by eye, and writes down for each how that went. Pages already read are kept, so trying again only reads what is missing.
  // ask(jpeg) is Sarvam's Document AI on the server, three pages at a time. If it fails once, the phone's own OCR reads the rest.
  async function look(pdf, list, lang, tell = () => {}, go = () => true, ask = null) {
    const mine = open, got = new Map(), wait = [...list], late = []; let done = 0;
    const put = (n, how, found = []) => { const r = rows(found); got.set(n, r); pdf.how[n - 1] = how !== 'failed' && how !== 'blank' && words(r.map(l => l.text).join(' ')).length < 3 ? 'none' : how; tell(++done, list.length); };
    tell(0, list.length);
    await Promise.all([0, 1, 2].map(async () => {
      for (let n; go() && (n = wait.shift());) {
        try { const c = await mine.draw(n, 1240); if (blank(c)) { put(n, 'blank'); continue; } if (!ask) { late.push(n); continue; } const pic = await jpeg(c, .8); try { put(n, 'sarvam', (await ask(pic)).lines.map(l => ({...l, text: '\n' + l.text}))); } catch { ask = null; late.push(n); } }
        catch { put(n, 'failed'); }
      }
    }));
    if (late.length && go()) {
      const eye = await eyes(lang); let sure = false;
      try {
        for (const n of late.sort((a, b) => a - b)) {
          if (!go()) break;
          try {
            const page = await mine.draw(n, 1500), see = async () => (await eye.recognize(page, {}, {text: true, blocks: true})).data; let d = await see();
            const all = (d.text.match(/[\p{L}\p{M}]/gu) || []).length, latin = (d.text.match(/[a-z]/gi) || []).length;
            if (!sure && all > 200) { sure = true; await eye.reinitialize(latin > all / 2 ? 'eng' : lang === 'en' ? 'hin' : EYE[lang]); d = await see(); }  // one language reads cleaner than two
            const found = (d.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines.map((l, i) => ({text: (i ? '' : '\n') + l.text, box: [l.bbox.x0 / page.width, l.bbox.y0 / page.height, (l.bbox.x1 - l.bbox.x0) / page.width, (l.bbox.y1 - l.bbox.y0) / page.height]}))));
            put(n, d.confidence < 55 ? 'weak' : 'phone', found.length ? found : [{text: d.text}]);
          } catch { put(n, 'failed'); }
        }
      } finally { eye.terminate(); }
    }
    const read = [...got.keys()].sort((a, b) => a - b), text = clean(read.map(n => got.get(n)));
    read.forEach((n, i) => { pdf.pages[n - 1] = text[i]; mine.lines[n - 1] = got.get(n); });
  }

  // ================= proof: a picture of the real page, with the words marked. It stays on this phone =================
  const store = () => new Promise((ok, no) => { const r = indexedDB.open('kitaab', 2); r.onupgradeneeded = () => { for (const s of ['pages', 'files']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); }; r.onblocked = () => no(Error('blocked')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = async (mode, f, name = 'pages') => { const db = await store(); try { return await new Promise((ok, no) => { const t = db.transaction(name, mode), r = f(t.objectStore(name)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); } finally { db.close(); } };
  async function save(book, list) { const mine = open; for (const n of list) { try { const pic = await jpeg(await mine.draw(n, 1000), .72), lines = (mine.lines[n - 1] || []).map(({text, box}) => ({text, box})); await run('readwrite', s => s.put({pic, lines}, `${book}/${n}`)); } catch {} } }
  const page = (book, n) => run('readonly', s => s.get(`${book}/${n}`)).catch(() => null);
  const drop = (book, only) => run('readwrite', s => { if (only) only.forEach(n => s.delete(`${book}/${n}`)); else s.delete(IDBKeyRange.bound(book + '/', book + '/\uffff')); }).catch(() => {});
  // The PDF itself waits here for the next pages. The site never gets it. No room for it: the reader picks the file again.
  const hold = (book, file) => run('readwrite', s => file ? s.put(file, book) : s.delete(book), 'files').catch(() => {});
  const held = book => run('readonly', s => s.get(book), 'files').catch(() => null);

  // Where a quote is on the page, as boxes. Nothing when we are not sure: a wrong mark is worse than none.
  const plain = s => s.replace(/\u093c/g, '').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  function find(lines, quote) {
    const q = plain(quote), all = (lines || []).flatMap((l, i) => { const w = plain(l.text); return w.map((x, k) => ({x, i, a: k / w.length, b: (k + 1) / w.length})); }); let best = [0, 0];
    if (q.length < 3) return [];
    for (let s = 0; s < all.length; s++) { if (!q.includes(all[s].x)) continue; const left = [...q]; let n = 0; for (const {x} of all.slice(s, s + q.length)) { const k = left.indexOf(x); if (k >= 0) { left.splice(k, 1); n++; } } if (n > best[0]) best = [n, s]; }
    if (best[0] < q.length * .7) return [];
    const hit = all.slice(best[1], best[1] + q.length), seen = new Set(); while (hit.length && !q.includes(hit.at(-1).x)) hit.pop();
    return [...new Set(hit.map(h => h.i))].flatMap(i => { const b = lines[i].box, mine = hit.filter(h => h.i === i); if (!b || b[3] > .045 && seen.has(b.join())) return []; seen.add(b.join()); return [b[3] > .045 ? b : [b[0] + b[2] * mine[0].a, b[1], b[2] * (mine.at(-1).b - mine[0].a), b[3]]]; });  // a tall box is a whole paragraph: mark all of it
  }

  const pick = (pages, a, b) => pages.slice(a - 1, b).map((p, i) => p && `[page ${a + i}]\n${p}`).filter(Boolean).join('\n\n');
  return {read, photos, look, draw, pick, begin, words, clean, swapped, hindi, readable, lines, find, save, page, drop, hold, held, Bad, MOST};
})();
