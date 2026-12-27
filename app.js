// Kitaab Society, the page. It plays saved books by itself; live talk and new books come from server.py.
const $ = id => document.getElementById(id), rep = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
const PEOPLE = CATALOG.people, name = (k, art) => art ? (mem.lang === 'hi' ? CATALOG.folk[art].names[k][1] : pack.folk?.[art]?.[k] || CATALOG.folk[art].names[k][0]) : pack.names?.[k] || PEOPLE[k].name, artOf = s => s.folk ? s.style : '', nb = k => name(k, artOf(scene)), K = '#1c100c';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, sleep = ms => new Promise(r => setTimeout(r, ms));
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const button = (label, fn, cls = '', en) => { const b = el('button', cls, label); b.type = 'button'; if (en) b.append(el('span', 't', en)); b.onclick = () => fn(b); return b; };

// ---------- what this phone remembers ----------
let mem = {made: [], notes: {}, en: true, job: null, lang: null, days: [], keys: [], doors: []};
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
const packs = {}, packOf = lang => packs[lang] ??= fetch(`lang/${lang}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete packs[lang]; throw e; });
const FONT = {bn: 'Da', te: 'Tammudu', ta: 'Thambi', gu: 'Bhai', kn: 'Tamma', ml: 'Chettan', pa: 'Paaji', od: 'Bhaina'};
// Resolves when the letters of this language are ready to draw. No font is no reason to stop.
const letters = lang => new Promise(ok => {
  const font = FONT[lang]; if (!font) return ok(); const ready = () => Promise.all([500, 700, 800].map(w => document.fonts.load(`${w} 18px "Baloo ${font} 2"`, LANGS[lang].name))).then(ok, ok);
  if ($('font-' + lang)) return ready(); const l = el('link'); l.id = 'font-' + lang; l.rel = 'stylesheet'; l.onload = ready; l.onerror = ok; l.href = `https://fonts.googleapis.com/css2?family=Baloo+${font}+2:wght@500;700;800&display=swap`; document.head.append(l);
});
// One picture fades into the next. Old browsers and calm mode simply change.
const smooth = change => document.startViewTransition && !calm ? document.startViewTransition(change).updateCallbackDone : Promise.resolve(change());
async function changeTo(lang, x) {
  if (lang === mem.lang) return smooth(() => $('langs').close());
  $('wall').querySelectorAll('button').forEach(b => b.disabled = true); x.classList.add('picked');
  await Promise.race([Promise.allSettled([packOf(lang), letters(lang)]), sleep(2500)]);  // fetch first, so the page changes in one go
  if (!$('langs').open) return; const at = () => document.querySelector('.sign')?.getBoundingClientRect().top ?? 0, was = at();
  await smooth(async () => { await speakIn(lang); await route(); scrollBy({top: at() - was, behavior: 'instant'}); document.querySelector('.sign')?.focus({preventScroll: true}); });
}
async function speakIn(lang) {
  if (!LANGS[lang]) lang = 'hi'; let p = {};
  try { p = await packOf(lang); } catch { lang = 'hi'; }
  pack = p; mem.lang = lang; keep(); books.clear(); document.documentElement.lang = LANGS[lang].code.replace('od', 'or'); $('say').lang = LANGS[lang].code.replace('od', 'or');
  letters(lang); const font = FONT[lang];
  document.body.style.setProperty('--script', font ? `"Baloo ${font} 2"` : '"Baloo 2"');
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); $('typed').placeholder = t('Apni baat likho'); $('typed').ariaLabel = t('Apni baat likho'); captions();
}
// A signboard with the language you read in. It opens a wall of flowers, each holding the first letter of a language's own name.
const FLOWER = ['#c4231c', '#1f7a4a', '#1d4f96', '#e8672a', '#8a2f7d', '#0f7f83'];
const flower = (letter, i) => `<svg viewBox="-50 -50 100 100" aria-hidden="true">${petals(0, 0, 12, 33, 9, 14, FLOWER[i % 6], K, 2)}${petals(0, 0, 12, 25, 4, 7, '#f2b21c', K, 1.2)}${dot(0, 0, 24, '#fff8e4', `stroke="${K}" stroke-width="2.5"`)}<text y="10" font-size="29" font-weight="800" text-anchor="middle" fill="${FLOWER[i % 6]}">${letter}</text></svg>`;
const petal = (k, i, pick) => { const l = LANGS[k], x = button('', () => pick(k, x), 'petal'); x.innerHTML = flower([...l.name][0], i); const n = el('b', '', l.name); n.lang = l.code; x.append(n); if (k !== 'en') x.append(el('small', '', l.english)); return x; };
function languages() {
  const all = Object.keys(LANGS), now = LANGS[mem.lang], b = button('', () => {
    $('langT').textContent = t('Apni bhasha chuno');
    $('wall').replaceChildren(...all.map((k, i) => {
      const x = petal(k, i, changeTo);
      if (k === mem.lang) { x.setAttribute('aria-current', 'true'); x.autofocus = true; } return x;
    })); $('langs').showModal();
  }, 'sign'); b.innerHTML = flower([...now.name][0], all.indexOf(mem.lang)); const n = el('b', '', now.name); n.lang = now.code; b.append(n, el('i', '', '▾')); b.setAttribute('aria-label', `${now.name}, Change language`); b.setAttribute('aria-haspopup', 'dialog'); return b;
}
let live = false, server = {live: false, books: 0, words: 16000, least: 250, paper: 100};
const pass = () => mem.judge ? {'X-Kitaab-Judge': mem.judge} : {};  // a judge's link lets this phone use the credits kept for judges
async function checkServer() { try { const r = await fetch('api/status', {headers: pass()}); if (r.ok) server = await r.json(); } catch {} live = server.live; }
async function post(url, body, type = 'application/json') {
  let r; try { r = await fetch(url, {method: 'POST', headers: {'Content-Type': type, ...pass()}, body: type === 'application/json' ? JSON.stringify(body) : body, signal: AbortSignal.timeout(60000)}); } catch { throw Error(t('मोहल्ले से संपर्क टूट गया। फिर से कोशिश करो।')); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 503) live = false; throw Error(t(d.why || 'कुछ गड़बड़ हो गई।')); }
  return d;
}

// ---------- whose book it is. This browser's secret key proves it to the server; a link to a book never holds it ----------
const freshKey = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, '-').replace(/\//g, '_');
const myKey = () => { if (!mem.keys.length) { mem.keys = [freshKey()]; keep(); } return mem.keys[0]; };
let synced = null, lookAt = '';
async function sync() {  // what the server says is mine, so a second phone sees the same shelf
  if (!mem.keys.length) return;
  try {
    const got = await Promise.all(mem.keys.map(async key => ({key, ...await post('api/mine', {key})}))), mine = got.flatMap(g => g.books.map(b => ({...b, own: g.key}))); lookAt = got[0].look;
    mem.made = [...mem.made.filter(m => !m.own || mine.some(b => b.book === m.book)).map(m => ({...m, ...mine.find(b => b.book === m.book)})), ...mine.filter(b => !mem.made.some(m => m.book === b.book))]; keep();
  } catch {}
}
const myBook = path => mem.made.find(m => m.book === path && m.own), nextFrom = m => m && !m.paper && m.last && m.count > m.last ? m.last + 1 : 0, nextTo = m => Math.min(m.count, m.last + 25);
async function sendLink(x, title, url) { try { if (navigator.share) await navigator.share({title, url}); else { await navigator.clipboard.writeText(url); x.textContent = t('Link copy ho gaya'); } } catch {} }
const address = hash => location.origin + location.pathname + hash;

// ---------- the painted doors ----------
const petals = (x, y, n, r, w, l, f, s = K, sw = 1.5) => rep(n, i => `<ellipse cx="${x}" cy="${y - r}" rx="${w}" ry="${l}" fill="${f}" stroke="${s}" stroke-width="${sw}" transform="rotate(${360 / n * i} ${x} ${y})"/>`);
const dot = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
// Six doors. Each one draws a 215 by 420 leaf; "both" doors are drawn for the left and mirrored, so a picture can run across the two.
const wide = .77, put = (x, y, k, g) => `<g transform="translate(${x} ${y}) scale(${wide * k} ${k})">${g}</g>`;
const fig = (x, y, c, k) => `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="1.6"><path d="M-11 38L-7 8H7L11 38z" fill="${c}"/><circle r="9" fill="#e9ad55"/><path d="M-9 -1Q-9 -13 0 -13Q9 -13 9 -1Q0 -7 -9 -1z" fill="${K}"/><path d="M7 12L${k ? 17 : 15} ${k ? 2 : 24}M-7 12L${k ? -15 : -17} ${k ? 24 : 2}" stroke-width="3.5"/><circle cx="-3" cy="1" r="1.2" fill="${K}"/><circle cx="3" cy="1" r="1.2" fill="${K}"/></g>`;
const turban = (x, y) => `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="1.6"><path d="M-12 -3Q-14 -18 1 -18Q14 -16 11 -3Q0 -9 -12 -3z" fill="#e8672a"/><path d="M-10 -8Q2 -16 11 -7" fill="none"/><path d="M-6 5Q0 2 6 5" fill="none" stroke-width="2.4"/></g>`;
const panel = (y, h, f, rx = 3) => `<rect x="17" y="${y}" width="181" height="${h}" rx="${rx}" fill="${f}" stroke="${K}" stroke-width="2.5"/>`, beads = (y, f = '#f2b21c') => rep(9, k => dot(29 + k * 19.6, y, 2.4, f)), HUE = ['#f2b21c', '#fff', '#e97fa0', '#7fc4e0'];
const DOOR = {
  haathi: {draw() {
    const pal = ['#c4231c', '#1f7a4a'], i = 0;
    const ele = (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="2" stroke-linejoin="round"><path d="M-30 40V8Q-30 -14 0 -14H12Q32 -14 33 8Q33 26 40 36L33 40Q24 26 23 18L18 22V40H8V24H-14V40z" fill="${c}"/><path d="M-20 -13H4L8 10H-24z" fill="#f2b21c"/><path d="M10 -10Q22 -8 18 12Q8 10 10 -10z" fill="${c}"/><circle cx="25" cy="0" r="2" fill="${K}"/><path d="M27 16q6 3 9 -2" fill="none" stroke="#fff" stroke-width="3"/><path d="M-30 6q-7 8 -4 18" fill="none"/>${rep(4, i => dot(-17 + i * 6, 4, 1.5, '#c4231c'))}</g>`;
    const cell = r => { const y = 18 + r * 101; return `<rect x="17" y="${y}" width="181" height="92" rx="${r ? 3 : 30}" fill="${pal[r % 2]}" stroke="${K}" stroke-width="2.5"/>` + (r === 1 ? petals(107, y + 46, 12, 24, 7, 14, '#f2b21c') + petals(107, y + 46, 8, 11, 5, 9, '#fff') + dot(107, y + 46, 7, '#c4231c', `stroke="${K}"`) + fig(42, y + 34, '#fff', 0) + fig(172, y + 34, '#fff', 1) : r % 2 === 0 ? fig(40, y + 33, '#f2b21c', 1) + turban(40, y + 33) + ele(108, y + 36, r ? '#e97fa0' : '#fff') + fig(176, y + 33, '#7fc4e0', 0) : rep(4, k => fig(43 + k * 43, y + 33, ['#f2b21c', '#fff', '#e97fa0', '#7fc4e0'][(k + i) % 4], k % 2) + (k % 2 ? turban(43 + k * 43, y + 33) : ''))) + rep(9, k => dot(29 + k * 19.6, y + 84, 2.4, '#f2b21c')); };
    return rep(4, cell);
  }},
  mor: {both: true, draw: () => panel(18, 300, '#c4231c', 60) + rep(26, i => dot(30 + (i * 53) % 158, 40 + (i * 71) % 262, 2, '#f2b21c')) +
    put(104, 196, 1.12, rep(13, i => `<g transform="rotate(${-96 + i * 16})"><ellipse cy="-92" rx="17" ry="34" fill="${i % 2 ? '#1f7a4a' : '#2a9a62'}" stroke="${K}" stroke-width="2"/><ellipse cy="-104" rx="9" ry="13" fill="#f2b21c" stroke="${K}" stroke-width="1.5"/>${dot(0, -104, 5, '#1d4f96')}<path d="M0 -58V-24" stroke="${K}" stroke-width="2"/></g>`) +
      `<g stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M-14 82L-10 52M12 82L8 52" stroke-width="5"/><path d="M-34 34Q-36 60 2 60Q38 56 34 18Q30 -12 28 -34Q28 -54 12 -54Q-4 -52 -2 -34Q2 -12 -12 6Q-30 16 -34 34z" fill="#1d4f96"/><path d="M27 -46L46 -38L28 -34z" fill="#f2b21c"/><path d="M10 -54L2 -74M13 -54V-78M16 -54L24 -74" fill="none"/></g>${dot(2, -76, 4, '#f2b21c')}${dot(13, -80, 4, '#f2b21c')}${dot(25, -76, 4, '#f2b21c')}${dot(15, -42, 5, '#fff')}${dot(16, -42, 2.6, K)}<path d="M-20 34Q0 48 22 28M-14 22Q2 32 22 14" fill="none" stroke="#7fc4e0" stroke-width="3"/>`) + panel(328, 74, '#1f7a4a') + rep(3, k => petals(50 + k * 57, 365, 8, 14, 5, 10, k % 2 ? '#e97fa0' : '#f2b21c') + dot(50 + k * 57, 365, 5, '#c4231c'))},
  suraj: {both: true, draw: () => panel(18, 384, '#1d4f96', 30) + rep(22, i => dot(28 + (i * 47) % 130, 34 + (i * 89) % 350, 2.4, '#fff3d0')) + `<svg x="17" y="18" width="198" height="384" viewBox="17 18 198 384">` +
    put(215, 205, 1.1, rep(20, i => `<path d="M-13 -92L0 ${i % 2 ? -168 : -140}L13 -92z" fill="${i % 2 ? '#f2b21c' : '#e8672a'}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round" transform="rotate(${i * 18})"/>`) + dot(0, 0, 96, '#f2b21c', `stroke="${K}" stroke-width="4"`) + dot(0, 0, 80, '#ffd35a', `stroke="#c4231c" stroke-width="3"`) +
      `<g stroke="${K}" stroke-width="3" stroke-linecap="round"><path d="M-58 -14Q-36 -40 -12 -14Q-36 2 -58 -14z" fill="#fff"/><path d="M-60 -34Q-36 -54 -10 -32" fill="none" stroke-width="5"/><path d="M0 -14V20Q-6 28 -12 22" fill="none"/><path d="M0 34Q-26 20 -44 36Q-56 46 -62 30Q-60 62 -34 56Q-14 54 0 42z" fill="${K}"/><path d="M-14 60Q0 70 14 60" fill="none" stroke="#c4231c" stroke-width="6"/></g>${dot(-34, -15, 8, K)}<path d="M0 -76L-11 -54L0 -44z" fill="#c4231c"/>`) + '</svg>' + [[52, 60], [52, 360]].map(([x, y]) => petals(x, y, 8, 15, 6, 11, '#e97fa0') + dot(x, y, 6, '#f2b21c')).join('')},
  rail: {draw: side => rep(3, r => { const y = 18 + r * 130, engine = r % 2 ? side === 'l' : side === 'r', f = ['#1d4f96', '#1f7a4a', '#c4231c'][r], c = ['#c4231c', '#f2b21c', '#1f7a4a'][r];
    const car = engine ? `<path d="M22 ${y + 88}V${y + 28}H82V${y + 48}H176V${y + 88}z" fill="${K}"/><path d="M27 ${y + 84}V${y + 33}H77V${y + 53}H171V${y + 84}z" fill="${c}"/><path d="M142 ${y + 48}V${y + 22}H164V${y + 48}z" fill="${K}"/><path d="M176 ${y + 88}L194 ${y + 92}H176z" fill="${K}"/><rect x="36" y="${y + 40}" width="32" height="24" fill="#fff3d0" stroke="${K}" stroke-width="2"/>${dot(52, y + 54, 7, '#e9ad55', `stroke="${K}"`)}${[[132, 14, 8], [112, 10, 11], [86, 12, 13]].map(([x, d, q]) => dot(x, y + d, q * .8, '#fff')).join('')}`
      : `<path d="M20 ${y + 88}V${y + 34}Q107 ${y + 20} 196 ${y + 34}V${y + 88}z" fill="${c}" stroke="${K}" stroke-width="2.5"/>${rep(4, k => `<rect x="${29 + k * 41}" y="${y + 42}" width="31" height="28" fill="#fff3d0" stroke="${K}" stroke-width="2"/><svg x="${29 + k * 41}" y="${y + 42}" width="31" height="28">${fig(15, 15, HUE[(k + r) % 4], k % 2)}${k % 2 ? turban(15, 15) : ''}</svg>`)}`;
    const flip = r % 2 ? `transform="translate(215) scale(-1 1)"` : ''; return panel(y, 120, f, r ? 3 : 30) + `<g ${flip}>${car}${rep(4, k => dot(44 + k * 42, y + 92, 11, '#f2b21c', `stroke="${K}" stroke-width="3"`) + dot(44 + k * 42, y + 92, 3, K))}</g><path d="M18 ${y + 105}H197M18 ${y + 111}H197" stroke="${K}" stroke-width="2.5"/>`; })},
  haveli: {draw: side => panel(18, 384, '#e97fa0', 3) + rep(3, r => rep(2, c => { const x = 62 + c * 91, y = 34 + r * 124, k = (r * 2 + c + (side === 'l' ? 0 : 3)) % 6, hole = `M${x - 27} ${y + 88}V${y + 34}Q${x - 24} ${y + 14} ${x} ${y + 6}Q${x + 24} ${y + 14} ${x + 27} ${y + 34}V${y + 88}z`;
    const inside = k === 0 || k === 3 ? [-10, 10].map(d => `<ellipse cx="${x + d}" cy="${y + 52}" rx="8" ry="6.500" fill="#fff"/>` + dot(x + d + 2, y + 52, 3.4, K)).join('') : k === 1 || k === 4 ? fig(x, y + 48, HUE[k % 4], k > 2) + (k > 2 ? turban(x, y + 48) : '') : `<path d="M${x} ${y + 8}V${y + 88}" stroke="${K}" stroke-width="3"/>${[-13, 13].map(d => `<path d="M${x + d - 8} ${y + 38}h16M${x + d - 8} ${y + 50}h16M${x + d - 8} ${y + 62}h16M${x + d - 8} ${y + 74}h16" stroke="#0f4527" stroke-width="3"/>`).join('')}`;
    return `<path d="M${x - 38} ${y + 14}Q${x} ${y - 24} ${x + 38} ${y + 14}z" fill="#c4231c" stroke="${K}" stroke-width="2.5"/>${dot(x, y - 8, 4, '#f2b21c', `stroke="${K}"`)}<path d="${hole}" fill="${k === 2 || k === 5 ? '#1f7a4a' : K}" stroke="#fff3d0" stroke-width="5"/>${inside}<path d="M${x - 37} ${y + 86}H${x + 37}V${y + 104}H${x - 37}z" fill="#f2b21c" stroke="${K}" stroke-width="2.5"/>${rep(5, d => `<path d="M${x - 26 + d * 13} ${y + 87}v16" stroke="${K}" stroke-width="2.5"/>`)}`; }))},
  ped: {both: true, draw: () => panel(18, 384, '#1f7a4a', 60) + `<svg x="17" y="18" width="198" height="384" viewBox="17 18 198 384"><g fill="none" stroke="${K}" stroke-linecap="round"><path d="M215 400Q196 300 206 90" stroke-width="40"/><path d="M204 330Q130 320 66 350M200 250Q130 250 58 236M202 176Q140 160 74 128M206 110Q160 80 130 58" stroke-width="13"/></g><g fill="none" stroke="#a5542a" stroke-linecap="round"><path d="M215 400Q196 300 206 90" stroke-width="33"/><path d="M204 330Q130 320 66 350M200 250Q130 250 58 236M202 176Q140 160 74 128M206 110Q160 80 130 58" stroke-width="7"/></g></svg>` +
    [[60, 350], [92, 332], [126, 318], [158, 334], [52, 232], [88, 250], [122, 236], [156, 262], [70, 124], [100, 152], [132, 146], [160, 178], [126, 54], [150, 84], [176, 74], [40, 290], [44, 176]].map(([x, y], i) => `<path d="M${x - 14} ${y}Q${x} ${y - 24} ${x + 14} ${y}Q${x} ${y + 14} ${x - 14} ${y}z" fill="${['#8cc63f', '#f2b21c', '#c4231c'][i % 3]}" stroke="${K}" stroke-width="2" transform="rotate(${i * 47 % 60 - 30} ${x} ${y})"/>`).join('') +
    [[86, 214, '#e97fa0'], [104, 300, '#7fc4e0'], [112, 116, '#fff'], [60, 84, '#f2b21c']].map(([x, y, f]) => `<g transform="translate(${x} ${y})" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"><path d="M-30 12L-12 -2Q-6 -18 10 -16Q18 -14 18 -6L27 -2L17 2Q12 16 -6 14z" fill="${f}"/><path d="M-8 2Q2 -4 6 6Q-2 12 -8 2z" fill="#c4231c"/></g>${dot(x + 11, y - 8, 2, K)}`).join('')},
};
// Six paintings and five sets of colours make 30 doors, no two alike. Every one hides its own surprise, which bursts out before the inner doors.
const DOORS = Object.keys(DOOR), DYE = [{}, {c4231c: '1d4f96', '1f7a4a': 'c4231c', '1d4f96': '1f7a4a', f2b21c: 'f6c94a'}, {c4231c: '5b2a86', '1f7a4a': '1d4f96', '1d4f96': '2a1657', e97fa0: 'e8672a', f2b21c: 'ffc23d'}, {c4231c: '0f7f83', '1f7a4a': 'b3261e', '1d4f96': '6a1f4e', e97fa0: 'ffd9a8', f2b21c: 'f08a24'}, {c4231c: 'd9531e', '1f7a4a': '7a1530', '1d4f96': '14604a', e97fa0: '7fc4e0', f2b21c: 'f7e2a6'}];
const SURPRISE = [['thing', 'elephant', 'walk'], ['thing', 'peacock', 'jump'], ['thing', 'train', 'run'], ['thing', 'aeroplane', 'fly'], ['hold', 'coin', 'rain', 14], ['thing', 'monkey', 'swing'], ['thing', 'parrot', 'fly', 3], ['thing', 'drum', 'dance'], ['thing', 'horse', 'run'], ['thing', 'boat', 'sail'],
  ['thing', 'cat', 'rise'], ['thing', 'snake', 'sway'], ['thing', 'gift', 'drop'], ['thing', 'cake', 'grow'], ['look', 'queen', 'rise'], ['thing', 'dog', 'run'], ['thing', 'cow', 'walk'], ['thing', 'fish', 'leap', 3], ['hold', 'flower', 'rain', 12], ['hold', 'diya', 'float', 9],
  ['hold', 'letter', 'burst', 9], ['hold', 'umbrella', 'glide'], ['hold', 'bell', 'swing'], ['hold', 'money', 'burst', 8], ['look', 'tea_seller', 'jump'], ['thing', 'sitar', 'dance'], ['mood', 'joy', 'burst', 8], ['mood', 'love', 'float', 10], ['mood', 'lucky', 'spin'], ['thing', 'car', 'drive']];
const ALL = SURPRISE.length, doorOf = (path, i) => ([...path].reduce((a, c) => (a * 31 + c.charCodeAt()) >>> 0, 7) + i) % ALL;
const board = (side, g, back = '#f2b21c') => `<svg viewBox="0 0 215 420" preserveAspectRatio="none" aria-hidden="true"><rect width="215" height="420" fill="${back}"/><rect x="5" y="5" width="205" height="410" fill="none" stroke="${K}" stroke-width="3"/>${g}${dot(side === 'l' ? 203 : 12, 210, 9, '#fff3d0', `stroke="${K}" stroke-width="3"`)}</svg>`;
function leaf(side, c) { const d = DOOR[DOORS[c % 6]], g = d.draw(side), dye = DYE[c % 5]; return board(side, d.both && side === 'r' ? `<g transform="translate(215) scale(-1 1)">${g}</g>` : g).replace(/#([0-9a-f]{6})\b/g, (x, h) => '#' + (dye[h] || h)); }
function pop(c, style) { const [kind, what, how, n = 1] = SURPRISE[c], art = ART[kind](style, what).replace(/background:[^;]*;border-radius:8px/, ''); return `<span class="pop ${how}${n > 1 ? ' many' : ''} ${kind} ${what}" aria-hidden="true">${rep(n, i => `<i style="--i:${i};--n:${n};--x:${i * 37 % 81 - 1};--d:${i * 5 % n}">${art}</i>`)}</span>`; }
// Behind them, a second pair, painted with the people of this very lane, in its own art style.
function inner(side, s) {
  const who = Object.values(s.cast), n = Math.max(2, Math.min(3, Math.ceil(who.length / 2))), h = 384 / n;
  return board(side, rep(n, r => { const k = r * 2 + (side === 'l' ? 0 : 1), p = who[k % who.length], y = 18 + r * h, w = Math.min(174, (h - 14) / .82), z = w * wide;
    return panel(y, h - 8, ['#1f7a4a', '#c4231c', '#1d4f96'][(r + (side === 'l' ? 0 : 1)) % 3], r ? 3 : 30) + rep(2, c => rep(4, q => petals(30 + c * 155, y + 22 + q * (h - 48) / 3, 6, 5, 2.6, 4.500, '#f2b21c', K, .8))) + `<g transform="translate(${107.500 - z / 2} ${y + 4}) scale(${wide} 1)">${ART.teller(s.style, p.look, p.colour).replace('<svg ', `<svg x="0" y="0" width="${w}" height="${h - 13}" preserveAspectRatio="xMidYMax meet" `)}</g>`; }), '#e8672a');
}
const pair = (f, cls = '') => ['l', 'r'].map(x => `<span class="leaf ${x} ${cls}">${f(x)}</span>`).join('');
// A golden door is for catching every lie without once doubting the truth. It stays golden, even when you listen again.
const perfect = (s, n) => !!s.lies.length && s.lies.every(i => n.marks.includes(i) || n.caught.includes(i)) && n.marks.every(i => s.lies.includes(i)), golden = (s, n) => !!n?.done && (n.gold ?? perfect(s, n));
// The little window: a neighbour leans out and says one true line of the gossip.
function peek(s, words) {
  const l = s.lines.find(x => !x.fact || !s.lies.includes(x.fact)) || s.lines[0], n = Math.max(0, s.tellers.indexOf(l.who)), w = button('', () => { const on = w.classList.toggle('on'); w.setAttribute('aria-expanded', on); say.hidden = !on; }, 'peek'), say = el('p', 'hush'); say.hidden = true; say.setAttribute('aria-live', 'polite');
  w.innerHTML = `<span class="hole">${ART.teller(s.style, s.tellers[n], n * 2)}<i class="shut l"></i><i class="shut r"></i></span>`; w.setAttribute('aria-label', t('Khidki mein jhaanko')); w.setAttribute('aria-expanded', false); say.append(el('b', '', name(s.tellers[n]) + ': '), words || l.text); return [w, say];
}
// The logo: an open book that is also a house, with neighbours looking out. The same drawing as library/icon.
const crown = `<svg class="crown" viewBox="22 38 468 422" aria-hidden="true" stroke="#2a0d08" stroke-linejoin="round"><path d="M256 100L420 240H92z" fill="#c4231c" stroke="none"/><path d="M256 226Q170 176 72 240V424Q170 394 256 446Q342 394 440 424V240Q342 176 256 226z" fill="#fdf0cf" stroke-width="18"/><path d="M256 226V446" stroke-width="14"/><path d="M36 236L256 52L476 236L440 280L256 130L72 280z" fill="#f2b21c" stroke-width="18"/>${[[256, 92], [200, 138], [312, 138], [144, 185], [368, 185], [92, 229], [420, 229]].map(([x, y]) => dot(x, y, 11, '#c4231c', 'stroke="none"')).join('')}${[164, 348].map(x => `<path d="M${x - 64} 326Q${x} 242 ${x + 64} 326Q${x} 410 ${x - 64} 326z" fill="#fff" stroke-width="15"/><g class="look">${dot(x, 326, 32, '#2a0d08', 'stroke="none"')}</g>`).join('')}</svg>`;

// ================= the society: one lane for each part of the book =================
const books = new Map();
async function load(path) {
  if (!books.has(path)) { let r = mem.lang === 'hi' ? null : await fetch(`${path}/story_${mem.lang}.json`); const other = r && !r.ok; if (!r?.ok) r = await fetch(path + '/story.json'); if (!r.ok) throw Error(r.status === 404 ? '404' : 'net'); books.set(path, {...await r.json(), other}); }
  return books.get(path);
}
const unit = (b, a, z = a) => t(b.unit === 'page' ? z > a ? 'Page {a} se {b}' : 'Page {n}' : z > a ? 'Hissa {a} se {b}' : 'Hissa {n}', {n: a, a, b: z}), note = (path, i) => mem.notes[`${path}/${i}`];
const logo = () => { const h = el('h1'), a = el('a', 'logo', 'Kitaab Society'); a.href = '#/'; h.append(a); return h; };
const mast = () => { const m = el('div', 'mast'), l = logo(), x = el('span'); x.innerHTML = crown; l.firstChild.prepend(x.firstChild); m.append(l, languages()); return m; };  // the phone's header; a computer has the bar
// The top of a page: its name in the sky, a street below it, and maybe something standing in that street.
function sky(title, text, styles, stand, ...rest) {
  const h = el('header', 'hero page' + (stand?.matches('.gali,.show') ? '' : ' low') + (title.length > 22 ? ' long' : '')), road = el('div', 'street'), top = el('div', 'front'), low = el('div', 'pitch'); road.innerHTML = street(styles); top.append(el('h2', 'line', title)); if (text) top.append(el('p', 'under', text));
  low.append(...rest); h.append(road, mast(), top, ...(stand ? [stand] : []), low); return h;
}
const page = (name, ...x) => { $('home').replaceChildren(...x); $('home').hidden = false; $('lane').hidden = true; document.title = `${name} · Kitaab Society`; scrollTo({top: 0, behavior: 'instant'}); };
const band = (id, title, ...x) => { const s = el('section', 'band'), w = el('div', 'part'); if (id) s.id = id; if (title) w.append(el('h2', '', title)); w.append(...x); s.append(w); return s; };
// On a computer: one bar on top of every page instead of the signboard card. The phone never sees it.
function menu() {
  const nav = el('nav'), here = location.hash, link = (label, hash, cls = '') => { const a = el('a', cls, t(label)); a.href = hash; if (here === hash || hash === '#/kala' && here.startsWith('#/kala/')) a.setAttribute('aria-current', 'page'); return a; }, home = logo(), pic = el('span');
  pic.innerHTML = crown; home.firstChild.prepend(pic.firstChild); nav.setAttribute('aria-label', 'Kitaab Society');
  nav.append(link('Library', '#/library'), link('Kala ki deewar', '#/kala'), link('Kaavad ke darwaze', '#/library/darwaze', 'extra'), link('+ Apni kitaab', '#/nayi', 'btn green'), link('+ Kaam ki baat', '#/roz', 'btn green'));
  if (mem.made.some(m => m.own)) nav.append(link('Mera shelf', '#/mera')); $('bar').replaceChildren(home, nav, languages());
}
// ---------- the shelf: a painted wall with an arched niche (aala) for every book, on a carved plank, under a string of marigolds ----------
const bare = (svg, near) => svg.replace(/background:[^;]*;border-radius:8px/, '').replace(/viewBox="[^"]*"/, x => near ? `viewBox="${near === true ? '-46 -84 92 90' : near}"` : x), HAND = '-22 -34 48 46';
const STYLES = Object.keys(ART.STYLE), sum = x => [...x].reduce((a, c) => (a * 31 + c.charCodeAt()) >>> 0, 7), titleOf = b => pack.books?.[b.book] || b.title;
const FACES = [['thing', 'peacock'], ['look', 'woman'], ['thing', 'elephant'], ['look', 'old_man'], ['thing', 'parrot'], ['look', 'teen_girl'], ['thing', 'boat'], ['look', 'king']];
function cover(b) {  // the jacket is painted in the art style of the book's lane; a book somebody brought gets one of the five
  const n = sum(b.book), style = b.style || STYLES[n % 5] /* a book made before we kept its art: the first five, so its cover never changes */, st = ART.STYLE[style], [kind, what] = b.face || FACES[n % FACES.length], x = el('span', 'cover');
  x.innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${st.air(false, false)}</svg><span class="face ${kind}">${bare(ART[kind](style, what), kind === 'hold' && HAND)}</span><svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">${st.border}</svg>`; const name = el('b', '', titleOf(b)); if (Math.max(...titleOf(b).split(/\s+/).map(w => w.length)) > 7) name.className = 'long'; x.append(name); return x;
}
function niche(inside, label, go, on) { const x = go ? button('', go, 'niche') : el('div', 'niche decor'), a = el('span', 'arch'); a.append(inside); x.append(a, el('small', '', label || '')); if (on) x.setAttribute('aria-current', 'page'); if (!go) x.setAttribute('aria-hidden', 'true'); return x; }
const DECOR = ['pot', 'lamp', 'plant', 'peacock', 'elephant', 'drum'], decor = i => { const p = el('span', 'thing'); p.innerHTML = bare(ART.thing(STYLES[(i + Math.floor(i / 6)) % STYLES.length], DECOR[i % 6]), i % 6 < 3 && '-58 -98 116 102'); return niche(p); };
const special = (html, label, hash, on) => { const p = el('span', 'thing'); p.innerHTML = html; return niche(p, label, () => { location.hash = hash; }, on); };
const writer = b => mem.lang === 'hi' && b.by_hi || b.by;
const bookIn = (b, on, label) => { const x = niche(cover(b), label || t(b.kind === 'skill' ? 'Kaam ki baat' : 'Kahani'), () => { location.hash = '#/' + b.book; }, on); x.title = titleOf(b); return x; };
const rack = (items, label, cls = '') => { const w = el('div', 'rack ' + cls), n = el('nav', 'niches'); n.setAttribute('aria-label', label); n.append(...items); w.append(el('div', 'toran'), n); return w; };
const full = list => { let i = 0; while (list.length % 6) list.push(decor(i++)); return list; };  // no arch stays empty
const loadShelf = async () => { await Promise.race([synced ??= sync(), sleep(1500)]); shelfList ??= await fetch('books/shelf.json').then(r => r.json()).catch(() => []); };
let shelfList;
async function shelf(on) {
  await loadShelf(); const all = [...shelfList, ...mem.made], w = rack([...all.map(b => bookIn(b, b.book === on)), special(bare(ART.thing('madhubani', 'books'), true), t('Poori library'), '#/library')], t('Kitaabein'), 'low');
  requestAnimationFrame(() => { const n = w.querySelector('.niches'), x = n.querySelector('[aria-current]'); if (x) n.scrollLeft = x.offsetLeft - n.clientWidth / 2 + x.offsetWidth / 2; });
  const add = el('div', 'add'), both = el('div', 'near'); add.append(button(t('+ Apni kitaab'), () => location.hash = '#/nayi', on === 'new' ? '' : 'green'), button(t('+ Kaam ki baat'), () => location.hash = '#/roz', on === 'roz' ? '' : 'green')); if (mem.made.some(m => m.own)) add.append(button(t('Mera shelf'), () => location.hash = '#/mera', on === 'mera' ? '' : 'soft')); both.append(w, add); return both;
}
// ---------- the library: every book, every art, every door ----------
// The grand Kaavad: one carved door at a time, and a wall that keeps every surprise you have found, here or in a lane.
const fit = v => { const b = v.getBBox(), side = Math.max(b.width, b.height, 34) * 1.16; v.setAttribute('viewBox', [b.x + b.width / 2 - side / 2, b.y + b.height / 2 - side / 2, side, side].join(' ')); };
const found = c => { if (!mem.doors.includes(c)) { mem.doors.push(c); keep(); } };
const prizeOf = c => bare(ART[SURPRISE[c][0]](STYLES[c % STYLES.length], SURPRISE[c][1])), prizeName = c => { const [kind, what] = SURPRISE[c]; return kind === 'look' ? (mem.lang === 'hi' ? PEOPLE[what].name_hi : name(what)) : mem.lang === 'hi' ? WORDS[kind + 's'][what] : what; };
const spire = `<svg class="spire" viewBox="0 0 400 74" preserveAspectRatio="none" aria-hidden="true"><path d="M4 74V58H40V44H92V30H146Q170 28 200 4Q230 28 254 30H308V44H360V58H396V74z" fill="#f2b21c" stroke="${K}" stroke-width="3"/><path d="M18 74V66H54V52H106V39H150Q176 37 200 17Q224 37 250 39H294V52H346V66H382V74z" fill="#c4231c" stroke="${K}" stroke-width="2"/>${petals(200, 52, 10, 13, 4.5, 8, '#f2b21c')}${dot(200, 52, 6, '#fff3d0', `stroke="${K}"`)}${[[130, 58], [270, 58], [84, 64], [316, 64]].map(([x, y]) => petals(x, y - 1, 8, 4.5, 2, 3.2, '#fff3d0', K, .8) + dot(x, y - 1, 2.4, '#f2b21c')).join('')}</svg>`;
function kaavad(wall) {
  const w = el('div', 'grand' + (wall ? ' walled' : '')), stage = button('', () => open(), 'kstage'), says = el('p', 'found1'), count = el('p', 'tally'), grid = el('div', 'finds'), row = el('div', 'turn'); let c = 0, tick = 0;
  says.setAttribute('aria-live', 'polite'); const top = el('div'); top.innerHTML = spire;
  const tally = () => { const k = mem.doors.length; count.textContent = k >= ALL ? t('Sab {n} surprise mil gaye! Mohalla tumhe salaam karta hai.', {n: ALL}) : t('{k} / {n} surprise mile', {k, n: ALL}); w.classList.toggle('full', k >= ALL); };
  const tile = i => { const x = grid.children[i]; if (!x) return; const got = mem.doors.includes(i); x.className = 'find' + (got ? ' got' : '') + (i === c ? ' now' : ''); x.setAttribute('aria-label', t('Darwaza {n}', {n: i + 1}) + (got ? ': ' + prizeName(i) : '')); if (got !== (x.got ?? null)) { x.got = got; x.innerHTML = got ? prizeOf(i) : pair(s => leaf(s, i), 'out'); if (got && x.isConnected) fit(x.firstChild); } };
  const show = i => { const was = c; c = (i + ALL) % ALL; tick++; const st = ART.STYLE[STYLES[c % STYLES.length]]; stage.className = 'kstage'; stage.innerHTML = `<span class="room"><svg viewBox="0 0 400 300" preserveAspectRatio="none">${st.air(false, false)}</svg><span class="treasure">${prizeOf(c)}</span></span>` + pair(s => leaf(s, c), 'out'); stage.setAttribute('aria-expanded', false); stage.setAttribute('aria-label', `${t('Darwaza {n}', {n: c + 1})}, ${t('Darwaza kholo')}`); says.textContent = t('Darwaza {n}', {n: c + 1}); tile(was); tile(c); };
  const open = async () => { if (stage.classList.contains('wide')) return show(c + 1); const me = ++tick; fit(stage.querySelector('.treasure svg')); stage.querySelector('.leaf').insertAdjacentHTML('beforebegin', pop(c, STYLES[c % STYLES.length])); stage.offsetWidth; stage.classList.add('ajar', 'wide'); stage.setAttribute('aria-expanded', true); await sleep(calm ? 0 : 2500); if (me !== tick) return; stage.classList.add('won'); found(c); tally(); tile(c); says.textContent = t('Mila: {x}', {x: prizeName(c)}); };
  row.append(button('◀', () => show(c - 1), 'soft'), says, button('▶', () => show(c + 1), 'soft')); row.firstChild.setAttribute('aria-label', t('Pichla')); row.lastChild.setAttribute('aria-label', t('Agla darwaza'));
  const frame = el('div', 'kframe'); frame.append(top.firstChild, stage); w.append(frame, row, count); if (wall) { grid.append(...SURPRISE.map((_, i) => button('', () => { show(i); w.scrollIntoView({block: 'nearest'}); }))); w.append(grid); }
  const first = SURPRISE.findIndex((_, i) => !mem.doors.includes(i)); show(Math.max(0, first)); tally(); if (wall) { SURPRISE.forEach((_, i) => tile(i)); requestAnimationFrame(() => grid.querySelectorAll('.got svg').forEach(fit)); } return w;
}
async function library() {
  const me = ++view; await loadShelf(); if (me !== view) return;
  const lib = el('div', 'land library'), part = (title, text, ...x) => band('', title, el('p', '', text), ...x);
  const cast = {a: {look: 'woman', colour: 0}, b: {look: 'old_man', colour: 2}}, shot = {place: 'room', people: [{who: 'a', does: 'talk'}, {who: 'b', does: 'think'}], things: [], mood: 'none'};
  const wall = el('div', 'gallery wall'); wall.append(...STYLES.map(k => {
    const x = el('figure', 'frame'), a = el('a'), pic = el('span', 'canvas'), cap = el('figcaption'), here = shelfList.filter(b => b.style === k); a.href = '#/kala/' + k; pic.innerHTML = ART.scene(k, cast, shot); pic.setAttribute('aria-hidden', 'true'); a.append(pic); a.setAttribute('aria-label', craft(k).name()); const name = el('a', 'name', craft(k).name()); name.href = a.href; cap.append(name, el('span', 'where', craft(k).place()));
    if (here.length) { const p = el('p', 'tags'); p.setAttribute('aria-label', t('Is kala mein')); here.forEach(b => { const l = el('a', '', titleOf(b)); l.href = '#/' + b.book; p.append(l); }); cap.append(p); } x.append(a, cap); return x;
  }));
    const own = [...mem.made.map(b => bookIn(b)), special(bare(ART.thing('madhubani', 'gift'), true), t('+ Apni kitaab'), '#/nayi'), special(bare(ART.hold('kalighat', 'letter'), HAND), t('+ Kaam ki baat'), '#/roz')];
  const mine = part(t('Tumhari kitaabein'), t('Jo kitaabein tumne banayi ya kisi ke link se kholi. Yeh sirf tumhe yahan dikhti hain.'), rack(full(own), t('Tumhari kitaabein')));
  lib.append(sky(t('Library'), t('Har kitaab ek mohalla hai. Koi bhi kitaab uthao.')), ...[recallCard()].filter(Boolean),
    part(t('Kahaniyan'), t('Har kahani ek alag lekhak ki, Bharat ke ek alag kone se.'), rack(full(shelfList.filter(b => b.kind !== 'skill').map(b => bookIn(b, '', writer(b)))), t('Kahaniyan'), 'names')),
    part(t('Kaam ki baatein'), t('Roz ke kaam ki chhoti chhoti kitaabein.'), rack(full(shelfList.filter(b => b.kind === 'skill').map(b => bookIn(b))), t('Kaam ki baatein'))),
    mine,
    part(t('Kala ki deewar'), t('Galiyan in chheh kalaon mein bani hain. Tasveer chhookar jaano ki kala kahan se aayi.'), wall),
    part(t('Kaavad ke darwaze'), t('{n} darwaze, {n} surprise. Chhookar kholo!', {n: ALL}), kaavad(true)));
  if (mem.made.some(m => m.own)) mine.firstChild.append(button(t('Mera shelf'), () => { location.hash = '#/mera'; }, 'soft'));
  page(t('Library'), lib);
}
async function home(path) {
  if (!mem.seen) { mem.seen = true; keep(); }
  const me = ++view; let b;
  try { b = await load(path); } catch (e) { b = null; if (e.message === '404' && mem.made.some(m => m.book === path)) { mem.made = mem.made.filter(m => m.book !== path); keep(); PDF.drop(path); PDF.hold(path); } }  // its owner erased it
  const galis = el('div', 'galis'), near = await shelf(path), streaks = habit(), land = el('div', 'land book'); let top; if (me !== view) return;
  if (b) { mem.last = path; keep(); }
  if (!b) top = sky(t('यह किताब नहीं मिली। शायद link अधूरा है।'));
  else {
    if (path.startsWith('made/') && !mem.made.some(m => m.book === path)) { mem.made.push({book: path, title: b.title, kind: b.kind}); keep(); }
    const c = [], about = [writer({...b, by_hi: shelfList?.find(x => x.book === path)?.by_hi}), t(b.kind === 'skill' ? 'Kaam ki baat' : 'Kahani'), b.scenes.length > 1 && t('{n} galiyan', {n: b.scenes.length})].filter(Boolean).join(' · ');
    if (b.other && !b.made) c.push(el('p', '', t('Yeh kitaab abhi is bhasha mein nahi hai, isliye Hindi mein hai.')));
    if (b.from) c.push(el('p', 'sub', t('Asli kahani {x} mein hai. Uske panne Sarvam AI ne Hindi mein badle, phir humne jaanche.', {x: LANGS[b.from].name})));
    if (b.made && b.made !== mem.lang && LANGS[b.made]) { const x = LANGS[b.made].name; c.push(el('p', '', t('Yeh mohalla {x} mein bana hai.', {x})), button(t('{x} mein suno', {x}), () => smooth(async () => { await speakIn(b.made); await route(); }), 'green')); }
    if (path.startsWith('made/')) { const r = el('div', 'row'); r.append(button(t('Link bhejo'), x => sendLink(x, b.title, location.href), 'soft'), myBook(path) ? eraser(path) : button(t('Shelf se hatao'), () => forget(path), 'soft')); c.push(r); }
    b.scenes.forEach((s, i) => {
      if (s.mohalla && s.mohalla !== b.scenes[i - 1]?.mohalla) { const m = el('div', 'mohalla'); m.append(el('h3', '', s.mohalla)); if (s.mohalla_en && mem.lang !== 'en') m.append(el('p', 't', s.mohalla_en)); galis.append(m); }
      const n = note(path, i), gold = golden(s, n), door = doorOf(path, i), box = el('div', 'kaavad'), d = el('button', 'tier' + (gold ? ' gold' : n?.done ? ' open' : '')); d.type = 'button';
      d.dataset.door = door; d.innerHTML = ART.scene(s.style, s.cast, s.shots[0]) + pair(x => leaf(x, door), 'out');
      d.setAttribute('aria-label', `${s.title}, ${t('Darwaza kholo')}`);
      d.append(el('span', 'tag', n?.done ? t('{n} / {m} jhooth pakde · Phir suno', {n: n.found, m: s.lies.length}) : t('Darwaza kholo')));
      d.onclick = async () => { unlock(); const go = () => { location.hash = `#/${path}/${i}`; }; if (box.classList.contains('going')) return go(); if (!n?.done && !calm) { d.querySelector('.leaf').insertAdjacentHTML('beforebegin', pair(x => inner(x, s), 'in') + pop(door, s.style)); d.offsetWidth; found(door); box.classList.add('going'); d.classList.add('ajar'); await sleep(3100); if (me !== view) return; } go(); };
      const beam = el('div', 'beam'); beam.append(el('b', '', s.title), el('span', '', `${unit(b, ...s.pages)} · ${s.tellers.map(k => name(k, artOf(s))).join(' · ')}`)); const art = button(artLine(s.style), () => { location.hash = '#/kala/' + (CRAFT[s.style] ? s.style : 'madhubani'); }, 'art');
      box.append(d); if (!n?.done) box.append(...peek(s));
      const gali = el('div', 'gali'); gali.append(box, beam); if (b.scenes.length > 1) gali.append(art); else c.unshift(...[s.about && el('p', 'tale', s.about), art].filter(Boolean)); galis.append(gali);
    });
    const m = myBook(path); if (nextFrom(m)) galis.append(more(m));
    const one = b.scenes.length === 1, arts = [...new Set(b.scenes.map(s => s.style))].filter(k => ART.STYLE[k]), jacket = [...shelfList, ...mem.made].find(x => x.book === path);
    top = sky(b.title, about, arts.length ? arts : STYLES, one ? galis.querySelector('.gali') : jacket && cover(jacket), ...c);
  }
  land.append(top); const asks = recallCard(); if (asks) land.append(asks); if (galis.children.length) land.append(band('', '', galis)); const foot = band('', t('Kitaabein'), near); if (streaks) foot.firstChild.prepend(streaks); foot.firstChild.append(button('🎨 ' + t('Hamari kala kahan se aayi'), () => location.hash = '#/kala', 'art')); land.append(foot);
  $('home').replaceChildren(land); $('home').hidden = false; $('lane').hidden = true; document.title = (b ? b.title + ' · ' : '') + 'Kitaab Society'; scrollTo({top: 0, behavior: 'instant'});
}

const forget = path => { mem.made = mem.made.filter(m => m.book !== path); PDF.drop(path); PDF.hold(path); keep(); location.hash = '#/library'; };
// Two taps, and then it is gone from the site too, for everybody.
function eraser(path) {
  let sure = false;
  return button(t('Mita do'), async x => {
    if (!sure) { sure = true; x.textContent = t('Pakka? Sabke liye, hamesha ke liye mitegi'); x.className = ''; setTimeout(() => { sure = false; x.textContent = t('Mita do'); x.className = 'soft'; }, 6000); return; }
    x.disabled = true; try { await post('api/delete', {book: path, key: myBook(path).own}); books.delete(path); forget(path); } catch (bad) { x.disabled = false; x.after(el('div', 'err', bad.message)); }
  }, 'soft');
}
const more = m => { const c = el('div', 'card about'); c.append(el('h2', '', t('Kahani aage badhayein?')), el('p', '', t('Is PDF ke {n} panne baaki hain. Agli galiyan isi kitaab mein judengi.', {n: m.count - m.last})), button(t('Panne {a} se {b} padho', {a: nextFrom(m), b: nextTo(m)}), () => location.hash = '#/aage/' + m.book.slice(5), 'green')); return c; };

// ================= the front gate: the first thing a new visitor sees. Old friends go straight to their books =================
// A tall gate: a train, elephants, a sun across both doors, flowers and people. The rows are cut from the small doors.
function gate(side) {
  const cut = (y, g, from, tall) => `<svg x="17" y="${y}" width="181" height="74" viewBox="17 ${from} 181 ${tall}" preserveAspectRatio="none">${g}</svg>`, h = DOOR.haathi.draw(), sun = `<svg x="17" y="176" width="198" height="296" viewBox="17 18 198 384" preserveAspectRatio="none">${DOOR.suraj.draw()}</svg>`;
  return `<svg viewBox="0 0 215 648" preserveAspectRatio="${side === 'l' ? 'xMax' : 'xMin'}YMid slice" aria-hidden="true"><rect width="215" height="648" fill="#f2b21c"/>${cut(18, DOOR.rail.draw(side), 18, 120)}${cut(97, h, 17, 94)}${side === 'r' ? `<g transform="translate(215) scale(-1 1)">${sun}</g>` : sun}${cut(478, h, 118, 94)}${cut(557, h, 320, 94)}<path d="M${side === 'l' ? 213.5 : 1.5} 0V648" stroke="${K}" stroke-width="3"/>${dot(side === 'l' ? 203 : 12, 516, 9, '#fff3d0', `stroke="${K}" stroke-width="3"`)}</svg>`;
}
let opened = false, hushNow = () => {};
// One street through all six arts: every house, tree, cart and neighbour is drawn by its own art, on one ground line.
function street(arts = STYLES) {
  const raw = svg => svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, ''), at = (x, k, g) => `<g transform="translate(${x} 236) scale(${k})">${g}</g>`, S = ART.STYLE, as = k => arts[STYLES.indexOf(k) % arts.length];
  const home = (k, x, i, z = 1.75) => at(x, z, S[as(k)].own.house(S[as(k)], i)), temple = (k, x) => at(x, 1.65, S[as(k)].own.temple(S[as(k)])), thing = (k, what, x, z = 1) => at(x, z, raw(ART.thing(as(k), what))), who = (k, what, x, turn = 1) => at(x, `${.62 * turn} .62`, raw(ART.look(as(k), what)));
  return `<svg viewBox="0 0 2000 280" aria-hidden="true">${thing('madhubani', 'tree', 60, 1.25)}${home('madhubani', 190, 1)}${temple('madhubani', 350)}${home('kalighat', 510, 3, 1.6)}${thing('kalighat', 'tree', 620, 1.2)}${home('gond', 735, 0)}${thing('gond', 'tree', 875, 1.3)}${temple('cheriyal', 1000)}${home('cheriyal', 1150, 1)}${thing('cheriyal', 'tree', 1270, 1.2)}${home('phad', 1390, 0)}${home('darbari', 1540, 1, 1.6)}${thing('darbari', 'tree', 1650, 1.15)}${temple('darbari', 1770)}${home('madhubani', 1920, 0)}
<rect y="234" width="2000" height="46" fill="#1f7a4a"/><path d="M0 235H2000" stroke="${K}" stroke-width="4"/>${rep(84, i => `<circle cx="${12 + i * 24}" cy="257" r="4.500" fill="#f2b21c"/>`)}
${who('madhubani', 'old_woman', 268)}${thing('madhubani', 'cow', 118, .72)}${thing('kalighat', 'stall', 440, .82)}${who('kalighat', 'man', 556, -1)}${thing('gond', 'peacock', 668, .8)}${who('gond', 'teen_girl', 806)}${who('gond', 'old_man', 930, -1)}${thing('phad', 'cart', 1085, .8)}${who('cheriyal', 'woman', 1212)}${who('phad', 'man', 1312)}${who('phad', 'old_woman', 1352, -1)}${who('darbari', 'queen', 1462)}${thing('darbari', 'elephant', 1610, .9)}${who('darbari', 'man', 1712, -1)}${who('madhubani', 'woman', 1850)}</svg>`;
}
async function landing() {
  const me = ++view; let b; try { b = await load('books/nirmala'); } catch {} if (me !== view) return; if (!b) return home('books/nirmala');
  const s = b.scenes[0], land = el('div', 'land'), top = el('header', 'front'), door = el('div', 'gate' + (opened ? ' ajar' : '')), inside = el('div', 'inside'), seats = el('div', 'seats'), box = el('div', 'card talkbox'), said = el('p', 'said'), row = el('div', 'row');
  const goTo = hash => () => { location.hash = hash; }, bring = el('div'); bring.innerHTML = crown; top.append(bring.firstChild, el('h1', '', 'Kitaab Society'), el('p', 'line', t('Kitaab aapki, gapshap mohalle ki.')), languages());
  await loadShelf(); if (me !== view) return;
  const pitch = el('div', 'pitch'), ways = el('div', 'row'), last = mem.last || mem.seen && 'books/nirmala', mine = [...shelfList, ...mem.made].find(x => x.book === last);
  if (mine) ways.append(button(`${t('Aage padho')}: ${titleOf(mine)}`, goTo('#/' + mine.book), 'green')); ways.append(button(t('+ Apni kitaab'), goTo('#/nayi'), mine ? 'soft' : 'green'), button(t('Poori library'), goTo('#/library'), 'soft'));
  pitch.append(el('p', '', t('Kitaab shuru karna mushkil lagta hai. Gapshap sunna aasaan hai.')), ways); const road = el('div', 'street'); road.innerHTML = street();
  s.tellers.forEach((k, n) => { const x = el('div', 'seat'); x.innerHTML = ART.teller(s.style, k, n * 2); x.querySelector('.mouth').setAttribute('ry', 4); x.append(el('span', '', name(k, artOf(s)))); seats.append(x); });
  inside.innerHTML = `<div class="view">${ART.scene(s.style, s.cast, s.shots[0])}</div>`; said.setAttribute('aria-live', 'polite'); said.textContent = s.lines[0].text;
  const first = button(t('Poori gapshap suno'), goTo('#/books/nirmala/0'), 'green'); row.append(first, button(t('Yeh sab kya hai?'), () => document.getElementById('kya').scrollIntoView(), 'soft')); box.append(said, row); inside.append(seats, box); inside.inert = !opened;
  door.append(inside);
  if (!opened) {
    door.insertAdjacentHTML('beforeend', pop(18, s.style) + pair(gate, 'out')); const [win, bubble] = peek(s, t('Aao aao! Andar badi garam khabar hai.')), go = button(t('Darwaza kholo'), async () => {
      opened = true; unlock(); go.remove(); win.remove(); bubble.remove(); inside.inert = false; door.classList.add('ajar'); first.focus({preventScroll: true}); await sleep(calm ? 0 : 1300);
      for (const l of s.lines.slice(0, 2)) {  // two real lines, in the recorded voice where there is one
        if (me !== view) return; const seat = seats.children[Math.max(0, s.tellers.indexOf(l.who))]; said.textContent = l.text; seat.classList.add('talking');
        const buf = ctx && l.clip ? await clip(`books/nirmala/${l.clip}`) : null; if (me !== view) return; let src; if (buf) { src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination); src.start(); }
        await new Promise(done => { hushNow = () => { try { src?.stop(); } catch {} done(); }; setTimeout(done, 1000 * (buf ? buf.duration + .3 : Math.max(2, l.text.split(/\s+/).length * .42))); }); seat.classList.remove('talking');
      }
      if (me === view) { said.textContent = t('Padosiyon ki kuch baatein jhooth bhi hoti hain. Pakad paoge?'); }
    }, 'knock'); door.append(win, bubble, go);
  }
  const p = (x, cls = '') => el('p', cls, x), box2 = (cls, ...x) => { const d = el('div', cls); d.append(...x); return d; }, draw = (cls, html) => { const d = el('div', cls); d.innerHTML = html; d.setAttribute('aria-hidden', 'true'); return d; };
  // a real page beside what the neighbours make of it
  const l = s.lines.find(x => !x.lie && x.who !== s.lines[0].who) || s.lines[0], f = s.facts.find(x => x.id === l.fact), paper = el('blockquote', 'leafpage'), words = el('p'), at = f ? f.book.text.indexOf(f.book.mark) : -1;
  if (at >= 0) words.append(f.book.text.slice(0, at), el('mark', '', f.book.mark), f.book.text.slice(at + f.book.mark.length)); else words.textContent = s.text[0][1].slice(0, 240);
  words.lang = 'hi'; paper.append(words, el('cite', '', `${titleOf(b.book ? b : {book: 'books/nirmala', title: b.title})}, ${unit(b, f ? f.book.page : s.pages[0])}`));
  const talk2 = box2('gossip', ...[s.lines[0], l].map(x => { const n = Math.max(0, s.tellers.indexOf(x.who)), d = box2('says'), w = el('div'); d.innerHTML = ART.teller(s.style, x.who, n * 2); w.append(el('b', '', name(x.who, artOf(s))), p(x.text)); d.append(w); return d; }));
  const step = (svg, title, text) => { const x = el('li'); x.append(draw('icon', svg), el('h3', '', title), p(text)); return x; }, steps = el('ol', 'steps');
  steps.append(step(bare(ART.thing('kalighat', 'books'), '-44 -62 88 63'), t('1. Kitaab lao'), t('Hamari kitaab chuno, apni PDF lao, ya bijli ke bill ki photo kheencho.')), step(ART.teller('madhubani', 'old_woman', 2) + ART.teller('madhubani', 'woman', 0), t('2. Gapshap suno'), t('Padosi tumhari bhasha mein baat karte hain. Gyarah bhashayein hain.')), step(ART.teller('gond', 'watchman', 1), t('3. Jhooth pakdo'), t('Padosi kabhi kabhi galat bolte hain. Shaq karo, phir asli panne par saboot dekho.')),
    step(ART.pot('cheriyal', {a: {look: 'woman', colour: 0}, b: {look: 'old_man', colour: 1}, c: {look: 'girl', colour: 2}}, HEARD.map((x, i) => [i, x]), true), t('4. Ab tum batao'), t('Ek padosi poochhega ki kya hua. Batao, warna pet gudgud karega. Phir dekho, kahin jhooth to nahi phaila diya.')));
  // six tall walls, one for each art, with two of its own people
  const PAIR = {madhubani: ['woman', 'old_man'], kalighat: ['old_woman', 'man'], gond: ['teen_girl', 'watchman'], cheriyal: ['king', 'queen'], darbari: ['queen', 'king'], phad: ['woman', 'old_man']};
  const panes = box2('panes', ...STYLES.map(k => { const a = el('a', 'pane'), st = ART.STYLE[k]; a.href = '#/kala/' + k; a.append(draw('air', `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">${st.air(false, false)}</svg>`), draw('folk2', PAIR[k].map(x => bare(ART.look(k, ART.has.people[x] ? x : 'woman'))).join('')), box2('plate', el('b', '', craft(k).name()), el('span', '', craft(k).place()))); return a; }));
  const dream = el('ul', 'dream'); [['Sabki library', 'Abhi library mein hamari aur tumhari kitaabein hain. Aage un sab ki bhi, jo apni kitaab baantna chahein.'], ['Aur kalayein', 'Bharat ki aur kalayein, har ek apni jagah aur apni pehchaan ke saath.'], ['Kalakaron ke saath', 'Hum chahte hain ki asli kalakar hamare saath galiyan rangein, apne naam ke saath.']].forEach(([a, x]) => { const li = el('li'); li.append(el('h3', '', t(a)), p(t(x))); dream.append(li); });
  const foot = el('footer', 'foot1'); foot.append(button('🎨 ' + t('Hamari kala kahan se aayi'), goTo('#/kala'), 'art'), p(t('Sarvam ki AI awaazon ke saath, Sarvam Year-End Hackathon ke liye banaya.')), p('Prashant & Harshit'));
  const icon = (html, label, hash) => special(html, t(label), hash), books = rack([...shelfList.slice(0, 3).map(b => bookIn(b)), icon(bare(ART.thing('madhubani', 'gift'), true), '+ Apni kitaab', '#/nayi'), icon(bare(ART.hold('kalighat', 'letter'), HAND), '+ Kaam ki baat', '#/roz'), icon(bare(ART.thing('madhubani', 'books'), true), 'Poori library', '#/library')], t('Kitaabein'));
  const facts = el('ul', 'facts'); facts.append(...[[Object.keys(LANGS).length, t('bhashayein')], [STYLES.length, t('Bharatiya kalayein')], [Object.keys(PEOPLE).length + Object.values(WORDS).reduce((a, x) => a + Object.keys(x).length, 0), t('tasveerein har kala mein')], [ALL, t('chhupe surprise')]].map(([n, x]) => { const li = el('li'); li.append(el('b', '', n), el('span', '', x)); return li; }));
  const hero = el('div', 'hero'); hero.append(road, top, door, pitch);
  land.append(hero,
    band('kya', t('Hum kya bana rahe hain'), p(t('Isliye hum tumhari kitaab ko ek mohalla bana dete hain. Do padosi uski baatein karte hain. Tum suno, beech mein bolo, aur woh jawab dete hain.'), 'big'), box2('demo', paper, talk2), facts),
    band('kaise', t('Kaise chalta hai'), steps),
    band('kala', t('Har gali, ek kala'), p(t('Har gali Bharat ki ek kala se seekhkar bani hai. Kahani sunte sunte tum us kala ko pehchaanne lagte ho.'), 'big'), panes, p(t('Hum har kala ka naam, uski jagah aur uski pehchaan batate hain, aur bharosemand jagah ka link dete hain. Hamari tasveerein code se bani hain. Asli kala kalakaron ke haath mein hai, aur hum chahte hain ki tum unhe jaano.')), button('🎨 ' + t('Hamari kala kahan se aayi'), goTo('#/kala'), 'soft')),
    band('darwaze', t('Kaavad ke darwaze'), p(t('Rajasthan mein Kaavad ek rangeen mandir hai: ek ke baad ek darwaza khulta hai aur kahani aage badhti hai. Hamari har gali aise hi khulti hai.'), 'big'), kaavad(false), button('📚 ' + t('Sab {n} darwaze dekho', {n: ALL}), goTo('#/library/darwaze'), 'soft')),
    band('aage', t('Aage kya banana hai'), p(t('Yeh abhi bana nahi hai. Yeh hamara sapna hai.')), dream),
    band('chalo', t('Ab kahan chalein?'), p(t('Har kitaab ek mohalla hai. Koi bhi kitaab uthao.')), books), foot);
  $('home').replaceChildren(land); $('home').hidden = false; $('lane').hidden = true; document.title = 'Kitaab Society'; scrollTo({top: 0, behavior: 'instant'});
}

// ================= where the art comes from. Every source here was opened and read before it was linked =================
const CRAFT = {
  madhubani: {name: () => t('Madhubani (Mithila) kala'), place: () => t('Mithila, Bihar'), about: () => t('Mithila ki auratein tyohaar aur shaadi par ghar ki deewaron aur farsh par yeh banati aayi hain. Pehchaan: machhli jaisi badi aankhein, nukeeli naak aur gehri rekhayein.'), links: [['India Brand Equity Foundation', 'https://www.ibef.org/experience-india/products/madhubani-paintings']]},
  kalighat: {name: () => t('Kalighat chitrakala'), place: () => t('Kolkata, Paschim Bangal'), about: () => t('Kalighat mandir ke paas patua chitrakar yeh tasveerein jaldi jaldi banakar bechte the. Pehchaan: ek ya do log, aur peechhe khaali jagah.'), links: [['Victoria and Albert Museum', 'https://www.vam.ac.uk/articles/kalighat-painting']]},
  gond: {name: () => t('Gond kala'), place: () => t('Madhya Pradesh'), about: () => t('Pardhan Gond kalakaron ki kala, jise Jangarh Singh Shyam ne duniya tak pahunchaya. Pehchaan: godne jaise baareek bindu aur chhoti lakeerein.'), links: [['Dastkari Haat Samiti, Google Arts & Culture', 'https://artsandculture.google.com/story/qQXB3W6Bvy1rIQ']]},
  cheriyal: {name: () => t('Cheriyal scroll chitrakala'), place: () => t('Cheriyal, Telangana'), about: () => t('Khadi ke lambe kapde par lok kathayein, film ki reel ki tarah ek ke baad ek drishya. Pehchaan: laal zameen aur saaf, chatak rang.'), links: [['Incredible India', 'https://incredibleindia.gov.in/en/telangana/cheriyal-paintings']]},
  darbari: {name: () => t('Mughal aur Awadh ki darbari chitrakala'), place: () => t('Uttar Bharat'), about: () => t('Shahi karkhanon mein Hindustani aur Irani ustaad saath milkar banate the. Baad mein yeh Lucknow aur Faizabad mein bhi phali phooli. Pehchaan: side se dikhta chehra, mehrab aur baareek phool.'), links: [['Victoria and Albert Museum', 'https://www.vam.ac.uk/articles/the-arts-of-the-mughal-empire'], ['Los Angeles County Museum of Art', 'https://collections.lacma.org/object/30039']]},
  phad: {name: () => t('Phad chitrakala'), place: () => t('Shahpura aur Bhilwara, Rajasthan'), about: () => t('Lok devta Pabuji aur Devnarayan ki gaathayein, lambe kapde par. Bhopa raat bhar iske saamne gaakar kahani sunata hai. Pehchaan: narangi chehre, laal kinara aur kahani ka sabse bada paatra beech mein.'), links: [['Impart, MAP Academy', 'https://imp-art.org/articles/phad-painting/']]},
  kaavad: {name: () => t('Kaavad, kahani kehne wala darwaza'), place: () => t('Bassi, Rajasthan'), about: () => t('Lakdi ka rangeen mandir jiske darwaze ek ek karke khulte hain aur kahani aage badhti hai. Usme ek gupt paat bhi hota hai. Hamari galiyon ke darwaze aur gupt panna yahin se aaye.'), links: [['Sahapedia, Royal Rajasthan Foundation', 'https://www.rajasthanroyals.com/foundation/sahapedia/articles/the-evolving-storyline-of-rajasthans-kaavad'], ['Dastkari Haat Samiti, Google Arts & Culture', 'https://artsandculture.google.com/story/vQURJaBq1nucIQ']]},
};
const craft = style => CRAFT[style] || CRAFT.madhubani, artLine = style => `🎨 ${craft(style).name()}, ${craft(style).place()}`;
function sources(c) { const p = el('p', 'src', t('Aur jaano') + ': '); c.links.forEach(([who, url], i) => { const a = el('a', '', who); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(i ? ', ' : '', a); }); return p; }
async function artPage() {
  const me = ++view, near = await shelf(), land = el('div', 'land arts'); if (me !== view) return;
  const cast = {a: {look: 'woman', colour: 0}, b: {look: 'old_man', colour: 2}}, shot = {place: 'room', people: [{who: 'a', does: 'talk'}, {who: 'b', does: 'think'}], things: [], mood: 'none'};
  land.append(sky(t('Hamari kala kahan se aayi'), t('Yeh tasveerein humne code se banayi hain, Bharat ki in paramparaon se seekhkar. Yeh kisi asli chitra ki nakal nahi hain. In kalakaron ko shukriya.')), ...Object.entries(CRAFT).map(([k, x]) => {
    const pic = el('div', 'canvas'), text = el('div', 'craft'); pic.setAttribute('aria-hidden', 'true'); pic.innerHTML = k === 'kaavad' ? `<div class="doors">${leaf('l', 0)}${leaf('r', 0)}</div>` : ART.scene(k, cast, shot);
    text.append(el('h2', '', x.name()), el('p', 'where', x.place()), el('p', '', x.about()), sources(x)); if (ART.STYLE[k]) text.append(button(t('Is kala ki poori duniya dekho'), () => { location.hash = '#/kala/' + k; }, 'green')); return band('kala-' + k, '', pic, text);
  }), band('', t('Kitaabein'), near)); page(t('Hamari kala kahan se aayi'), land);
}

// ---------- the whole world of one art: everything the art library draws in it ----------
// A picture is drawn only when you scroll near it: there are 194 of them. Small things are cropped to their own edges.
const drawer = new IntersectionObserver(all => { for (const {isIntersecting, target: x} of all) if (isIntersecting) { drawer.unobserve(x); x.innerHTML = x.draw(); if (x.crop) fit(x.firstChild); } }, {rootMargin: '500px'});
function artWorld(k) {
  ++view; drawer.disconnect(); const st = ART.STYLE[k], c = craft(k), lib = el('div', 'land world'), hi = mem.lang === 'hi', nav = el('nav', 'jump'); nav.setAttribute('aria-label', c.name());
  const cast = {a: {look: 'woman', colour: 0}, b: {look: 'old_man', colour: 2}}, pic = el('div', 'canvas show'); pic.setAttribute('aria-hidden', 'true');
  pic.innerHTML = ART.scene(k, cast, {place: 'village', people: [{who: 'a', does: 'talk'}, {who: 'b', does: 'wow'}], things: ['peacock'], mood: 'gossip'});
  const hall = (id, title, count, body) => { const p = band(id, title + (count ? ` (${count})` : ''), body); lib.append(p); nav.append(button(title, () => p.scrollIntoView(), 'soft')); };
  const grid = (cls, keys, draw, label, crop) => { const g = el('div', 'cells ' + cls); g.append(...keys.map((x, i) => { const f = el('figure', 'cell'), d = el('div', 'art2'); d.draw = () => draw(x, i); d.crop = crop; d.setAttribute('aria-hidden', 'true'); drawer.observe(d); f.append(d, label(x)); return f; })); return g; };
  const word = kind => x => el('figcaption', '', hi ? WORDS[kind][x] : x.replace(/_/g, ' ')), who = Object.keys(PEOPLE), keys = kind => Object.keys(WORDS[kind]);
  const total = who.length + Object.values(WORDS).reduce((a, x) => a + Object.keys(x).length, 0);
  lib.append(sky(c.name(), c.place(), [k], pic, el('p', 'tale', c.about()), sources(c), el('p', 'sub', t('Is kala se seekhkar humne {n} tasveerein banayi hain. Sab code se bani hain, kisi asli chitra ki nakal nahi.', {n: total}))), nav);
  const look = el('div', 'palette'), dots = el('div', 'dyes'), edge = el('div', 'edge'); dots.setAttribute('aria-hidden', 'true'); edge.setAttribute('aria-hidden', 'true');
  dots.append(...[...new Set([...st.c, ...st.skin, st.gold, st.leaf, st.wood, st.pale, st.ink])].map(x => { const d = el('i'); d.style.background = x; return d; })); edge.innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">${st.air(false, false)}${st.border}</svg>${ART.teller(k, 'woman', 0)}${ART.teller(k, 'man', 2)}`; look.append(edge, dots);
  hall('rang', t('Rang aur kinara'), 0, look);
  hall('log', t('Kirdaar'), who.length, grid('folk', who, x => ART.look(k, x), x => { const f = el('figcaption', '', name(x, k)); if (hi) f.append(el('small', '', PEOPLE[x].persona)); return f; }));
  lib.lastChild.querySelector('h2').after(el('p', '', t('Yeh sab {place} ke log hain. Inke naam aur bolne ka andaaz wahin ka hai.', {place: c.place()})));
  hall('kaam', t('Kya karte hain'), 20, grid('wide', keys('actions'), (x, i) => ART.scene(k, {a: {look: who[(i * 5) % who.length], colour: i}, b: {look: who[(i * 5 + 3) % who.length], colour: i + 2}}, {place: 'room', people: [{who: 'b', does: 'stand'}, {who: 'a', does: x}], things: [], mood: 'none'}), word('actions')));
  hall('jagah', t('Jagahein'), 30, grid('wide', keys('places'), x => ART.scene(k, cast, {place: x, people: [], things: [], mood: 'none'}), word('places')));
  hall('cheez', t('Cheezein'), 60, grid('small', keys('things'), x => ART.thing(k, x), word('things'), true));
  hall('haath', t('Haath mein'), 30, grid('small', keys('holds'), x => ART.hold(k, x), word('holds'), true));
  hall('bhaav', t('Bhaav'), 20, grid('small', keys('moods'), x => ART.mood(k, x), word('moods'), true));
  const more = el('div', 'gallery four'); more.append(...STYLES.filter(x => x !== k).map(x => { const f = el('figure', 'frame'), a = el('a'), p = el('span', 'canvas'); a.href = '#/kala/' + x; p.innerHTML = ART.scene(x, cast, {place: 'room', people: [{who: 'a', does: 'talk'}, {who: 'b', does: 'think'}], things: [], mood: 'none'}); p.setAttribute('aria-hidden', 'true'); a.append(p, el('b', '', craft(x).name())); f.append(a); return f; }));
  hall('aur', t('Aur kalayein'), 0, more); lib.lastChild.firstChild.append(button('📚 ' + t('Poori library'), () => { location.hash = '#/library'; }, 'soft'));
  page(c.name(), lib);
}

// ================= my shelf, and somebody else's =================
// Each of these pages is a sky (what it says, what you can press), then its bands, then the shelf.
async function shelfPage(name, parts, on) {
  const me = ++view, near = await shelf(on), {says, press = [], books, more = []} = await parts(), land = el('div', 'land mine'); if (me !== view) return;
  land.append(sky(name, says, STYLES, null, ...press)); if (books?.length) land.append(band('', '', rack(full(books.map(b => bookIn(b))), name))); if (more.length) land.append(band('', '', ...more)); land.append(band('', t('Kitaabein'), near)); page(name, land);
}
const myShelf = () => shelfPage(t('Mera shelf'), async () => {
  synced = sync(); await synced; const mine = mem.made.filter(m => m.own), tip = el('div', 'card about'); if (!mine.length) return {says: t('Abhi yahan tumhari koi kitaab nahi hai.')};
  const open = lookAt && mine.some(m => !m.paper && m.own === mem.keys[0]);
  tip.append(el('p', '', t('Apne doosre phone ke liye alag link hai. Woh kisi ko mat dena: jiske paas hoga, woh kitaabein mita bhi sakta hai.')), button(t('Mere doosre phone ka link'), x => navigator.clipboard.writeText(address('#/mera/' + mem.keys[0])).then(() => x.textContent = t('Link copy ho gaya'), () => {}), 'soft'));
  return {says: t('Dost ko dekhne wala link bhejo: woh sab sun sakta hai, par naye panne jodna ya mitana nahi. Ghar ke kagaz usme nahi dikhte.'), press: open ? [button(t('Dekhne wala link bhejo'), x => sendLink(x, 'Kitaab Society', address('#/shelf/' + lookAt)), 'green')] : [], books: mine, more: [tip]};
}, 'mera');
const theirShelf = id => shelfPage(t('Dost ka shelf'), async () => {
  try { const r = await fetch('api/shelf/' + id); if (!r.ok) throw 0; const books = (await r.json()).books; return {says: t(books.length ? 'Sab suno. Naye panne jodna aur mitana sirf kitaab laane wale ke haath mein hai.' : 'Is shelf par abhi koi kitaab nahi hai.'), books}; } catch { return {says: t('मोहल्ले से संपर्क टूट गया। फिर से कोशिश करो।')}; }
});
// Opening the private link takes a yes: with somebody else's link, your next books would land on their shelf.
const takeShelf = key => shelfPage(t('Yeh shelf is phone par kholein?'), async () => {
  const row = el('div', 'row'); row.append(button(t('Haan, yeh mera hai'), async () => { mem.keys = mem.made.some(m => m.own) ? [...new Set([...mem.keys, key])] : [key]; keep(); history.replaceState(null, '', '#/mera'); myShelf(); }, 'green'), button(t('Nahi'), () => { history.replaceState(null, '', '#/library'); route(); }, 'soft')); return {says: t('Haan tabhi bolo jab yeh link tumne khud apne doosre phone se bheja ho.'), press: [row]};
});

// ================= bring your own book, or a paper from home =================
// What happened to each page, in words the reader can act on. The first letter is the sign on the page's chip.
const HOW = {text: ['✓', 'Padha gaya'], sarvam: ['✓', 'Sarvam Document AI ne padha'], phone: ['✓', 'Phone ne padha'], weak: ['?', 'Padha, par saaf nahi. Tasveer se mila lo.'], blank: ['–', 'Khaali panna'], none: ['✕', 'Koi shabd nahi mila. Shayad sirf tasveer hai.'], failed: ['✕', 'Yeh panna nahi khula'], look: ['…', 'Abhi padhna baaki hai']};
const READ = ['text', 'sarvam', 'phone', 'weak'];
const WHY = {locked: 'इस PDF पर password है। password हटाकर, या print से नई PDF बनाकर दो।', broken: 'यह PDF टूटी हुई है या अधूरी download हुई है। इसे फिर से download करके आज़माओ।', notpdf: 'यह file असल में PDF नहीं है, चाहे नाम में .pdf हो।', empty: 'यह file खाली है।', big: 'यह file 200 MB से बड़ी है। सिर्फ़ ज़रूरी पन्नों की PDF दो।', photo: 'यह photo नहीं खुली। JPG या PNG में दो।', net: 'पन्ने पढ़ने का औज़ार नहीं आया। internet देखकर फिर से कोशिश करो।', odd: 'यह file पढ़ने में कुछ गड़बड़ हो गई। दूसरी file आज़माओ।'};
const oops = x => WHY[x instanceof PDF.Bad && WHY[x.message] ? x.message : 'odd'];
async function newBook(paper, more) {  // more: the book on my shelf that these pages continue
  const me = ++view, tab = more ? more.book : paper ? 'roz' : 'new'; await checkServer(); const near = await shelf(tab), head = more ? `${more.title}: ${t('agle panne')}` : t(paper ? 'Roz ki zindagi se seekho' : 'Apni kitaab laao'); if (me !== view) return;
  const box = el('div', 'desk'), land = el('div', 'land make'), says = paper ? t('Bijli ka bill, warranty card, kiraye ya loan ke kagaz, koi notice: photo kheecho ya PDF do. Padosi uspar gapshap karenge, aur tum aisa har kagaz samajhna seekhoge.') : more ? t('Nayi galiyan isi kitaab ke ant mein judengi.') : t('PDF do aur 20 se 30 panne chuno. Mohalle, galiyan aur padosi khud ban jayenge.');
  land.append(sky(head, mem.job ? '' : says), band('', '', box), band('', t('Kitaabein'), near)); page(head, land);
  if (mem.job) return watch(box, me);
  const f = el('form', 'card'), least = paper ? server.paper : server.least;
  f.innerHTML = `<div>${paper ? `<p class="sub tip">${t('Photo lene se pehle naam, pata aur account number ungli ya kagaz se dhak do.')}</p>` : ''}
<label class="btn green">${paper ? t('Photo ya PDF chuno') : t('PDF ya .txt file chuno')}<input type="file" ${paper ? 'accept="image/*,.pdf,application/pdf" multiple' : 'accept=".pdf,application/pdf,.txt,text/plain"'} class="file"></label></div>
<div id="pdf" hidden><div id="range"><h3>${t('Kaunse panne?')}</h3><div class="row"><label>${t('Is panne se')}<input name="from" type="number" inputmode="numeric" min="1"></label><label>${t('Is panne tak')}<input name="to" type="number" inputmode="numeric" min="1"></label></div><p class="sub" id="picked"></p></div><div class="ends"><div></div><div></div></div>
<div id="report" hidden><b id="sum" role="status"></b><div class="chips"></div><ul class="bad"></ul><p class="sub">${t('Kisi panne par dabao: asli tasveer aur padhe gaye shabd saath dikhenge.')}</p><p class="sub tip" id="sure" hidden>${t('Tasveer se padhe ank galat ho sakte hain. Rakam aur tareekh asli panne se mila lo.')}</p><button type="button" class="soft" id="retry" hidden>${t('Chhoote panne phir se padho')}</button></div></div>
<label id="paste">${paper ? t('Ya kagaz ki likhai yahan daalo') : t('Kitaab ka hissa')}<textarea name="text" placeholder="${t('Yahan paste karo')}"></textarea></label>
<label>${paper ? t('Yeh kaunsa kagaz hai?') : t('Kitaab ka naam')}<input name="title" maxlength="80" required autocomplete="off" ${paper ? `placeholder="${t('Jaise: bijli ka bill')}"` : ''}></label>
<fieldset ${paper ? 'hidden' : ''}><legend>${t('Yeh kya hai?')}</legend><label><input type="radio" name="kind" value="story" ${paper ? '' : 'checked'}>${t('Kahani')}</label><label><input type="radio" name="kind" value="skill" ${paper ? 'checked' : ''}>${t('Kaam ki baat, kuch seekhna hai')}</label></fieldset>
<label><input type="checkbox" name="allowed" required>${paper ? t('Yeh kagaz mera hai, ya mujhe ise yahan daalne ki ijaazat hai') : t('Yeh likhai meri hai, ya mujhe ise yahan daalne ki ijaazat hai')}</label>
<p class="sub" style="margin:0">${t('Yeh hissa Sarvam AI ko bheja jaata hai aur is website par rakha jaata hai. Jiske paas link hoga, wahi khol payega.')} ${t('Photo jaise panne padhne ke liye Sarvam ko jaate hain. Saboot wali tasveerein sirf isi phone par rehti hain.')}</p>
<p id="count" class="sub" style="margin:0" role="status"></p><div class="err" role="alert" hidden></div><div><button class="green" id="go"></button></div>`;
  const q = s => f.querySelector(s), err = q('.err'), go = q('#go'), say = x => { err.textContent = x && t(x); err.hidden = !x; }, tell = x => q('#count').textContent = x;
  let into = more ? mem.lang : '', pdf = null, looks = 0, busy = false, given = '', source = null;
  if (more) { for (const e of [f.title, f.allowed]) e.closest('label').hidden = true; q('fieldset').hidden = q('#paste').hidden = true; f.title.value = more.title; f.allowed.checked = true; f.kind.value = more.kind; }
  const range = () => { const a = +f.from.value, b = +f.to.value; return a >= (more ? nextFrom(more) : 1) && b >= a && b <= pdf.last && b - a < PDF.MOST ? [a, b] : null; };
  const chosen = () => { const r = range(); return r ? Array.from({length: r[1] - r[0] + 1}, (_, i) => r[0] + i) : []; }, how = n => pdf.how[n - 1], left = () => chosen().filter(n => how(n) === 'look');
  const text = () => !pdf ? f.text.value.trim() : range() ? PDF.pick(pdf.pages, ...range()) : '', count = () => PDF.words(text().replace(/\[page \d+\]/g, '')).length;
  // Says exactly what is missing. Nothing to say means the book can be made.
  function problem() {
    if (pdf && !range()) { const a = +f.from.value, b = +f.to.value; return b - a >= PDF.MOST ? t('Ek baar mein {n} panne tak. Tumne {k} chune.', {n: PDF.MOST, k: b - a + 1}) : t('Is PDF mein 1 se {n} tak panne hain. Dono ank dekho.', {n: pdf.last}) + (more ? ' ' + t('Panna {n} tak gapshap ban chuki hai.', {n: more.last}) : ''); }
    if (pdf && !chosen().some(n => READ.includes(how(n)))) return t(chosen().every(n => how(n) === 'blank') ? 'Chune hue saare panne khaali hain. Doosre panne chuno.' : 'In panno se ek bhi shabd nahi padha gaya. Saaf scan ya doosre panne aazmao.');
    const n = count(); return n < least ? t('Sirf {n} shabd mile, kam se kam {a} chahiye.', {n, a: least}) + (pdf ? ' ' + t(paper ? 'Kagaz ka doosra hissa bhi jodo, ya paas se saaf photo lo.' : 'Aur panne chuno.') : '') : n > server.words ? t('{n} shabd hain, zyada se zyada {b} chal sakte hain. Kam panne chuno.', {n, b: server.words}) : '';
  }
  function report() {
    const r = pdf ? chosen() : [], open = left().length; q('#report').hidden = !r.length; go.textContent = t(pdf && open ? 'Panne padho' : 'Mohalla basao');
    if (!pdf) return tell(t('{n} shabd ({a} se {b} chahiye)', {n: count(), a: least, b: server.words}));
    tell(''); if (!r.length) return;
    const ok = r.filter(n => READ.includes(how(n))).length;
    q('#sum').textContent = open === r.length ? t(paper ? 'Pehle photo padhni hogi.' : 'Yeh panne photo jaise hain, pehle inhe padhna hoga.') : t('{m} mein se {k} panne padhe gaye ({p}%). {n} shabd mile.', {m: r.length, k: ok, p: Math.round(100 * ok / r.length), n: count()});
    q('.chips').replaceChildren(...r.map(n => { const [sign, why] = HOW[how(n)], b = button(`${n} ${sign}`, () => sheet(n), 'chip ' + how(n)); b.title = t(why); b.ariaLabel = `${t('Page {n}', {n})}: ${t(why)}`; return b; }));
    const bad = new Map(['weak', 'blank', 'none', 'failed'].map(h => [h, r.filter(n => how(n) === h)]).filter(([, l]) => l.length)); q('.bad').replaceChildren(...[...bad].map(([h, list]) => el('li', '', `${t('Page {n}', {n: list.join(', ')})}: ${t(HOW[h][1])}`)));
    q('#sure').hidden = !r.some(n => ['sarvam', 'phone', 'weak'].includes(how(n)));  // neither reader says when it guessed a number
    q('#retry').hidden = busy || !r.some(n => ['failed', 'none', 'weak'].includes(how(n)));
  }
  async function sheet(n) { // the picture of a page beside the words we got from it
    $('bookT').textContent = t('Page {n}', {n}); $('bookS').textContent = t(HOW[how(n)][1]); $('bookF').hidden = true; $('prevP').hidden = $('nextP').hidden = true; const me = ++looking;
    $('page').textContent = pdf.pages[n - 1] || '—'; $('page').lang = ''; $('shot').replaceChildren(); $('book').showModal(); $('book').scrollTop = 0;
    const c = await PDF.draw(n, 1000).catch(() => null); if (c && me === looking) $('shot').replaceChildren(c);
  }
  async function peek() {  // small pictures of the first and last page you picked, so you know it is the right part
    const now = ++looks, r = range(); q('#picked').textContent = t('{n} panne chune. 20 se 30 sabse achhe, 30 se zyada nahi.', {n: chosen().length});
    report(); await sleep(250); if (now !== looks || !r) return;
    for (const k of [0, 1]) { const c = k && r[0] === r[1] ? null : await PDF.draw(r[k], 320).catch(() => null); if (now !== looks) return; q('.ends').children[k].replaceChildren(...(c ? [c, el('small', '', t('Page {n}', {n: r[k]}))] : [])); }
  }
  const all = () => [...f.elements], hold = x => { busy = x; all().forEach(y => y.disabled = x); go.disabled ||= !server.books; };
  async function readPages() {
    let lock; hold(true); say('');
    try {
      lock = await navigator.wakeLock?.request('screen').catch(() => null);
      const ask = live ? pic => post(`api/read?lang=${mem.lang}`, pic, 'image/jpeg') : null, n = left().length;
      if (!live) q('#sum').textContent = t('Phone khud padhega, lagbhag {m} minute. Page khula rakhna.', {m: Math.max(1, Math.ceil(n / 10))});
      await PDF.look(pdf, left(), mem.lang, (n, m) => { if (me === view) tell(t('Panne padhe ja rahe hain... {n} / {m}', {n, m})); }, () => me === view, ask);
    } catch (bad) { if (me === view) say(oops(bad)); } finally { lock?.release(); hold(false); if (me === view) { tell(''); report(); } }
    if (me === view && err.hidden && !left().length) say(problem());
  }
  q('#retry').onclick = () => { for (const n of chosen()) if (['failed', 'none', 'weak'].includes(how(n))) pdf.how[n - 1] = 'look'; readPages(); };
  f.oninput = e => { if (server.books) say(''); if (pdf && /from|to/.test(e.target.name)) peek(); else if (e.target.name === 'text') report(); };
  if (!more) {  // first of all: the language of this mohalla. It is made only in that one
    const ask = el('div', 'card about'), wall = el('div', 'wall'), said = el('div', 'said'), now = el('b'), all = Object.keys(LANGS);
    const pick = k => { into = k; now.textContent = `${t('Mohalle ki bhasha')}: ${LANGS[k].name}`; wall.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', all[i] === k)); smooth(() => { ask.classList.add('done'); f.hidden = false; }).then(() => f.querySelector('.file').focus({preventScroll: true})); };
    wall.append(...all.map((k, i) => petal(k, i, pick))); said.append(now, button(t('Bhasha badlo'), () => smooth(() => { ask.classList.remove('done'); f.hidden = true; }).then(() => wall.children[all.indexOf(into)].focus()), 'soft'));
    ask.append(el('h2', '', t('Mohalla kis bhasha mein basaayein?')), el('p', '', t('Gapshap, awaazein aur jawab isi bhasha mein banenge. Kitaab kisi aur bhasha mein ho, tab bhi chalega.')), wall, said); f.hidden = true; box.append(ask);
  }
  box.append(f); report();
  const take = async files => {
    const x = files[0]; if (!x) return; say(''); source = null; go.disabled = true; pdf = null; looks++;
    try {
      const isPdf = x => !!more || /\.pdf$/i.test(x.name) || x.type === 'application/pdf';
      if (files.some(isPdf) || paper) {
        if (files.length > 1 && files.some(isPdf)) throw Error('एक बार में एक PDF, या कई photo।');
        const opening = t(isPdf(x) ? 'PDF khul rahi hai...' : 'Photo khul rahi hai...'); tell(opening); const r = isPdf(x) ? await PDF.read(x, (a, b) => tell(`${opening} ${a} / ${b}`)) : await PDF.photos(files); if (me !== view) return;
        if (more && r.count !== more.count) throw Error('यह वही PDF नहीं लगती। जिससे यह किताब बनी थी, वही PDF चुनो।');
        if (isPdf(x)) source = x; pdf = r; const some = r.how.includes('text'), a = some ? PDF.begin(r.pages) + 1 : 1; f.from.value = more ? nextFrom(more) : a; f.to.value = more ? Math.min(pdf.last, nextTo(more)) : Math.min(pdf.last, a + (some ? 24 : 19)); f.from.max = f.to.max = pdf.last; if (more) f.from.min = nextFrom(more); q('#range').hidden = !isPdf(x) || pdf.last === 1;
        if (!paper && !more && (!f.title.value || f.title.value === given)) f.title.value = given = r.title || x.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').slice(0, 80); peek();
      } else if (!/\.txt$/i.test(x.name) && !/^text\//.test(x.type)) throw Error('यहाँ सिर्फ़ PDF या .txt चलती है। Word file को पहले PDF बनाओ।');
      else if (!x.size) throw new PDF.Bad('empty');
      else if (x.size > 800000) say('यह file बहुत बड़ी है। एक या दो अध्याय दो।');
      else { f.text.value = await x.text(); if (!f.title.value) f.title.value = x.name.replace(/\.txt$/i, ''); }
    } catch (bad) { pdf = null; tell(''); say(bad.constructor === Error && /[\u0900-\u097f]/.test(bad.message) ? bad.message : oops(bad)); }
    q('#pdf').hidden = !pdf; q('#paste').hidden = !!pdf || !!more; go.disabled = !server.books; if (!pdf && err.hidden) report();
  };
  q('.file').onchange = e => { const files = [...e.target.files]; e.target.value = ''; take(files); };
  if (more) { tell(t('PDF khul rahi hai...')); const file = await PDF.held(more.book); if (me !== view) return; if (file) await take([file]); else { tell(''); say(t('Wahi PDF phir se chuno. Woh sirf us phone par rehti hai jisne kitaab banayi.')); } }
  if (!server.books) { go.disabled = true; say('अभी नई किताब नहीं बन सकती: credits कम हैं या server बंद है। शेल्फ़ वाली किताबें सुन सकते हो।'); }
  f.onsubmit = async e => {
    e.preventDefault(); if (pdf && range() && left().length) return readPages();
    const no = problem(); if (no) return say(no);
    const d = {title: f.title.value, kind: f.kind.value, allowed: f.allowed.checked, lang: into, paper: !!paper, text: text(), key: more?.own || myKey(), more: more?.book, pdf: source && !paper ? {last: +f.to.value, count: pdf.count} : null}, keepers = pdf ? chosen().filter(n => READ.includes(how(n))) : []; hold(true); say('');
    try { mem.job = {...await post('api/books', d), title: d.title, kind: d.kind, paper: !!paper, own: d.key, lang: d.lang, more: more?.book, pages: keepers, ...d.pdf}; keep(); const home = more?.book || 'made/' + mem.job.id; PDF.save(home, keepers); if (d.pdf) PDF.hold(home, d.pdf.count > d.pdf.last ? source : null); box.replaceChildren(); watch(box, me); } catch (x) { hold(false); say(x.message); }
  };
}
// Who is at work on a step, and how far a lane is by then.
const CREW = {'गलियाँ बाँटी जा रही हैं': ['Producer', 0], 'किताब पढ़ी जा रही है': ['Director', .1], 'हर बात का सबूत ढूँढा जा रहा है': ['Fact checker', .35], 'गपशप लिखी जा रही है': ['Director', .45], 'गवाह बोली परख रहा है': ['Gawah', .65], 'झूठ और सच की आख़िरी जाँच': ['Fact checker', .75], 'तस्वीरें बन रही हैं': ['Director', .85], 'गली तैयार': ['', 1], 'यह गली नहीं बनी': ['', 1]};
async function watch(box, me) {
  const c = el('div', 'card about'), bar = el('div', 'bar'), fill = el('i'), step = el('p'), duo = el('div'), list = el('ul', 'crew'); step.setAttribute('aria-live', 'polite'); bar.append(fill);
  box.classList.add('busy'); document.querySelector('.make .under')?.remove(); duo.innerHTML = ART.scene('darbari', {a: {look: 'librarian', colour: 0}, b: {look: 'teacher', colour: 2}}, {place: 'library', people: [{who: 'a', does: 'read'}, {who: 'b', does: 'think'}], things: [], mood: 'idea'});
  c.append(el('h2', '', mem.job.title), step, list, bar, el('p', 't', t('This takes a few minutes. You can close the page and come back.'))); box.append(duo, c);
  for (let miss = 0; me === view;) {
    let j; try { const r = await fetch('api/jobs/' + mem.job.id); j = r.status === 404 ? {state: 'failed', why: 'server बंद हो गया था, किताब पूरी नहीं हुई।'} : await r.json(); miss = 0; } catch { if (++miss > 20) j = {state: 'failed', why: 'server से संपर्क नहीं हो पा रहा।'}; }
    if (me !== view) return;
    if (j?.state === 'ready') { if (mem.job.lang && mem.job.lang !== mem.lang) await speakIn(mem.job.lang); const {title, kind, paper, own, last = 0, count = 0} = mem.job, m = {book: j.book, title, kind, paper, own, last, count}; mem.made = mem.made.some(x => x.book === m.book) ? mem.made.map(x => x.book === m.book ? {...x, ...m} : x) : [...mem.made, m]; books.delete(j.book); mem.job = null; keep(); location.hash = '#/' + j.book; return; }
    if (j?.state === 'failed') { const {paper, more, id, pages} = mem.job; if (more) PDF.drop(more, pages); else { PDF.drop('made/' + id); PDF.hold('made/' + id); } mem.job = null; keep(); step.textContent = t(j.why); bar.hidden = true; c.append(button(t('Phir se koshish karo'), () => newBook(paper, more && myBook(more)))); return; }
    if (j) {
      const lanes = j.lanes || [], sum = lanes.reduce((n, l) => n + (CREW[l.step]?.[1] || 0), 0);
      step.textContent = t(j.step === 'गली तैयार' ? 'गपशप लिखी जा रही है' : j.step) + '...'; step.hidden = lanes.length && !!CREW[j.step];
      list.replaceChildren(...lanes.map(l => { const r = el('li'), w = CREW[l.step]?.[0]; r.append(el('b', '', l.tellers.map(k => name(k, l.style)).join(' + ')), el('span', l.step === 'गली तैयार' ? 'yes' : '', l.step ? (w ? t(w) + ': ' : '') + t(l.step) : '...')); return r; }));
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
function picture(shot) { if (shown === shot) return; shown = shot; const d = el('div', 'shot'); d.innerHTML = ART.scene(scene.style, scene.cast, shot); $('pic').querySelectorAll('.shot').forEach((o, i, a) => i < a.length - 1 ? o.remove() : setTimeout(() => o.remove(), 600)); const front = $('pic').querySelector('.leaf,.pop,#start'); front ? front.before(d) : $('pic').append(d); }  // moving the doors themselves would snap them open
const fact = id => scene.facts.find(f => f.id === id), save = () => { st.found = scene.lies.filter(i => st.marks.includes(i) || st.caught.includes(i)).length; mem.notes[`${path}/${idx}`] = st; keep(); };
const add = (k, v) => { if (v != null && !st[k].includes(v)) st[k].push(v); save(); };

// Who sits left and right of the picture. A seat without a person stays empty.
function sit(...who) { ['a', 'b'].forEach((s, n) => { const k = who[n]; $(s).className = 'sit' + (k ? '' : ' away'); $(s).innerHTML = k ? ART.teller(scene.style, k, n * 2) : ''; if (k) $(s).append(el('span', '', nb(k))); }); }

async function lane(p, i) {
  if (!mem.seen) { mem.seen = true; keep(); }
  const me = ++view; run++; let b; try { b = await load(p); } catch {} if (me !== view) return; if (!b?.scenes[i]) return void (location.hash = '#/');
  path = p; story = b; idx = i; scene = b.scenes[i]; shown = null; st = {marks: [], caught: [], fell: [], pages: [], ...note(p, i)}; checkServer().then(() => { if (me === view) voices(0); });
  $('laneT').textContent = scene.title; $('laneS').textContent = `${titleOf({book: path, title: b.title})}, ${unit(b, ...scene.pages)}`; document.title = `${scene.title} · Kitaab Society`;
  sit(...scene.tellers);
  $('pic').className = ''; $('pic').innerHTML = pair(x => inner(x, scene), 'in') + (ctx ? '' : pop(doorOf(p, i), scene.style) + pair(x => leaf(x, doorOf(p, i)), 'out')); picture(scene.shots[0]);
  $('home').hidden = true; $('lane').hidden = false; $('pause').hidden = true; $('me').hidden = true; $('wait').hidden = true;
  show(scene.tellers.map(nb).join(' · '), scene.about, ''); buttons([]); scrollTo({top: 0, behavior: 'instant'});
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
  const me = ++run; paused = false; cut = null; talk = []; told = new Set(); hands = false; turns = 0; st = {marks: [], caught: [], fell: [], pages: st.pages, done: st.done, gold: st.gold, found: 0, tell: null};
  $('start')?.remove(); $('pic').querySelector('.belly')?.remove(); sit(...scene.tellers); $('pause').hidden = false; $('pause').textContent = t('Ruko'); $('pic').offsetWidth; $('pic').classList.add('open'); shown = null; picture(scene.shots[scene.lines[0].shot]);
  show(scene.title, t('दरवाज़ा खुल रहा है...'), 'The doors are opening...'); buttons([]); await rest(calm ? 200 : $('pic').querySelector('.out') ? 4200 : 1300, me); $('pic').querySelectorAll('.pop,.out').forEach(x => x.remove());
  const L = scene.lines, end = L.length - 2; let stray = false, gone = new Set(); // gone: news you already got live. stray: a recorded line that answers one we skipped
  for (let i = 0; i < L.length; i++) {
    if (me !== run) return; const l = L[i], next = L[i + 1];
    if (l.fact) stray = gone.has(l.fact); if (stray && i < end) continue; stray = false;
    voices(i + 2); if (i === end) visitor(); const wait = voices(i); if (wait) await Promise.race([wait, sleep(6000)]); if (me !== run) return;
    if (ctx && next?.clip) clip(`${path}/${next.clip}`);
    if (await line(l, me) === false) return;
    const wants = cut, stop = i === scene.pauses[0]; cut = null;
    if (wants || turns < MOST && (l.asks?.length || live && scene.pauses.includes(i))) { const how = await conversation(i, me, wants, stop && live && scene.invite); if (how === 'end') break; if (how) { stray = true; gone = new Set(told); } } // you changed the talk, so go on from the next untold news
  }
  if (me !== run) return;
  if (scene.practice) await practice(me); else if (live) await tell(me); if (me !== run) return;
  $('pause').hidden = true; show(t('Gossip khatam'), t('तुम्हें किसकी बात सही लगी?'), 'Whose word would you trust?');
  buttons([...scene.tellers.map(k => [nb(k), () => diary(k), 'green']), [t('Pata nahi'), () => diary(), 'soft']]);
}
// Any line, recorded or live: picture, words, voice, and a place in the memory of this talk.
async function line(l, me, closing) {
  if (l.fact) told.add(l.fact); owe(l.fact); talk.push({who: l.who, text: l.text});
  const shot = l.shot ?? scene.lines.find(x => x.fact && x.fact === l.fact)?.shot; if (shot != null) picture(scene.shots[shot]);
  show(nb(l.who), l.text, l.en); closing ? buttons([]) : lineButtons(l); await speak(l.who, l, me); await rest(200, me); return me === run;
}

// ================= you join in. Once you speak, the talk follows you. Stay quiet and the gossip carries on by itself =================
const MOST = 7; // so many times you can speak before they take the gossip back. With all the news told they close the talk even sooner
let mic = null, hands = false, told = new Set(), turns = 0;
const micOff = () => { mic?.getTracks().forEach(t => t.stop()); mic = null; };
async function conversation(i, me, first, invite) { // true if anything was said live, 'end' if they closed the talk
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
      if (r === 'end') return 'end'; spoke ||= r === 'live' || r === 'back'; if (!r || r === 'back') break; if (cut) { first = cut; cut = null; }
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

// Gives 'live' after a live answer, 'end' when they closed the talk, 'back' when they go on by themselves, true if you may try again, and false when the gossip should carry on.
async function answer(pick, i, me) {
  buttons([]);
  if (pick.say) { // no live talk: a saved question with a recorded answer
    mine(pick.say); add('caught', pick.catches); add('fell', pick.falls);
    show(nb(pick.who), pick.think.text, pick.think.en); await speak(pick.who, pick.think, me, true);
    if (pick.text && me === run) { show(nb(pick.who), pick.text, pick.text_en); await speak(pick.who, pick, me); talk.push({who: 'user', text: pick.say}, {who: pick.who, text: pick.text}); }
    await rest(400, me); return live;
  }
  const who = talk.findLast(t => t.who !== 'user')?.who || scene.tellers[0], th = scene.think?.[who] || {text: 'हम्म...', en: 'Hmm...'}; let ready = false;
  const job = (async () => {
    const text = pick.text || (await post('api/hear?lang=' + mem.lang, pick.sound, pick.sound.type)).text; if (!text) return {why: 'कुछ सुनाई नहीं दिया। फिर से बोलो।'}; if (me !== run) return {};
    mine(text); add('fell', pick.falls); const short = text.split(/\s+/).length < 5;
    if (short && /^(आगे|बस सुन|जारी|aage|continue)/i.test(text)) return {end: true};
    if (short && /(किताब|पेज|page|kitaab).*(खोल|दिखा|khol|dikha|open)/i.test(text)) { openFact(fact(scene.lines[i].fact) || scene.facts[0]); return {again: true}; }
    return {said: text, ...await post('api/reply', {book: path, lang: mem.lang, scene: idx, talk: talk.slice(-20), told: [...told], text, last: turns + 1 >= MOST})};
  })().catch(e => ({why: e.message})).finally(() => ready = true);
  // Most answers come within two seconds. Only a slow one gets the spoken "hmm", and that stops when the answer is ready.
  $(seat(who)).classList.add('think'); show(nb(who), '...', '');
  for (let t = 0; t < 3200 && !ready && me === run; t += 50) await sleep(50);
  if (!ready && me === run) { show(nb(who), th.text, th.en); await speak(who, th, me, true, () => ready); $(seat(who)).classList.add('think'); }
  const r = await job; $(seat(who)).classList.remove('think'); if (me !== run) return false;
  if (r.why) { await trouble(r.why, me); return live; } if (r.again) return true; if (!r.lines) return false;
  r.caught.forEach(x => add('caught', x)); talk.push({who: 'user', text: r.said}); turns++; if (r.close) { hands = false; if (r.end) visitor(); }
  for (const l of r.lines) { if (await line(l, me, r.close) === false) return false; if (cut && !r.close) break; }
  if (r.close) cut = null; return r.end ? 'end' : r.close ? 'back' : 'live';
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
  buttons([[t('Bol diya'), () => stop('send'), 'mic rec'], [t('Likho'), () => stop('type'), 'green'], ...(long ? [] : [[t('Bas sunna hai'), () => stop('quiet'), 'soft']])]);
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
      let text = pick.text; if (pick.mic) { const s = (await record(me, false, true).finally(micOff))?.sound; if (!s) continue; show(nb(first), '...', ''); $(seat(first)).classList.add('think'); text = (await post('api/hear?lang=' + mem.lang, s, s.type)).text; if (!text) throw Error('कुछ सुनाई नहीं दिया। फिर से बोलो।'); }
      mine(text); $(seat(first)).classList.add('think'); const r = await post('api/practice', {book: path, lang: mem.lang, scene: idx, text}); $(seat(first)).classList.remove('think'); if (me !== run) return;
      st.done3 = r.done; save(); show(nb(r.who), r.text, r.en); await speak(r.who, r, me); await rest(900, me);
    } catch (e) { $(seat(first)).classList.remove('think'); await trouble(e.name === 'NotAllowedError' || e.name === 'NotFoundError' ? 'mic नहीं खुला। लिखकर दिखाओ।' : e.message, me); }
  }
}

// ================= you become the gossip: your stomach cannot hold it, so you must tell somebody =================
const canTell = () => live && !scene.practice;
const visitor = () => canTell() ? scene.came ??= post('api/visit', {book: path, lang: mem.lang, scene: idx}).catch(() => { delete scene.came; return null; }) : null;
// Six small scenes for the pot on the front page.
const HEARD = [['a', 'b', 'room', 'fight'], ['b', 'c', 'market', 'fear'], ['c', 'a', 'river', 'sad'], ['a', 'c', 'kitchen', 'secret'], ['b', 'a', 'street', 'joy'], ['c', 'b', 'festival', 'love']].map(([one, two, place, mood]) => ({place, mood, people: [{who: one, does: 'talk'}, {who: two, does: 'think'}]}));
// Your stomach is a painted clay pot: every piece of news you heard is a small scene on it. ids: what is still inside.
function belly(ids) {
  const b = el('div', 'belly'); b.setAttribute('aria-hidden', 'true');
  b.innerHTML = ART.pot(scene.style, scene.cast, ids.map(id => [id, scene.shots[scene.lines.find(x => x.fact === id)?.shot ?? 0]]));
  b.append(el('span', 'whose', t('Tumhara pet'))); $('pic').querySelector('.belly')?.remove(); $('pic').append(b); return b;
}
// The longer you keep quiet, the more it cracks. Telling closes the cracks again.
const cracks = (b, n) => { b.dataset.k = n; [1, 2, 3].forEach(i => b.classList.toggle('c' + i, n >= i)); };
// A stomach that growls, and the small pop of a secret getting out. Made in code, no sound files.
function noise(growl) {
  if (!ctx || ctx.state !== 'running') return; const now = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), secs = growl ? 1.3 : .16;
  o.type = growl ? 'sawtooth' : 'sine'; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = growl ? 210 : 2000;
  if (growl) for (let i = 0; i <= 13; i++) o.frequency.linearRampToValueAtTime(48 + 34 * Math.random(), now + i / 10); else { o.frequency.setValueAtTime(260, now); o.frequency.exponentialRampToValueAtTime(900, now + secs); }
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(growl ? .32 : .16, now + .04);
  if (growl) for (let i = 1; i < 12; i++) g.gain.linearRampToValueAtTime(i % 2 ? .08 : .32, now + i / 10);
  g.gain.linearRampToValueAtTime(0, now + secs); o.connect(f).connect(g).connect(ctx.destination); o.start(); o.stop(now + secs);
}
const SKY = [[70, 84, -8, -.86], [322, 72, -22, .8], [128, 42, -14, -.7], [254, 44, -4, .72], [52, 152, -4, -.62], [344, 140, -30, .62], [352, 214, -10, .56], [48, 214, -10, -.56]]; // where each bird stays: x, y, turn, size
async function letOut(b, ids, all, me) {
  const inside = () => b.querySelectorAll('.gup:not(.out)').length;
  for (const id of ids) {
    const i = b.querySelector(`.gup[data-id="${id}"]:not(.out)`); if (!i) continue; if (me !== run) return;
    const n = b.querySelectorAll('.gup.out').length, [x, y, turn, size] = SKY[n % 8], g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    i.classList.add('out'); noise(false); cracks(b, Math.max(0, (+b.dataset.k || 0) - 1));
    g.setAttribute('class', 'bird'); g.style.cssText = `--x:${x}px;--y:${y}px;--x0:${i.dataset.x}px;--y0:${i.dataset.y}px;--t:${turn}deg;--s:${size};--a:${Math.abs(size)}`; g.innerHTML = ART.bird(scene.style, n); b.querySelector('.sky').append(g); await rest(calm ? 60 : 520, me);
  }
  if (!inside()) { cracks(b, 0); b.classList.add('light'); }
}
// Gives true if you told something. What you passed on, true or false, stays a secret until the diary.
async function tell(me) {
  const heard = scene.facts.filter(f => told.has(f.id) || said(scene, f.id)).map(f => f.id), coming = visitor(); if (!heard.length || !coming) return false;
  const b = belly(heard), growl = () => { if (me !== run) return clearInterval(rumble); if (!stopped() && b.classList.contains('sore')) { noise(true); cracks(b, Math.min(3, (+b.dataset.k || 0) + 1)); } }, rumble = setInterval(growl, 5200); b.classList.add('sore');
  const choose = list => new Promise(d => { const alive = setInterval(() => { if (me !== run) { clearInterval(alive); d(null); } }, 200), go = x => { clearInterval(alive); d(x); }; buttons(list(go)); });
  try {
    sit(); show(t('Pet mein gudgud!'), t('Itni gapshap sun li ki tumhara pet bhara hua matka ban gaya. Kisi ko batao, warna phat jayega!'), ''); growl();
    if (!await choose(go => [[t('Kisi ko batao'), () => go(true), 'green'], [t('Pet dard manzoor hai'), () => go(null), 'soft']]) || me !== run) return false;
    const v = await Promise.race([coming, sleep(9000)]); if (me !== run) return false; if (!v) { await trouble('आवाज़ बीच में कट गई। फिर से बोलो।', me); return false; }
    sit(v.who); show(nb(v.who), v.text, v.en); buttons([]); await speak(v.who, v, me); const words = []; let ask = v;
    st.tell = {who: v.who, heard, told: [], passed: []}; save();
    while (me === run) {
      cut = null; show(nb(v.who), ask.text, ask.en); b.classList.add('sore');
      const write = go => { buttons([[t('Bas, itna hi'), () => go(null), 'soft']]); $('type').hidden = false; $('typed').value = ''; $('typed').maxLength = 900; $('typed').focus(); $('type').onsubmit = e => { e.preventDefault(); const x = $('typed').value.trim(); if (x) go({text: x}); }; };
      let pick = await choose(go => [[t('Bolkar batao'), () => go({mic: true}), 'green mic'], [t('Likhkar batao'), () => write(go), 'green'], [t('Bas, itna hi'), () => go(null), 'soft']]);
      $('typed').maxLength = 300; if (!pick || me !== run) break; buttons([]);
      try {
        let text = pick.text; b.classList.remove('sore');
        if (pick.mic) { let s = await record(me, false, true).finally(micOff); if (me !== run) break; if (!s) continue;
          if (s === 'type') { show(nb(v.who), ask.text, ask.en); pick = await choose(go => { setTimeout(() => write(go)); return []; }); $('typed').maxLength = 300; if (!pick || me !== run) break; buttons([]); text = pick.text; } else { s = s.sound; show(nb(v.who), '...', ''); $('a').classList.add('think'); text = (await post('api/hear?lang=' + mem.lang, s, s.type)).text; if (me !== run) break; if (!text) throw Error('कुछ सुनाई नहीं दिया। फिर से बोलो।'); } }
        mine(text); show(nb(v.who), '...', ''); $('a').classList.add('think');
        const r = await post('api/tell', {book: path, lang: mem.lang, scene: idx, heard, said: [...words, text]}); $('a').classList.remove('think'); if (me !== run) break;
        st.tell.passed = [...new Set([...st.tell.passed.filter(x => !r.told.includes(x)), ...r.passed])]; st.tell.told = [...new Set([...st.tell.told, ...r.told])].filter(x => !st.tell.passed.includes(x)); save();
        await letOut(b, [...r.told, ...r.passed], heard.length, me); show(nb(r.who), r.text, r.en); await speak(r.who, r, me); await rest(500, me); $('me').hidden = true;
        if (!r.more) break; words.push(text, r.text); ask = r;
      } catch (e) { $('a').classList.remove('think'); $('me').hidden = true; await trouble(e.name === 'NotAllowedError' || e.name === 'NotFoundError' ? 'mic नहीं खुला। लिखकर दिखाओ।' : e.message, me); }
    }
    if (me !== run) return false; $('me').hidden = true; const out = st.tell.told.length + st.tell.passed.length, left = heard.length - out; if (!out) return false;
    b.classList.remove('sore'); if (left <= heard.length / 2) { cracks(b, 0); b.classList.add('light'); }
    show(t(left <= heard.length / 2 ? 'Aah! Pet halka ho gaya.' : 'Thodi gapshap abhi bhi pet mein hai.'), t('Ab diary mein dekho, tumne sach bataya ya jhooth.'), ''); await rest(2600, me); return true;
  } finally { clearInterval(rumble); if (me === run) { sit(...scene.tellers); $('me').hidden = true; } }
}

// ================= before you go: nobody leaves with a lie that the diary has not put right =================
// Kept on the phone until it is shown, so it also waits for someone who closed the whole page. The diary clears it.
function owe(id) {
  const f = scene.lies.includes(id) && !st.done && fact(id); if (!f) return; const from = `${path}/${idx}`;
  if (mem.owed?.from !== from) mem.owed = {from, title: scene.title, lies: []};
  if (!mem.owed.lies.some(x => x.id === id)) mem.owed.lies.push({id, heard: f.rumour, heard_en: f.rumour_en || '', truth: f.fact, truth_en: f.fact_en || ''}); keep();
}
function beforeYouGo(here) {
  const o = mem.owed; if (!o || o.from === here) return; delete mem.owed; keep();  // cleared first: it is never shown twice
  $('byeS').textContent = `${o.title} · ${t('Is gali mein kya jhooth tha, aur sach kya hai:')}`;
  $('byeN').replaceChildren(...o.lies.map(x => { const n = el('div', 'note lie'), d = el('div'); d.append(el('p', 'heard', x.heard), el('div', 't', x.heard_en), el('p', '', x.truth), el('div', 't', x.truth_en)); n.append(el('span', 'stamp', t('Jhooth')), d); return n; }));
  $('bye').showModal(); $('bye').scrollTop = 0;
}

// ================= do you remember? A day after a lane, a neighbour asks what was true =================
// Right: asked again after 3 days, then after 7, then never. Wrong: asked again the next day. Everything stays on this phone and costs nothing.
const GAPS = [3, 7], ASK = 5, said = (s, id) => s.lines.find(l => l.fact === id)?.who, mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const due = () => Object.entries(mem.recall ||= {}).filter(([, r]) => r.due <= dayOf()).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([k]) => k);
let fresh = [];  // the lane whose diary was just opened, for whoever wants to try at once
function learn() {
  const ids = scene.facts.filter(f => said(scene, f.id)); mem.recall ||= {};
  for (const f of ids) mem.recall[`${path}/${idx}/${f.id}`] ||= {due: dayOf(-1), step: 0, mark: f.book.mark.slice(0, 40)};
  const lies = mix(ids.filter(f => scene.lies.includes(f.id))), rest = mix(ids.filter(f => !scene.lies.includes(f.id))); fresh = mix([...lies, ...rest].slice(0, ASK)).map(f => `${path}/${idx}/${f.id}`); keep();
}
function graded(key, right) {  // only a question whose day has come moves on: right after the diary everybody remembers
  const r = mem.recall[key]; if (!r || r.due > dayOf()) return;
  if (!right) { r.step = 0; r.due = dayOf(-1); } else if (r.step >= GAPS.length) r.due = '9999'; else { r.due = dayOf(-GAPS[r.step]); r.step++; } keep();
}
function recallCard() {
  const n = Math.min(ASK, due().length); if (!n) return null; const c = el('div', 'card recall'), words = el('div');
  words.append(el('h2', '', t('Yaad hai?')), el('p', '', t('Padosi aaj {n} sawaal poochhenge. Ek minute lagega.', {n}))); c.append(words, button(t('Shuru karo'), () => { location.hash = '#/yaad'; }, 'green')); return c;
}
async function recall(now) {
  const me = ++view, list = []; await loadShelf();
  for (const key of now && fresh.length ? fresh : due()) {
    const [, p, i, id] = key.match(/^(.+)\/(\d+)\/(\d+)$/), b = await load(p).catch(e => e), s = b?.scenes?.[i], f = s?.facts.find(x => x.id === +id); if (me !== view) return;
    if (!f || !said(s, +id) || f.book.mark.slice(0, 40) !== mem.recall[key]?.mark) { if (b?.scenes || b?.message === '404') { delete mem.recall[key]; keep(); } continue; }  // the book was made anew, or is gone
    list.push({key, b, s, f, lie: s.lies.includes(f.id), who: said(s, f.id), p}); if (list.length === ASK) break;
  }
  const land = el('div', 'land'), box = el('div', 'card quiz'), stand = el('div', 'band'); box.setAttribute('aria-live', 'polite'); stand.append(box); land.append(stand); let k = 0;
  const put = (...x) => { box.replaceChildren(...x); const h = box.querySelector('h2'); h.tabIndex = -1; h.focus({preventScroll: true}); }, row = (...x) => { const d = el('div', 'row'); d.append(...x); return d; };
  const books = button(t('Kitaabein'), () => { location.hash = '#/library'; }, 'green');
  const ask = n => {
    const {b, s, f, lie, who, p, key} = list[n], face = el('div', 'asker'), art = artOf(s); face.innerHTML = ART.teller(s.style, who, s.tellers.indexOf(who) * 2); face.setAttribute('aria-hidden', 'true');
    const top = el('p', 'sub', `${titleOf({book: p, title: b.title})} · ${n + 1} / ${list.length}`), line = el('p', 'line', `“${lie ? f.rumour : f.fact}”`), en = el('p', 't', (lie ? f.rumour_en : f.fact_en) || '');
    const tell = pick => {
      const right = pick === (lie ? 'lie' : 'true'); if (right) k++; graded(key, right); const page = el('blockquote', 'leafpage', f.book.mark); page.lang = 'hi';
      const out = [face, top, el('h2', right ? 'right' : 'wrong', t(right ? 'Sahi yaad raha!' : lie ? 'Yeh jhooth tha.' : 'Yeh sach tha.')), line, en]; if (lie) { line.classList.add('heard'); out.push(el('p', 'line', f.fact), el('p', 't', f.fact_en || '')); }
      put(...out, el('p', 'sub', `${t('Kitaab mein likha hai')} (${unit(b, f.book.page)}):`), page, row(button(t(n + 1 < list.length ? 'Agla sawaal' : 'Dekho kitna yaad raha'), () => n + 1 < list.length ? ask(n + 1) : end(), 'green')));
    };
    put(face, top, el('h2', '', t('Yaad hai, {who} ne kya kaha tha?', {who: name(who, art)})), line, en, row(button(t('Sach tha'), () => tell('true'), 'green'), button(t('Jhooth tha'), () => tell('lie')), button(t('Yaad nahi'), () => tell(''), 'soft')));
  };
  const end = () => put(el('p', 'big', `${k} / ${list.length}`), el('h2', '', t('{m} mein se {k} baatein yaad rahi.', {k, m: list.length})), el('p', '', t(now ? 'Yeh sab kal phir poochhenge.' : k < list.length ? 'Jo bhool gaye, woh kal phir poochhenge.' : 'Aaj ke sawaal ho gaye. Kal phir aana.')), row(books));
  if (list.length) ask(0); else put(el('h2', '', t('Yaad hai?')), el('p', '', t('Aaj ke sawaal ho gaye. Kal phir aana.')), row(books));
  page(t('Yaad hai?'), land);
}

// ================= the real page, and the secret diary =================
let at = 0, looking = 0;
function openPage(k, hit) {
  const [num, text] = scene.text[k]; at = k; add('pages', num); $('bookT').textContent = unit(story, num); $('bookS').textContent = [titleOf({book: path, title: story.title}), story.by].filter(Boolean).join(', ') + (story.from ? '. ' + t('Asli kahani {x} mein hai. Uske panne Sarvam AI ne Hindi mein badle, phir humne jaanche.', {x: LANGS[story.from].name}) : mem.lang === 'hi' ? '' : '. ' + t('Yeh asli panna hai, kitaab ki apni bhasha mein.'));
  $('page').lang = /[\u0900-\u097f]/.test(text) ? 'hi' : ''; $('bookF').hidden = true;
  const i = hit ? text.indexOf(hit) : -1; if (i < 0) $('page').textContent = text; else $('page').replaceChildren(text.slice(0, i), el('mark', '', hit), text.slice(i + hit.length));
  $('prevP').disabled = k === 0; $('nextP').disabled = k === scene.text.length - 1; $('prevP').hidden = $('nextP').hidden = false; $('shot').replaceChildren();
  if (!$('book').open) $('book').showModal(); $('book').scrollTop = 0; $('page').querySelector('mark')?.scrollIntoView({block: 'center'}); proof(num, hit);
}
// The picture of the page itself, with the words marked, when this phone made the book from a PDF or a photo.
let shotUrl = null;
async function proof(num, hit) {
  const me = ++looking, p = path.startsWith('made/') ? await PDF.page(path, num) : null; if (!p || me !== looking || !$('book').open) return;
  const img = new Image(), sheet = el('div', 'sheet'), marks = hit ? PDF.find(p.lines, hit) : []; if (shotUrl) URL.revokeObjectURL(shotUrl); img.src = shotUrl = URL.createObjectURL(p.pic); img.alt = unit(story, num); await img.decode().catch(() => {}); if (me !== looking) return;
  sheet.append(img, ...marks.map(([x, y, w, h]) => { const m = el('i'); m.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`; return m; }));
  $('shot').replaceChildren(sheet, el('p', 'sub', t(marks.length ? 'Yeh rahi asli tasveer. Saboot par nishaan laga hai.' : 'Yeh rahi asli tasveer. Neeche wahi likhai hai.'))); $('book').scrollTop = 0; sheet.querySelector('i')?.scrollIntoView({block: 'center'});
}
const openFact = f => { openPage(Math.max(0, scene.text.findIndex(([n]) => n === f.book.page)), f.book.mark); if (story.lang) { $('bookF').textContent = f.fact; $('bookF').hidden = false; } }; // the page stays in the book's language, so say in yours what it proves
function diary(trust) {
  st.gold = !!st.gold || perfect(scene, st); st.done = true; delete mem.owed; save(); readToday(); learn(); $('now').hidden = !fresh.length; const lies = scene.facts.filter(f => scene.lies.includes(f.id)), liars = new Set(lies.map(f => scene.lines.find(l => l.fact === f.id)?.who));
  const count = () => [t('Jhooth the {n}, tumne pakde {k}.', {n: lies.length, k: st.found}), trust && t(liars.has(trust) ? '{who} par bharosa? Jhooth unhi ki baaton mein tha!' : '{who} par bharosa sahi tha.', {who: nb(trust)}), st.pages.length ? t('Tumne asli kitaab ke panne khole: {n}.', {n: st.pages.length}) : t('Ab asli panna kholkar dekho.')].filter(Boolean).join(' ');
  $('score').textContent = count(); const T = st.tell && st.tell.told.length + st.tell.passed.length ? st.tell : null;
  $('share').textContent = t('Score bhejo');
  $('share').onclick = async () => { const d = {title: 'Kitaab Society', text: t('Kitaab Society mein maine {k} / {n} jhooth pakde. Tum kitne pakdoge?', {k: st.found, n: lies.length}) + (streak() > 1 ? ' 🔥 ' + t('Silsila: {n} din', {n: streak()}) : ''), url: location.href}; try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(`${d.text} ${d.url}`); $('share').textContent = t('Score copy ho gaya'); } } catch {} };
  $('notes').replaceChildren(...[...scene.facts].sort((a, b) => scene.lies.includes(b.id) - scene.lies.includes(a.id) || a.book.page - b.book.page).map(f => {
    const lie = scene.lies.includes(f.id), n = el('div', 'note' + (lie ? ' lie' : '')), d = el('div'), sus = st.marks.includes(f.id), hi = (c, x) => { const p = el('p', c, x); p.lang = $('say').lang; return p; };
    if (lie) d.append(hi('heard', f.rumour), el('div', 't', f.rumour_en || ''));
    d.append(hi('', f.fact), el('div', 't', f.fact_en || ''));
    const you = lie ? (st.caught.includes(f.id) ? 'Tumne seedha bata diya!' : sus ? 'Tumhara shaq sahi tha!' : st.fell.includes(f.id) ? 'Tumne bhi maan liya tha.' : 'Yeh nikal gaya.') : sus ? 'Tumhe shaq tha, par yeh sach nikla.' : ''; if (you) d.append(el('div', 'you', t(you)));
    if (T?.passed.includes(f.id)) { n.classList.add('spread'); d.append(el('div', 'you oops', '📣 ' + t('Yeh jhooth tumne aage bata diya!'))); } else if (T?.told.includes(f.id)) d.append(el('div', 'you', '🗣 ' + t('Tumne yeh sach sahi bataya.')));
    d.append(button(t(lie ? 'Sach jaanna hai? {page} padho' : '{page} padho', {page: unit(story, f.book.page)}), () => { openFact(f); $('score').textContent = count(); }, lie ? '' : 'soft')); n.append(el('span', 'stamp', t(lie ? 'Jhooth' : 'Sach')), d); return n;
  }));
  if (scene.lies.length) $('notes').prepend(el('p', 'prize' + (st.gold ? ' won' : ''), t(st.gold ? 'Sone ka darwaza mil gaya! Ab yeh gali sone ki hai.' : 'Har jhooth pakdo aur sach par shaq mat karo, to darwaza sone ka ho jayega.')));
  if (T) { const c = el('div', 'tellings'); c.append(el('b', '', t('{who} ko tumne {n} mein se {k} baatein batayi.', {who: nb(T.who), n: T.heard.length, k: T.told.length + T.passed.length})), el('p', T.passed.length ? 'oops' : '', T.passed.length ? t('Tumhare muh se phaile jhooth: {n}', {n: T.passed.length}) : t('Tumne ek bhi jhooth aage nahi phailaya!'))); $('notes').prepend(c); }
  else if (canTell()) { const c = el('div', 'tellings'); c.append(el('b', '', t('Pet abhi bhi gudgud kar raha hai!')), button(t('Kisi ko batao'), async () => { $('diary').close(); const me = ++run; hushNow(); paused = false; cut = null; told = new Set(); $('pause').hidden = false; await tell(me); if (me === run) { $('pause').hidden = true; diary(trust); } }, 'green')); $('notes').prepend(c); }
  const art = el('div', 'note plain'), about = el('div'); about.append(el('p', '', artLine(scene.style)), el('p', 'sub', craft(scene.style).about()), sources(craft(scene.style))); art.append(about); $('notes').append(art);
  $('whole').hidden = !/^https:\/\//.test(story.link || ''); if (!$('whole').hidden) $('whole').href = story.link;
  $('diary').showModal(); $('diary').scrollTop = 0; show(scene.title, t('गली शांत है। अभी के लिए।'), 'The lane is quiet. For now.'); buttons([[t('Diary kholo'), () => $('diary').showModal(), 'green'], [t('Phir se suno'), play, 'soft'], ...(idx === story.scenes.length - 1 && nextFrom(myBook(path)) ? [[t('Agle panne'), () => location.hash = '#/aage/' + path.slice(5), 'green']] : [])]);
}

// ================= buttons that are always there, and the address bar =================
const leave = () => { location.hash = '#/' + path; };
$('back').onclick = leave; $('out').onclick = () => { $('diary').close(); leave(); }; $('again').onclick = () => { $('diary').close(); play(); };
$('langX').onclick = () => smooth(() => $('langs').close()); $('langs').onclick = e => { if (e.target === $('langs')) smooth(() => $('langs').close()); };
$('now').onclick = () => { $('diary').close(); location.hash = '#/yaad/abhi'; }; $('byeX').onclick = () => $('bye').close(); $('bookX').onclick = () => $('book').close(); $('prevP').onclick = () => openPage(at - 1); $('nextP').onclick = () => openPage(at + 1);
$('pause').onclick = () => { paused = !paused; $('pause').textContent = t(paused ? 'Chalo' : 'Ruko'); };
addEventListener('keydown', e => {  // on a keyboard, in a lane: Space stops and starts the gossip, Esc goes back to the book
  if ($('lane').hidden || document.querySelector('dialog[open]') || e.target.closest('input,textarea') || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') leave(); else if (e.key === ' ' && !e.target.closest('button,a') && !$('pause').hidden) { e.preventDefault(); $('pause').click(); }
});
const captions = () => { document.body.classList.toggle('no-en', !mem.en || mem.lang === 'en'); $('enBtn').setAttribute('aria-pressed', mem.en); $('enBtn').hidden = mem.lang === 'en'; };
$('enBtn').onclick = () => { mem.en = !mem.en; keep(); captions(); };
function route() {
  menu();
  run++; hushNow(); document.querySelectorAll('dialog[open]').forEach(d => d.close());
  const m = location.hash.match(/^#\/(books\/[a-z0-9-]+|made\/[\w-]{16})(?:\/(\d{1,2}))?$/), go = location.hash.match(/^#\/(aage|shelf|mera|kala)(?:\/([\w-]{4,64}))?$/); beforeYouGo(m?.[2] ? `${m[1]}/${+m[2]}` : '');
  if (/^(#\/?|#\/shuru)?$/.test(location.hash)) return landing();
  else if (/^#\/yaad(\/abhi)?$/.test(location.hash)) return recall(location.hash.endsWith('abhi'));
  else if (go?.[1] === 'kala' && ART.STYLE[go[2]]) return artWorld(go[2]);
  else if (go?.[1] === 'kala') return artPage().then(() => go[2] && document.getElementById('kala-' + go[2])?.scrollIntoView({block: 'start'}));
  else if (go) { const [, where, id] = go, m = where === 'aage' && myBook('made/' + id); if (where === 'mera') return id ? takeShelf(id) : myShelf(); if (where === 'shelf' && id) return theirShelf(id); return nextFrom(m) ? newBook(false, m) : home(id ? 'made/' + id : 'books/nirmala'); }
  else if (/^#\/library(\/darwaze)?$/.test(location.hash)) return library().then(() => location.hash.endsWith('darwaze') && document.querySelector('.grand')?.closest('.band').scrollIntoView());
  else if (location.hash === '#/nayi') return newBook(); else if (location.hash === '#/roz') return newBook(true); return m && m[2] ? lane(m[1], +m[2]) : home(m ? m[1] : 'books/nirmala');
}
const invited = location.hash.match(/^#\/judge\/([\w-]{8,64})$/); if (invited) { mem.judge = invited[1]; keep(); history.replaceState(null, '', '#/'); }
addEventListener('hashchange', route); checkServer(); speakIn(mem.lang || (navigator.languages || []).map(l => l.slice(0, 2)).map(l => l === 'or' ? 'od' : l).find(l => l !== 'en' && LANGS[l]) || 'hi').then(route);
