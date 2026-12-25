// Reads a PDF on the phone itself. The file never leaves it; only the text of the pages you pick is sent.
// Many Hindi PDFs lose letters when their text is copied, and old books are photos of pages. Those pages are read by eye (OCR):
// by Sarvam's Document AI when the server has credits, which sends a picture of each chosen page, otherwise on the phone.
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

  // The lines of one page, top to bottom, with a blank line where the book leaves one.
  function lines(items) {
    const out = []; let now = null;
    for (const i of items) {
      if (i.str === undefined) continue;
      const y = i.transform[5], h = i.height || now?.h || 10;
      if (now && i.str.trim() && Math.abs(y - now.y) > h * .6) { out.push(now); now = null; }
      now ??= {y, h, text: ''}; now.text += i.str; if (i.str.trim()) { now.y = y; now.h = h; }
      if (i.hasEOL) { out.push(now); now = null; }
    }
    if (now) out.push(now);
    return out.map(l => ({...l, text: l.text.replace(/\s+/g, ' ').trim()})).filter(l => l.text);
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

  let open = null;
  async function read(file, tell = () => {}) {
    const lib = await import(READER + 'legacy/build/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = READER + 'legacy/build/pdf.worker.min.mjs';
    open?.task.destroy(); open = null;
    const task = lib.getDocument({data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, enableXfa: false, cMapUrl: READER + 'cmaps/', cMapPacked: true, standardFontDataUrl: READER + 'standard_fonts/', wasmUrl: READER + 'wasm/', iccUrl: READER + 'iccs/'});
    let doc; try { doc = await task.promise; } catch (e) { throw new Bad(e?.name === 'PasswordException' ? 'locked' : 'broken'); }
    open = {task, doc}; const raw = [], n = doc.numPages;
    for (let i = 1; i <= Math.min(n, 600); i++) { const p = await doc.getPage(i); raw.push(lines((await p.getTextContent()).items)); p.cleanup(); if (i % 5 === 0) tell(i, n); }
    let pages = clean(raw); const all = pages.join('\n'), good = words(all).length >= Math.min(200, n * 15) && readable(all);
    if (good) pages = pages.map(p => p.replace(/\0/g, '')).map(swapped(all) ? hindi : p => p);
    const title = String((await doc.getMetadata().catch(() => null))?.info?.Title || '').trim();
    return {count: n, pages: good ? pages : null, title: /^(untitled|microsoft word|.*\.(docx?|indd|pdf|html?))/i.test(title) ? '' : title.slice(0, 80)};
  }
  async function draw(n, width) {
    const p = await open.doc.getPage(n), view = p.getViewport({scale: width / p.getViewport({scale: 1}).width}), c = document.createElement('canvas');
    c.width = Math.round(view.width); c.height = Math.round(view.height);
    await p.render({canvas: c, viewport: view}).promise; p.cleanup(); return c;
  }
  const rows = text => { let y = 0; return text.split('\n').flatMap(l => { y -= l.trim() ? 10 : 8; return l.trim() ? [{y, h: 10, text: l.replace(/\s+/g, ' ').trim()}] : []; }); };
  async function eyes(lang) {
    if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = EYES; s.onload = ok; s.onerror = () => no(new Bad('net')); document.head.append(s); });
    return Tesseract.createWorker([EYE[lang], lang === 'en' ? 'hin' : 'eng'], 1);
  }
  // Reads pages a to b by eye. Returns them in the same form as read(), empty outside a to b.
  // ask(canvas) is Sarvam's Document AI on the server. If it fails once, the phone's own OCR reads the rest.
  async function look(a, b, lang, tell = () => {}, go = () => true, ask = null) {
    const raw = []; let eye = null, sure = false;
    try {
      for (let i = a; i <= b && go(); i++) {
        tell(i - a, b - a + 1);
        if (ask) { try { raw.push(rows(await ask(await draw(i, 1240)))); continue; } catch { ask = null; } }
        eye ??= await eyes(lang);
        const page = await draw(i, 1500); let {data} = await eye.recognize(page); const all = (data.text.match(/[\p{L}\p{M}]/gu) || []).length, latin = (data.text.match(/[a-z]/gi) || []).length;
        if (!sure && all > 200) { sure = true; await eye.reinitialize(latin > all / 2 ? 'eng' : lang === 'en' ? 'hin' : EYE[lang]); ({data} = await eye.recognize(page)); }  // one language reads cleaner than two
        raw.push(rows(data.text));
      }
    } finally { eye?.terminate(); }
    return [...Array(a - 1).fill(''), ...clean(raw)];
  }
  const pick = (pages, a, b) => pages.slice(a - 1, b).map((p, i) => p && `[page ${a + i}]\n${p}`).filter(Boolean).join('\n\n');
  return {read, look, draw, pick, begin, words, clean, swapped, hindi, readable, Bad, MOST};
})();
