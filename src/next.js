// Chance for a couple's next child, and the family timeline. No DOM and no React here: tests call these functions directly.

/* ---------- Chance for the next child ----------
   One gene, from the whole drawing: Mendel's rules forward from the parents, Bayes' rule back from what is known about relatives
   (method: Ogino 2004, doi 10.1016/S1525-1578(10)60484-9). The sums are exact, also when partners are related.
   Assumptions: no new mutation; affected = has the disease genotype; a marked carrier has one changed copy;
   AD and XD: a well relative tells nothing unless everyone with the gene becomes ill (all = true), because penetrance is often incomplete;
   people who married in carry a dominant or X-linked gene only if the family below them shows it.
   States: 0, 1, 2 changed copies; X-linked: 0 and 1 are males, 2, 3 and 4 are females with 0, 1 and 2 changed copies. */
const RISK_MODES = ['AR', 'AD', 'XR', 'XD', 'MT'], RARE = 1e-6, isX = (mode) => mode[0] === 'X';
// Which states fit what is recorded; null = says nothing
function genoFit(p, cid, mode, all) {
  const n = isX(mode) ? 5 : 3, dom = mode[1] === 'D', copies = (s) => (isX(mode) ? (s < 2 ? s : s - 2) : s), male = (s) => isX(mode) && s < 2;
  const sick = cid in p.aff, car = cid in p.car, well = bornP(p) && !sick && !car && p.health !== 'unknown';
  const fits = Array.from({ length: n }, (_, s) => {
    if (isX(mode) && ((p.sex === 'M' && s > 1) || (p.sex === 'F' && s < 2))) return 0;
    const k = copies(s);
    if (sick) return +(mode === 'AR' ? k === 2 : k > 0);
    if (car) return +(k === 1);
    if (well && dom) return +(!all || k === 0);
    if (well) return +(male(s) ? k === 0 : k < 2);
    return 1;
  });
  return { fits, says: sick || car || (well && (!dom || all)) };
}
// Chance that parents in states f and m have a child in state c
function passOn(mode, c, f, m) {
  const one = (k) => k / 2; // chance to pass on the changed copy
  if (!isX(mode)) { const a = one(f), b = one(m); return c === 0 ? (1 - a) * (1 - b) : c === 2 ? a * b : a * (1 - b) + b * (1 - a); }
  if ((f < 2) === (m < 2)) return 0;
  const [x, y] = f < 2 ? [f, m - 2] : [m, f - 2], b = one(y); // father's X always goes to daughters, never to sons
  return 0.5 * (c < 2 ? (c ? b : 1 - b) : c - 2 === x ? 1 - b : c - 2 === x + 1 ? b : 0);
}
// Both partners' states together, given everything drawn. null = the drawing cannot happen under this pattern; undefined = too tangled to work out
function coupleStates(d, a, b, cid, mode, { all = false, oneIn: N = 100 } = {}) {
  const P = d.people, S = isX(mode) ? 5 : 3, ids = Object.keys(P), rep = (x) => (P[x].twin && P[x].zyg === 'mz' ? ids.find((y) => P[y].twin === P[x].twin) : x);
  const up = {}, fit = {}, says = {}, times = {};
  ids.forEach((x) => { const r = rep(x), g = genoFit(P[x], cid, mode, all); up[r] = up[r] || bioParents(d, x).map(rep); fit[r] = fit[r] ? fit[r].map((v, i) => v * g.fits[i]) : g.fits; says[r] = says[r] || g.says; times[r] = P[x].count > 1 ? P[x].count : 1; });
  // only people linked to the couple; then drop those without children who tell nothing
  const kids = {}, near = new Set([rep(a), rep(b)]), A = rep(a), B = rep(b);
  Object.keys(up).forEach((x) => up[x].forEach((y) => { (kids[y] = kids[y] || new Set()).add(x); }));
  near.forEach((x) => { up[x].forEach((y) => near.add(y)); (kids[x] || []).forEach((y) => near.add(y)); });
  for (let again = true; again;) { again = false; near.forEach((x) => { if (x !== A && x !== B && !says[x] && ![...(kids[x] || [])].some((y) => near.has(y))) { near.delete(x); again = true; } }); }
  const c = 1 / N, base = !isX(mode) ? (mode === 'AR' ? [1 - c, c, c * c / 4] : [1 - 2 * RARE, 2 * RARE, RARE * RARE]) : [1 - RARE, RARE, 1 - 2 * RARE, 2 * RARE, RARE * RARE].map((v) => v / 2);
  let list = [...near].map((x) => {
    const vars = up[x].length ? [x, ...up[x]] : [x], t = new Float64Array(S ** vars.length);
    for (let i = 0; i < t.length; i++) { const s = i % S; t[i] = fit[x][s] * (vars.length > 1 ? passOn(mode, s, Math.floor(i / S) % S, Math.floor(i / S / S)) : base[s]); }
    if (vars.length > 1 && times[x] > 1 && ![...(kids[x] || [])].some((y) => near.has(y)) && x !== A && x !== B) { // one symbol for several brothers or sisters
      const f = new Float64Array(S * S); for (let i = 0; i < f.length; i++) { let sum = 0; for (let s = 0; s < S; s++) sum += t[s + i * S]; f[i] = sum ** times[x]; }
      return { vars: up[x], t: f };
    }
    return { vars, t };
  });
  const join = (fs, vars) => {
    const t = new Float64Array(S ** vars.length).fill(1), st = Array(vars.length).fill(0);
    const at = fs.map((f) => f.vars.map((v) => vars.indexOf(v)));
    for (let i = 0; i < t.length; i++) {
      for (let k = 0, r = i; k < vars.length; k++) { st[k] = r % S; r = Math.floor(r / S); }
      for (let q = 0; q < fs.length && t[i]; q++) { let j = 0; for (let k = at[q].length - 1; k >= 0; k--) j = j * S + st[at[q][k]]; t[i] *= fs[q].t[j]; }
    }
    return t;
  };
  const left = new Set(list.flatMap((f) => f.vars).filter((x) => x !== A && x !== B));
  while (left.size) { // sum over one relative at a time, the cheapest first
    let best = null;
    left.forEach((x) => { const vars = [...new Set(list.filter((f) => f.vars.includes(x)).flatMap((f) => f.vars))]; if (!best || vars.length < best.vars.length) best = { x, vars }; });
    const vars = [best.x, ...best.vars.filter((v) => v !== best.x)], t = join(list.filter((f) => f.vars.includes(best.x)), vars), out = new Float64Array(t.length / S);
    if (vars.length > (S === 5 ? 7 : 10)) return undefined;
    for (let i = 0; i < t.length; i++) out[Math.floor(i / S)] += t[i];
    const top = Math.max(...out); if (!top) return null;
    list = [...list.filter((f) => !f.vars.includes(best.x)), { vars: vars.slice(1), t: out.map((v) => v / top) }];
    left.delete(best.x);
  }
  if (A === B) return undefined;
  const t = join(list, [A, B]), sum = t.reduce((s, v) => s + v, 0);
  return sum ? Array.from(t, (v) => v / sum) : null;
}
// The couples a next child can be asked about: partners as drawn, and someone without a partner with a well, unrelated one ('+' and the person)
function riskCouples(d, id) {
  const P = d.people, ok = Object.values(d.unions).filter((u) => bornP(P[u.a]) && bornP(P[u.b]) && !(P[u.a].sex === P[u.b].sex && P[u.a].sex !== 'U')).map((u) => u.id);
  const solo = [...new Set([id, d.proband])].filter((x) => P[x] && bornP(P[x]) && P[x].sex !== 'U' && !unionsOf(d, x).length).map((x) => '+' + x);
  const mine = (k) => (k[0] === '+' ? k === '+' + id : d.unions[k].a === id || d.unions[k].b === id), has = (k) => k[0] !== '+' && d.unions[k].children.includes(id);
  return [...ok, ...solo].sort((x, y) => mine(y) - mine(x) || has(y) - has(x));
}
function nextChild(doc, couple, cid, mode, opt = {}) {
  let d = doc, a, b;
  if (couple[0] === '+') { d = cloneDoc(doc); a = couple.slice(1); b = addPartner(d, a); d.people[b].health = 'well'; } else { a = d.unions[couple].a; b = d.unions[couple].b; }
  const at = { a, b, extra: couple[0] === '+' };
  if (mode === 'MT') { const m = [a, b].find((x) => d.people[x].sex === 'F'), p = m && d.people[m]; return { ...at, mt: !m ? 'unk' : cid in p.aff || cid in p.car ? 'yes' : Object.keys(d.people).some((x) => cid in d.people[x].aff && maternal(d, x, m)) ? 'line' : 'no' }; }
  const j = coupleStates(d, a, b, cid, mode, opt);
  if (!j) return { ...at, bad: j === null ? 'fit' : 'big' };
  const S = isX(mode) ? 5 : 3, kid = Array(S).fill(0), of = [Array(S).fill(0), Array(S).fill(0)];
  j.forEach((v, i) => { const x = i % S, y = Math.floor(i / S); of[0][x] += v; of[1][y] += v; for (let c = 0; c < S; c++) kid[c] += v * passOn(mode, c, x, y); });
  const gene = of.map((v) => (isX(mode) ? v[1] + v[3] + v[4] : v[1] + v[2]));
  return isX(mode) ? { ...at, gene, son: kid[1] * 2, girl1: kid[3] * 2, girl2: kid[4] * 2 } : { ...at, gene, none: kid[0], one: kid[1], two: kid[2] };
}
// The same mother's line: mitochondria come from the mother alone
const motherLine = (d, x) => { const out = []; for (let y = x, n = 0; y && n < 40; n++) { out.push(y); const u = bioParents(d, y); y = u.find((z) => d.people[z].sex === 'F'); } return out; };
const maternal = (d, a, b) => { const l = motherLine(d, a); return motherLine(d, b).some((x) => l.includes(x)); };
// How a chance is written: { kind: 'low' | 'all' | 'most' | 'in' | 'pct', a, b, about, pct }
function chance(p) {
  if (p < 5e-5) return { kind: 'low' };
  if (p > 1 - 5e-5) return { kind: 'all' };
  if (p > 0.99) return { kind: 'most' };
  const pct = +(p * 100).toPrecision(p < 0.1 ? 2 : 3);
  for (let b = 2; b <= 16; b++) { const a = Math.round(p * b); if (a > 0 && a < b && Math.abs(p - a / b) < 5e-4) return { kind: 'in', a, b, pct }; }
  if (p < 0.2) return { kind: 'in', a: 1, b: +(1 / p).toPrecision(2), about: true, pct };
  return { kind: 'pct', pct: Math.round(p * 100) };
}

/* ---------- Family timeline ----------
   Years come from "years of life" and the couple's years; other years are worked out from ages and marked as about.
   Years before Christ are negative. A year of 2400 or later is read as Buddhist era. */
const readYear = (text, bc) => {
  const s = String(text || ''), n = (s.match(/\d{3,4}/g) || s.match(/\d{1,2}/g) || []).pop();
  if (!n) return null;
  const be = +n >= 2400 || /พ\.?\s?ศ/.test(s), old = /\bb\.?c|ก่อน/i.test(s) || (bc && !/\ba\.?d|\bc\.?e/i.test(s));
  return { y: old ? -n : be ? n - 543 : +n, be, about: /\bc\.|\bca\b|~|\?|about|ประมาณ|ราว/i.test(s), digits: n.length };
};
function lifeYears(text) {
  const s = String(text || '').replace(/(\d{4})-\d{1,2}-\d{1,2}/g, '$1'), parts = s.split(/\s*(?:[–—-]|ถึง|\bto\b)\s*/), bc = /\bb\.?c|ก่อน/i.test(parts[parts.length - 1]);
  if (parts.length < 2) return /^\s*(d\.|died|†|เสีย|ตาย|ถึงแก่)/i.test(s) ? { died: readYear(s) } : { born: readYear(s) };
  const born = readYear(parts[0], bc), died = readYear(parts[1]);
  if (born && died && born.y > 999 && died.digits < 3 && died.y >= 0) died.y += Math.floor(born.y / 100) * 100; // 1819–61
  return { born, died };
}
const midAge = (text) => { const r = range(text); return r && r[1] - r[0] <= 10 ? Math.floor((r[0] + r[1]) / 2) : null; };
const EVENTS = ['born', 'couple', 'dx', 'end', 'died'];
function familyEvents(d, thisYear) {
  const P = d.people, now = (readYear(d.meta.date.replace(/(\d{4})-\d{1,2}-\d{1,2}/, '$1')) || { y: thisYear }).y, list = [], none = [], births = {};
  let be = false;
  const add = (e) => { list.push(e); };
  Object.keys(P).forEach((id) => {
    const p = P[id], l = lifeYears(p.lived), age = midAge(p.age), dead = p.status === 'dead', n = list.length;
    if (!bornP(p) || p.count > 1) return;
    const born = l.born || (dead ? l.died && age !== null && { y: l.died.y - age, about: true } : age !== null && { y: now - age, about: true }) || null;
    const died = l.died || (dead && l.born && age !== null ? { y: l.born.y + age, about: true } : null);
    be = be || [l.born, l.died].some((x) => x && x.be);
    if (born) { births[id] = born.y; add({ kind: 'born', y: born.y, about: born.about, ids: [id] }); }
    if (died) add({ kind: 'died', y: died.y, about: died.about, ids: [id] });
    if (born) d.conditions.forEach((c) => { const a = c.id in p.aff ? midAge(p.aff[c.id]) : null; if (a !== null) add({ kind: 'dx', y: born.y + a, about: true, ids: [id], c: c.id }); });
    if (list.length === n) none.push(id);
  });
  Object.values(d.unions).forEach((u) => {
    const a = readYear(u.year), b = u.status === 'sep' || u.status === 'div' ? readYear(u.endYear) : null;
    be = be || [a, b].some((x) => x && x.be);
    if (a) add({ kind: 'couple', y: a.y, about: a.about, ids: [u.a, u.b], u: u.id });
    if (b) add({ kind: 'end', y: b.y, about: b.about, ids: [u.a, u.b], u: u.id, how: u.status });
  });
  const mine = births[d.proband], gone = list.find((e) => e.kind === 'died' && e.ids[0] === d.proband);
  list.forEach((e) => { if (mine !== undefined && e.y >= mine && !(gone && e.y > gone.y)) e.mine = e.y - mine; });
  list.sort((a, b) => a.y - b.y || EVENTS.indexOf(a.kind) - EVENTS.indexOf(b.kind));
  return { list, none, be };
}
