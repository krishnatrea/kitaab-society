// Kitaab Society, the page. It plays saved books by itself; live talk and new books come from server.py.
const $ = id => document.getElementById(id), rep = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const PEOPLE = CATALOG.people, name = k => pack.names?.[k] || PEOPLE[k].name, K = '#1c100c';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, sleep = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const button = (label, fn, cls = '', en) => { const b = el('button', cls, label); b.type = 'button'; if (en) b.append(el('span', 't', en)); b.onclick = () => fn(b); return b; };

// ---------- what this phone remembers ----------
let mem = {made: [], notes: {}, en: true, job: null, lang: null, days: []};
try { mem = {...mem, ...JSON.parse(localStorage.getItem('kitaab') || '{}')}; } catch {}
const keep = () => { try { localStorage.setItem('kitaab', JSON.stringify(mem)); } catch {} };
// ---------- the reading habit: a lane finished on a day keeps the streak alive ----------
const dayOf = (back = 0) => { const d = new Date(); d.setDate(d.getDate() - back); return d.toLocaleDateString('en-CA'); };
const readToday = () => { if (!mem.days.includes(dayOf())) { mem.days.push(dayOf()); keep(); } };
const streak = () => { let n = 0, back = mem.days.includes(dayOf()) ? 0 : 1; while (mem.days.includes(dayOf(back + n))) n++; return n; };
function habit() {
  const done = Object.values(mem.notes).filter(n => n?.done); if (!done.length) return null;
  const c = el('div', 'card about habit'), r = el('div', 'stats'), s = streak();
  r.append(el('b', '', '🔥 ' + t('Silsila: {n} din', {n: s})), el('b', '', '🕵️ ' + t('Jhooth pakde: {n}', {n: done.reduce((a, n) => a + (n.found || 0), 0)})), el('b', '', '📖 ' + t('Galiyan poori: {n}', {n: done.length})));
  c.append(r); if (!mem.days.includes(dayOf())) c.append(el('p', '', t('Aaj ki gali baaki hai. Silsila mat todo!'))); return c;
}
// ---------- languages. Each sentence in the code is a key; lang/xx.json holds what people read ----------
const LANGS = CATALOG.languages; let pack = {};
const t = (s, v = {}) => (pack.ui?.[s] ?? s).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
async function speakIn(lang) {
  if (!LANGS[lang]) lang = 'hi'; let p = {};
  try { const r = await fetch(`lang/${lang}.json`); if (!r.ok) throw 0; p = await r.json(); } catch { lang = 'hi'; }
  pack = p; mem.lang = lang; keep(); books.clear(); document.documentElement.lang = LANGS[lang].code.replace('od', 'or'); $('say').lang = LANGS[lang].code.replace('od', 'or');
  const font = {bn: 'Da', te: 'Tammudu', ta: 'Thambi', gu: 'Bhai', kn: 'Tamma', ml: 'Chettan', pa: 'Paaji', od: 'Bhaina'}[lang];
  if (font && !$('font-' + lang)) { const l = el('link'); l.id = 'font-' + lang; l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=Baloo+${font}+2:wght@500;700;800&display=swap`; document.head.append(l); }
  document.body.style.setProperty('--script', font ? `"Baloo ${font} 2"` : '"Baloo 2"');
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $('typed').placeholder = t('Apni baat likho'); $('typed').ariaLabel = t('Apni baat likho'); captions();
}
function languages() {
  const s = el('nav', 'langs'); s.setAttribute('aria-label', 'Language');
  for (const [k, l] of Object.entries(LANGS).sort(([a], [b]) => (b === mem.lang) - (a === mem.lang))) { const b = button(l.name, async () => { await speakIn(k); route(); }, k === mem.lang ? '' : 'soft'); b.lang = l.code; b.title = l.english; if (k === mem.lang) b.setAttribute('aria-current', 'true'); s.append(b); }
  return s;
}
let live = false, server = {live: false, books: 0, words: 16000, least: 250};
const pass = () => mem.judge ? {'X-Kitaab-Judge': mem.judge} : {};  // a judge's link lets this phone use the credits kept for judges
async function checkServer() { try { const r = await fetch('api/status', {headers: pass()}); if (r.ok) server = await r.json(); } catch {} live = server.live; }
async function post(url, body, type = 'application/json') {
  let r; try { r = await fetch(url, {method: 'POST', headers: {'Content-Type': type, ...pass()}, body: type === 'application/json' ? JSON.stringify(body) : body, signal: AbortSignal.timeout(60000)}); } catch { throw Error(t('मोहल्ले से संपर्क टूट गया। फिर से कोशिश करो।')); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 503) live = false; throw Error(t(d.why || 'कुछ गड़बड़ हो गई।')); }
  return d;
}

// ---------- the painted doors ----------
const petals = (x, y, n, r, w, l, f, s = K, sw = 1.5) => rep(n, i => `<ellipse cx="${x}" cy="${y - r}" rx="${w}" ry="${l}" fill="${f}" stroke="${s}" stroke-width="${sw}" transform="rotate(${360 / n * i} ${x} ${y})"/>`);
const dot = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
function leaf(side, i) {
  const pal = [['#c4231c', '#1f7a4a'], ['#1f7a4a', '#c4231c'], ['#c4231c', '#1d4f96'], ['#1d4f96', '#c4231c']][i];
  const fig = (x, y, c, k) => `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="1.6"><path d="M-11 38L-7 8H7L11 38z" fill="${c}"/><circle r="9" fill="#e9ad55"/><path d="M-9 -1Q-9 -13 0 -13Q9 -13 9 -1Q0 -7 -9 -1z" fill="${K}"/><path d="M7 12L${k ? 17 : 15} ${k ? 2 : 24}M-7 12L${k ? -15 : -17} ${k ? 24 : 2}" stroke-width="3.5"/><circle cx="-3" cy="1" r="1.2" fill="${K}"/><circle cx="3" cy="1" r="1.2" fill="${K}"/></g>`;
  const ele = (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="2" stroke-linejoin="round"><path d="M-30 40V8Q-30 -14 0 -14H12Q32 -14 33 8Q33 26 40 36L33 40Q24 26 23 18L18 22V40H8V24H-14V40z" fill="${c}"/><path d="M-20 -13H4L8 10H-24z" fill="#f2b21c"/><path d="M10 -10Q22 -8 18 12Q8 10 10 -10z" fill="${c}"/><circle cx="25" cy="0" r="2" fill="${K}"/><path d="M27 16q6 3 9 -2" fill="none" stroke="#fff" stroke-width="3"/><path d="M-30 6q-7 8 -4 18" fill="none"/>${rep(4, i => dot(-17 + i * 6, 4, 1.5, '#c4231c'))}</g>`;
  const turban = (x, y) => `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="1.6"><path d="M-12 -3Q-14 -18 1 -18Q14 -16 11 -3Q0 -9 -12 -3z" fill="#e8672a"/><path d="M-10 -8Q2 -16 11 -7" fill="none"/><path d="M-6 5Q0 2 6 5" fill="none" stroke-width="2.4"/></g>`;
  const cell = r => { const y = 18 + r * 101; return `<rect x="17" y="${y}" width="181" height="92" rx="${r ? 3 : 30}" fill="${pal[r % 2]}" stroke="${K}" stroke-width="2.5"/>` + (r === 1 ? petals(107, y + 46, 12, 24, 7, 14, '#f2b21c') + petals(107, y + 46, 8, 11, 5, 9, '#fff') + dot(107, y + 46, 7, '#c4231c', `stroke="${K}"`) + fig(42, y + 34, '#fff', 0) + fig(172, y + 34, '#fff', 1) : r % 2 === 0 ? fig(40, y + 33, '#f2b21c', 1) + turban(40, y + 33) + ele(108, y + 36, r ? '#e97fa0' : '#fff') + fig(176, y + 33, '#7fc4e0', 0) : rep(4, k => fig(43 + k * 43, y + 33, ['#f2b21c', '#fff', '#e97fa0', '#7fc4e0'][(k + i) % 4], k % 2) + (k % 2 ? turban(43 + k * 43, y + 33) : ''))) + rep(9, k => dot(29 + k * 19.6, y + 84, 2.4, '#f2b21c')); };
  return `<svg viewBox="0 0 215 420" preserveAspectRatio="none" aria-hidden="true"><rect width="215" height="420" fill="#f2b21c"/><rect x="5" y="5" width="205" height="410" fill="none" stroke="${K}" stroke-width="3"/>${rep(4, cell)}${dot(side === 'l' ? 203 : 12, 210, 9, '#fff3d0', `stroke="${K}" stroke-width="3"`)}</svg>`;
}
const crown = `<svg class="crown" viewBox="0 0 430 128" aria-hidden="true"><path d="M20 128L64 74Q140 88 215 20Q290 88 366 74L410 128z" fill="#f2b21c" stroke="#2a0d08" stroke-width="4"/><path d="M52 122L82 92Q150 98 215 44Q280 98 348 92L378 122z" fill="#c4231c" stroke="#2a0d08" stroke-width="3"/><path d="M215 70Q176 48 132 62V116Q176 104 215 122Q254 104 298 116V62Q254 48 215 70z" fill="#fdf0cf" stroke="#2a0d08" stroke-width="4"/><path d="M215 70V122" stroke="#2a0d08" stroke-width="3"/>${[176, 254].map(x => `<path d="M${x - 24} 84Q${x} 62 ${x + 24} 84Q${x} 102 ${x - 24} 84z" fill="#fff" stroke="#2a0d08" stroke-width="3"/><g class="look">${dot(x, 83, 8, '#2a0d08')}</g>`).join('')}</svg>`;

// ================= the society: one lane for each part of the book =================
const books = new Map();
async function load(path) {
  if (!books.has(path)) { let r = mem.lang === 'hi' ? null : await fetch(`${path}/story_${mem.lang}.json`); const other = r && !r.ok; if (!r?.ok) r = await fetch(path + '/story.json'); if (!r.ok) throw Error('404'); books.set(path, {...await r.json(), other}); }
  return books.get(path);
}
const unit = (b, a, z = a) => t((b.unit === 'page' ? 'Page' : 'Hissa') + (z > a ? ' {a} se {b}' : ' {n}'), {n: a, a, b: z}), note = (path, i) => mem.notes[`${path}/${i}`];
const topCard = () => { const w = el('div'); w.innerHTML = crown; const c = el('div', 'card top'); c.append(el('h1', '', 'Kitaab Society'), el('p', '', t('Kitaab aapki, gapshap mohalle ki.')), el('p', 't', 'Your book becomes a neighbourhood that gossips about it.'), languages()); w.append(c); return w; };
let shelfList;
async function shelf(on) {
  shelfList ??= await fetch('books/shelf.json').then(r => r.json()).catch(() => []);
  const s = el('nav', 'shelf'); s.setAttribute('aria-label', t('Kitaabein'));
  for (const b of [...shelfList, ...mem.made]) { const x = button(pack.books?.[b.book] || b.title, () => location.hash = '#/' + b.book, b.book === on ? '' : 'soft'); if (b.book === on) x.setAttribute('aria-current', 'page'); x.append(el('small', '', t(b.kind === 'skill' ? 'Hunar' : 'Kahani'))); s.append(x); }
  s.append(button(t('+ Apni kitaab'), () => location.hash = '#/nayi', on === 'new' ? '' : 'green')); return s;
}
async function home(path) {
  const me = ++view; let b;
  try { b = await load(path); } catch (e) { b = null; }
  const parts = [topCard(), await shelf(path), habit()].filter(Boolean); if (me !== view) return;
  if (!b) parts.push(Object.assign(el('div', 'card about'), {textContent: t('यह किताब नहीं मिली। शायद link अधूरा है।')}));
  else {
    if (path.startsWith('made/') && !mem.made.some(m => m.book === path)) { mem.made.push({book: path, title: b.title, kind: b.kind}); keep(); }
    const c = el('div', 'card about'); c.append(el('h2', '', b.title), el('div', 't', [b.by, b.kind === 'skill' ? 'Learn a skill' : 'A story', `${b.scenes.length} ${b.scenes.length > 1 ? 'lanes' : 'lane'}`].filter(Boolean).join(' · ')));
    if (b.other) c.append(el('p', '', t('Yeh kitaab abhi is bhasha mein nahi hai, isliye Hindi mein hai.')));
    if (path.startsWith('made/')) { const r = el('div', 'row'); r.append(button(t('Link bhejo'), async x => { const d = {title: b.title, url: location.href}; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); x.textContent = t('Link copy ho gaya'); } } catch {} }, 'soft'), button(t('Shelf se hatao'), () => { mem.made = mem.made.filter(m => m.book !== path); keep(); location.hash = '#/'; }, 'soft')); c.append(r); }
    parts.push(c);
    b.scenes.forEach((s, i) => {
      if (s.mohalla && s.mohalla !== b.scenes[i - 1]?.mohalla) { const m = el('div', 'mohalla'); m.append(el('h3', '', s.mohalla)); if (s.mohalla_en && mem.lang !== 'en') m.append(el('p', 't', s.mohalla_en)); parts.push(m); }
      const n = note(path, i), d = el('button', 'tier' + (n?.done ? ' open' : '')); d.type = 'button';
      d.innerHTML = ART.scene(s.style, s.cast, s.shots[0]) + ['l', 'r'].map(x => `<span class="leaf ${x}">${leaf(x, i % 4)}</span>`).join('');
      d.setAttribute('aria-label', `${s.title}, ${t('Darwaza kholo')}`);
      d.append(el('span', 'tag', n?.done ? t('{n} / {m} jhooth pakde · Phir suno', {n: n.found, m: s.lies.length}) : t('Darwaza kholo')));
      d.onclick = async () => { unlock(); d.classList.add('open'); if (!n?.done && !calm) await sleep(900); location.hash = `#/${path}/${i}`; };
      const beam = el('div', 'beam'); beam.append(el('b', '', s.title), el('span', '', `${unit(b, ...s.pages)} · ${s.tellers.map(name).join(' · ')}`));
      parts.push(d, beam);
    });
  }
  $('home').replaceChildren(...parts); $('home').hidden = false; $('lane').hidden = true; document.title = (b ? b.title + ' · ' : '') + 'Kitaab Society'; scrollTo(0, 0);
}

// ================= bring your own book =================
async function newBook() {
  const me = ++view; await checkServer(); const top = topCard(), sh = await shelf('new'); if (me !== view) return;
  const box = el('div'); $('home').replaceChildren(top, sh, box); $('home').hidden = false; $('lane').hidden = true; document.title = `${t('Apni kitaab laao')} · Kitaab Society`; scrollTo(0, 0);
  if (mem.job) return watch(box, me);
  const f = el('form', 'card');
  f.innerHTML = `<div><h2>${t('Apni kitaab laao')}</h2><p class="sub">${t('PDF do aur 20 se 30 panne chuno. Mohalle, galiyan aur padosi khud ban jayenge.')}</p>
<label class="btn green">${t('PDF ya .txt file chuno')}<input type="file" accept=".pdf,application/pdf,.txt,text/plain" class="file"></label></div>
<div id="pdf" hidden><h3>${t('Kaunse panne?')}</h3><div class="row"><label>${t('Is panne se')}<input name="from" type="number" inputmode="numeric" min="1"></label><label>${t('Is panne tak')}<input name="to" type="number" inputmode="numeric" min="1"></label></div><p class="sub" id="picked"></p><div class="peek"><div></div><div></div></div><p class="sub" id="photo" hidden></p></div>
<label id="paste">${t('Kitaab ka hissa')}<textarea name="text" placeholder="${t('Yahan paste karo')}"></textarea></label>
<label>${t('Kitaab ka naam')}<input name="title" maxlength="80" required autocomplete="off"></label>
<fieldset><legend>${t('Yeh kya hai?')}</legend><label><input type="radio" name="kind" value="story" checked>${t('Kahani')}</label><label><input type="radio" name="kind" value="skill">${t('Hunar, kuch seekhna hai')}</label></fieldset>
<label><input type="checkbox" name="allowed" required>${t('Yeh likhai meri hai, ya mujhe ise yahan daalne ki ijaazat hai')}</label>
<p class="sub" style="margin:0">${t('Yeh hissa Sarvam AI ko bheja jaata hai aur is website par rakha jaata hai. Jiske paas link hoga, wahi khol payega.')}</p>
<p id="count" class="sub" style="margin:0" role="status"></p><div class="err" role="alert" hidden></div><div><button class="green">${t('Mohalla basao')}</button></div>`;
  const q = s => f.querySelector(s), err = q('.err'), go = q('button.green'), say = x => { err.textContent = t(x); err.hidden = !x; }, tell = x => q('#count').textContent = x;
  const WHY = {locked: 'इस PDF पर password है।', broken: 'यह PDF नहीं खुली। दूसरी file आज़माओ।', net: 'पन्ने पढ़ने का औज़ार नहीं आया। internet देखकर फिर से कोशिश करो।'}, oops = x => x instanceof PDF.Bad ? WHY[x.message] : /import|fetch|load/i.test(x?.message) ? WHY.net : WHY.broken;
  let pdf = null, looks = 0;
  const range = () => { const a = +f.from.value, b = +f.to.value; return a >= 1 && b >= a && b <= pdf.last && b - a < PDF.MOST ? [a, b] : null; };
  const text = () => !pdf ? f.text.value.trim() : range() && pdf.pages ? PDF.pick(pdf.pages, ...range()) : '';
  const enough = () => { const n = PDF.words(text().replace(/\[page \d+\]/g, '')).length; tell(pdf && !pdf.pages ? '' : t('{n} shabd ({a} se {b} chahiye)', {n, a: server.least, b: server.words})); return n >= server.least && n <= server.words; };
  async function peek() {  // small pictures of the first and last page you picked, so you know it is the right part
    const now = ++looks, r = range(); q('#picked').textContent = t('{n} panne chune. 20 se 30 sabse achhe, 30 se zyada nahi.', {n: r ? r[1] - r[0] + 1 : 0});
    q('#photo').hidden = !!pdf.pages; q('#photo').textContent = t('Is PDF ke panne photo jaise hain. Phone inhe khud padhega, lagbhag {m} minute. Page khula rakhna.', {m: r ? Math.max(1, Math.ceil((r[1] - r[0] + 1) / 10)) : 0});
    enough(); await sleep(250); if (now !== looks || !r) return;
    for (const k of [0, 1]) { const c = await PDF.draw(r[k], 320).catch(() => null); if (now !== looks) return; q('.peek').children[k].replaceChildren(...(c ? [c, el('small', '', t('Page {n}', {n: r[k]}))] : [])); }
  }
  f.oninput = e => { if (server.books) say(''); if (pdf && /from|to/.test(e.target.name)) peek(); else if (e.target !== q('.file')) enough(); };
  box.append(f); enough();
  q('.file').onchange = async e => {
    const x = e.target.files[0]; if (!x) return; e.target.value = ''; say(''); go.disabled = true; pdf = null; looks++;
    try {
      if (/\.pdf$/i.test(x.name) || x.type === 'application/pdf') {
        tell(t('PDF khul rahi hai...')); const r = await PDF.read(x, (a, b) => tell(`${t('PDF khul rahi hai...')} ${a} / ${b}`)); if (me !== view) return;
        pdf = {...r, last: r.pages ? r.pages.length : r.count}; const a = r.pages ? PDF.begin(r.pages) + 1 : 1; f.from.value = a; f.to.value = Math.min(pdf.last, a + (r.pages ? 24 : 19)); f.from.max = f.to.max = pdf.last;
        if (r.title || !f.title.value) f.title.value = r.title || x.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').slice(0, 80); peek();
      } else if (x.size > 800000) say('यह file बहुत बड़ी है। एक या दो अध्याय दो।');
      else { f.text.value = await x.text(); if (!f.title.value) f.title.value = x.name.replace(/\.txt$/i, ''); enough(); }
    } catch (bad) { pdf = null; tell(''); say(oops(bad)); }
    q('#pdf').hidden = !pdf; q('#paste').hidden = !!pdf; go.disabled = !server.books;
  };
  if (!server.books) { go.disabled = true; say('अभी नई किताब नहीं बन सकती: credits कम हैं या server बंद है। शेल्फ़ वाली किताबें सुन सकते हो।'); }
  f.onsubmit = async e => {
    e.preventDefault(); if (pdf && !range() || (!pdf || pdf.pages) && !enough()) return say('शब्द कम या ज़्यादा हैं।');
    const all = [...f.elements], hold = x => all.forEach(y => y.disabled = x); let lock; const d = {title: f.title.value, kind: f.kind.value, allowed: f.allowed.checked, lang: mem.lang}; hold(true); say('');
    try {
      if (pdf && !pdf.pages) {
        const [a, b] = range(); lock = await navigator.wakeLock?.request('screen').catch(() => null); let seen;
        const ask = live ? async c => (await post(`api/read?lang=${mem.lang}`, await new Promise(r => c.toBlob(r, 'image/jpeg', .8)), 'image/jpeg')).text : null;
        try { seen = await PDF.look(a, b, mem.lang, (n, m) => tell(t('Panne padhe ja rahe hain... {n} / {m}', {n: n + 1, m})), () => me === view, ask); } catch (bad) { tell(''); throw Error(t(oops(bad))); }
        if (me !== view) return; d.text = PDF.pick(seen, a, b); const n = PDF.words(d.text).length; tell(t('{n} shabd ({a} se {b} chahiye)', {n, a: server.least, b: server.words})); if (n < server.least || n > server.words) throw Error(t('शब्द कम या ज़्यादा हैं।'));
      } else d.text = text();
      mem.job = {...await post('api/books', d), title: d.title, kind: d.kind}; keep(); box.replaceChildren(); watch(box, me);
    } catch (x) { say(x.message); hold(false); } finally { lock?.release(); }
  };
}
// Who is at work on a step, and how far a lane is by then.
const CREW = {'गलियाँ बाँटी जा रही हैं': ['Producer', 0], 'किताब पढ़ी जा रही है': ['Director', .1], 'हर बात का सबूत ढूँढा जा रहा है': ['Fact checker', .35], 'गपशप लिखी जा रही है': ['Director', .45], 'गवाह बोली परख रहा है': ['Gawah', .65], 'झूठ और सच की आख़िरी जाँच': ['Fact checker', .75], 'तस्वीरें बन रही हैं': ['Director', .85], 'गली तैयार': ['', 1], 'यह गली नहीं बनी': ['', 1]};
async function watch(box, me) {
  const c = el('div', 'card about'), bar = el('div', 'bar'), fill = el('i'), step = el('p'), duo = el('div'), list = el('ul', 'crew'); step.setAttribute('aria-live', 'polite'); bar.append(fill);
  duo.innerHTML = ART.scene('darbari', {a: {look: 'librarian', colour: 0}, b: {look: 'teacher', colour: 2}}, {place: 'library', people: [{who: 'a', does: 'read'}, {who: 'b', does: 'think'}], things: [], mood: 'idea'});
  c.append(el('h2', '', mem.job.title), step, list, bar, el('p', 't', t('This takes a few minutes. You can close the page and come back.'))); box.append(duo, c);
  for (let miss = 0; me === view;) {
    let j; try { const r = await fetch('api/jobs/' + mem.job.id); j = r.status === 404 ? {state: 'failed', why: 'server बंद हो गया था, किताब पूरी नहीं हुई।'} : await r.json(); miss = 0; } catch { if (++miss > 20) j = {state: 'failed', why: 'server से संपर्क नहीं हो पा रहा।'}; }
    if (me !== view) return;
    if (j?.state === 'ready') { mem.made.push({book: j.book, title: mem.job.title, kind: mem.job.kind}); mem.job = null; keep(); location.hash = '#/' + j.book; return; }
    if (j?.state === 'failed') { mem.job = null; keep(); step.textContent = t(j.why); bar.hidden = true; c.append(button(t('Phir se koshish karo'), newBook)); return; }
    if (j) {
      const lanes = j.lanes || [], sum = lanes.reduce((n, l) => n + (CREW[l.step]?.[1] || 0), 0);
      step.textContent = t(j.step === 'गली तैयार' ? 'गपशप लिखी जा रही है' : j.step) + '...'; step.hidden = lanes.length && !!CREW[j.step];
      list.replaceChildren(...lanes.map(l => { const r = el('li'), w = CREW[l.step]?.[0]; r.append(el('b', '', l.tellers.map(name).join(' + ')), el('span', l.step === 'गली तैयार' ? 'yes' : '', l.step ? (w ? t(w) + ': ' : '') + t(l.step) : '...')); return r; }));
      fill.style.width = 100 * (lanes.length ? .08 + .87 * sum / lanes.length : .03) + '%';
    }
    await sleep(1500);
  }
}

// ================= sound: the left neighbour is on your left =================
let ctx; const clips = new Map();
function unlock() { try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch {} }
const clip = url => { if (!clips.has(url)) clips.set(url, fetch(url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => ctx.decodeAudioData(a)).catch(() => { clips.delete(url); return null; })); return clips.get(url); };
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;

let view = 0, run = 0, paused = false, cut = null, path, scene, story, idx, st, talk;
const stopped = () => paused || $('book').open;
const seat = who => scene.tellers.indexOf(who) === 1 ? 'b' : 'a';

// Says one thing and moves the mouth. If there is no sound, the captions still run on time.
async function speak(who, said, me, think, enough = () => false) {
  const box = $(seat(who)), mouth = box.querySelector('.mouth'); box.classList.add(think ? 'think' : 'talk');
  const buf = !ctx ? null : said.audio ? await ctx.decodeAudioData(bytes(said.audio)).catch(() => null) : said.clip ? await clip(`${path}/${said.clip}`) : null;
  const secs = buf ? buf.duration : Math.max(1.8, said.text.split(/\s+/).length * .42); let src, gain, wave, meter, over = false, t = 0, last = performance.now(), stuck = 0;
  if (buf) {
    src = ctx.createBufferSource(); src.buffer = buf; meter = ctx.createAnalyser(); meter.fftSize = 512; wave = new Float32Array(512); let out = src;
    if ((said.audio || said.mono || !scene.panned) && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = seat(who) === 'a' ? -.6 : .6; out = src.connect(p); }
    gain = ctx.createGain(); out.connect(gain).connect(meter); meter.connect(ctx.destination); src.onended = () => over = true; src.start();
  }
  while (!over && me === run && !(cut && !think) && !enough()) {
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (stopped()) { if (ctx?.state === 'running') ctx.suspend(); }
    else { if (ctx?.state === 'suspended') { ctx.resume(); stuck += dt; } t += dt; if (t > secs + (buf ? 1 + stuck : 0)) break; }
    if (meter && !think) { meter.getFloatTimeDomainData(wave); mouth.setAttribute('ry', Math.min(6, Math.sqrt(wave.reduce((a, v) => a + v * v, 0) / 512) * 34).toFixed(1)); }
    else if (!think && !stopped()) mouth.setAttribute('ry', (2 + 2 * Math.sin(t * 16)).toFixed(1));
    await sleep(50);
  }
  if (src && !over && me === run && ctx.state === 'running') { gain.gain.setTargetAtTime(0, ctx.currentTime, .04); await sleep(160); }
  if (src) { src.onended = null; try { src.stop(); } catch {} src.disconnect(); }
  if (ctx?.state === 'suspended' && !stopped()) ctx.resume();
  mouth.setAttribute('ry', 0); box.classList.remove('think', 'talk');
}
async function rest(ms, me) { for (let left = ms; left > 0 && me === run && !cut;) { await sleep(50); if (!stopped()) left -= 50; } }

// ================= one lane =================
function show(who, text, en) { $('who').textContent = who; $('say').textContent = text; $('en').textContent = en || ''; }
function buttons(list) { $('type').hidden = true; $('act').replaceChildren(...list.map(x => button(...x))); }
let shown = null;
function picture(shot) { if (shown === shot) return; shown = shot; const d = el('div', 'shot'); d.innerHTML = ART.scene(scene.style, scene.cast, shot); $('pic').querySelectorAll('.shot').forEach((o, i, a) => i < a.length - 1 ? o.remove() : setTimeout(() => o.remove(), 600)); $('pic').prepend(d); $('pic').append(d, ...$('pic').querySelectorAll('.leaf,#start')); }
const fact = id => scene.facts.find(f => f.id === id), save = () => { st.found = scene.lies.filter(i => st.marks.includes(i) || st.caught.includes(i)).length; mem.notes[`${path}/${idx}`] = st; keep(); };
const add = (k, v) => { if (v != null && !st[k].includes(v)) st[k].push(v); save(); };

async function lane(p, i) {
  const me = ++view; run++; let b; try { b = await load(p); } catch {} if (me !== view) return; if (!b?.scenes[i]) return void (location.hash = '#/');
  path = p; story = b; idx = i; scene = b.scenes[i]; shown = null; st = {marks: [], caught: [], fell: [], pages: [], ...note(p, i)}; checkServer().then(() => { if (me === view) voices(0); });
  $('laneT').textContent = scene.title; $('laneS').textContent = `${b.title}, ${unit(b, ...scene.pages)}`; document.title = `${scene.title} · Kitaab Society`;
  ['a', 'b'].forEach((s, n) => { const k = scene.tellers[n]; $(s).className = 'sit'; $(s).innerHTML = ART.teller(scene.style, k, n * 2); $(s).append(el('span', '', name(k))); });
  $('pic').className = ''; $('pic').innerHTML = `<div class="leaf l">${leaf('l', i % 4)}</div><div class="leaf r">${leaf('r', i % 4)}</div>`; picture(scene.shots[0]);
  $('home').hidden = true; $('lane').hidden = false; $('pause').hidden = true; $('me').hidden = true; $('wait').hidden = true;
  show(scene.tellers.map(name).join(' · '), scene.about, ''); buttons([]); scrollTo(0, 0);
  if (ctx) return play();
  const s = el('div'), c = el('div', 'card'); s.id = 'start'; c.append(el('p', '', t('Darwaze ke peeche kuch chal raha hai. Awaaz on rakhna.')), button(t('Darwaza kholo'), () => { unlock(); play(); })); s.append(c); $('pic').append(s);
}
function lineButtons(l) {
  const list = [], f = fact(l.fact);
  if (live) list.push([t('Beech mein bolo'), () => { paused = false; $("pause").textContent = t("Ruko"); cut = "mic"; }, 'green mic']);
  if (f) { const on = () => st.marks.includes(f.id), label = () => t(on() ? 'Shaq likh liya' : 'Mujhe shaq hai'); list.push([label(), b => { st.marks = on() ? st.marks.filter(x => x !== f.id) : [...st.marks, f.id]; save(); b.setAttribute('aria-pressed', on()); b.textContent = label(); }], [t('Kitaab mein dekho'), () => openFact(f), 'soft']); }
  buttons(list); if (f && st.marks.includes(f.id)) $('act').children[live ? 1 : 0].setAttribute('aria-pressed', true);
}
// A line without a voice gets one when you reach it, four lines at a time, and keeps it for the next listener.
function voices(i) {
  const s = scene, l = s.lines[i], from = i - i % 4; if (!live || !l || l.clip) return null;
  return (s.asked ??= {})[from] ??= post('api/voices', {book: path, lang: mem.lang, scene: idx, from}).then(r => { for (const [n, c] of Object.entries(r.lines)) if (c) s.lines[n].clip = c; if (r.invite && s.invite) s.invite.clip = r.invite; }).catch(() => {});
}
async function play() {
  const me = ++run; paused = false; cut = null; talk = []; told = new Set(); hands = false; st = {marks: [], caught: [], fell: [], pages: st.pages, done: st.done, found: 0};
  $('start')?.remove(); $('pause').hidden = false; $('pause').textContent = t('Ruko'); $('pic').classList.add('open'); shown = null; picture(scene.shots[scene.lines[0].shot]);
  show(scene.title, t('दरवाज़ा खुल रहा है...'), 'The doors are opening...'); buttons([]); await rest(calm ? 200 : 1300, me);
  const L = scene.lines, end = L.length - 2; let stray = false, gone = new Set(); // gone: news you already got live. stray: a recorded line that answers one we skipped
  for (let i = 0; i < L.length; i++) {
    if (me !== run) return; const l = L[i], next = L[i + 1];
    if (l.fact) stray = gone.has(l.fact); if (stray && i < end) continue; stray = false;
    voices(i + 2); const wait = voices(i); if (wait) await Promise.race([wait, sleep(6000)]); if (me !== run) return;
    if (ctx && next?.clip) clip(`${path}/${next.clip}`);
    if (await line(l, me) === false) return;
    const wants = cut, stop = i === scene.pauses[0]; cut = null;
    if (wants || l.asks?.length || live && scene.pauses.includes(i)) if (await conversation(i, me, wants, stop && live && scene.invite)) { stray = true; gone = new Set(told); } // you changed the talk, so go on from the next untold news
  }
  if (me !== run) return;
  if (scene.practice) await practice(me); if (me !== run) return;
  $('pause').hidden = true; show(t('Gossip khatam'), t('तुम्हें किसकी बात सही लगी?'), 'Whose word would you trust?');
  buttons([...scene.tellers.map(k => [name(k), () => diary(k), 'green']), [t('Pata nahi'), () => diary(), 'soft']]);
}
// Any line, recorded or live: picture, words, voice, and a place in the memory of this talk.
async function line(l, me) {
  if (l.fact) told.add(l.fact); talk.push({who: l.who, text: l.text});
  const shot = l.shot ?? scene.lines.find(x => x.fact && x.fact === l.fact)?.shot; if (shot != null) picture(scene.shots[shot]);
  show(name(l.who), l.text, l.en); lineButtons(l); await speak(l.who, l, me); await rest(200, me); return me === run;
}

// ================= you join in. Once you speak, the talk follows you. Stay quiet and the gossip carries on by itself =================
let mic = null, hands = false, told = new Set();
const micOff = () => { mic?.getTracks().forEach(t => t.stop()); mic = null; };
async function conversation(i, me, first, invite) { // true if anything was said live
  let spoke = false;
  try {
    if (invite) { if (await line(invite, me) === false) return false; first ||= cut; cut = null; }
    for (let round = 0; me === run; round++) {
      let pick = first ? {mic: true} : hands && live ? {mic: true, auto: true} : await turn(i, me, round); first = null;
      if (!pick || me !== run) break;
      if (pick.mic) {
        try { pick = await record(me, pick.auto); hands = true; } catch { hands = false; await trouble('mic नहीं खुला। "Likho" दबाकर लिख सकते हो।', me); continue; }
        if (pick === 'type') pick = await turn(i, me, round, true);
        if (!pick || me !== run) break;
      }
      const r = await answer(pick, i, me); if (me !== run) break;
      spoke ||= r === 'live'; if (!r) break; if (cut) { first = cut; cut = null; }
    }
  } finally { micOff(); $('me').hidden = true; }
  return spoke;
}
function turn(i, me, round, typing) {
  return new Promise(done => {
    const l = scene.lines[i], most = 12000; let left = most, over = false; const bar = $('wait').firstChild;
    const pick = a => { if (over) return; over = true; clearInterval(tick); $('wait').hidden = true; $('type').hidden = true; done(a); };
    const write = () => { $('type').hidden = false; $('act').replaceChildren(button(t('Bas sunna hai'), () => pick(null), 'soft')); $('typed').value = ''; $('typed').focus(); };
    if (!round && !talk.at(-1)?.text.includes('?')) show(t('Tumhari baari'), t('कुछ बोलोगे, या बस सुनोगे?'), 'Say something, or just keep listening?');
    const f = fact(l.fact), list = [];
    if (live) list.push([t('Bolo'), () => pick({mic: true}), 'green mic'], [t('Likho'), write, 'green']);
    if (!round) list.push(...(l.asks || []).map(a => [a.say, () => pick(live ? {text: a.say, falls: a.falls} : a), 'green', a.en])); if (f && !round) list.push([t('Kitaab mein dekho'), () => openFact(f), 'soft']);
    buttons([...list, [t('Bas sunna hai'), () => pick(null), 'soft']]); if (typing) write();
    $('type').onsubmit = e => { e.preventDefault(); const t = $('typed').value.trim(); if (t) pick({text: t}); };
    $('wait').hidden = calm; bar.style.transform = 'none';
    const tick = setInterval(() => { if (me !== run) return pick(null); if (stopped() || calm || !$('type').hidden) return; left -= 60; bar.style.transform = `scaleX(${Math.max(0, left / most)})`; if (left <= 0) pick(null); }, 60);
  });
}
const mine = text => { $('me').textContent = t('Tum: {t}', {t: text}); $('me').hidden = false; };
async function trouble(why, me) { show('Kitaab Society', t(why), ''); buttons([]); await rest(2400, me); }

// Gives 'live' after a live answer, true if you may try again, and false when the gossip should carry on.
async function answer(pick, i, me) {
  buttons([]);
  if (pick.say) { // no live talk: a saved question with a recorded answer
    mine(pick.say); add('caught', pick.catches); add('fell', pick.falls);
    show(name(pick.who), pick.think.text, pick.think.en); await speak(pick.who, pick.think, me, true);
    if (pick.text && me === run) { show(name(pick.who), pick.text, pick.text_en); await speak(pick.who, pick, me); talk.push({who: 'user', text: pick.say}, {who: pick.who, text: pick.text}); }
    await rest(400, me); return live;
  }
  const who = talk.findLast(t => t.who !== 'user')?.who || scene.tellers[0], th = scene.think?.[who] || {text: 'हम्म...', en: 'Hmm...'}; let ready = false;
  const job = (async () => {
    const text = pick.text || (await post('api/hear?lang=' + mem.lang, pick.sound, pick.sound.type)).text; if (!text) return {why: 'कुछ सुनाई नहीं दिया। फिर से बोलो।'}; if (me !== run) return {};
    mine(text); add('fell', pick.falls); const short = text.split(/\s+/).length < 5;
    if (short && /^(आगे|बस सुन|जारी|aage|continue)/i.test(text)) return {end: true};
    if (short && /(किताब|पेज|page|kitaab).*(खोल|दिखा|khol|dikha|open)/i.test(text)) { openFact(fact(scene.lines[i].fact) || scene.facts[0]); return {again: true}; }
    return {said: text, ...await post('api/reply', {book: path, lang: mem.lang, scene: idx, talk: talk.slice(-20), told: [...told], text})};
  })().catch(e => ({why: e.message})).finally(() => ready = true);
  // Most answers come within two seconds. Only a slow one gets the spoken "hmm", and that stops when the answer is ready.
  $(seat(who)).classList.add('think'); show(name(who), '...', '');
  for (let t = 0; t < 3200 && !ready && me === run; t += 50) await sleep(50);
  if (!ready && me === run) { show(name(who), th.text, th.en); await speak(who, th, me, true, () => ready); $(seat(who)).classList.add('think'); }
  const r = await job; $(seat(who)).classList.remove('think'); if (me !== run) return false;
  if (r.why) { await trouble(r.why, me); return live; } if (r.again) return true; if (!r.lines) return false;
  r.caught.forEach(x => add('caught', x)); talk.push({who: 'user', text: r.said});
  for (const l of r.lines) { if (await line(l, me) === false) return false; if (cut) break; }
  return 'live';
}
// Listens until you stop talking, 20 seconds at most (29 for practice, as Saaras hears 30). If you say nothing it gives null and nothing is sent.
async function record(me, auto, long) {
  mic ??= await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}); if (me !== run) return null;
  mic.getTracks().forEach(t => t.enabled = true);
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)), r = new MediaRecorder(mic, {mimeType: type, audioBitsPerSecond: 32000}), got = [];
  let out = 'send', heard = 0, hush = 0, floor = .02, ms = 0; r.ondataavailable = e => got.push(e.data);
  const ear = ctx?.createMediaStreamSource(mic), meter = ctx?.createAnalyser(), wave = new Float32Array(1024); if (ear) { meter.fftSize = 1024; ear.connect(meter); if (ctx.state === 'suspended') ctx.resume(); }
  const end = new Promise(d => r.onstop = d), stop = how => { out = how; if (r.state === 'recording') r.stop(); };
  $('who').textContent = t('Mic on hai, bolo...');
  buttons([[t('Bol diya'), () => stop('send'), 'mic rec'], [t('Likho'), () => stop('type'), 'green'], [t('Bas sunna hai'), () => stop('quiet'), 'soft']]);
  const bar = $('wait').firstChild; $('wait').hidden = false; r.start();
  const tick = setInterval(() => {
    if (me !== run || stopped()) return stop('quiet'); ms += 50; let loud = 0;
    if (meter) { meter.getFloatTimeDomainData(wave); loud = Math.sqrt(wave.reduce((a, v) => a + v * v, 0) / 1024); }
    const talking = loud > Math.max(.012, floor * 2.5); if (!talking) floor = floor * .95 + loud * .05;
    if (talking) { heard += 50; hush = 0; } else hush += 50;
    bar.style.transform = `scaleX(${Math.min(1, loud * 9).toFixed(2)})`; // moves with your voice, so you can see it hears you
    if (heard >= 250 ? hush >= (long ? 2500 : 1100) || ms >= (long ? 29000 : 20000) : ms >= (auto ? 7000 : 10000)) stop(heard >= 250 ? 'send' : 'quiet');
  }, 50);
  await end; clearInterval(tick); ear?.disconnect(); mic?.getTracks().forEach(t => t.enabled = false); $('wait').hidden = true; buttons([]);
  return out === 'send' ? {sound: new Blob(got, {type: type.split(';')[0]})} : out === 'type' ? 'type' : null;
}
// Skill books end with something to try aloud.
async function practice(me) {
  const p = scene.practice, first = scene.tellers[0]; picture(scene.shots.at(-1));
  for (;;) {
    show(t('Ab tumhari baari'), p.task, ''); const ul = el('ul', 'checks'); ul.append(...p.checks.map(c => el('li', st.done3?.[p.checks.indexOf(c)] ? 'yes' : '', c)));
    const pick = await new Promise(d => { const alive = setInterval(() => { if (me !== run) { clearInterval(alive); d(null); } }, 200), go = x => { clearInterval(alive); d(x); };
      buttons([...(live ? [[t('Bolkar dikhao'), () => go({mic: true}), 'green mic'], [t('Likhkar dikhao'), () => { $('type').hidden = false; $('typed').focus(); }, 'green']] : []), [t(st.done3 ? 'Diary kholo' : live ? 'Baad mein' : 'Aage badho'), () => go(null), 'soft']]); $('act').prepend(ul); ul.style.width = '100%'; $('type').onsubmit = e => { e.preventDefault(); if ($('typed').value.trim()) go({text: $('typed').value.trim()}); }; });
    if (!pick || me !== run) return; buttons([]);
    try {
      let text = pick.text; if (pick.mic) { const s = (await record(me, false, true).finally(micOff))?.sound; if (!s) continue; show(name(first), '...', ''); $(seat(first)).classList.add('think'); text = (await post('api/hear?lang=' + mem.lang, s, s.type)).text; if (!text) throw Error('कुछ सुनाई नहीं दिया। फिर से बोलो।'); }
      mine(text); $(seat(first)).classList.add('think'); const r = await post('api/practice', {book: path, lang: mem.lang, scene: idx, text}); $(seat(first)).classList.remove('think'); if (me !== run) return;
      st.done3 = r.done; save(); show(name(r.who), r.text, r.en); await speak(r.who, r, me); await rest(900, me);
    } catch (e) { $(seat(first)).classList.remove('think'); await trouble(e.name === 'NotAllowedError' || e.name === 'NotFoundError' ? 'mic नहीं खुला। लिखकर दिखाओ।' : e.message, me); }
  }
}

// ================= the real page, and the secret diary =================
let at = 0;
function openPage(k, hit) {
  const [num, text] = scene.text[k]; at = k; add('pages', num); $('bookT').textContent = unit(story, num); $('bookS').textContent = [story.title, story.by].filter(Boolean).join(', ') + (mem.lang === 'hi' ? '' : '. ' + t('Yeh asli panna hai, kitaab ki apni bhasha mein.'));
  $('page').lang = /[\u0900-\u097f]/.test(text) ? 'hi' : ''; $('bookF').hidden = true;
  const i = hit ? text.indexOf(hit) : -1; if (i < 0) $('page').textContent = text; else $('page').replaceChildren(text.slice(0, i), el('mark', '', hit), text.slice(i + hit.length));
  $('prevP').disabled = k === 0; $('nextP').disabled = k === scene.text.length - 1; if (!$('book').open) $('book').showModal(); $('book').scrollTop = 0; $('page').querySelector('mark')?.scrollIntoView({block: 'center'});
}
const openFact = f => { openPage(Math.max(0, scene.text.findIndex(([n]) => n === f.book.page)), f.book.mark); if (story.lang) { $('bookF').textContent = f.fact; $('bookF').hidden = false; } }; // the page stays in the book's language, so say in yours what it proves
function diary(trust) {
  st.done = true; save(); readToday(); const lies = scene.facts.filter(f => scene.lies.includes(f.id)), liars = new Set(lies.map(f => scene.lines.find(l => l.fact === f.id)?.who));
  const count = () => [t('Jhooth the {n}, tumne pakde {k}.', {n: lies.length, k: st.found}), trust && t(liars.has(trust) ? '{who} par bharosa? Jhooth unhi ki baaton mein tha!' : '{who} par bharosa sahi tha.', {who: name(trust)}), st.pages.length ? t('Tumne asli kitaab ke panne khole: {n}.', {n: st.pages.length}) : t('Ab asli panna kholkar dekho.')].filter(Boolean).join(' ');
  $('score').textContent = count();
  $('share').textContent = t('Score bhejo');
  $('share').onclick = async () => { const d = {title: 'Kitaab Society', text: t('Kitaab Society mein maine {k} / {n} jhooth pakde. Tum kitne pakdoge?', {k: st.found, n: lies.length}) + (streak() > 1 ? ' 🔥 ' + t('Silsila: {n} din', {n: streak()}) : ''), url: location.href}; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(`${d.text} ${d.url}`); $('share').textContent = t('Score copy ho gaya'); } } catch {} };
  $('notes').replaceChildren(...[...scene.facts].sort((a, b) => scene.lies.includes(b.id) - scene.lies.includes(a.id) || a.book.page - b.book.page).map(f => {
    const lie = scene.lies.includes(f.id), n = el('div', 'note' + (lie ? ' lie' : '')), d = el('div'), sus = st.marks.includes(f.id), hi = (c, x) => { const p = el('p', c, x); p.lang = $('say').lang; return p; };
    if (lie) d.append(hi('heard', f.rumour), el('div', 't', f.rumour_en || ''));
    d.append(hi('', f.fact), el('div', 't', f.fact_en || ''));
    const you = lie ? (st.caught.includes(f.id) ? 'Tumne seedha bata diya!' : sus ? 'Tumhara shaq sahi tha!' : st.fell.includes(f.id) ? 'Tumne bhi maan liya tha.' : 'Yeh nikal gaya.') : sus ? 'Tumhe shaq tha, par yeh sach nikla.' : ''; if (you) d.append(el('div', 'you', t(you)));
    d.append(button(t(lie ? 'Sach jaanna hai? {page} padho' : '{page} padho', {page: unit(story, f.book.page)}), () => { openFact(f); $('score').textContent = count(); }, lie ? '' : 'soft')); n.append(el('span', 'stamp', t(lie ? 'Jhooth' : 'Sach')), d); return n;
  }));
  $('whole').hidden = !/^https:\/\//.test(story.link || ''); if (!$('whole').hidden) $('whole').href = story.link;
  $('diary').showModal(); $('diary').scrollTop = 0; show(scene.title, t('गली शांत है। अभी के लिए।'), 'The lane is quiet. For now.'); buttons([[t('Diary kholo'), () => $('diary').showModal(), 'green'], [t('Phir se suno'), play, 'soft']]);
}

// ================= buttons that are always there, and the address bar =================
const leave = () => { location.hash = '#/' + path; };
$('back').onclick = leave; $('out').onclick = () => { $('diary').close(); leave(); }; $('again').onclick = () => { $('diary').close(); play(); };
$('bookX').onclick = () => $('book').close(); $('prevP').onclick = () => openPage(at - 1); $('nextP').onclick = () => openPage(at + 1);
$('pause').onclick = () => { paused = !paused; $('pause').textContent = t(paused ? 'Chalo' : 'Ruko'); };
const captions = () => { document.body.classList.toggle('no-en', !mem.en || mem.lang === 'en'); $('enBtn').setAttribute('aria-pressed', mem.en); $('enBtn').hidden = mem.lang === 'en'; };
$('enBtn').onclick = () => { mem.en = !mem.en; keep(); captions(); };
function route() {
  run++; document.querySelectorAll('dialog[open]').forEach(d => d.close());
  const m = location.hash.match(/^#\/(books\/[a-z0-9-]+|made\/[\w-]{16})(?:\/(\d))?$/);
  if (location.hash === '#/nayi') newBook(); else if (m && m[2]) lane(m[1], +m[2]); else home(m ? m[1] : 'books/nirmala');
}
const invited = location.hash.match(/^#\/judge\/([\w-]{8,64})$/); if (invited) { mem.judge = invited[1]; keep(); history.replaceState(null, '', '#/'); }
addEventListener('hashchange', route); checkServer(); speakIn(mem.lang || (navigator.languages || []).map(l => l.slice(0, 2)).map(l => l === 'or' ? 'od' : l).find(l => l !== 'en' && LANGS[l]) || 'hi').then(route);
