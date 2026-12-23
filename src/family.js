// Thalassaemia couple risk, family assessment and ecomap. No DOM and no React here: tests call these functions directly.
//
// person.thA, person.thB = alpha and beta globin type ('' = not known)
// doc.fam = { stage: '' or '1'..'8', apgar: five of '' | '0' | '1' | '2', by: who answered }
// doc.eco = [{ id, kind, name, link: 'plain'|'strong'|'weak'|'stress', flow: ''|'in'|'out'|'both', who: '' (whole household) or a person id }]

/* ---------- Thalassaemia ----------
   The three severe diseases of the Thai prevention programme (homozygous alpha-0, homozygous beta, beta/Hb E):
   doi 10.7717/peerj.17054 and doi 10.1002/pd.2514. Alpha genes are on chromosome 16 and beta on chromosome 11, so they are passed on separately.
   Alleles: N normal, 1 alpha-0 (both genes lost), 2 alpha-plus (one gene lost), C Hb Constant Spring; B beta, E Hb E. */
const TH_ALLELES = {
  thA: { n: 'NN', a2: '2N', cs: 'CN', a1: '1N', a22: '22', a2cs: '2C', cscs: 'CC', hbh: '12', hbhcs: '1C' },
  thB: { n: 'NN', b: 'BN', e: 'EN', ee: 'EE', be: 'BE', bb: 'BB' },
};
const TH_SICK = ['hbh', 'hbhcs', 'be', 'bb'];
const TH_OUT = { thA: { barts: '11', hbh: '12', hbhcs: '1C' }, thB: { bb: 'BB', be: 'BE', ee: 'EE' } }, TH_SEVERE = ['barts', 'bb', 'be'];

// Chance of each disease in quarters: [{ key, n: 0..4, or null when it depends on a parent whose type is not known }]
function thalCross(gene, a, b) {
  const A = TH_ALLELES[gene][a], B = TH_ALLELES[gene][b];
  return Object.entries(TH_OUT[gene]).map(([key, [x, y]]) => {
    if (A && B) return { key, n: [...A].reduce((s, p) => s + [...B].filter((q) => (p === x && q === y) || (p === y && q === x)).length, 0) };
    const known = A || B;
    return { key, n: known && !known.includes(x) && !known.includes(y) ? 0 : null };
  });
}
// severe = chance of any of the three severe diseases, in sixteenths; null when a missing type could change it
function thalRisk(p, q) {
  const list = Object.keys(TH_OUT).flatMap((g) => thalCross(g, p[g], q[g])), of = (keys) => { const l = list.filter((x) => keys.includes(x.key)); return l.some((x) => x.n === null) ? null : l.reduce((s, x) => s + x.n, 0); };
  const a = of(['barts']), b = of(['bb', 'be']);
  return { list, severe: a === null || b === null ? null : 16 - (4 - a) * (4 - b), none: !p.thA && !p.thB && !q.thA && !q.thB };
}
const oneIn = (n, of) => { let a = n, b = of; while (b) [a, b] = [b, a % b]; return [n / (a || 1), of / (a || 1)]; };
// Sets the type and keeps the shading on the drawing in step: a trait is a carrier, a disease is affected
function setThal(d, id, gene, v) {
  const p = d.people[id], state = () => (TH_SICK.includes(p.thA) || TH_SICK.includes(p.thB) ? 'aff' : [p.thA, p.thB].some((x) => x && x !== 'n') ? 'car' : '');
  p[gene] = v;
  let c = d.conditions.find((x) => x.code === 'thal');
  const now = state();
  if (!c && now && d.conditions.length < MAX_CONDITIONS) { c = { id: 'c' + d.next++, name: '', code: 'thal' }; d.conditions.push(c); }
  if (!c) return;
  if (now === 'aff') { if (!(c.id in p.aff)) p.aff[c.id] = ''; delete p.car[c.id]; } else {
    if (p.aff[c.id] === '') delete p.aff[c.id]; // an age at diagnosis was typed by hand: leave that alone
    if (now && !(c.id in p.aff)) p.car[c.id] = 1; else delete p.car[c.id];
  }
}
const thalWords = (p, t) => [['thA', p.thA], ['thB', p.thB]].filter(([, v]) => v && v !== 'n').map(([g, v]) => t[g][v]);

/* ---------- Family assessment ----------
   Life cycle: Duvall's eight stages. Family APGAR: Smilkstein 1978 (J Fam Pract 6:1231-9);
   score groups as given in doi 10.1186/s12930-016-0028-9. */
const APGAR = 5, blankFam = () => ({ stage: '', apgar: Array(APGAR).fill(''), by: '' });
const apgarSum = (fam) => (fam.apgar.every((x) => x !== '') ? fam.apgar.reduce((s, x) => s + +x, 0) : null);
const apgarBand = (n) => (n >= 7 ? 'good' : n >= 4 ? 'mod' : 'sev');
// Stage from the age of the oldest child, up to the teenage years; later stages need to be asked.
// The patient's own children count; for a patient under 20 without children, the patient and brothers and sisters.
function stageGuess(d) {
  const me = d.people[d.proband], age = (x) => { const p = d.people[x]; return p.status === 'alive' ? range(p.age) : null; };
  const own = unionsOf(d, d.proband), kids = own.flatMap((u) => u.children).filter((x) => bornP(d.people[x]));
  const mine = range(me.age), up = parentsOf(d, d.proband), list = kids.length ? kids : mine && mine[1] < 20 && up ? up.children.filter((x) => bornP(d.people[x])) : [];
  if (!list.length) return own.some((u) => !u.status || u.status === 'cohab') && mine && mine[1] < 45 ? { stage: '1', why: 'pair' } : null;
  const ages = list.map(age).filter(Boolean);
  if (ages.length < list.length) return null; // the oldest may be the one without an age
  const old = Math.max(...ages.map((a) => a[0]));
  return old < 2.5 ? { stage: '2', old } : old < 6 ? { stage: '3', old } : old < 13 ? { stage: '4', old } : old < 20 ? { stage: '5', old } : { stage: '', old };
}
function famLines(d, t) {
  const f = d.fam, n = apgarSum(f);
  return [f.stage && [t.famStage, `${f.stage}. ${t.stages[f.stage - 1]}`], n !== null && [t.famApgar, `${n}/10 (${t.apBand[apgarBand(n)]})${f.by ? `, ${t.famBy} ${f.by}` : ''}`]].filter(Boolean);
}

/* ---------- Ecomap ---------- */
const ECO_KINDS = ['work', 'school', 'kin', 'friends', 'neigh', 'faith', 'clinic', 'hospital', 'vhv', 'welfare', 'money', 'leisure', 'other'], ECO_LINKS = ['plain', 'strong', 'weak', 'stress'], ECO_FLOWS = ['', 'in', 'out', 'both'], MAX_ECO = 14;
// The household in the centre: the first circled one with the patient in it, else the patient alone
const ecoHome = (d) => { const h = d.homes.find((m) => m.members.includes(d.proband)); return h ? h.members : [d.proband]; };
function ecoLayout(d, lay) {
  const ids = ecoHome(d).filter((x) => lay.pos[x]), rows = [...new Set(ids.map((x) => lay.pos[x].gen))].sort((a, b) => a - b).map((g) => ids.filter((x) => lay.pos[x].gen === g).sort((a, b) => lay.pos[a].x - lay.pos[b].x));
  // a long generation is broken into lines of five
  const lines = rows.flatMap((r) => Array.from({ length: Math.ceil(r.length / 5) }, (_, i) => r.slice(i * 5, i * 5 + 5))), DX = 84, DY = 92;
  const at = {};
  lines.forEach((r, i) => r.forEach((x, j) => { at[x] = [(j - (r.length - 1) / 2) * DX, (i - (lines.length - 1) / 2) * DY - 10]; }));
  const R = Math.max(100, ...Object.values(at).map(([x, y]) => Math.hypot(Math.abs(x) + 34, Math.abs(y + 10) + 40)));
  const n = d.eco.length, r = 52, rx = R + 230, ry = R + 150;
  const nodes = d.eco.map((e, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n, x = rx * Math.cos(a), y = ry * Math.sin(a), to = e.who && at[e.who] ? at[e.who] : [0, 0], stop = e.who && at[e.who] ? 24 : R + 3;
    const len = Math.hypot(to[0] - x, to[1] - y), ux = (to[0] - x) / len, uy = (to[1] - y) / len;
    return { e, x, y, from: [x + ux * (r + 3), y + uy * (r + 3)], to: [to[0] - ux * stop, to[1] - uy * stop] };
  });
  return { at, R, r, nodes, w: 2 * (rx + r + 20), h: 2 * (ry + r + 14) };
}

/* ---------- Page setup ---------- */
const PAPER = { a4: [210, 297], a3: [297, 420], letter: [216, 279] }, MARGINS = { narrow: 6, normal: 10, wide: 20 }, PX_MM = 1240 / 277;
const LEGEND_AT = ['bottom', 'top', 'right', 'none'];
const cleanPage = (r) => ({ size: PAPER[r && r.size] ? r.size : 'a4', land: !(r && r.land === false), margin: MARGINS[r && r.margin] ? r.margin : 'normal', many: !!(r && r.many), title: !(r && r.title === false), legend: LEGEND_AT.includes(r && r.legend) ? r.legend : 'bottom' });
// Paper and the room inside the margins, in mm; note = height kept for the line "Page 1 of 4"
function pageBox(page, note = 0) { const s = PAPER[page.size], [w, h] = page.land ? [s[1], s[0]] : s, m = MARGINS[page.margin]; return { w, h, m, iw: w - 2 * m, ih: h - 2 * m - 5 - note }; }
const pagePx = (page) => { const b = pageBox(page, 6); return [Math.round(b.iw * PX_MM), Math.round(b.ih * PX_MM)]; };
// What falls on each page, in sheet units, and how large the standard text (11 units) prints
function pageFrames(plan, page) {
  if (page.many && plan.pages.length > 1) return { rects: plan.pages.map((p) => p.view), pt: (11 / PX_MM) * 2.835 };
  const b = pageBox(page), s = Math.max(plan.W / b.iw, plan.H / b.ih);
  return { rects: [[(plan.W - b.iw * s) / 2, 0, b.iw * s, b.ih * s]], pt: (11 / s) * 2.835 };
}
const unite = (rects) => { const x = Math.min(...rects.map((r) => r[0])), y = Math.min(...rects.map((r) => r[1])); return [x, y, Math.max(...rects.map((r) => r[0] + r[2])) - x, Math.max(...rects.map((r) => r[1] + r[3])) - y]; };
