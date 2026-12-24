/* ---------- The family history in words, and what is still missing from it ---------- */
const bornP = (p) => p.status === 'alive' || p.status === 'dead';
const negName = (x, t) => t.dx[x] || (x === 'cancer' ? t.anyCancer : x);
const CANCERS = ['breast', 'ovary', 'bowel', 'endo', 'lynchx'];

// Blood relatives recorded with a condition; for 'cancer' any of them
function kinWith(d, code) {
  const ids = d.conditions.filter((c) => (code === 'cancer' ? CANCERS.includes(c.code) || (!c.code && /cancer|carcinoma|lymphoma|leuk|melanoma|sarcoma|มะเร็ง/i.test(c.name)) : c.code === code)).map((c) => c.id);
  return Object.keys(d.people).filter((x) => x !== d.proband && ids.some((c) => c in d.people[x].aff) && bloodDegree(d, d.proband, x));
}
// The answer to a question about the whole family: 'yes' when the drawing shows someone, else what was asked
const askedOf = (d, k) => (kinWith(d, k).length ? 'yes' : d.asked[k] || '');

// Which side of the family a blood relative beyond parents, brothers, sisters and descendants belongs to: 0, 1 or -1
const sideOf = (d, id) => { const b = bloodPath(d, d.proband, id); return b && b.n > 1 ? b.side : -1; };
const anything = (p) => !!(p.age || p.status !== 'alive' || p.health || p.neg.length || p.notes || Object.keys(p.aff).length || Object.keys(p.car).length);

// What a careful history would still ask. rows = [{id, age, cause, health, onset: [condition ids]}], sides = sides with nothing recorded
function familyGaps(d) {
  const me = d.proband, P = d.people, rows = [];
  Object.keys(P).forEach((id) => {
    const p = P[id], deg = id === me ? 0 : bloodDegree(d, me, id);
    if (!bornP(p) || (id !== me && !deg)) return;
    const sick = Object.keys(p.aff).length > 0, side = sideOf(d, id), row = { id, deg, onset: Object.keys(p.aff).filter((c) => !p.aff[c].trim()) };
    if (deg > 2 && !sick) return; // distant relatives only when something is recorded about them
    if (side >= 0 && d.unk[side] && !sick) return;
    row.age = !p.age.trim() && p.count === 1;
    row.health = !sick && !p.health && !p.neg.length && !Object.keys(p.car).length;
    row.cause = p.status === 'dead' && !sick && !p.notes.trim();
    if (row.age || row.health || row.cause || row.onset.length) rows.push(row);
  });
  // a missing age at diagnosis can hide a high-risk family, so it comes first
  rows.sort((a, b) => (b.onset.length > 0) - (a.onset.length > 0) || a.deg - b.deg);
  const kin = Object.keys(P).filter((x) => x !== me && bloodDegree(d, me, x));
  const sides = P[me].adopted === 'in' ? [] : [0, 1].filter((n) => !d.unk[n] && !kin.some((x) => sideOf(d, x) === n && anything(P[x])));
  return { rows, sides, ask: ASK.filter((k) => !askedOf(d, k)) };
}

// Asked about the family, in one line each
function askedLines(d, t) {
  const of = (v) => ASK.filter((k) => askedOf(d, k) === v).map((k) => negName(k, t));
  const no = of('no'), unk = [...of('unk'), ...[0, 1].filter((n) => d.unk[n]).map((n) => t['side' + n])];
  return [no.length && [t.askNone, no.join(', ')], unk.length && [t.askUnk, unk.join(', ')]].filter(Boolean);
}

// Plain text for the medical record. Names, residence, relationship lines and households are never in it; notes only when asked for.
function summaryText(raw, lang, notes) {
  const t = TEXT[lang], th = lang === 'th', d = { ...raw, conditions: raw.conditions.map((c) => (c.code ? { ...c, name: t.dx[c.code] } : c)) }, me = d.proband, P = d.people;
  const low = (s) => (th ? s : s.charAt(0).toLowerCase() + s.slice(1)), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const num = (v) => (th ? withUnit(v, t).replace(/\u00A0/g, ' ') : v.trim());
  const at = (v) => (!v.trim() ? t.sNoOnset : v.trim() === '?' ? t.sUnkOnset : t.sAt(num(v)));
  const died = (p) => (!p.age.trim() ? t.sDiedNo : p.age.trim() === '?' ? t.sDiedUnk : t.sDied(num(p.age)));
  const who = (id) => { const p = P[id], a = p.status === 'alive' && p.age.trim() && p.age.trim() !== '?' ? `, ${num(p.age)}` : ''; return `${relationTo(d, id, lang)}${p.count > 1 ? ` (${p.many ? low(t.manyK) : t.people(p.count)})` : ''}${a}`; };
  const facts = (id) => {
    const p = P[id], out = [], any = Object.keys(p.aff).length || Object.keys(p.car).length;
    if (!bornP(p)) out.push(`${low(t[p.status])}${p.age ? ` (${p.age})` : ''}`);
    d.conditions.forEach((c) => { if (c.id in p.aff) out.push(`${c.code ? low(c.name) : c.name}${at(p.aff[c.id])}`); });
    d.conditions.forEach((c) => { if (c.id in p.car) out.push(t.sCar(c.code ? low(c.name) : c.name)); });
    thalWords(p, t).forEach((x) => out.push(x));
    if (p.gene) out.push(low(t[p.gene]));
    if (p.adopted) out.push(low(t[p.adopted]));
    if (p.neg.length) out.push(t.sNot(p.neg.map((x) => (t.dx[x] ? low(t.dx[x]) : x))));
    if (p.health === 'well') out.push(low(t.sWell));
    if (p.status === 'dead') { out.push(died(p)); if (!any && !p.neg.length && !p.health) out.push(low(t.sNoRec)); }
    if (p.health === 'unknown') out.push(low(t.sUnk));
    if (notes && p.notes.trim()) out.push(p.notes.trim());
    return out;
  };
  const line = (head, list) => `${cap(head)}: ${list.join(', ')}`, lines = [], group = { well: [], unknown: [], '': [] };
  const m = P[me], mine = facts(me), dx = !Object.keys(m.aff).length && !Object.keys(m.car).length && !m.neg.length && !m.health ? [...mine, low(t.sNoRec)] : mine;
  lines.push(line(`${t.sPatient}, ${low(t[m.sex])}${m.status === 'alive' && m.age.trim() ? `, ${num(m.age)}` : ''}`, dx));
  const order = Object.keys(P).filter((x) => x !== me).map((x) => [x, bloodDegree(d, me, x) || 0]).sort((a, b) => (a[1] || 99) - (b[1] || 99));
  order.forEach(([id, deg]) => {
    const p = P[id], told = Object.keys(p.aff).length || Object.keys(p.car).length || p.gene || p.neg.length;
    if (!deg && !told) return; // married into the family, nothing to tell
    if (told || (bornP(p) ? p.status === 'dead' && deg < 3 : deg < 3) || (notes && p.notes.trim())) lines.push(line(who(id), facts(id)));
    else if (deg < 3 || p.health) group[p.health].push(who(id).replace(', ', ' '));
  });
  [['well', t.sWell], ['unknown', t.sUnk], ['', t.sNoRec]].forEach(([k, label]) => { if (group[k].length) lines.push(line(label, group[k])); });
  Object.values(d.unions).filter((u) => isConsang(d, u)).forEach((u) => { const x = (y) => (y === me ? low(t.sPatient) : relationTo(d, y, lang)); lines.push(line(t.consang, [`${x(u.a)} ${t.sAnd} ${x(u.b)}${kinName(d, u, t) || u.degree ? ` (${kinName(d, u, t) || u.degree})` : ''}`])); });
  Object.values(d.unions).forEach((u) => { const r = thalRisk(P[u.a], P[u.b]).severe, x = (y) => (y === me ? low(t.sPatient) : relationTo(d, y, lang)); if (r) { const [a, b] = oneIn(r, 16); lines.push(line(t.thSum, [`${x(u.a)} ${t.sAnd} ${x(u.b)}: ${a === b ? t.thAll : t.inN(a, b)}`])); } });
  askedLines(d, t).forEach(([a, b]) => lines.push(line(a, [b])));
  famLines(d, t).forEach(([a, b]) => lines.push(line(a, [b])));
  const met = [...new Set(familyCriteria(d).hits.map((h) => h.rule))];
  if (met.length) lines.push(line(t.sMet, met.map((k) => t.rule[k])));
  return `${t.sHead}${d.meta.date ? ` (${d.meta.date})` : ''}\n${lines.join('\n')}`;
}
