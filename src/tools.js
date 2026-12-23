// Family templates, format painter, showing part of a family, and the inheritance pattern check. No DOM and no React here.

/* ---------- Templates ---------- */
const TEMPLATES = (() => {
  const child = (sex, more) => { const d = newDoc(sex), u = addParents(d, 'p1'); return [d, u, ...more.map((s) => addSibling(d, 'p1', s))]; };
  const mother = (d, u) => fatherMother(d, u)[1], last = (d, x) => unionsOf(d, x).slice(-1)[0];
  return {
    nuclear: () => { const [d, u, b] = child('F', ['M']); saveHome(d, null, '', [u.a, u.b, 'p1', b]); return d; },
    three: () => buildFamily({ sex: 'F', brothers: 1, sisters: 1, sons: 1, daughters: 1, grandparents: true, pUncles: 0, pAunts: 0, mUncles: 0, mAunts: 0 }),
    single: () => { const [d, u, b] = child('F', ['M']); d.unions[u.id].status = 'sep'; saveHome(d, null, '', [mother(d, u), 'p1', b]); return d; },
    blended: () => {
      const d = newDoc('F'); addPartner(d, 'p1');
      const old = last(d, 'p1'); old.status = 'div';
      const hers = addChild(d, 'p1', 'M', old.id); addPartner(d, 'p1');
      const now = last(d, 'p1'), him = partnerIn(now, 'p1'), ours = addChild(d, 'p1', 'F', now.id); addPartner(d, him);
      const before = last(d, him); before.status = 'div';
      saveHome(d, null, '', ['p1', him, hers, ours, addChild(d, him, 'F', before.id)]);
      return d;
    },
    grand: () => { const [d, u] = child('M', []), g = addParents(d, mother(d, u)); d.people[mother(d, g)].carer = true; saveHome(d, null, '', [g.a, g.b, 'p1']); return d; },
  };
})();

/* ---------- Format painter ---------- */
// The symbol colour and the conditions go to the other person. Nothing recorded about them is taken away, and ages at diagnosis are not copied.
const canPaint = (d, id) => { const p = d.people[id]; return !!p && !!(p.color || Object.keys(p.aff).length || Object.keys(p.car).length); };
function paintOn(d, from, to) {
  const a = d.people[from], b = d.people[to];
  if (!a || !b || from === to) return false;
  b.color = a.color;
  if (bornP(b)) {
    Object.keys(a.aff).forEach((c) => { if (!(c in b.aff)) { b.aff[c] = ''; delete b.car[c]; } });
    Object.keys(a.car).forEach((c) => { if (!(c in b.aff)) b.car[c] = 1; });
  }
  return true;
}

/* ---------- Showing part of the family ----------
   near1, near2: relatives up to that degree; side0, side1: the father's or mother's family */
const ONLY = ['near1', 'near2', 'side0', 'side1'];
function onlyDoc(d, kind) {
  const me = d.proband, keep = new Set([me]), n = +kind.slice(-1), near = kind.startsWith('near'), P = Object.keys(d.people);
  P.forEach((x) => { const b = x !== me && bloodPath(d, me, x); if (b && (near ? bloodDegree(d, me, x) <= n : b.n < 2 || b.side === n)) keep.add(x); });
  // someone related on both sides belongs to both; a couple with a child who is shown is shown whole
  const us = Object.values(d.unions);
  us.forEach((u) => { if (u.children.some((c) => keep.has(c)) && (keep.has(u.a) || keep.has(u.b))) { keep.add(u.a); keep.add(u.b); } });
  us.forEach((u) => { if (near ? u.a === me || u.b === me : keep.has(u.a) !== keep.has(u.b)) { if (keep.has(u.a) || keep.has(u.b)) { keep.add(u.a); keep.add(u.b); } } });
  const cut = () => {
    const o = cloneDoc(d), has = (x) => keep.has(x);
    P.forEach((x) => { if (!has(x)) delete o.people[x]; });
    Object.values(o.unions).forEach((u) => { if (!has(u.a) || !has(u.b)) delete o.unions[u.id]; else u.children = u.children.filter(has); });
    o.ties = o.ties.filter((q) => has(q.a) && has(q.b));
    o.arts = o.arts.filter((q) => has(q.person) && has(q.child) && parentsOf(o, q.child));
    o.homes = o.homes.map((h) => ({ ...h, members: h.members.filter(has) })).filter((h) => h.members.length);
    o.memos = o.memos.filter((m) => has(m.near));
    return o;
  };
  let o = cut();
  const lost = removalSet(o, null); // nothing may float without a line to the patient
  if (lost.length) { lost.forEach((x) => keep.delete(x)); o = cut(); }
  const all = autoPlaces(d);
  o.order = withNudges(d, all.rows, all.x).rows.map((r) => r.filter((x) => keep.has(x))).filter((r) => r.length);
  return o;
}
// Everyone keeps the number they have in the whole family
function keepNumbers(part, full) {
  const pos = Object.fromEntries(Object.entries(part.pos).map(([x, p]) => [x, full.pos[x] ? { ...p, gen: full.pos[x].gen, num: full.pos[x].num } : p]));
  return { ...part, pos, rowGen: part.rows.map((r) => pos[r[0]].gen) };
}

/* ---------- Inheritance pattern check ----------
   One gene, looked at child by child. Checked against papers:
   AD  one affected child of healthy parents can be a new mutation (94 of 133 in Toufaily 2018, doi 10.1002/bdr2.1101); penetrance is often
       incomplete or rises with age (Kingdom 2022, doi 10.3389/fgene.2022.920390)
   AR  parent and child can both be affected when the other parent is a carrier (pseudodominance: Tarp 2000, PMID 11107991)
   X   females are affected to a very variable degree, so "recessive" and "dominant" are only the two ends (Dobyns 2004, doi 10.1002/ajmg.a.30123);
       haemophilia carriers can bleed (Garagiola 2021, doi 10.1038/s41431-020-00742-4)
   MT  passed on by the mother, who can be well with a low level of the mutation, or a new mutation (Bernardino Gomes 2021, doi 10.1093/hmg/ddab156)
    not = people the pattern cannot explain without a new mutation,
   a carrier without illness or another father; rare = people it explains only with a coincidence. */
const PATTERNS = ['AD', 'AR', 'XR', 'XD', 'MT'], MANY_CAUSES = ['dm', 'htn', 'chd', 'stroke', 'lipid', 'asthma'];
function patternCheck(d, cid) {
  const P = d.people, out = Object.fromEntries(PATTERNS.map((k) => [k, { not: [], rare: [], fresh: [] }])), fresh = []; // fresh: affected, with two healthy parents
  const sick = (x) => !!x && bornP(P[x]) && cid in P[x].aff, car = (x) => !!x && cid in P[x].car, well = (x) => !!x && bornP(P[x]) && P[x].health !== 'unknown' && !sick(x), clear = (x) => well(x) && !car(x);
  Object.keys(P).forEach((c) => {
    if (!bornP(P[c]) || P[c].adopted === 'in') return;
    const ps = bioParents(d, c), f = ps.find((x) => P[x].sex === 'M'), m = ps.find((x) => P[x].sex === 'F'), male = P[c].sex === 'M', female = P[c].sex === 'F', add = (k, how) => out[k][how].push(c);
    if (!f || !m) return;
    if (sick(c)) {
      const has = (x) => sick(x) || car(x), one = (has(f) && clear(m)) || (has(m) && clear(f)), kin = !!kinship(d, f, m);
      if (clear(f) && clear(m)) { fresh.push(c); }
      else if (well(f) && well(m)) { add('AD', 'rare'); add('XD', female || !clear(m) ? 'rare' : 'not'); } // through a carrier who is well
      if (one && !kin) add('AR', 'rare');
      if (male && clear(m) && !well(f)) add('XD', sick(f) ? 'not' : 'rare');
      if (male && sick(f) && clear(m) && !kin) add('XR', 'not'); // father to son
      else if (female && (well(f) || (sick(f) && clear(m) && !kin))) add('XR', 'rare');
      if (sick(f) && clear(m)) add('MT', 'not'); else if (well(m)) add('MT', 'rare');
    } else if (well(c)) {
      if (sick(f) && sick(m)) add('AR', 'not');
      if (male && sick(m)) add('XR', 'rare');
      if (female && sick(f)) add('XD', car(c) ? 'rare' : 'not');
      if (sick(m)) add('MT', 'rare');
    }
  });
  const ill = Object.keys(P).filter(sick);
  ['AD', 'XD'].forEach((k) => { if (fresh.length > 1) out[k].not.push(...fresh); else out[k].fresh = fresh; });
  return { ill, few: ill.length < 2, rows: PATTERNS.map((k) => ({ k, ...out[k], fit: out[k].not.length ? 'no' : out[k].rare.length + out[k].fresh.length ? 'less' : 'yes' })).sort((a, b) => ['yes', 'less', 'no'].indexOf(a.fit) - ['yes', 'less', 'no'].indexOf(b.fit)) };
}
