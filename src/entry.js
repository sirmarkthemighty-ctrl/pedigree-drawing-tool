/* ---------- Quick entry: "mother 61 breast 48" ---------- */
// A relative is a chain of links from the proband or from a person number: "maternal aunt's son", "III-1's daughter", "ลูกสาวของป้าฝ่ายแม่".
// One entry = one relative of the proband. Entries are separated by ; and phrases may be separated by commas.
// Anything not understood is reported, never guessed: the screen shows the reading before it is added.
const KIN_WORDS = (() => {
  const out = {}, put = (words, v) => words.split('|').forEach((w) => { out[w] = v; });
  put('patient|proband|self|me|ผู้ป่วย|คนไข้', { k: 'self' });
  put('mother|mum|mom|แม่|มารดา', { k: 'parent', sex: 'F', side: 1 }); put('father|dad|พ่อ|บิดา', { k: 'parent', sex: 'M', side: 0 });
  put('husband|สามี', { k: 'partner', sex: 'M' }); put('wife|ภรรยา|เมีย', { k: 'partner', sex: 'F' }); put('partner|spouse|คู่สมรส', { k: 'partner' });
  put('son|ลูกชาย|บุตรชาย', { k: 'child', sex: 'M' }); put('daughter|dtr|ลูกสาว|บุตรสาว', { k: 'child', sex: 'F' });
  put('brother|bro|พี่น้องชาย', { k: 'sib', sex: 'M' }); put('sister|sis|พี่น้องสาว', { k: 'sib', sex: 'F' });
  put('older brother|elder brother|big brother|พี่ชาย', { k: 'sib', sex: 'M', pos: -1 }); put('older sister|elder sister|big sister|พี่สาว', { k: 'sib', sex: 'F', pos: -1 });
  put('younger brother|little brother|น้องชาย', { k: 'sib', sex: 'M', pos: 1 }); put('younger sister|little sister|น้องสาว', { k: 'sib', sex: 'F', pos: 1 });
  const G = { k: 'gparent' };
  put('grandmother|grandma|granny|gran', { ...G, sex: 'F' }); put('grandfather|grandpa|granddad|grandad', { ...G, sex: 'M' });
  put("mgm|mother's mother|mum's mother|mom's mother|ยาย", { ...G, sex: 'F', side: 1 }); put("mgf|mother's father|mum's father|mom's father|ตา", { ...G, sex: 'M', side: 1 });
  put("pgm|father's mother|dad's mother|ย่า", { ...G, sex: 'F', side: 0 }); put("pgf|father's father|dad's father|ปู่", { ...G, sex: 'M', side: 0 });
  put('uncle|ลุง', { k: 'psib', sex: 'M' }); put('aunt|auntie|aunty|ป้า', { k: 'psib', sex: 'F' });
  put("mother's brother|mum's brother|mom's brother|น้าชาย", { k: 'psib', sex: 'M', side: 1 }); put("mother's sister|mum's sister|mom's sister|น้าสาว|น้าหญิง", { k: 'psib', sex: 'F', side: 1 });
  put("father's brother|dad's brother|อาชาย", { k: 'psib', sex: 'M', side: 0 }); put("father's sister|dad's sister|อาสาว|อาหญิง", { k: 'psib', sex: 'F', side: 0 });
  put('น้า', { k: 'psib', sex: 'U', side: 1 }); put('อา', { k: 'psib', sex: 'U', side: 0 });
  put('half brother|half-brother', { k: 'half', sex: 'M' }); put('half sister|half-sister', { k: 'half', sex: 'F' });
  put('child|ลูก', { k: 'child', sex: 'U' });
  put('cousin|1st cousin|first cousin|ลูกพี่ลูกน้อง', { k: 'cousin', sex: 'U' }); put('male cousin|ลูกพี่ลูกน้องชาย', { k: 'cousin', sex: 'M' }); put('female cousin|ลูกพี่ลูกน้องหญิง|ลูกพี่ลูกน้องสาว', { k: 'cousin', sex: 'F' });
  put('nephew', { k: 'nibling', sex: 'M' }); put('niece', { k: 'nibling', sex: 'F' });
  put('grandson', { k: 'gchild', sex: 'M' }); put('granddaughter', { k: 'gchild', sex: 'F' }); put('grandchild', { k: 'gchild', sex: 'U' });
  put('หลานชาย', { k: 'lan', sex: 'M' }); put('หลานสาว', { k: 'lan', sex: 'F' }); put('หลาน', { k: 'lan', sex: 'U' }); // nephew, niece or grandchild
  put('father-in-law|father in law|พ่อสามี|พ่อภรรยา', { k: 'partner', then: { k: 'parent', sex: 'M' } }); put('mother-in-law|mother in law|แม่สามี|แม่ภรรยา|แม่ยาย', { k: 'partner', then: { k: 'parent', sex: 'F' } });
  put('son-in-law|son in law|ลูกเขย', { k: 'child', sex: 'F', then: { k: 'partner', sex: 'M' } }); put('daughter-in-law|daughter in law|ลูกสะใภ้', { k: 'child', sex: 'M', then: { k: 'partner', sex: 'F' } });
  return out;
})();
const STEPS = ['child', 'parent', 'partner', 'sib'], own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// How a link is written when the app completes a line
const LINK_WORDS = {
  en: { child: { M: 'son', F: 'daughter', U: 'child' }, parent: { M: 'father', F: 'mother' }, partner: { M: 'husband', F: 'wife', U: 'partner' }, sib: { M: 'brother', F: 'sister', U: 'sibling' }, psib: { M: ['paternal uncle', 'maternal uncle'], F: ['paternal aunt', 'maternal aunt'] } },
  th: { child: { M: 'ลูกชาย', F: 'ลูกสาว', U: 'ลูก' }, parent: { M: 'พ่อ', F: 'แม่' }, partner: { M: 'สามี', F: 'ภรรยา', U: 'คู่สมรส' }, sib: { M: 'พี่น้องชาย', F: 'พี่น้องสาว', U: 'พี่น้อง' }, psib: { M: ['ลุงฝ่ายพ่อ', 'ลุงฝ่ายแม่'], F: ['ป้าฝ่ายพ่อ', 'ป้าฝ่ายแม่'] } },
};
const linkWord = (l, lang) => { const w = LINK_WORDS[lang][l.k][l.sex || 'U']; return Array.isArray(w) ? w[l.side] : w; };
const chainText = (base, links, lang) => (lang === 'th' ? [...links.map((l) => linkWord(l, lang)).reverse(), base].join('ของ').replace(/ของ(?=[IVX]+-)/, 'ของ ') : [base, ...links.map((l) => linkWord(l, lang))].join("'s "));
const SIDE_WORDS = { maternal: 1, mat: 1, paternal: 0, pat: 0, 'ฝ่ายแม่': 1, 'ฝั่งแม่': 1, 'ทางแม่': 1, 'ข้างแม่': 1, 'ฝ่ายพ่อ': 0, 'ฝั่งพ่อ': 0, 'ทางพ่อ': 0, 'ข้างพ่อ': 0 };
const DEAD_WORDS = ['d', 'died', 'dead', 'deceased', 'death', 'เสียชีวิตแล้ว', 'เสียชีวิต', 'ตายแล้ว', 'ตาย', 'เสียแล้ว'];
const NOT_WORDS = ['no', 'not', 'without', 'denies', 'denied', 'never', 'negative', 'nil', 'possible', 'possibly', 'probable', 'probably', 'maybe', 'suspected', 'query', 'unknown', 'unsure', 'ไม่เคยเป็น', 'ไม่ได้เป็น', 'ไม่เป็น', 'ไม่มี', 'ไม่ทราบ', 'ไม่แน่ใจ', 'ไม่', 'สงสัย', 'อาจ'];
const NEG_WORDS = ['no', 'not', 'without', 'denies', 'denied', 'never', 'negative', 'nil', 'ไม่เคยเป็น', 'ไม่ได้เป็น', 'ไม่เป็น', 'ไม่มี', 'ไม่'], OR_WORDS = ['or', 'and', 'nor', '/', '&', 'หรือ', 'และ'], NO_LEAD = ['history', 'of', 'have', 'has', 'any', 'known', 'เป็น', 'มี', 'ประวัติ', 'โรค'];
const ILLNESS = ['problem', 'problems', 'illness', 'illnesses', 'disease', 'diseases', 'condition', 'conditions', 'medical problems', 'health problems', 'medical conditions', 'โรคประจำตัว', 'โรค'], WELL_WORDS = ['healthy', 'well', 'แข็งแรงดี', 'แข็งแรง', 'สบายดี', 'สุขภาพดี'];
const FILLER = ['history', 'health', 'has', 'had', 'have', 'with', 'and', 'at', 'age', 'aged', 'is', 'was', 'a', 'the', 'y', 'yo', 'yr', 'yrs', 'year', 'years', 'old', 'dx', 'diagnosed', 'alive', 'living', 'เป็น', 'อายุ', 'ตอนอายุ', 'เมื่ออายุ', 'ตอน', 'เมื่อ', 'ปี', 'และ', 'มี', 'ป่วยเป็น', 'ป่วย', 'เคยเป็น', 'เคย', 'ประวัติ', 'สุขภาพ', 'โรค'];
const UNIT_WORDS = { mo: 'mo', month: 'mo', months: 'mo', 'เดือน': 'mo', wk: 'wk', week: 'wk', weeks: 'wk', 'สัปดาห์': 'wk', day: 'd', days: 'd', 'วัน': 'd' };
const DX_WORDS = { breast: ['breast', 'เต้านม'], ovary: ['ovary', 'ovarian', 'รังไข่'], bowel: ['bowel', 'colon', 'rectal', 'rectum', 'colorectal'], endo: ['endometrial', 'endometrium', 'womb', 'uterine'], haem: ['hemophilia', 'haemophilia'], thal: ['thalassaemia', 'ธาลัส'], htn: ['hypertension'], lipid: ['high cholesterol', 'cholesterol'], chd: ['โรคหัวใจขาดเลือด'], stroke: ['อัมพาต', 'อัมพฤกษ์'], dm: ['type 1 diabetes', 't1dm'] };
const isThai = (w) => /[฀-๿]/.test(w);
const AGE_WORD = /^[<>]?\d{1,3}(\.\d+)?s?$/;

function entryWords(doc) {
  const dx = {};
  DX_CODES.forEach((c) => [TEXT.en.dx[c], TEXT.th.dx[c], DX_SHORT[c], ...(DX_ALIAS[c] || []), ...(DX_WORDS[c] || [])].forEach((w) => { dx[w.toLowerCase()] = { code: c }; }));
  delete dx['type 1 diabetes']; delete dx.t1dm; // kept apart from the usual kind: recorded in the words typed
  doc.conditions.forEach((c) => { if (!c.code && c.name) dx[c.name.toLowerCase()] = { name: c.name }; });
  return dx;
}
// Letters to change, add, drop or swap to get from one word to the other
function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// The nearest known words to a word that was not understood. Only ever offered, never put in by itself.
function nearest(word, list) {
  const w = word.toLowerCase(), most = w.length < 4 ? 0 : w.length < 8 ? 1 : 2;
  const near = list.filter((x) => x.length > 3 && Math.abs(x.length - w.length) <= most).map((x) => [x, editDistance(w, x)]).filter((x) => x[1] <= most).sort((a, b) => a[1] - b[1]);
  return near.filter((x) => x[1] === near[0][1]).map((x) => x[0]);
}
// Thai is written without spaces: known words are cut out, the longest first. Relatives count only at the start,
// after ของ, or straight after a child ("ลูกชายพี่สาว"), and never as part of a longer word ("แม่เลี้ยง").
function cutThai(w, list, first) {
  const out = [], next = (i) => list.find((x) => w.startsWith(x, i));
  let rest = '', i = 0, start = first, child = false;
  while (i < w.length) {
    const hit = list.find((x) => {
      if (!w.startsWith(x, i)) return false;
      if (x === 'โรค') { const n = next(i + 3); return !!n && !own(KIN_WORDS, n) && !NOT_WORDS.includes(n) && !FILLER.includes(n); }
      if (!own(KIN_WORDS, x)) return true;
      if (!start && !(child && x.length > 2 && ['sib', 'psib', 'cousin'].includes(KIN_WORDS[x].k))) return false;
      return i + x.length === w.length || !!next(i + x.length);
    });
    if (hit) { if (rest) out.push(rest); rest = ''; out.push(hit); i += hit.length; start = hit === 'ของ'; child = own(KIN_WORDS, hit) && KIN_WORDS[hit].k === 'child'; } else { rest += w[i]; i++; start = false; child = false; }
  }
  if (rest) out.push(rest);
  return out;
}
// nums: person numbers on the drawing, {'iii-1': id}
function readEntry(text, doc, nums = {}) {
  const e = { rel: null, steps: [], neg: [], health: '', rest: '', dead: false, age: '', dx: [], left: [], notes: [], name: '' }, dxs = entryWords(doc);
  const bad = (err, word) => ({ ...e, err, word });
  let s = ` ${text} `.replace(/[๐-๙]/g, (c) => '๐๑๒๓๔๕๖๗๘๙'.indexOf(c)).replace(/[’‘]/g, "'").replace(/[()]/g, ' ').replace(/\b(name|ชื่อ)\s*[:=]?\s*([^\s,"]+)|(?:^|\s)ชื่อ\s*([^\s,"\d]+)|["“]([^"”]+)["”]/gi, (m, a, b, c, q) => { e.name = b || c || q; return ' '; });
  s = s.replace(/([฀-๿])([ivx]+-\d)/gi, '$1 $2').replace(/([฀-๿])(\d)/g, '$1 $2').replace(/(\d)([฀-๿])/g, '$1 $2').replace(/(\d)(yo?|yrs?|mo|months?|wks?|weeks?|days?)\b/gi, '$1 $2').replace(/\bd\.\s*/gi, 'd ').replace(/\?/g, ' ? ').replace(/,/g, ' , ');
  const known = [...Object.keys(KIN_WORDS), ...Object.keys(SIDE_WORDS), 'ของ', 'หรือ', ...ILLNESS, ...WELL_WORDS, ...DEAD_WORDS, ...NOT_WORDS, ...FILLER.filter((x) => x.length > 2), ...Object.keys(UNIT_WORDS), ...Object.keys(dxs), 'พาหะ'].filter(isThai).sort((a, b) => b.length - a.length);
  let w = s.split(/\s+/).filter(Boolean).map((x) => x.replace(/[.:]+$/, '')).filter(Boolean);
  // "ลุงฝ่ายแม่": the relative can only be the first word
  w = w.flatMap((x, i, a) => (isThai(x) && !own(dxs, x.toLowerCase()) ? cutThai(x, known, i === 0 || a[i - 1] === 'ของ') : [x])).flatMap((x) => { const m = /^([a-z]+)(\d{1,3})$/i.exec(x); return m && (m[1].toLowerCase() in dxs || m[1].toLowerCase() in KIN_WORDS || m[1].toLowerCase() === 'd') ? [m[1], m[2]] : [x]; });
  const low = w.map((x) => x.toLowerCase());
  const longest = (map, i, max) => { for (let n = Math.min(max, low.length - i); n > 0; n--) { const p = low.slice(i, i + n).join(' '); if (Object.prototype.hasOwnProperty.call(map, p)) return [map[p], n]; } return null; };
  let i = 0, side;
  if (low[0] in SIDE_WORDS) { side = SIDE_WORDS[low[0]]; i = 1; }
  const link = (k) => {
    for (let n = Math.min(4, low.length - k); n > 0; n--) {
      const p = low.slice(k, k + n).join(' '), q = p.replace(/'s$/, '');
      if (own(KIN_WORDS, p)) return [KIN_WORDS[p], n, false];
      if (q !== p && own(KIN_WORDS, q)) return [KIN_WORDS[q], n, true];
    }
    const m = /^([ivx]+-\d+)('s)?$/.exec(low[k] || '');
    return m && own(nums, m[1]) ? [{ k: 'id', id: nums[m[1]] }, 1, !!m[2]] : null;
  };
  const first = link(i), from = i;
  if (!first) { const g = nearest((w[i] || '').replace(/'s$/, ''), Object.keys(KIN_WORDS)); return { ...bad('start', w[i] || ''), guess: g.slice(0, 2) }; }
  let chain = [first[0]], base = w.slice(from, from + first[1]).join(' ').replace(/'s$/, ''), owns = first[2];
  i += first[1];
  if (isThai(w[from]) && first[0].k !== 'id') {
    // "ลูกสาวของป้า": the last one named comes first
    for (;;) {
      const of = low[i] === 'ของ', n = link(i + (of ? 1 : 0));
      if (!n || !STEPS.includes(chain[0].k) || !(of || n[0].k === 'id' || chain[0].k === 'child')) { if (of) return bad('start', w.slice(from, i + 1).join(' ')); break; }
      i += of ? 1 : 0;
      chain = [n[0], ...chain]; base = w.slice(i, i + n[1]).join(' '); i += n[1];
    }
  } else {
    while (owns || (chain.length === 1 && chain[0].k === 'id')) {
      const n = link(i);
      if (!n || !STEPS.includes(n[0].k)) { if (owns) return bad('start', w.slice(from, i + 1).join(' ')); break; }
      chain.push(n[0]); i += n[1]; owns = n[2];
    }
  }
  chain = chain.flatMap((l) => (l.then ? [{ ...l, then: undefined }, l.then] : [l]));
  e.rel = { ...chain[0] };
  e.steps = chain.slice(1);
  e.word = base;
  if (low[i] in SIDE_WORDS) { side = SIDE_WORDS[low[i]]; i++; }
  if (side !== undefined) { if ((e.rel.side !== undefined && e.rel.side !== side) || ['id', 'self'].includes(e.rel.k)) return bad('start', e.word); e.rel.side = side; }
  if (['gparent', 'psib', 'half', 'cousin'].includes(e.rel.k) && e.rel.side === undefined) return bad('side', e.word);
  if (/^('s|in-law|in|law)$/.test(low[i] || '') || link(i)) return bad('start', w.slice(0, i + 1).join(' '));
  e.word = w.slice(0, i).join(' ');
  e.rest = `${w.slice(i).join(' ').replace(/ , /g, ', ')}${e.name ? ` "${e.name}"` : ''}`.trim();
  let last = null, deathAge = false, ofDeath = false, carrier = false;
  while (i < w.length) {
    const x = low[i], hit = longest(dxs, i, 7);
    if (x === ',') { last = null; deathAge = false; ofDeath = false; i++; continue; }
    if (NOT_WORDS.includes(x) || x === '?') {
      // what is not certain is left out, up to the next comma. What was clearly asked and denied is recorded as not present.
      const from = i, prev = low[i - 1];
      while (i < w.length && low[i] !== ',') i++;
      const said = low.slice(from + 1, i).filter((y) => !['history', 'health', 'ประวัติ', 'สุขภาพ'].includes(y));
      if (x === 'unknown' || x === 'ไม่ทราบ') {
        if (!said.length && prev !== 'age' && prev !== 'อายุ') { e.health = 'unknown'; continue; }
        if (!e.age && (!said.length || (said.length === 1 && ['age', 'อายุ'].includes(said[0])))) { e.age = '?'; continue; }
      }
      const not = NEG_WORDS.includes(x) && deniedIn(low.slice(from + 1, i), dxs);
      if (not && not.well) e.health = 'well'; else if (not) e.neg.push(...not.list.filter((y) => !e.neg.includes(y))); else e.left.push(w.slice(from, i).join(' '));
      continue;
    }
    if (WELL_WORDS.includes(x)) { e.health = 'well'; i++; continue; }
    if (DEAD_WORDS.includes(x)) { e.dead = true; deathAge = !e.age; last = null; i++; continue; }
    if ((x === 'of' || x === 'from' || x === 'จาก' || x === 'ด้วย') && deathAge) { ofDeath = true; i++; continue; }
    if (x === 'carrier' || x === 'พาหะ') { if (last && !last.onset) { last.car = true; last = null; } else carrier = true; i++; continue; }
    if (hit) {
      last = { ...hit[0], onset: '', car: carrier };
      if (!e.dx.some((q) => q.code === last.code && q.name === last.name)) e.dx.push(last);
      else last = e.dx.find((q) => q.code === last.code && q.name === last.name);
      carrier = false; if (!ofDeath) deathAge = false;
      i += hit[1]; continue;
    }
    if (AGE_WORD.test(x)) {
      const unit = UNIT_WORDS[low[i + 1]] || '', v = unit ? `${x} ${unit}` : x;
      if (parseFloat(x.replace(/[<>]/, '')) > 120) return bad('word', w[i]);
      if (deathAge && !e.age) { e.age = v; deathAge = false; } else if (last && !last.onset && !last.car) { last.onset = v; last = null; } else if (!e.age) e.age = v; else return bad('word', w[i]);
      i += unit ? 2 : 1; continue;
    }
    if (FILLER.includes(x)) { i++; continue; }
    if (/\d/.test(x)) { if (!/^[a-z]+-?\d+[a-z]?$/i.test(x)) return bad('word', w[i]); e.notes.push(w[i]); i++; continue; } // BRCA1
    if (link(i)) return bad('word', w[i]); // a second relative needs its own entry
    // other words are a condition in the user's own words
    const from = i;
    while (i < w.length && low[i] !== ',' && !/\d/.test(low[i]) && !FILLER.includes(low[i]) && !WELL_WORDS.includes(low[i]) && !NOT_WORDS.includes(low[i]) && low[i] !== '?' && !DEAD_WORDS.includes(low[i]) && low[i] !== 'carrier' && low[i] !== 'พาหะ' && !(i > from && longest(dxs, i, 7))) i++;
    last = { name: w.slice(from, i).join(' ').slice(0, 80), onset: '', car: carrier, fresh: true };
    last.guess = [...new Map(nearest(last.name, Object.keys(dxs)).map((y) => [dxs[y].code || y, y])).entries()].slice(0, 2);
    e.dx.push(last); carrier = false; if (!ofDeath) deathAge = false;
  }
  if (carrier) return bad('word', 'carrier');
  if (e.dx.some((q) => { const a = range(q.onset), b = range(e.age); return a && b && a[0] > b[1]; })) e.late = true;
  return e;
}
const readEntries = (text, doc, nums) => text.split(/[;\n]+/).filter((x) => x.trim()).map((x) => readEntry(x.trim(), doc, nums));
const personNumbers = (lay) => Object.fromEntries(Object.keys(lay.pos).map((x) => [placeName(lay, x).toLowerCase(), x]));

// "no diabetes or stroke", "ไม่มีโรคประจำตัว": the conditions denied, or null when the words are not all understood
function deniedIn(words, dxs) {
  let k = 0;
  while (NO_LEAD.includes(words[k]) && k < words.length - 1) k++;
  if (k && ILLNESS.includes(words.slice(k - 1).join(' '))) return { well: true };
  if (ILLNESS.includes(words.slice(k).join(' '))) return { well: true };
  const list = [];
  while (k < words.length) {
    let n = Math.min(7, words.length - k);
    if (words[k] === 'โรค' && k < words.length - 1) { k++; continue; }
    while (n && !own(dxs, words.slice(k, k + n).join(' '))) n--;
    if (!n) return null;
    const c = dxs[words.slice(k, k + n).join(' ')];
    list.push(c.code || c.name); k += n;
    if (k === words.length) return { list };
    // two conditions with nothing between them could mean "no diabetes, but hypertension"
    if (!OR_WORDS.includes(words[k])) return null;
    k++;
  }
  return null;
}

// Writes one entry into the drawing. Someone drawn but still empty is filled in first; otherwise a relative is added.
// A link on the way ("brother's son") uses the only such person drawn, adds one if there is none, and asks if there are several.
function putEntry(d, e) {
  const P = d.people, me = d.proband, was = new Set(Object.keys(P));
  const empty = (x) => { const p = P[x]; return x !== me && p.status === 'alive' && !p.age && !p.name && !p.notes && !p.twin && p.count === 1 && !p.health && !p.neg.length && !Object.keys(p.aff).length && !Object.keys(p.car).length; };
  const parent = (x, side) => fatherMother(d, addParents(d, x))[side];
  const kids = (x) => unionsOf(d, x).flatMap((u) => u.children), sibs = (x) => { const u = parentsOf(d, x); return u ? u.children.filter((y) => y !== x) : []; };
  // those already drawn, for a link on the way
  const drawn = (x, l) => {
    const all = l.k === 'child' ? kids(x) : l.k === 'sib' ? sibs(x) : l.k === 'psib' ? sibs(parent(x, l.side)) : l.k === 'half' ? unionsOf(d, parent(x, l.side)).filter((u) => u !== parentsOf(d, x)).flatMap((u) => u.children) : l.k === 'partner' ? unionsOf(d, x).map((u) => partnerIn(u, x)) : [];
    return all.filter((y) => bornP(P[y]) && (l.k === 'partner' || !l.sex || l.sex === 'U' || P[y].sex === l.sex));
  };
  const place = (x, l) => {
    const free = (list) => list.find((y) => P[y].sex === l.sex && empty(y));
    if (l.k === 'self') return me;
    if (l.k === 'id') return l.id;
    if (l.k === 'parent') return parent(x, l.sex === 'F' ? 1 : 0);
    if (l.k === 'partner') {
      const us = unionsOf(d, x), id = us.length ? partnerIn(us[us.length - 1], x) : addPartner(d, x);
      if (l.sex && P[id].sex !== l.sex && (!was.has(id) || empty(id))) P[id].sex = l.sex;
      return id;
    }
    if (l.k === 'child') return free(kids(x)) || addChild(d, x, l.sex);
    if (l.k === 'gparent') return fatherMother(d, addGrandparents(d, x, l.side))[l.sex === 'F' ? 1 : 0];
    if (l.k === 'psib') { const q = parent(x, l.side); return free(sibs(q)) || addSibling(d, q, l.sex); }
    if (l.k === 'half') return free(drawn(x, l)) || addHalfSibling(d, x, l.side, l.sex);
    const u = addParents(d, x), id = free(sibs(x)) || addSibling(d, x, l.sex);
    if (l.pos) {
      // elder brothers and sisters stand before the person, younger ones after; twins stay together
      const with1 = (y) => y === x || (P[x].twin && P[y].twin === P[x].twin), rest = u.children.filter((y) => y !== id), at = rest.map(with1), n = l.pos < 0 ? at.indexOf(true) : at.lastIndexOf(true) + 1;
      if ((u.children.indexOf(id) - u.children.indexOf(x)) * l.pos < 0) { rest.splice(n, 0, id); u.children = rest; }
    }
    return id;
  };
  let links = [e.rel, ...e.steps], cur = me;
  if (['cousin', 'nibling', 'gchild', 'lan'].includes(e.rel.k)) {
    // the parent of this person has to be known first
    const k = e.rel.k, side = e.rel.side, child = { k: 'child', sex: e.rel.sex }, any = [...(k === 'cousin' ? drawn(me, { k: 'psib', side }) : k === 'gchild' ? [] : drawn(me, { k: 'sib' })), ...(k === 'gchild' || k === 'lan' ? drawn(me, { k: 'child' }) : [])];
    const make = (k === 'cousin' ? ['psib'] : k === 'nibling' ? ['sib'] : k === 'gchild' ? ['child'] : ['sib', 'child']).flatMap((x) => ['M', 'F'].map((sex) => ({ k: x, sex, side })));
    if (any.length !== 1) return { err: 'who', ask: any, make: any.length ? [] : make, links: [child, ...e.steps] };
    links = [{ k: 'id', id: any[0] }, child, ...e.steps];
  }
  for (let i = 0; i < links.length - 1; i++) {
    const l = links[i], any = drawn(cur, l);
    if (any.length > 1) return { err: 'who', ask: any, make: [], links: links.slice(i + 1) };
    cur = any.length ? any[0] : place(cur, l);
  }
  const id = place(cur, links[links.length - 1]), p = P[id];
  if (!bornP(p) && (e.age || e.dx.length || e.health || e.neg.length)) return { err: 'born', id };
  // the record already says otherwise
  const clash = d.conditions.filter((c) => c.id in p.aff && (e.health === 'well' || e.neg.includes(c.code || c.name))).map((c) => c.id);
  if (e.dead) p.status = 'dead';
  if (e.age) p.age = e.age;
  if (e.name) p.name = e.name.slice(0, 80);
  if (e.health) p.health = e.health;
  p.neg = [...new Set([...p.neg, ...e.neg])];
  if (e.notes.length) p.notes = [p.notes, ...e.notes].filter(Boolean).join('; ').slice(0, 200);
  e.dx.forEach((q) => {
    addDxTo(d, id, q.name || '', q.code || codeFor(q.name || ''));
    const c = d.conditions.find((x) => (q.code ? x.code === q.code : x.name.toLowerCase() === q.name.toLowerCase()));
    if (q.car) { delete p.aff[c.id]; p.car[c.id] = 1; } else if (q.onset) p.aff[c.id] = q.onset;
  });
  tidyHealth(d);
  const u = parentsOf(d, id);
  if (u) orderByAge(d, u);
  return { id, made: !was.has(id), clash, via: links.length > 1 ? cur : '', full: d.conditions.length > MAX_CONDITIONS };
}
