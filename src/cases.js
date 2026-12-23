// Made-up families for the examples and for practice. No DOM and no React here: tests call these functions directly.
//   hd    Huntington disease: dominant, earlier illness through the father (doi 10.3233/JHD-231523), tests of minors (doi 10.1002/ajmg.b.32582)
//   thal  beta-thalassaemia / Hb E in two children of two carriers (PMID 22089614)
//   lynch Lynch syndrome (doi 10.1111/apt.16826) in a family that meets Amsterdam II (doi 10.1016/s0016-5085(99)70510-x)
//   midd  m.3243A>G: diabetes and hearing loss through the mother (doi 10.1111/dom.70240, 10.1016/j.ymgme.2026.110326)
//   xld   X-linked hypophosphataemia (doi 10.1016/S0140-6736(24)01305-9)
const caseKit = (sex) => {
  const d = newDoc(sex), who = (x, age, more, id = mkPerson(d, x)) => { Object.assign(d.people[id], { age }, more); return id; };
  return { d, who, dx: (name, code = '') => { const id = 'c' + d.next++; d.conditions.push({ id, name, code }); return (at, died) => ({ aff: { [id]: at }, ...(died ? { status: 'dead' } : {}) }); } };
};
const DEAD = { status: 'dead' };
function buildThal() {
  const { d, who } = caseKit('F'), me = who('F', '29', {}, 'p1'), man = who('M', '32');
  const f = who('M', '58'), m = who('F', '55'), mf = who('M', '61'), mm = who('F', '57');
  mkUnion(d, f, m, [me, who('F', '25')]); mkUnion(d, mf, mm, [who('M', '35'), man]);
  const son = who('M', '7'), girl = who('F', '5'), baby = who('F', '2'); mkUnion(d, man, me, [son, girl, baby]);
  Object.entries({ [f]: 'b', [m]: 'n', [me]: 'b', [mf]: 'n', [mm]: 'e', [man]: 'e', [son]: 'be', [girl]: 'be', [baby]: 'n' }).forEach(([id, v]) => setThal(d, id, 'thB', v));
  [me, man].forEach((x) => setThal(d, x, 'thA', 'n'));
  return d;
}
function buildHD() {
  const { d, who, dx } = caseKit('F'), hd = dx('Huntington disease'), me = who('F', '26', {}, 'p1');
  const f = who('M', '57', hd('42', true)), aunt = who('F', '60', hd('49')), uncle = who('M', '66');
  mkUnion(d, who('M', '68', hd('52', true)), who('F', '89'), [uncle, aunt, f]);
  mkUnion(d, f, who('F', '55'), [who('M', '29', hd('19')), me]); mkUnion(d, who('M', '62'), aunt, [who('M', '34'), who('F', '31')]);
  return d;
}
function buildLynch() {
  const { d, who, dx } = caseKit('F'), bowel = dx('', 'bowel'), endo = dx('', 'endo'), me = who('F', '35', {}, 'p1');
  const m = who('F', '63', endo('46')), uncle = who('M', '47', bowel('44', true));
  mkUnion(d, who('M', '62', bowel('58', true)), who('F', '86'), [uncle, m, who('F', '59')]);
  mkUnion(d, who('M', '66'), m, [who('M', '39'), me]); mkUnion(d, uncle, who('F', '64'), [who('M', '36'), who('F', '33')]);
  return d;
}
function buildMidd() {
  const { d, who, dx } = caseKit('M'), sick = dx('Diabetes and hearing loss'), me = who('M', '31', sick('28'), 'p1');
  const m = who('F', '56', sick('36')), uncle = who('M', '59', sick('41')), aunt = who('F', '52', sick('33'));
  mkUnion(d, who('M', '84'), who('F', '71', sick('45', true)), [uncle, m, aunt]);
  mkUnion(d, uncle, who('F', '57'), [who('M', '34'), who('F', '32'), who('M', '29')]);
  mkUnion(d, who('M', '60'), m, [who('F', '35', sick('30')), me]); mkUnion(d, aunt, who('M', '54'), [who('F', '27', sick('24')), who('M', '25', sick('23'))]);
  return d;
}
function buildXR() {
  const { d, who } = caseKit('M'), c = 'c' + d.next++; d.conditions.push({ id: c, name: '', code: 'haem' });
  const ill = { aff: { [c]: '' } }, car = { car: { [c]: 1 } }, me = who('M', '6', ill, 'p1'), m = who('F', '33', car), aunt = who('F', '38', car);
  mkUnion(d, who('M', '66', ill), who('F', '64'), [aunt, who('M', '36'), m]);
  mkUnion(d, who('M', '40'), aunt, [who('M', '14', ill), who('F', '11')]); mkUnion(d, m, who('M', '35'), [who('M', '9'), me]);
  return d;
}
function buildXD() {
  const { d, who, dx } = caseKit('F'), sick = dx('X-linked hypophosphataemia'), me = who('F', '4', sick('2'), 'p1');
  const m = who('F', '31', sick('3')), sis = who('F', '36', sick('2'));
  mkUnion(d, who('M', '63', sick('')), who('F', '61'), [sis, who('M', '34'), m, who('M', '28')]);
  mkUnion(d, who('M', '38'), sis, [who('M', '10', sick('1')), who('F', '8')]); mkUnion(d, m, who('M', '33'), [who('M', '6'), me]);
  return d;
}
// One close relative with heart disease, one grandmother with breast cancer
function buildAges(heart, breast) {
  const { d, who, dx } = caseKit('F'), chd = dx('', 'chd'), br = dx('', 'breast'), me = who('F', '40', {}, 'p1'), f = who('M', '70', chd(heart)), m = who('F', '67');
  mkUnion(d, who('M', '80', DEAD), who('F', '84', br(breast, true)), [f, who('F', '65')]); mkUnion(d, who('M', '75', DEAD), who('F', '90'), [m]);
  mkUnion(d, f, m, [who('M', '43'), me]);
  return d;
}

/* ---------- Practice ---------- */
// ask 'inh': the answer is ans. ask 'crit': the answer is worked out by familyCriteria, so it always agrees with the Criteria window.
const PRACTICE = [
  { k: 'hd', ask: 'inh', ans: 'AD', build: buildHD }, { k: 'thal', ask: 'inh', ans: 'AR', build: buildThal }, { k: 'midd', ask: 'inh', ans: 'MT', build: buildMidd },
  { k: 'xr', ask: 'inh', ans: 'XR', build: buildXR }, { k: 'xld', ask: 'inh', ans: 'XD', build: buildXD },
  { k: 'fhs', ask: 'crit', build: buildExample }, { k: 'lynch', ask: 'crit', build: buildLynch }, { k: 'heart', ask: 'crit', build: () => buildAges('51', '78') }, { k: 'none', ask: 'crit', build: () => buildAges('66', '78') },
];
// What the student sees first: no carriers, blood types or disease name, because these give the pattern away
function practiceDoc(q, name) {
  const d = q.build(); d.ties = []; d.homes = []; d.unions = Object.fromEntries(Object.entries(d.unions).map(([k, u]) => [k, { ...u, year: '' }]));
  if (q.ask !== 'inh') return d;
  Object.values(d.people).forEach((p) => { p.car = {}; p.thA = p.thB = ''; });
  d.conditions = d.conditions.map((c) => ({ ...c, name, code: '' }));
  return d;
}
const practiceAnswer = (q) => (q.ask === 'inh' ? q.ans : familyCriteria(q.build()).hits.length ? 'yes' : 'no');
// 'right', 'near' (the rules allow it, but another pattern fits better) or 'wrong'
function practiceMark(q, x) {
  if (x === practiceAnswer(q)) return 'right';
  const d = practiceDoc(q, 'x');
  return q.ask === 'inh' && patternCheck(d, d.conditions[0].id).rows.find((r) => r.k === x).fit === 'yes' ? 'near' : 'wrong';
}
const shuffled = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
