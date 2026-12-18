// Cards: your own Instagram of the most frequent nouns and verbs in Russian, English and Thai (plus Sumerian and Akkadian signs, numbers and short words).
// You pick the language you know (base) and the deck you study (target). A post is a photo and the deck word;
// a tap opens the translation, transcription, example and voice. The heart means "I know it" and fades after 30 days.
// Data: CONCEPTS (data.js), EXAMPLES (examples.js), PHOTOS (photos.js); built by tools/.

const LANGS = ['ru', 'en', 'th'];                // languages you know (base)
const ANCIENT = ['sux', 'akk'];                  // dead languages: decks only (target); their cards carry c.L and the word in c.a
const TARGETS = [...LANGS, ...ANCIENT];
const CODE = { ru: 'RU', en: 'EN', th: 'TH', sux: 'SUX', akk: 'AKK' };
const FIELD = { ru: 'r', en: 'e', th: 't', sux: 'a', akk: 'a' };   // concept field holding the word of each language
const KINDS = { ancient: ['a', 'g', 'w', 'm', 's'], th: ['a', 'n', 'v', 'p', 'c', 'd', 'l'], other: ['a', 'n', 'v', 'p', 'c', 'd'] };
const kindsOf = target => ANCIENT.includes(target) ? KINDS.ancient : target === 'th' ? KINDS.th : KINDS.other;
const baseWord = c => c[FIELD[state.base]] || c.e;   // the ancient cards have no Thai: English then
const DECK_SIZE = 1000;
const NO_RANK = 1e9;      // words missing from a frequency list go to the end of the deck
const STORAGE_KEY = 'cards';

const TEXT = {
  ru: {
    title: 'Cards — слова как в инстаграме', search: 'Поиск…', empty: 'Ничего не найдено',
    n: 'Существительные', v: 'Глаголы', p: 'Местоимения', c: 'Цвета', d: 'Цифры', l: 'Алфавит', g: 'Знаки', w: 'Слова', m: 'Числа', s: 'Слоги', all: 'Все', copy: 'Копировать', example: 'Пример', copied: 'Скопировано', translate: 'Google Переводчик',
    offSave: 'Сохранить раздел для офлайна (≈ {mb} МБ)', offBusy: 'Сохраняю: {p}% · нажмите, чтобы остановить', offDone: 'Раздел сохранён: работает без интернета', offSaver: 'Включена экономия трафика: сохранение отключено', noneYet: 'Пока ничего не выучено: ставьте сердечки.', share: 'Поделиться карточкой', like: 'Выучил', recall: 'Забыл? Вспомнил — нажмите ещё раз', listen: 'Послушать', known: 'выучено', recallN: 'пора вспомнить',
    description: 'До 1000 частотных существительных и глаголов английского, русского и тайского в карточках с иконками, транскрипцией и переводом.',
    credits: 'Фото: {pixabay}, Wikimedia Commons. Частотность: wordfreq (en/ru), Thai National Corpus (th). Переводы подобраны вручную. Клинопись: ORACC OGSL; картинки знаков нарисованы в коде.',
    projects: 'Другие проекты:',
  },
  en: {
    title: 'Cards — vocabulary in cards', search: 'Search…', empty: 'Nothing found',
    n: 'Nouns', v: 'Verbs', p: 'Pronouns', c: 'Colors', d: 'Digits', l: 'Alphabet', g: 'Signs', w: 'Words', m: 'Numbers', s: 'Syllables', all: 'All', copy: 'Copy', example: 'Example', copied: 'Copied', translate: 'Google Translate',
    offSave: 'Save this section for offline (≈ {mb} MB)', offBusy: 'Saving: {p}% · tap to stop', offDone: 'Section saved: works without internet', offSaver: 'Data saver is on: saving is disabled', noneYet: 'Nothing learned yet: tap the hearts.', share: 'Share this card', like: 'I know it', recall: 'Forgot? Recalled it — tap again', listen: 'Listen', known: 'learned', recallN: 'to recall',
    description: 'Up to 1000 frequent nouns and verbs in English, Russian and Thai, with icons, transcriptions and translations.',
    credits: 'Photos: {pixabay}, Wikimedia Commons. Frequency: wordfreq (en/ru), Thai National Corpus (th). Translations curated by hand. Cuneiform: ORACC OGSL; the sign pictures are drawn in code.',
    projects: 'Other projects:',
  },
  th: {
    title: 'Cards — เรียนคำศัพท์ด้วยบัตรคำ', search: 'ค้นหา…', empty: 'ไม่พบคำที่ค้นหา',
    n: 'คำนาม', v: 'คำกริยา', p: 'สรรพนาม', c: 'สี', d: 'ตัวเลข', l: 'ตัวอักษร', g: 'สัญลักษณ์', w: 'คำ', m: 'ตัวเลขโบราณ', s: 'พยางค์', all: 'ทั้งหมด', copy: 'คัดลอก', example: 'ตัวอย่าง', copied: 'คัดลอกแล้ว', translate: 'Google แปลภาษา',
    offSave: 'บันทึกหมวดนี้ไว้ใช้ออฟไลน์ (≈ {mb} MB)', offBusy: 'กำลังบันทึก: {p}% · แตะเพื่อหยุด', offDone: 'บันทึกหมวดนี้แล้ว ใช้ได้โดยไม่ต้องมีอินเทอร์เน็ต', offSaver: 'เปิดโหมดประหยัดข้อมูลอยู่ จึงปิดการบันทึก', noneYet: 'ยังไม่มีคำที่จำได้ กดหัวใจได้เลย', share: 'แชร์การ์ดนี้', like: 'จำได้แล้ว', recall: 'ลืมแล้ว? นึกออกแล้วกดอีกครั้ง', listen: 'ฟัง', known: 'จำได้', recallN: 'ควรทบทวน',
    description: 'คำนามและคำกริยาที่พบบ่อยสูงสุดภาษาละ 1,000 คำ ในภาษาอังกฤษ รัสเซีย และไทย พร้อมไอคอน การถอดเสียง และคำแปล',
    credits: 'ภาพถ่าย: {pixabay}, Wikimedia Commons · ความถี่คำ: wordfreq (en/ru), Thai National Corpus (th) · คำแปลคัดสรรด้วยตนเอง · อักษรลิ่ม: ORACC OGSL ภาพสัญลักษณ์วาดด้วยโค้ด',
    projects: 'โครงการอื่น:',
  },
};

const ICON = {   // lucide, 24x24
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  quote: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/>',
  share: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  camera: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  volume: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
  translate: '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
};
const icon = (name, size = 'size-5') => `<svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const norm = s => s.toLowerCase().replace(/ё/g, 'е');
const otherLangs = lang => TARGETS.filter(l => l !== lang);   // decks you can study from this base language

// ---- state -------------------------------------------------------------------------------

const state = { base: 'ru', target: 'en', pos: 'n' };

function loadState() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) {}
  if (LANGS.includes(saved.base)) state.base = saved.base;
  if (otherLangs(state.base).includes(saved.target)) state.target = saved.target;
  else state.target = otherLangs(state.base)[0];
  if (kindsOf(state.target).includes(saved.pos)) state.pos = saved.pos;
  if (!kindsOf(state.target).includes(state.pos)) state.pos = 'a';   // the alphabet is Thai only; signs, syllables and numbers are Sumerian/Akkadian
}

function setState(patch) {
  Object.assign(state, patch);
  if (state.target === state.base) state.target = otherLangs(state.base)[0];
  if (!kindsOf(state.target).includes(state.pos)) state.pos = 'a';
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  paintChrome();
  paintGrid();
}

// ---- deck: most frequent first, then the authored order --------------------------------

CONCEPTS.forEach(c => { c.s = norm([c.e, c.r, c.t, c.x, c.w, c.n, c.l, c.a].join(' ')); });   // search text

const decks = new Map();
function deck() {
  const key = state.target + state.pos;
  if (!decks.has(key)) decks.set(key, state.pos !== 'a' ? deckOf(state.pos) : ANCIENT.includes(state.target) ? mix(['g', 'w', 'm', 's'].map(deckOf)) : [...deckOf('p'), ...mix(['n', 'v', 'c'].map(deckOf))]);
  return decks.get(key);
}

function deckOf(pos) {
  const field = FIELD[state.target], seen = new Set(), dead = ANCIENT.includes(state.target);
  return CONCEPTS
    .map((c, i) => ({ c, i, rank: c.k?.[state.target] ?? NO_RANK, en: c.k?.en ?? NO_RANK }))
    .filter(x => x.c.p === pos && (dead ? x.c.L === state.target : !x.c.L))   // the ancient cards live in their own decks
    // synonyms share a rank when they share a translation: the commonest English sense goes first
    .sort((a, b) => a.rank - b.rank || a.en - b.en || a.i - b.i)
    .map(x => x.c)
    // one card per deck word
    .filter(c => !seen.has(c[field]) && seen.add(c[field]))
    .slice(0, DECK_SIZE);
}

// lists shuffled together (pronouns, the most frequent words, open the 'All' deck); each list keeps its own frequency order (fixed seed: the same wall every time)
function mix(lists) {
  let seed = 7;
  const random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const at = lists.map(() => 0), out = [];
  for (let left = lists.reduce((n, l) => n + l.length, 0); left; left--) {
    // the next card comes from a list with probability proportional to what it has left
    let pick = random() * left;
    const i = lists.findIndex((l, j) => (pick -= l.length - at[j]) < 0);
    out.push(lists[i][at[i]++]);
  }
  return out;
}

// ---- likes: "I know this word"; a like is red for 30 days, then fades to grey (known once, time to recall) --------

const LIKE_KEY = 'cards-likes', LIKE_DAYS = 30;
let likes = {};
try { likes = JSON.parse(localStorage.getItem(LIKE_KEY)) || {}; } catch (e) {}
const likeKey = c => `${state.target}:${c.p}:${c.e}`;
const likeState = c => { const at = likes[likeKey(c)]; return !at ? '' : Date.now() - at < LIKE_DAYS * 864e5 ? 'on' : 'old'; };
function setLike(c, on) {
  if (on) likes[likeKey(c)] = Date.now(); else delete likes[likeKey(c)];
  try { localStorage.setItem(LIKE_KEY, JSON.stringify(likes)); } catch (e) {}
}

// ---- voice: audio/<lang>/<fnv1a(word)>.mp3, else the browser voice -------------------------

const fnv = str => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(str)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const player = new Audio();
function speak(text, lang) {
  player.onerror = () => {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text.replace(/\[|\]/g, '')), { lang: { ru: 'ru-RU', en: 'en-US', th: 'th-TH', sux: 'tr-TR', akk: 'ar-SA' }[lang], rate: .9 }));
  };
  player.src = `audio/${lang}/${fnv(text)}.mp3`;
  player.play().catch(() => {});
}

// ---- cards -------------------------------------------------------------------------------

// a picture: the drawn sign (c.img) or the photo; a word card borrows the photo of its English noun (c.f)
const photoKey = c => c.f || c.p + c.e;
const photoOf = c => c.img || (PHOTOS[photoKey(c)] ? `photos/${photoKey(c)[0]}-${photoKey(c).slice(1).replace(/\W+/g, '-')}.webp` : '');

// who took the photo and where it comes from: a small pill over the corner of the photo, linked to the photo page
function credit(c) {
  const p = PHOTOS[photoKey(c)];
  return p ? `<a class="credit" href="${esc(p[1])}" target="_blank" rel="noopener" title="${esc(p[0])} · ${esc(p[2])}">${icon('camera', 'size-3')}<span class="truncate">${esc(p[0])} · ${esc(p[2])}</span></a>` : '';
}

// two cards with the same translation (create / make = создавать) get the English (Russian for en) word in grey, so they are not mistaken for a repeat
const sameWord = new Map();
const hint = c => {
  const k = (c.L || '') + c.p + baseWord(c);
  if (!sameWord.has(state.base)) {
    const m = new Map();
    for (const x of CONCEPTS) { const key = (x.L || '') + x.p + (x[FIELD[state.base]] || x.e); m.set(key, (m.get(key) || 0) + 1); }
    sameWord.set(state.base, m);
  }
  return sameWord.get(state.base).get(k) > 1 ? ` <span class="text-sm text-zinc-500">(${esc(c[FIELD[state.base === 'en' ? 'ru' : 'en']])})</span>` : '';
};

// a pronoun is a tilted piece of keyboard: one row of keys per language (ru, en, th), left-aligned, a key per letter
const glyphs = w => (typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(w)].map(x => x.segment) : [...w]);
const RAMP = ['#3fb8d8', '#8ed3e6', '#ffffff', '#f08a9a', '#e4405a'];   // cyan -> white -> red, like the lit key in the reference photo

const KEYS = 'QWERTYUIOPASDFGHJKLZXCVBNM1234567890-=[];\',./@#$%&*+?<>';
// n grey keys with random letters, digits and symbols; the same card always gets the same ones
function idle(c) {
  let seed = [...c.p + c.e].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  return n => Array.from({ length: n }, () => `<i class="kb-key kb-idle">${esc(KEYS[Math.floor(rnd() * KEYS.length)])}</i>`).join('');
}

// first slide of a digit / consonant: the same keyboard, and the key that matters is four keys big
const toThai = s => s.replace(/\d/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]);
function bigKey(c) {
  const th = state.target === 'th', glyph = c.p === 'l' ? c.l : th ? toThai(c.n) : c.n, len = [...glyph].length;
  const w = len <= 1 ? 2 : len <= 4 ? 3 : 4;                                     // the key is 2, 3 or 4 keys wide (2 high)
  const size = Math.min(1.7, (w * 0.84) / (len * 0.72));                         // glyph size in keys, so that it always fits
  const from = Math.floor((6 - w) / 2) + 1, blank = idle(c);
  const sub = c.p === 'd' && th ? `<small class="kb-sub">${esc(c.n)}</small>` : '';
  return `<span class="kb" style="--u:14.3cqw"><span class="kb-grid">${blank(36 - 2 * w)}<i class="kb-key kb-big" style="grid-area:3/${from}/5/${from + w};font-size:calc(var(--u) * ${size.toFixed(2)})"><b class="kb-glyph">${esc(glyph)}</b>${sub}</i></span></span>`;
}

function keyboard(c) {
  const words = LANGS.map(l => glyphs(c[FIELD[l]]));
  const f = Math.min(0.78, 5.4 / (0.62 * Math.max(...words.map(w => w.length))));      // letter size in keys, the same on every row
  const wide = w => Math.max(1.4, w.length * 0.62 * f + 0.8);                       // a key is as long as its word needs
  const maxW = Math.max(...words.map(wide));
  const u = 86 / (maxW + 2.3);                                                       // key size in cqw
  const blank = idle(c);
  const long = w => `<i class="kb-key kb-long" style="width:calc(var(--u) * ${wide(w).toFixed(2)});font-size:calc(var(--u) * ${f.toFixed(2)})">${w.map((ch, i) =>
    `<b style="color:${RAMP[Math.round(i / Math.max(w.length - 1, 1) * 4)]}">${esc(ch)}</b>`).join('')}</i>`;
  const fill = Math.ceil(maxW) + 2;
  const rows = [blank(fill), blank(fill), ...words.map(w => blank(1) + long(w) + blank(Math.max(0, Math.floor(maxW - wide(w) + 1)))), blank(fill), blank(fill)];
  return `<span class="kb" style="--u:${u.toFixed(2)}cqw"><span class="kb-board">${rows.map(r => `<span class="kb-row">${r}</span>`).join('')}</span></span>`;
}

// until a photo exists the post shows the old pictogram (or the first letter) on a dark square
function media(c) {
  if (c.h) return `<span class="relative size-full" style="background:${c.h}"><span class="absolute right-2 top-2 rounded-full bg-black/40 px-2 py-0.5 font-mono text-[11px] text-zinc-200">${c.h}</span></span>`;   // a colour: the card is filled with it
  if (c.L) {   // Sumerian / Akkadian: a drawn sign, or a photo with the cuneiform spelling in the corner
    const photo = photoOf(c), cun = c.u ? `<span class="font-cun absolute left-2 top-2 rounded-full bg-black/50 px-2.5 py-0.5 text-lg leading-snug text-amber-200" aria-hidden="true">${esc(c.u)}</span>` : '';
    return photo ? `<img class="size-full object-cover" src="${photo}" alt="" loading="lazy" decoding="async">${cun}` : `<span class="font-cun text-7xl text-amber-200" aria-hidden="true">${esc(c.u || '')}</span>`;
  }
  if (c.p === 'p') return keyboard(c);
  const photo = photoOf(c);
  if (photo) return `<img class="size-full object-cover" src="${photo}" alt="" loading="lazy" decoding="async">`;
  if (c.p === 'n' || c.p === 'v') return keyboard(c);   // no photo for the word: the same keyboard as the pronouns
  const word = c[FIELD[state.target]];
  const letter = (state.target === 'th' && word.match(/[ก-ฮ]/)?.[0]) || [...word][0];
  return `<span class="flex size-1/3 items-center justify-center rounded-full border-2 border-amber-400/50 text-5xl font-semibold text-amber-400 font-word" aria-hidden="true">${esc(letter)}</span>`;
}

// five bars: how common the word is (rank in the frequency list of the deck language)
function frequency(c) {
  if (c.p === 'd' || c.p === 'l' || c.L) return '';
  const rank = c.k?.[state.target];
  const lit = !rank ? 0 : rank <= 50 ? 5 : rank <= 200 ? 4 : rank <= 500 ? 3 : rank <= 1000 ? 2 : 1;
  const bars = [0, 1, 2, 3, 4].map(i =>
    `<span class="w-0.5 rounded-full ${i < lit ? 'bg-amber-400' : 'bg-zinc-700'}" style="height:${4 + i * 2}px"></span>`).join('');
  return `<span class="flex items-end gap-px" ${rank ? `title="#${rank}"` : ''} aria-hidden="true">${bars}</span>`;
}

const transcription = c => (c.L ? c.x : state.target === 'en' ? c.i : state.target === 'th' ? c.x : '') || '';

// [verb] in a sample sentence -> highlighted verb
const mark = text => esc(text).replace(/\[(.+?)\]/, '<b class="text-amber-400">$1</b>');

// a short sentence with the word, like the first comment under the photo
function example(c) {
  const ex = EXAMPLES[c.p === 'v' ? c.e : c.p + ':' + c.e];
  if (!ex) return '';
  const [en, ru, th, roman] = ex, sentence = { en, ru, th };
  return `<div class="mt-2 border-t border-zinc-800 pt-2">
    <p class="flex items-start gap-2"><b class="shrink-0 text-zinc-500">${CODE[state.target].toLowerCase()}</b><span class="font-word">${mark(sentence[state.target])}</span>
      <button type="button" class="speak-ex ml-auto shrink-0 text-zinc-500 hover:text-amber-400" data-text="${esc(sentence[state.target])}" aria-label="${TEXT[state.base].listen}">${icon('volume')}</button></p>
    ${state.target === 'th' ? `<p class="pl-6 text-xs text-zinc-500">${esc(roman)}</p>` : ''}
    <p class="mt-1 flex gap-2 text-zinc-400"><b class="shrink-0 text-zinc-600">${CODE[state.base].toLowerCase()}</b><span>${mark(sentence[state.base])}</span></p>
  </div>`;
}

function heart(c) {
  const st = likeState(c), t = TEXT[state.base];
  return `<button type="button" class="like action ${st ? 'like-' + st : ''}" aria-pressed="${st === 'on'}" title="${st === 'old' ? t.recall : t.like}" aria-label="${t.like}">${icon('heart', 'size-6')}</button>`;
}

const burst = `<span class="burst pointer-events-none absolute inset-0 flex items-center justify-center text-red-500">${icon('heart', 'size-24 fill-current')}</span>`;

// Instagram's second picture: swipe on a phone (scroll-snap), arrows with a mouse. 1st: the key, 2nd: the word on long keys
function carousel(c, word) {
  const slide = (inner, label) => `<div class="slide reveal media relative aspect-square select-none overflow-hidden" role="button" aria-expanded="false" aria-label="${esc(label)}">${inner}${burst}</div>`;
  return `<div class="carousel relative" data-i="0">
  <div class="slides">${slide(bigKey(c), word)}${slide(keyboard(c), c[FIELD[state.target]])}</div>
  <button type="button" class="nav prev" aria-label="←">${icon('chevron-left', 'size-5')}</button>
  <button type="button" class="nav next" aria-label="→">${icon('chevron-right', 'size-5')}</button>
  <span class="dots" aria-hidden="true"><i></i><i></i></span>
</div>`;
}

function card(c) {
  const t = TEXT[state.base], letter = c.p === 'l', word = letter ? c.l : c[FIELD[state.target]], tr = transcription(c);
  const say = letter ? `${c.l} ${c.t}` : c.say || word;                              // a consonant is read with its word: ก ไก่
  const meaning = letter ? esc(`${c.l} ${c.t} · ${c.w} — ${c[FIELD[state.base]]}`) : esc(baseWord(c)) + hint(c);   // html (hint is markup)   // school link: ก ไก่ · ko kai — chicken
  const url = `https://translate.google.com/?sl=${state.target}&tl=${state.base}&text=${encodeURIComponent(word)}&op=translate`;
  return `<article class="post overflow-hidden border border-zinc-800 bg-zinc-900 sm:rounded-lg" data-id="${c.p}:${c.e}">
  <header class="flex items-center gap-2 px-3 py-2 text-xs text-zinc-400">
    <span class="flex size-7 items-center justify-center rounded-full bg-amber-400 text-[10px] font-bold text-zinc-950">${CODE[state.target]}</span>
    <span class="font-semibold text-zinc-200">${t[c.p]}</span>
    <span class="ml-auto flex items-center gap-2">${c.k?.[state.target] ? `#${c.k[state.target]}` : ''}${frequency(c)}</span>
  </header>
  ${c.p === 'd' || c.p === 'l' ? carousel(c, word) : `<div class="relative">
  <button type="button" class="reveal media relative flex aspect-square w-full select-none items-center justify-center overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-800" aria-expanded="false" aria-label="${esc(word)}">
    ${media(c)}
    ${burst}
  </button>
  ${credit(c)}
  </div>`}
  <div class="flex items-center gap-3 px-3 pt-2.5">
    ${heart(c)}
    <button type="button" class="speak action" data-text="${esc(say)}" title="${t.listen}" aria-label="${t.listen}">${icon('volume', 'size-6')}</button>
    ${c.L ? '' : `<a class="action" href="${url}" target="_blank" rel="noopener" title="${t.translate}" aria-label="${t.translate}">${icon('translate', 'size-6')}</a>`}
    <button type="button" class="share action" title="${t.share}" aria-label="${t.share}">${icon('share', 'size-6')}</button>
    <button type="button" class="copy action ml-auto" data-word="${esc(word)}" title="${t.copy}" aria-label="${t.copy}">${icon('copy', 'size-6')}</button>
  </div>
  <div class="px-3 pb-3 pt-1.5">
    <button type="button" class="reveal caption block w-full text-left" aria-expanded="false">
      <span class="font-word ${state.target === 'th' ? 'text-2xl' : 'text-xl'} font-semibold leading-snug">${esc(word)}</span>
      ${tr ? `<span class="ml-2 text-sm text-zinc-500">${esc(tr)}</span>` : ''}
    </button>
    <div class="more"><div class="overflow-hidden text-sm"><p class="mt-1 text-base text-zinc-300">${meaning}</p>${c.o && (c.o[state.base] || c.o.en) ? `<p class="mt-1 text-sm text-amber-400/90">${esc(c.o[state.base] || c.o.en)}</p>` : ''}${example(c)}</div></div>
  </div>
</article>`;
}

// ---- feed: one column like Instagram on a phone, three on a big screen ---------------------

// the Sumerian and Akkadian decks repeat the same English meanings, so their ids carry the language
const byId = new Map(CONCEPTS.map(c => [(c.L ? c.L + '/' : '') + c.p + ':' + c.e, c]));
const find = id => byId.get((ANCIENT.includes(state.target) ? state.target + '/' : '') + id);

function paintStats(items) {
  const known = items.filter(c => likeState(c) === 'on').length, old = items.filter(c => likeState(c) === 'old').length, t = TEXT[state.base];
  const label = `${known} / ${items.length} ${t.known}${old ? ` · ${old} ${t.recallN}` : ''}`;
  $('stats').setAttribute('aria-label', label);
  $('stats').innerHTML = `<span class="text-red-500">${icon('heart', 'size-4 fill-current')}</span><b>${known}</b><span class="text-zinc-500">/ ${items.length}</span>
    <span class="h-1 w-14 overflow-hidden rounded-full bg-zinc-800"><span class="block h-full bg-red-500" style="width:${known / items.length * 100}%"></span></span>${old ? `<span class="text-zinc-500">${icon('heart', 'size-4 fill-current')}</span><span class="text-zinc-500">${old}</span>` : ''}`;
}

// the balloon over the heart: every word learned for the current target language, newest first; a tap on a word goes to its card
function paintLearned() {
  const t = TEXT[state.base], rows = [];
  for (const c of CONCEPTS) {
    if (ANCIENT.includes(state.target) ? c.L !== state.target : c.L) continue;
    const at = likes[`${state.target}:${c.p}:${c.e}`];
    if (at) rows.push([at, c]);
  }
  rows.sort((a, b) => b[0] - a[0]);
  $('learned').innerHTML = rows.length ? rows.map(([at, c]) => {
    const old = Date.now() - at >= LIKE_DAYS * 864e5;
    return `<button type="button" class="learned-row" data-go="${esc(c.p + ':' + c.e)}"><span class="${old ? 'text-zinc-500' : 'text-red-500'}">${icon('heart', 'size-3.5 fill-current')}</span><span class="font-word font-semibold">${esc(c[FIELD[state.target]])}</span><span class="truncate text-zinc-500">${esc(c[FIELD[state.base]])}</span></button>`;
  }).join('') : `<p class="p-3 text-sm text-zinc-500">${t.noneYet}</p>`;
}

function paintGrid() {
  const q = norm($('q').value.trim());
  const items = deck().filter(c => !q || c.s.includes(q));
  $('grid').innerHTML = items.map(card).join('');
  $('empty').classList.toggle('hidden', items.length > 0);
  paintStats(deck());
  paintLearned();
  paintOffline();
}

// ---- page chrome: switches, texts --------------------------------------------------------

function segment(el, items, current, label) {
  el.innerHTML = items.map(([value, text]) =>
    `<button type="button" data-value="${value}" aria-pressed="${value === current}" ${label ? `title="${label(value)}"` : ''}>${text}</button>`).join('');
}

function paintChrome() {
  const t = TEXT[state.base];
  const names = new Intl.DisplayNames([state.base], { type: 'language' });
  const langName = l => names.of(l) || CODE[l];
  document.documentElement.lang = state.base;
  document.title = t.title;
  document.querySelector('meta[name="description"]').content = t.description;
  $('q').placeholder = t.search;
  $('q').setAttribute('aria-label', t.search);
  $('empty').textContent = t.empty;
  $('credits').innerHTML = t.credits.replace('{pixabay}', '<a class="underline" href="https://pixabay.com" target="_blank" rel="noopener">Pixabay</a>');
  $('projects').textContent = t.projects;
  segment($('base'), LANGS.map(l => [l, CODE[l]]), state.base, langName);
  segment($('target'), otherLangs(state.base).map(l => [l, CODE[l]]), state.target, langName);
  const kinds = kindsOf(state.target).map(k => [k, k === 'a' ? t.all : t[k]]);
  segment($('pos'), kinds, state.pos);
  $('posSel').innerHTML = kinds.map(([v, x]) => `<option value="${v}"${v === state.pos ? ' selected' : ''}>${x}</option>`).join('');
}

// ---- events (one listener per area; the grid is re-created on every repaint) -------------

const setLabel = (el, text) => { el.title = text; el.setAttribute('aria-label', text); };

function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return new Promise((resolve, reject) => {
    const box = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(box);
    box.select();
    try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); } finally { box.remove(); }
  });
}

// the button shows a check mark for a second
function flash(btn) {
  const html = btn.innerHTML, label = btn.title;
  btn.innerHTML = icon('check', 'size-6');
  btn.dataset.done = '';
  setLabel(btn, TEXT[state.base].copied);
  setTimeout(() => { btn.innerHTML = html; delete btn.dataset.done; setLabel(btn, label); }, 1000);
}

// ---- share link: #<base>-<deck>-<n|v>-<english word> opens that deck, scrolls to the card and lights it ----

const shareUrl = c => `${location.origin === 'null' ? 'file://' : location.origin}${location.pathname}#${state.base}-${state.target}-${c.p}-${encodeURIComponent(c.e)}`;

function applyHash() {
  let m;
  try { m = decodeURIComponent(location.hash.slice(1)).match(/^(ru|en|th)-(ru|en|th|sux|akk)-([nvpcdlgwms])-(.+)$/); } catch (e) {}
  if (!m || m[1] === m[2] || !byId.has((ANCIENT.includes(m[2]) ? m[2] + '/' : '') + m[3] + ':' + m[4]) || !kindsOf(m[2]).includes(m[3])) return false;
  $('q').value = '';
  Object.assign(state, { base: m[1], target: m[2], pos: m[3] });
  paintChrome();
  paintGrid();
  const post = $('grid').querySelector(`[data-id="${CSS.escape(m[3] + ':' + m[4])}"]`);
  if (!post) return true;
  post.classList.add('shared');
  // posts below the screen are not rendered yet (content-visibility), so aim again once the layout settles
  post.scrollIntoView({ block: 'center' });
  setTimeout(() => post.scrollIntoView({ block: 'center' }), 250);
  return true;
}
window.addEventListener('hashchange', applyHash);

$('grid').addEventListener('click', e => {
  const post = e.target.closest('.post');
  if (!post) return;
  const c = find(post.dataset.id), lang = state.target;
  const copy = e.target.closest('.copy'), share = e.target.closest('.share');
  if (copy) {
    copyText(copy.dataset.word).then(() => flash(copy)).catch(() => {});
  } else if (share) {
    const url = shareUrl(c), word = c[FIELD[state.target]];
    (navigator.share ? navigator.share({ title: word, url }) : copyText(url).then(() => flash(share)))
      .catch(err => { if (err?.name !== 'AbortError') copyText(url).then(() => flash(share)).catch(() => {}); });
  } else if (e.target.closest('.speak, .speak-ex')) {
    const b = e.target.closest('.speak, .speak-ex');
    speak(b.dataset.text, lang);
  } else if (e.target.closest('.nav')) {
    const box = e.target.closest('.carousel').querySelector('.slides');
    box.scrollBy({ left: (e.target.closest('.next') ? 1 : -1) * box.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  } else if (e.target.closest('.like')) {
    setLike(c, likeState(c) !== 'on');
    paintLike(post, c);
  } else if (e.target.closest('.reveal')) {
    const open = post.classList.toggle('open');
    post.querySelectorAll('.reveal').forEach(b => b.setAttribute('aria-expanded', open));
  }
});

// the dots and arrows follow the swipe (scroll does not bubble: capture)
$('grid').addEventListener('scroll', e => {
  const box = e.target, wrap = box.closest?.('.carousel');
  if (wrap) wrap.dataset.i = Math.round(box.scrollLeft / box.clientWidth);
}, true);

// double tap on the photo likes it (never un-likes), with the heart burst
$('grid').addEventListener('dblclick', e => {
  const media = e.target.closest('.media');
  if (!media) return;
  const post = media.closest('.post'), c = find(post.dataset.id);
  setLike(c, true);
  paintLike(post, c);
  media.classList.remove('burst-on');
  void media.offsetWidth;
  media.classList.add('burst-on');
});

function paintLike(post, c) {
  post.querySelector('.like').outerHTML = heart(c);
  paintStats(deck());
  paintLearned();
}

$('base').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setState({ base: b.dataset.value }); });
$('target').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setState({ target: b.dataset.value }); });
$('posSel').addEventListener('change', e => setState({ pos: e.target.value }));
$('pos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setState({ pos: b.dataset.value }); });

let searchFrame = 0;
$('q').addEventListener('input', () => {
  cancelAnimationFrame(searchFrame);
  searchFrame = requestAnimationFrame(paintGrid);
});

// the logo scrolls to the top (and keeps the page, language and section as they are)
document.querySelector('header a').addEventListener('click', e => {
  e.preventDefault();
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  document.querySelectorAll('.post.shared').forEach(p => p.classList.remove('shared'));
});

// ---- start -------------------------------------------------------------------------------


// offline, opt-in: the page itself costs ~0.3 MB; photos (~77 KB each) are kept as they are viewed. This button also saves
// every photo of the open section, 3 at a time, skipping what is already saved; nothing is downloaded without a tap
const OFFLINE = 'fast-offline';   // the cache sw.js reads from (cache first)
let saving = null;
const saveBytes = 77e3;
async function offlineTodo() {
  const cache = await caches.open(OFFLINE), todo = [];
  for (const c of deck()) {
    const u = photoOf(c) && new URL(photoOf(c), location.href).href;
    if (u && !(await cache.match(u))) todo.push(u);
  }
  return todo;
}
async function paintOffline() {
  const t = TEXT[state.base], b = $('offBtn'), saver = navigator.connection?.saveData;
  if (saving) return;
  let todo = [];
  try { todo = await offlineTodo(); } catch (e) { b.hidden = true; return; }
  b.hidden = !todo.length && !b.dataset.done;
  b.disabled = !!saver;
  b.textContent = saver ? t.offSaver : todo.length ? t.offSave.replace('{mb}', Math.max(1, Math.round(todo.length * saveBytes / 1e6))) : t.offDone;
  if (!todo.length) b.dataset.done = '1'; else delete b.dataset.done;
}
async function saveOffline() {
  const t = TEXT[state.base], b = $('offBtn');
  if (saving) { saving.stop = true; return; }
  const job = saving = { stop: false };
  navigator.storage?.persist?.();
  const cache = await caches.open(OFFLINE), todo = await offlineTodo();
  const queue = todo.slice();
  let done = 0;
  const step = () => { b.textContent = t.offBusy.replace('{p}', Math.floor(done / todo.length * 100)); };
  step();
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (!job.stop && queue.length) {
      const u = queue.shift();
      try { const r = await fetch(u); if (r.ok) await cache.put(u, r); } catch (e) { job.stop = e instanceof TypeError; }
      done++; step();
    }
  }));
  saving = null;
  if (!job.stop) b.dataset.done = '1';   // keep "saved" on screen until the section changes
  paintOffline();
}
$('offBtn').addEventListener('click', saveOffline);

// the heart balloon: hover on a mouse (CSS), tap on a phone; closes on any outside tap or Escape
$('stats').addEventListener('click', () => {
  const wrap = document.querySelector('.stats-wrap'), open = wrap.toggleAttribute('data-open');
  $('stats').setAttribute('aria-expanded', open);
});
$('learned').addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  const [p, en] = [b.dataset.go.split(':')[0], b.dataset.go.slice(2)];
  location.hash = `${state.base}-${state.target}-${p}-${encodeURIComponent(en)}`;
  applyHash();
  document.querySelector('.stats-wrap').removeAttribute('data-open');
});
document.addEventListener('click', e => { if (!e.target.closest('.stats-wrap')) document.querySelector('.stats-wrap').removeAttribute('data-open'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelector('.stats-wrap').removeAttribute('data-open'); });

// ---- start ----------------------------------------------------------------------------------

loadState();
if (!applyHash()) { paintChrome(); paintGrid(); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => r.active?.postMessage({ type: 'sync', full: false })).catch(() => {});   // refresh saved files that changed (replaced photos)
