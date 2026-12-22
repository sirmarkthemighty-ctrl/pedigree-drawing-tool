/* ---------- Quick entry: "mother 61 breast 48" ---------- */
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
  return out;
})();
const SIDE_WORDS = { maternal: 1, mat: 1, paternal: 0, pat: 0, 'ฝ่ายแม่': 1, 'ฝั่งแม่': 1, 'ทางแม่': 1, 'ข้างแม่': 1, 'ฝ่ายพ่อ': 0, 'ฝั่งพ่อ': 0, 'ทางพ่อ': 0, 'ข้างพ่อ': 0 };
const DEAD_WORDS = ['d', 'died', 'dead', 'deceased', 'death', 'เสียชีวิตแล้ว', 'เสียชีวิต', 'ตายแล้ว', 'ตาย', 'เสียแล้ว'];
const NOT_WORDS = ['no', 'not', 'without', 'denies', 'denied', 'never', 'negative', 'nil', 'possible', 'possibly', 'probable', 'probably', 'maybe', 'suspected', 'query', 'unknown', 'unsure', 'ไม่เคยเป็น', 'ไม่ได้เป็น', 'ไม่เป็น', 'ไม่มี', 'ไม่ทราบ', 'ไม่แน่ใจ', 'ไม่', 'สงสัย', 'อาจ'];
const FILLER = ['has', 'had', 'have', 'with', 'and', 'at', 'age', 'aged', 'is', 'was', 'a', 'the', 'y', 'yo', 'yr', 'yrs', 'year', 'years', 'old', 'dx', 'diagnosed', 'healthy', 'well', 'alive', 'living', 'เป็น', 'อายุ', 'ตอนอายุ', 'เมื่ออายุ', 'ตอน', 'เมื่อ', 'ปี', 'และ', 'มี', 'แข็งแรงดี', 'แข็งแรง', 'สบายดี'];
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
// Thai is written without spaces: known words are cut out, the longest first
function cutThai(w, list, first) {
  const out = [];
  let rest = '', i = 0, start = first;
  while (i < w.length) {
    const hit = list.find((x) => w.startsWith(x, i) && (start || !(x in KIN_WORDS)));
    if (hit) { if (rest) out.push(rest); rest = ''; out.push(hit); i += hit.length; } else { rest += w[i]; i++; }
    start = false;
  }
  if (rest) out.push(rest);
  return out;
}
function readEntry(text, doc) {
  const e = { rel: null, dead: false, age: '', dx: [], left: [], notes: [], name: '' }, dxs = entryWords(doc);
  const bad = (err, word) => ({ ...e, err, word });
  let s = ` ${text} `.replace(/[๐-๙]/g, (c) => '๐๑๒๓๔๕๖๗๘๙'.indexOf(c)).replace(/[’‘]/g, "'").replace(/[()]/g, ' ').replace(/\b(name|ชื่อ)\s*[:=]?\s*([^\s,"]+)|(?:^|\s)ชื่อ\s*([^\s,"\d]+)|["“]([^"”]+)["”]/gi, (m, a, b, c, q) => { e.name = b || c || q; return ' '; });
  s = s.replace(/([฀-๿])(\d)/g, '$1 $2').replace(/(\d)([฀-๿])/g, '$1 $2').replace(/(\d)(yo?|yrs?|mo|months?|wks?|weeks?|days?)\b/gi, '$1 $2').replace(/\bd\.\s*/gi, 'd ').replace(/\?/g, ' ? ').replace(/,/g, ' , ');
  const known = [...Object.keys(KIN_WORDS), ...Object.keys(SIDE_WORDS), ...DEAD_WORDS, ...NOT_WORDS, ...FILLER.filter((x) => x.length > 2), ...Object.keys(UNIT_WORDS), ...Object.keys(dxs), 'พาหะ'].filter(isThai).sort((a, b) => b.length - a.length);
  let w = s.split(/\s+/).filter(Boolean).map((x) => x.replace(/[.:]+$/, '')).filter(Boolean);
  // "ลุงฝ่ายแม่": the relative can only be the first word
  w = w.flatMap((x, i) => (isThai(x) && !(x.toLowerCase() in dxs) ? cutThai(x, known, i === 0) : [x])).flatMap((x) => { const m = /^([a-z]+)(\d{1,3})$/i.exec(x); return m && (m[1].toLowerCase() in dxs || m[1].toLowerCase() in KIN_WORDS || m[1].toLowerCase() === 'd') ? [m[1], m[2]] : [x]; });
  const low = w.map((x) => x.toLowerCase());
  const longest = (map, i, max) => { for (let n = Math.min(max, low.length - i); n > 0; n--) { const p = low.slice(i, i + n).join(' '); if (Object.prototype.hasOwnProperty.call(map, p)) return [map[p], n]; } return null; };
  let i = 0, side;
  if (low[0] in SIDE_WORDS) { side = SIDE_WORDS[low[0]]; i = 1; }
  const rel = longest(KIN_WORDS, i, 3);
  if (!rel) return bad('start', w[i] || '');
  i += rel[1];
  e.rel = { ...rel[0] };
  e.word = w.slice(0, i).join(' ');
  if (low[i] in SIDE_WORDS) { side = SIDE_WORDS[low[i]]; i++; }
  if (side !== undefined) { if (e.rel.side !== undefined && e.rel.side !== side) return bad('start', e.word); e.rel.side = side; }
  if (['gparent', 'psib', 'half'].includes(e.rel.k) && e.rel.side === undefined) return bad('side', e.word);
  if (/^('s|in-law|in|law)$/.test(low[i] || '') || longest(KIN_WORDS, i, 3)) return bad('start', w.slice(0, i + 1).join(' '));
  let last = null, deathAge = false, ofDeath = false, carrier = false;
  while (i < w.length) {
    const x = low[i], hit = longest(dxs, i, 7);
    if (x === ',') { last = null; deathAge = false; ofDeath = false; i++; continue; }
    if (NOT_WORDS.includes(x) || x === '?') {
      // what was denied or is not certain is left out, up to the next comma
      const from = i;
      while (i < w.length && low[i] !== ',') i++;
      e.left.push(w.slice(from, i).join(' '));
      continue;
    }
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
    if (longest(KIN_WORDS, i, 3)) return bad('word', w[i]); // a second relative needs its own entry
    // other words are a condition in the user's own words
    const from = i;
    while (i < w.length && low[i] !== ',' && !/\d/.test(low[i]) && !FILLER.includes(low[i]) && !NOT_WORDS.includes(low[i]) && low[i] !== '?' && !DEAD_WORDS.includes(low[i]) && low[i] !== 'carrier' && low[i] !== 'พาหะ' && !(i > from && longest(dxs, i, 7))) i++;
    last = { name: w.slice(from, i).join(' ').slice(0, 80), onset: '', car: carrier, fresh: true };
    e.dx.push(last); carrier = false; if (!ofDeath) deathAge = false;
  }
  if (carrier) return bad('word', 'carrier');
  if (e.dx.some((q) => { const a = range(q.onset), b = range(e.age); return a && b && a[0] > b[1]; })) e.late = true;
  return e;
}
const readEntries = (text, doc) => text.split(/[;\n]+/).filter((x) => x.trim()).map((x) => readEntry(x.trim(), doc));

// Writes one entry into the drawing. Someone drawn but still empty is filled in first; otherwise a relative is added.
function putEntry(d, e) {
  const P = d.people, me = d.proband, r = e.rel, was = new Set(Object.keys(P));
  const empty = (x) => { const p = P[x]; return x !== me && p.status === 'alive' && !p.age && !p.name && !p.notes && !p.twin && p.count === 1 && !Object.keys(p.aff).length && !Object.keys(p.car).length; };
  const free = (list) => list.find((x) => P[x].sex === r.sex && empty(x));
  const parent = (side) => fatherMother(d, addParents(d, me))[side];
  let id;
  if (r.k === 'self') id = me;
  else if (r.k === 'parent') id = parent(r.side);
  else if (r.k === 'partner') {
    const us = unionsOf(d, me);
    id = us.length ? partnerIn(us[us.length - 1], me) : addPartner(d, me);
    if (r.sex && P[id].sex !== r.sex && (!was.has(id) || empty(id))) P[id].sex = r.sex;
  } else if (r.k === 'child') id = free(unionsOf(d, me).flatMap((u) => u.children)) || addChild(d, me, r.sex);
  else if (r.k === 'gparent') id = fatherMother(d, addGrandparents(d, me, r.side))[r.sex === 'F' ? 1 : 0];
  else if (r.k === 'psib') { const q = parent(r.side), u = parentsOf(d, q); id = (u && free(u.children.filter((x) => x !== q))) || addSibling(d, q, r.sex); }
  else if (r.k === 'half') { const q = parent(r.side), u = parentsOf(d, me); id = free(unionsOf(d, q).filter((x) => x.id !== u.id).flatMap((x) => x.children)) || addHalfSibling(d, me, r.side, r.sex); }
  else {
    const u = addParents(d, me);
    id = free(u.children) || addSibling(d, me, r.sex);
    if (r.pos) {
      // elder brothers and sisters stand before the proband, younger ones after; twins of the proband stay beside them
      const with1 = (x) => x === me || (P[me].twin && P[x].twin === P[me].twin), rest = u.children.filter((x) => x !== id), at = rest.map(with1), n = r.pos < 0 ? at.indexOf(true) : at.lastIndexOf(true) + 1;
      if ((u.children.indexOf(id) - u.children.indexOf(me)) * r.pos < 0) { rest.splice(n, 0, id); u.children = rest; }
    }
  }
  const p = P[id];
  if (e.dead) p.status = 'dead';
  if (e.age) p.age = e.age;
  if (e.name) p.name = e.name.slice(0, 80);
  if (e.notes.length) p.notes = [p.notes, ...e.notes].filter(Boolean).join('; ').slice(0, 200);
  e.dx.forEach((q) => {
    addDxTo(d, id, q.name || '', q.code || codeFor(q.name || ''));
    const c = d.conditions.find((x) => (q.code ? x.code === q.code : x.name.toLowerCase() === q.name.toLowerCase()));
    if (q.car) { delete p.aff[c.id]; p.car[c.id] = 1; } else if (q.onset) p.aff[c.id] = q.onset;
  });
  const u = parentsOf(d, id);
  if (u) orderByAge(d, u);
  return { id, made: !was.has(id), full: d.conditions.length > MAX_CONDITIONS };
}
