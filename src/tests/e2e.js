// Runs inside index.html (see test.js). Returns a list of [name, passed, detail].
window.__pedigreeTests = async () => {
  const out = [];
  const ok = (name, cond, detail) => out.push([name, !!cond, cond ? '' : String(detail === undefined ? '' : detail)]);
  const throws = (f) => { try { f(); return false; } catch (e) { return true; } };
  const lay = (d) => layout(d, {});
  // Rules every drawing must keep
  const check = (d) => {
    const l = lay(d), ids = Object.keys(d.people);
    if (ids.some((p) => !l.pos[p] || !isFinite(l.pos[p].x) || !isFinite(l.pos[p].y))) return 'someone is not placed';
    if (l.rows.flat().length !== ids.length) return 'someone is drawn twice';
    for (const r of l.rows) for (let i = 1; i < r.length; i++) if (l.pos[r[i]].x - l.pos[r[i - 1]].x < GX - 2) return 'symbols too close';
    for (const u of Object.values(d.unions)) for (const c of u.children) if (l.pos[c].y <= Math.max(l.pos[u.a].y, l.pos[u.b].y)) return 'child not below parents';
    for (const c of l.couples) if (c.pts) for (const p of ids) if (p !== c.u.a && p !== c.u.b && c.pts.slice(1).some((e, i) => { const [x0, y0] = c.pts[i], q = l.pos[p]; return q.x + 19 > Math.min(x0, e[0]) && q.x - 19 < Math.max(x0, e[0]) && q.y + 19 > Math.min(y0, e[1]) && q.y - 19 < Math.max(y0, e[1]); })) return 'a partner line runs through someone';
    const bars = l.couples.filter((c) => c.kids).map((c) => c.kids);
    for (let i = 0; i < bars.length; i++) for (let j = 0; j < i; j++) if (bars[i].barY === bars[j].barY && bars[i].lo <= bars[j].hi && bars[j].lo <= bars[i].hi) return 'sibling lines of two families touch';
    return '';
  };
  const none = { sex: 'F', brothers: 0, sisters: 0, sons: 0, daughters: 0, grandparents: true, pUncles: 0, pAunts: 0, mUncles: 0, mAunts: 0 };

  let d = buildFamily({ ...none, brothers: 1, sisters: 1, sons: 1, daughters: 1, pUncles: 1, mAunts: 2 });
  ok('quick start: head count', Object.keys(d.people).length === 1 + 2 + 4 + 2 + 3 + 3, Object.keys(d.people).length);
  ok('quick start: layout rules', !check(d), check(d));
  let l = lay(d);
  const pu = parentsOf(d, d.proband);
  ok('father left of mother', l.pos[pu.a].x < l.pos[pu.b].x);
  ok('proband is in generation III', placeName(l, d.proband).startsWith('III-'), placeName(l, d.proband));
  ok('three-generation rows, oldest first', l.rows.length === 4 && l.rows[0].length === 4);

  // first cousins who marry
  d = newDoc('F');
  addParents(d, 'p1');
  const aunt = addSibling(d, parentsOf(d, 'p1').b, 'M'), cousin = addChild(d, aunt, 'M');
  ok('link cousins', linkPartners(d, 'p1', cousin));
  const cu = unionsOf(d, 'p1')[0];
  ok('cousins found as consanguineous', isConsang(d, cu) && kinship(d, 'p1', cousin).join() === '2,2', kinship(d, 'p1', cousin));
  addChild(d, 'p1', 'F', cu.id);
  ok('cousin marriage: layout rules', !check(d), check(d));
  l = lay(d);
  ok('cousin partners stand together', l.couples.find((c) => c.id === cu.id).liftY === null);
  ok('cannot link twice, or to a grandparent', !linkPartners(d, 'p1', cousin) && !linkPartners(d, 'p1', parentsOf(d, parentsOf(d, 'p1').b).a));
  d.people.p1.adopted = 'in';
  ok('adopted-in child is not a blood relative', !isConsang(d, cu));

  // twins
  d = newDoc('M');
  const tw = addTwin(d, 'p1'), sib = addSibling(d, 'p1', 'F');
  let ch = parentsOf(d, 'p1').children;
  ok('sibling is never put between twins', Math.abs(ch.indexOf('p1') - ch.indexOf(tw)) === 1);
  moveSibling(d, sib, -1);
  ch = parentsOf(d, 'p1').children;
  ok('moving a sibling keeps twins together', ch[0] === sib && Math.abs(ch.indexOf('p1') - ch.indexOf(tw)) === 1, ch);
  removePerson(d, tw);
  ok('last twin is no longer a twin', d.people.p1.twin === '');

  {
    // chance for the next child: against a plain count of every possible family, for each pattern
    const brute = (d, u, c, mode, opt) => {
      const X = mode[0] === 'X', S = X ? 5 : 3, ids = Object.keys(d.people), q = 1e-6, k = 1 / opt.oneIn, base = X ? [1 - q, q, 1 - 2 * q, 2 * q, q * q].map((v) => v / 2) : mode === 'AR' ? [1 - k, k, k * k / 4] : [1 - 2 * q, 2 * q, q * q], fit = ids.map((x) => genoFit(d.people[x], c, mode, opt.all).fits), up = ids.map((x) => bioParents(d, x).map((y) => ids.indexOf(y))), out = Array(S * S).fill(0), at = Array(ids.length).fill(0), ia = ids.indexOf(u.a), ib = ids.indexOf(u.b);
      const order = ids.map((_, i) => i).sort((x, y) => ancestors(d, ids[x]).size - ancestors(d, ids[y]).size);
      const go = (n, w) => { if (!w) return; if (n === ids.length) { out[at[ia] + S * at[ib]] += w; return; } const i = order[n]; for (let s = 0; s < S; s++) { at[i] = s; go(n + 1, w * fit[i][s] * (up[i].length ? passOn(mode, s, at[up[i][0]], at[up[i][1]]) : base[s])); } };
      go(0, 1); const sum = out.reduce((x, y) => x + y, 0); return sum ? out.map((v) => v / sum) : null;
    };
    let seed = 7, bad = '', none = 0, some = 0; const rnd = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
    for (let run = 0; run < 160 && !bad; run++) {
      const e = newDoc(rnd(2) ? 'F' : 'M'), c = 'c' + e.next++; e.conditions.push({ id: c, name: 'X', code: '' });
      const u0 = addParents(e, 'p1'); addSibling(e, 'p1', rnd(2) ? 'F' : 'M'); if (rnd(2)) addParents(e, rnd(2) ? u0.a : u0.b); addPartner(e, 'p1'); if (rnd(2)) addChild(e, 'p1', rnd(2) ? 'F' : 'M');
      if (run % 4 === 0) { const s = u0.children.find((x) => x !== 'p1'); if (e.people[s].sex !== e.people.p1.sex) { const v = unionsOf(e, 'p1')[0], out = partnerIn(v, 'p1'); if (v.a === out) v.a = s; else v.b = s; delete e.people[out]; } } // partners who are brother and sister
      Object.values(e.people).forEach((p) => { const r = rnd(7); if (r === 0) p.aff[c] = ''; else if (r === 1 && p.sex === 'F') p.car[c] = 1; else if (r === 2) p.health = 'unknown'; });
      const v = unionsOf(e, 'p1')[0], mode = ['AR', 'AD', 'XR', 'XD'][run % 4 === 0 ? rnd(4) : run % 4], opt = { all: !!rnd(2), oneIn: 20 }, x = coupleStates(e, v.a, v.b, c, mode, opt), y = brute(e, v, c, mode, opt);
      if (!x !== !y || (x && x.some((n, i) => Math.abs(n - y[i]) > 1e-6))) bad = `${run} ${mode} ${JSON.stringify(x)} / ${JSON.stringify(y)}`; if (y) some++; else none++;
    }
    ok('next child: exact against every possible family', !bad && some > 80 && none > 3, bad || `${some} ${none}`);
    const near = (x, y) => Math.abs(x - y) < 2e-4, fam = (sex) => { const e = newDoc(sex), c = 'c' + e.next++; e.conditions.push({ id: c, name: 'X', code: '' }); return [e, c]; };
    let [e, c] = fam('F'); addPartner(e, 'p1'); const u = () => unionsOf(e, 'p1')[0].id, him = () => partnerIn(unionsOf(e, 'p1')[0], 'p1');
    e.people.p1.car[c] = 1; e.people[him()].car[c] = 1; let r = nextChild(e, u(), c, 'AR'); ok('next child: two carriers 1 in 4', near(r.two, 0.25) && near(r.one, 0.5));
    r = nextChild(e, u(), c, 'XR'); ok('next child: mother a carrier, X-linked: each son 1 in 2', near(r.son, 0.5));
    [e, c] = fam('F'); addPartner(e, 'p1'); e.people[him()].aff[c] = ''; r = nextChild(e, u(), c, 'XR'); ok('next child: affected father, X-linked: no son, every daughter a carrier', r.son < 1e-4 && near(r.girl1, 1), JSON.stringify(r));
    r = nextChild(e, u(), c, 'AD'); ok('next child: affected parent, dominant 1 in 2', near(r.one, 0.5)); ok('next child: father does not pass mitochondria', nextChild(e, u(), c, 'MT').mt === 'no');
    [e, c] = fam('F'); const bro = addSibling(e, 'p1', 'M'); e.people[bro].aff[c] = ''; r = nextChild(e, '+p1', c, 'AR', { oneIn: 100 }); ok('next child: sister of an affected boy is a carrier in 2 of 3', near(r.gene[0], 2 / 3) && near(r.two, 1 / 600) && chance(r.two).about && chance(r.two).b === 600, JSON.stringify(r)); ok('next child: the drawing is not changed', Object.keys(e.people).length === 4);
    addPartner(e, 'p1'); addChild(e, 'p1', 'M'); addChild(e, 'p1', 'M'); r = nextChild(e, u(), c, 'XR'); ok('next child: two healthy sons lower the carrier chance to 1 in 5', near(r.gene[0], 0.2) && near(r.son, 0.1), JSON.stringify(r));
    [e, c] = fam('F'); addParents(e, 'p1'); addPartner(e, 'p1'); e.people.p1.aff[c] = ''; r = nextChild(e, parentsOf(e, 'p1').id, c, 'AD', { all: true }); ok('next child: healthy parents and full penetrance need a new mutation', r.bad === 'fit');
    const cl = buildCleopatra(), cc = 'c' + cl.next++; cl.conditions.push({ id: cc, name: 'X', code: '' }); cl.people.p1.aff[cc] = ''; const t0 = performance.now(), rr = riskCouples(cl, 'p1').map((x) => nextChild(cl, x, cc, 'AR')); ok('next child: a tangled family is worked out quickly', rr.every((x) => x.bad !== 'big') && performance.now() - t0 < 3000, performance.now() - t0);
    ok('chances in words', [0.25, 2 / 3, 0, 1, 0.999, 0.0051, 0.37].map((x) => { const k = chance(x); return k.kind === 'in' ? `${k.a}/${k.b}` : k.kind; }).join() === '1/4,2/3,low,all,most,1/200,pct');
    // timeline
    const yr = (s) => { const l = lifeYears(s); return [l.born && l.born.y, l.died && l.died.y].map((x) => x || '').join('/'); };
    const got = ['1819–1901', '69–30 BC', 'd. c. 279 BC', 'b. 40 BC', '2510', '2470–2551', '1819–61', '1950–', '12/5/1960', '1960-05-12', '63 BC–14 AD', '–1980'].map(yr).join(' ');
    ok('years of life are read', got === '1819/1901 -69/-30 /-279 -40/ 1967/ 1927/2008 1819/1861 1950/ 1960/ 1960/ -63/14 /1980', got);
    [e, c] = fam('F'); e.meta.date = '2020-05-01'; e.people.p1.age = '40'; e.people.p1.aff[c] = '35'; addParents(e, 'p1'); const mum = parentsOf(e, 'p1').b; Object.assign(e.people[mum], { lived: '1950–2010', status: 'dead' }); parentsOf(e, 'p1').year = '1975';
    const ev = familyEvents(e, 2026), line = ev.list.map((x) => `${x.kind}${x.y}${x.about ? '~' : ''}${x.mine === undefined ? '' : ':' + x.mine}`).join(' '); ok('timeline: years, estimates and the age of the patient', line === 'born1950 couple1975 born1980~:0 died2010:30 dx2015~:35' && ev.none.length === 1, line);
    ok('timeline: Queen Victoria’s family', familyEvents(buildVictoria(), 2026).list.length > 60);
  }
  {
    // thalassaemia: every pair of types against a plain count of the four possible children per gene
    let wrong = ''; const G = TH_ALLELES, sorted = (x) => [...x].sort().join('');
    for (const g of ['thA', 'thB']) for (const a of Object.keys(G[g])) for (const b of Object.keys(G[g])) {
      const kids = [...G[g][a]].flatMap((x) => [...G[g][b]].map((y) => sorted(x + y)));
      thalCross(g, a, b).forEach((r) => { if (r.n !== kids.filter((k) => k === sorted(TH_OUT[g][r.key])).length) wrong += `${a}x${b}:${r.key} `; });
    }
    ok('thalassaemia: every pair of types', !wrong, wrong);
    const P = (thA, thB) => ({ thA, thB }), sev = (p, q) => thalRisk(p, q).severe;
    ok('beta trait with Hb E trait: 1 in 4', sev(P('n', 'b'), P('n', 'e')) === 4 && oneIn(4, 16).join() === '1,4');
    ok('both alpha-thal 1: 1 in 4', sev(P('a1', 'n'), P('a1', 'n')) === 4);
    ok('alpha-thal 1 with alpha-thal 2: Hb H only', sev(P('a1', 'n'), P('a2', 'n')) === 0 && thalRisk(P('a1', 'n'), P('a2', 'n')).list.find((x) => x.key === 'hbh').n === 1);
    ok('beta trait with homozygous Hb E: 1 in 2', sev(P('n', 'b'), P('n', 'ee')) === 8);
    ok('both genes at once: 7 in 16', sev(P('a1', 'b'), P('a1', 'e')) === 7);
    ok('Hb E on both sides is not severe', sev(P('n', 'e'), P('n', 'e')) === 0 && sev(P('n', 'ee'), P('n', 'ee')) === 0);
    ok('unknown alpha in one partner leaves alpha-thal 1 open', sev(P('a1', 'n'), P('', 'n')) === null);
    ok('a normal partner settles it although the other is unknown', sev(P('', ''), P('n', 'n')) === 0);
    const d = newDoc('F'); addPartner(d, 'p1'); const mate = Object.keys(d.people)[1];
    setThal(d, 'p1', 'thB', 'b'); setThal(d, mate, 'thB', 'be'); const c = d.conditions[0].id;
    ok('types set the shading', d.conditions.length === 1 && d.conditions[0].code === 'thal' && d.people.p1.car[c] === 1 && c in d.people[mate].aff && !(c in d.people[mate].car));
    setThal(d, 'p1', 'thB', 'n'); setThal(d, mate, 'thB', 'e'); ok('changing the type changes the shading', !(c in d.people.p1.car) && !(c in d.people[mate].aff) && d.people[mate].car[c] === 1);
    d.people[mate].aff[c] = '12'; setThal(d, mate, 'thB', ''); ok('a typed age at diagnosis is never removed', d.people[mate].aff[c] === '12');
    // family assessment and ecomap: saved, opened, shared
    d.fam = { stage: '4', apgar: ['2', '1', '1', '0', '2'], by: 'Mother' }; d.eco.push({ id: 'e' + d.next++, kind: 'work', name: 'Factory', link: 'stress', flow: 'out', who: mate }); d.people.p1.thA = 'a1';
    const r = parseDoc(JSON.stringify(d));
    ok('new fields survive saving and opening', JSON.stringify([r.fam, r.eco, r.people.p1.thA]) === JSON.stringify([d.fam, d.eco, 'a1']) && r.next > +r.eco[0].id.slice(1), JSON.stringify([r.fam, r.eco]));
    const old = JSON.parse(JSON.stringify(newDoc('M'))); delete old.fam; delete old.eco; delete old.people.p1.thA; ok('files from before still open', parseDoc(JSON.stringify(old)).fam.apgar.length === 5);
    ok('a damaged ecomap is refused', throws(() => { const x = cloneDoc(d); x.eco[0].kind = 'zzz'; parseDoc(JSON.stringify(x)); }));
    const s = shareDoc(d); ok('shareable copy has no assessment or ecomap', !s.eco.length && !s.fam.stage && apgarSum(s.fam) === null);
    ok('APGAR total and group', apgarSum(d.fam) === 6 && [10, 7, 6, 4, 3, 0].map(apgarBand).join() === 'good,good,mod,mod,sev,sev');
    ok('assessment is in the summary', summaryText(d, 'en').includes('Family APGAR: 6/10 (moderate dysfunction)') && !summaryText(d, 'en').includes('Factory'));
    removePerson(d, mate); tidyHealth(d); ok('ecomap link goes back to the household when the person is deleted', d.eco[0].who === '');
    const stage = (me, ...ages) => { const x = newDoc('F'); x.people.p1.age = me; ages.forEach((a) => { x.people[addChild(x, 'p1', 'M')].age = a; }); const g = stageGuess(x); return g && g.stage; };
    ok('life cycle follows the oldest child', [stage('30', '1', '18 m'), stage('30', '3'), stage('35', '8', '3'), stage('44', '15'), stage('60', '30'), stage('40', '8', '')].join() === '2,3,4,5,,', [stage('30', '1', '18 m'), stage('30', '3'), stage('35', '8', '3'), stage('44', '15'), stage('60', '30'), stage('40', '8', '')].join());
    { const x = newDoc('F'); x.people.p1.age = '9'; addParents(x, 'p1'); ok('a child patient counts as a child of the family', stageGuess(x).stage === '4'); }
    // pages
    const big = EXAMPLES.victoria ? EXAMPLES.victoria() : EXAMPLES[Object.keys(EXAMPLES).pop()](), bl = lay(big), T = TEXT.en;
    for (const size of Object.keys(PAPER)) for (const land of [true, false]) for (const margin of Object.keys(MARGINS)) {
      const pg = { size, land, margin, many: true }, plan = sheetPlan(big, bl, T, pg), all = unite(plan.pages.map((p) => p.view)), one = pageFrames(plan, { ...pg, many: false }).rects[0];
      if (all[0] > 0 || all[1] > 0 || all[0] + all[2] < plan.W || all[1] + all[3] < plan.H) wrong += `${size} ${land} ${margin} leaves a part out; `;
      if (one[2] < plan.W - 1 || one[3] < plan.H - 1) wrong += `${size} ${land} ${margin} one page too small; `;
    }
    ok('pages cover the whole sheet on every paper', !wrong, wrong);
    ok('damaged page settings fall back to A4', cleanPage({ size: 'x', margin: 1 }).size === 'a4' && cleanPage(null).land === true);
    // ecomap: circles never touch each other or the household
    const e = newDoc('F'); for (let i = 0; i < 6; i++) addChild(e, 'p1', 'M'); e.homes.push({ id: 'h99', name: '', members: Object.keys(e.people) });
    for (let n = 1; n <= MAX_ECO; n++) { e.eco.push({ id: 'e' + (100 + n), kind: 'work', name: '', link: 'plain', flow: '', who: '' }); const m = ecoLayout(e, lay(e)); m.nodes.forEach((a, i) => { if (Math.hypot(a.x, a.y) < m.R + m.r + 20) wrong += `${n} near the middle; `; m.nodes.slice(0, i).forEach((b) => { if (Math.hypot(a.x - b.x, a.y - b.y) < 2 * m.r + 2) wrong += `${n} touch ${i}; `; }); }); }
    ok('ecomap circles keep apart', !wrong, wrong);
  }
  // templates, copying a style, part of a family, inheritance pattern
  Object.keys(TEMPLATES).forEach((k) => { const d = TEMPLATES[k](), l = layout(d, {}), back = parseDoc(JSON.stringify(d)); ok(`template ${k} is whole`, removalSet(d, null).length === 0 && Object.keys(l.pos).length === Object.keys(d.people).length && Object.keys(back.people).length === Object.keys(d.people).length); });
  { const d = buildExample(), P = Object.keys(d.people), c = Object.keys(d.people.p1.aff)[0], other = d.conditions.find((x) => x.id !== c).id, to = P.find((x) => x !== 'p1' && !(c in d.people[x].aff)); d.people.p1.color = 'red'; d.people[to].aff[other] = '40'; paintOn(d, 'p1', to);
    ok('copy style: colour and conditions, no age, nothing lost', d.people[to].color === 'red' && d.people[to].aff[c] === '' && d.people[to].aff[other] === '40');
    ok('copy style: not onto the same person', paintOn(d, 'p1', 'p1') === false); }
  Object.keys(EXAMPLES).forEach((name) => { const d = EXAMPLES[name](), before = JSON.stringify(d), full = layout(d, {}); ONLY.forEach((k) => { const o = onlyDoc(d, k), l = keepNumbers(layout(o, {}), full), ids = Object.keys(o.people);
    const flat = full.rows.flat().filter((x) => o.people[x]);
    ok(`${name} ${k}: whole, same numbers and order`, !!o.people[d.proband] && removalSet(o, null).length === 0 && ids.every((x) => placeName(l, x) === placeName(full, x)) && l.rows.flat().join() === flat.join() && Object.values(o.unions).every((u) => o.people[u.a] && o.people[u.b])); }); ok(`${name}: showing a part changes nothing`, JSON.stringify(d) === before); });
  { const d = buildExample(), f = fatherMother(d, parentsOf(d, 'p1'))[0], s1 = onlyDoc(d, 'side1'); ok('the mother side leaves out the parents of the father', !!s1.people[f] && !parentsOf(s1, f) && !!parentsOf(s1, fatherMother(s1, parentsOf(s1, 'p1'))[1])); }
  { const fam = (sick) => { const d = newDoc('M'); addParents(d, 'p1'); const [f, m] = fatherMother(d, parentsOf(d, 'p1')), s = addSibling(d, 'p1', 'F'), c = 'c' + d.next++; d.conditions.push({ id: c, name: 'X', code: '' }); const who = { f, m, son: 'p1', dau: s }; sick.forEach((x) => { d.people[who[x]].aff[c] = ''; }); return Object.fromEntries(patternCheck(d, c).rows.map((x) => [x.k, x.fit])); }, is = (a, b) => PATTERNS.every((k) => a[k] === b[k]), t1 = fam(['son', 'dau']), t2 = fam(['f', 'son']), t3 = fam(['m', 'dau']);
    ok('pattern: two affected children, healthy parents', is(t1, { AD: 'no', AR: 'yes', XR: 'less', XD: 'no', MT: 'less' }), JSON.stringify(t1));
    ok('pattern: father and son', is(t2, { AD: 'yes', AR: 'less', XR: 'no', XD: 'no', MT: 'no' }), JSON.stringify(t2));
    ok('pattern: mother and daughter, healthy son', is(t3, { AD: 'yes', AR: 'less', XR: 'less', XD: 'yes', MT: 'less' }), JSON.stringify(t3));
    { const d = buildFamily({ sex: 'M', brothers: 0, sisters: 0, sons: 0, daughters: 1, grandparents: false, pUncles: 0, pAunts: 0, mUncles: 0, mAunts: 0 }), c = 'c' + d.next++, u = unionsOf(d, 'p1')[0]; d.conditions.push({ id: c, name: 'X', code: '' }); ['p1', u.children[0]].forEach((x) => { d.people[x].aff[c] = ''; }); const r = patternCheck(d, c).rows.find((x) => x.k === 'AD'); ok('pattern: one new mutation keeps dominant possible', r.fit === 'less' && r.fresh.join() === 'p1', JSON.stringify(r)); }
    ok('pattern: both parents, healthy daughter', fam(['f', 'm', 'son']).AR === 'no');
    const v = buildVictoria(), r = patternCheck(v, v.conditions[0].id); ok('pattern: haemophilia is X-linked recessive', r.rows[0].k === 'XR' && r.rows[0].fit === 'yes' && r.rows.slice(1).every((x) => x.fit !== 'yes'), JSON.stringify(r.rows.map((x) => [x.k, x.fit])));
    ok('pattern: one affected person is too few', patternCheck(buildExample(), 'none').few); }
  { const d = buildExample(), l = layout(d, {}), pl = (o) => sheetPlan(d, l, TEXT.en, cleanPage(o)), b = pl({}), top = pl({ legend: 'top' }), rt = pl({ legend: 'right' }), no = pl({ legend: 'none', title: false });
    ok('legend places', top.top > b.top && rt.W > b.W && rt.lx > 0 && rt.H < b.H && !no.legend.length && no.H < b.H && !no.titleLines.length);
    ok('page settings: unknown legend place', cleanPage({ legend: 'x' }).legend === 'bottom' && cleanPage({}).title === true); }
  // relationship names
  d = newDoc('F');
  const rel = (id, l = 'en') => relationTo(d, id, l), eq = (name, got, want) => ok('relationship: ' + name, got === want, got);
  addGrandparents(d, 'p1', 0); addGrandparents(d, 'p1', 1);
  const [pa, ma] = fatherMother(d, parentsOf(d, 'p1')), [mgf, mgm] = fatherMother(d, parentsOf(d, ma));
  eq('father', rel(pa), 'father'); eq('mother', rel(ma), 'mother');
  eq('maternal grandmother', rel(mgm), 'maternal grandmother'); eq('Thai grandparents', [fatherMother(d, parentsOf(d, pa))[0], fatherMother(d, parentsOf(d, pa))[1], mgf, mgm].map((x) => rel(x, 'th')).join(' '), 'ปู่ ย่า ตา ยาย');
  const mAunt = addUncleAunt(d, 'p1', 1, 'F'), pUncle = addUncleAunt(d, 'p1', 0, 'M'), hb = addHalfSibling(d, 'p1', 0, 'M'), hs = addHalfSibling(d, 'p1', 0, 'F');
  eq('maternal aunt', rel(mAunt), 'maternal aunt'); eq('paternal uncle', rel(pUncle), 'paternal uncle');
  eq('half-brother by father', rel(hb), 'paternal half-brother'); eq('Thai half-brother by father', rel(hb, 'th'), 'พี่/น้องชายต่างแม่');
  ok('half-siblings share the same other parent', parentsOf(d, hb) === parentsOf(d, hs));
  eq('step-parent', rel(partnerIn(parentsOf(d, hb), pa)), 'stepmother');
  const cz = addChild(d, mAunt, 'F'), cz1 = addChild(d, cz, 'M');
  eq('first cousin', rel(cz), 'maternal 1st cousin'); eq('cousin once removed', rel(cz1), 'maternal 1st cousin once removed');
  eq("aunt's partner", rel(partnerIn(parentsOf(d, cz), mAunt)), 'partner of maternal aunt');
  const bro = addSibling(d, 'p1', 'M'), nie = addChild(d, bro, 'F'), son = addChild(d, 'p1', 'M'), gd = addChild(d, son, 'F');
  eq('brother', rel(bro), 'brother'); eq('niece', rel(nie), 'niece'); eq('son', rel(son), 'son'); eq('granddaughter', rel(gd), 'granddaughter');
  eq('daughter-in-law', rel(partnerIn(parentsOf(d, gd), son)), 'daughter-in-law');
  const hub = partnerIn(unionsOf(d, 'p1')[0], 'p1');
  addParents(d, hub);
  eq('partner', rel(hub), 'partner'); eq("partner's father", rel(fatherMother(d, parentsOf(d, hub))[0]), "partner's father");
  ok('relatives by side: layout rules', !check(d), check(d));
  ok('everyone has a relationship in both languages', Object.keys(d.people).every((x) => x === 'p1' || (rel(x) && rel(x, 'th') && !/undefined|null/.test(rel(x) + rel(x, 'th')))));

  // genogram: relationship lines and households
  d = buildFamily({ ...none, brothers: 2, pUncles: 1, mAunts: 1 });
  {
    const [f, m] = fatherMother(d, parentsOf(d, 'p1')), bro1 = parentsOf(d, 'p1').children[1], gm = fatherMother(d, parentsOf(d, m))[1];
    setTie(d, 'p1', m, 'conflict'); setTie(d, m, 'p1', 'close'); setTie(d, f, m, 'conflict'); setTie(d, gm, 'p1', 'cutoff');
    ok('one relationship line per pair', d.ties.length === 3 && d.ties.some((x) => x.type === 'close'));
    ok('no relationship with oneself', !setTie(d, f, f, 'close'));
    l = lay(d);
    ok('relationship lines are drawn', l.ties.every((x) => x.pts.length > 10 && x.pts.flat().every(isFinite)));
    const pq = l.ties.find((x) => x.type === 'conflict'), mid = pq.pts[pq.pts.length >> 1];
    ok('line between partners is clear of the partner line', Math.abs(mid[1] - l.pos[f].y) > 20, mid);
    saveHome(d, null, '', ['p1', m, gm]); saveHome(d, null, 'B', [f]);
    ok('two households', d.homes.length === 2);
    ok('households: files', JSON.stringify(parseDoc(JSON.stringify(d)).homes) === JSON.stringify(d.homes) && parseDoc(JSON.stringify(d)).ties.length === 3);
    ok('refuses unknown household members', throws(() => { const b = cloneDoc(d); b.homes[0].members.push('p999'); parseDoc(JSON.stringify(b)); }));
    const old = cloneDoc(d); delete old.ties; delete old.homes; delete parentsOf(old, 'p1').status; parentsOf(old, 'p1').sep = true;
    const now = parseDoc(JSON.stringify(old));
    ok('older saved files still open', parentsOf(now, 'p1').status === 'sep' && now.homes.length === 0);
    removePerson(d, bro1);
    saveHome(d, d.homes[1].id, 'B', []);
    ok('empty household is removed', d.homes.length === 1);
  }
  // movement: every frame between two drawings is valid, starts at the old one and ends at the new one
  {
    const area = (h) => h.f.reduce((n, v) => n + (v < 0), 0);
    const g0 = buildFamily({ ...none, brothers: 1, sisters: 1, pUncles: 1 }), ids = Object.keys(g0.people), u0 = parentsOf(g0, 'p1');
    saveHome(g0, 'x', '', ['p1']);
    const g1 = cloneDoc(g0); saveHome(g1, g1.homes[0].id, '', ['p1', u0.a, u0.b]);
    const A = lay(g0), B = lay(g1), frames = [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1].map((p) => area(mixLayout(g1, A, B, p).homes[0]));
    ok('household outline starts from the old shape', Math.abs(frames[0] - area(A.homes[0])) <= 2, frames);
    ok('household outline only grows while people are added', frames.every((n, i) => !i || n >= frames[i - 1]) && frames[8] === area(B.homes[0]), frames);
    const step = Math.max(...Array.from({ length: 42 }, (_, i) => area(mixLayout(g1, A, B, (i + 1) / 42).homes[0]) - area(mixLayout(g1, A, B, i / 42).homes[0])));
    ok('household outline never jumps', step < (frames[8] - frames[0]) * 0.2, `${step} of ${frames[8] - frames[0]}`);
    const back = [0, 0.3, 0.6, 1].map((p) => area(mixLayout(g0, B, A, p).homes[0]));
    ok('household outline draws back when people are removed', back.every((n, i) => !i || n <= back[i - 1]) && back[3] === area(A.homes[0]), back);
    const g2 = cloneDoc(g1); g2.homes = []; addGrandparents(g2, u0.a, 0); addTwin(g2, 'p1'); setTie(g2, 'p1', u0.a, 'conflict'); removePerson(g2, ids.find((x) => u0.children.includes(x) && x !== 'p1'));
    const C = lay(g2), half = mixLayout(g2, B, C, 0.4), again = mixLayout(g2, half, C, 0.4);
    ok('people, lines and outlines move together, also when interrupted', [half, again].every((m) => Object.keys(g2.people).every((x) => isFinite(m.pos[x].x + m.pos[x].y)) && m.couples.length === Object.keys(g2.unions).length && !/NaN|undefined/.test(JSON.stringify([m.couples, m.ties, m.y, m.homes.map((h) => h.loops)]))));
    ok('a closed household shrinks away', half.homes.length === 1 && half.homes[0].gone && area(half.homes[0]) < area(B.homes[0]) && mixLayout(g2, B, C, 1).homes.length === 0);
  }
  const homeCheck = (g) => { const v = lay(g); return v.homes.every((q) => Object.keys(v.pos).every((p) => inLoops(q.loops, v.pos[p].x, v.pos[p].y) === q.members.includes(p))); };

  // short disease names
  {
    const g = newDoc('F'); g.conditions.push({ id: 'c8', name: '', code: 'dm' }, { id: 'c9', name: 'Rare thing', code: '' }, { id: 'c10', name: '', code: 'thal' }); g.next = 11;
    Object.assign(g.people.p1, { age: '60', aff: { c8: '50', c9: '45' }, car: { c10: 1 } });
    const n = named(g, TEXT.en, true), l = labelLines(n, n.people.p1, TEXT.en, true).join(' ');
    ok('short names on the drawing, full names in the legend', l === '60 y dx DM 50, Rare thing 45 carrier: Thal' && legendName(n.conditions[0]) === 'DM = Diabetes' && legendName(n.conditions[1]) === 'Rare thing', l);
    ok('full names when short names are off', labelLines(named(g, TEXT.en), g.people.p1, TEXT.en, true).join(' ').includes('dx Diabetes 50 y'));
    ok('every common condition has a short name', DX_CODES.every((k) => DX_SHORT[k]) && new Set(Object.values(DX_SHORT)).size === DX_CODES.length);
    ok('zoomed out: age and conditions only', briefLines(n, n.people.p1, TEXT.en).join('|').startsWith('60|DM 50|'), briefLines(n, n.people.p1, TEXT.en).join('|'));
  }

  // symbols: conditions, carriers, older files
  {
    const g = newDoc('F'), old = JSON.parse(JSON.stringify(g));
    old.people.p1.study = true; old.people.p1.notes = 'BRCA1';
    const o = parseDoc(JSON.stringify(old)).people.p1;
    ok('an older study participant is never shown as records reviewed', !o.reviewed && !('study' in o) && o.notes === 'BRCA1; Study participant', o);
    g.people.p1.reviewed = true;
    ok('records reviewed is saved, shared and explained in the legend', parseDoc(JSON.stringify(g)).people.p1.reviewed && shareDoc(g).people.p1.reviewed && marks(g, TEXT.en).some((m) => m[1] === TEXT.en.reviewedK));
  }
  {
    const g = newDoc('F'), id = 'c' + g.next++;
    g.conditions.push({ id, name: 'Thal', code: '' }); g.people.p1.gene = 'carrier';
    const o = parseDoc(JSON.stringify(g));
    ok('older carrier record becomes a carrier of the only condition', o.people.p1.car[id] === 1 && o.people.p1.gene === '');
    ok('carrier is written under the symbol', labelLines(o, o.people.p1, TEXT.en, true).join() === 'carrier: Thal');
    ok('up to 8 conditions have their own carrier pattern', new Set(Array.from({ length: 8 }, (_, i) => carLines(i, 20))).size === 8);
    o.conditions.push({ id: 'c99', name: 'A condition with a very long typed name', code: '' }); o.people.p1.car.c99 = 1;
    { const m = marks(o, TEXT.en).map((x) => x[1]); ok('the legend names each carrier pattern', m[0] === 'carrier: Thal' && m[1].startsWith('carrier: A condition') && m[1].length <= 33 && m.length === 2, m.join('|')); }
    ok('P only for an affected patient', !isProband(blankPerson('p1', 'F')) && !isProband(o.people.p1) && isProband({ ...o.people.p1, aff: { c99: '' } }) && !isProband({ ...o.people.p1, aff: { c99: '' }, consultand: true }));
    const n = newDoc('F'), sib = addSibling(n, 'p1', 'U'), last = addSibling(n, sib, 'M'); Object.assign(n.people[sib], { many: true, count: 2 });
    const back = parseDoc(JSON.stringify(n)), nl = lay(back);
    ok('unknown number: saved, one number on the drawing, at least two people in the total', back.people[sib].many && placeName(nl, sib) === 'II-2' && placeName(nl, last) === 'II-3' && headCount(back, TEXT.en) === '6+ people', [placeName(nl, sib), placeName(nl, last), headCount(back, TEXT.en)].join());
    ok('up to 8 conditions have their own part', [1, 2, 3, 4, 5, 6, 7, 8].every((n) => new Set(Array.from({ length: n }, (_, i) => sector(i, n, 20))).size === n));
    ok('typed names are recognised in both languages', codeFor('CA breast') === 'breast' && codeFor('มะเร็งรังไข่') === 'ovary' && codeFor('gout') === '');
  }

  // every relationship line can be drawn at every length, as it is while it draws itself
  {
    const bad = [];
    TIES.forEach((type) => { for (let n = 0; n <= 40; n++) { try { const el = TieLine({ type, pts: Array.from({ length: n }, (_, i) => [i * 2, i]) }); if (n > 2 && /NaN|undefined/.test(JSON.stringify(el.props.children))) bad.push(type + n); } catch (e) { bad.push(`${type}${n}!`); } } });
    ok('every relationship line draws at every length', !bad.length, bad.join());
  }

  {
    const g = buildFamily(none), [f] = fatherMother(g, parentsOf(g, 'p1')), gf = fatherMother(g, parentsOf(g, f))[0], L = Object.fromEntries(Object.keys(g.people).map((x) => [x, ['60 y', 'dx Diabetes']]));
    setTie(g, 'p1', gf, 'abuse');
    const v = layout(g, L), [x, y] = v.ties[0].pts.slice(-1)[0], q = v.pos[gf];
    ok('an arrowhead stays clear of the text under a symbol', !(Math.abs(x - q.x) < 40 && y > q.y && y < q.y + 20 + 18 + 2 * LINE_H), [x - q.x, y - q.y]);
  }

  // donors and gestational carriers
  {
    const g = newDoc('F'), u = addParents(g, 'p1'), [fa, mo] = fatherMother(g, u), sis = (addParents(g, mo), addSibling(g, mo, 'F'));
    const sp = setArt(g, 'p1', 'sperm', null); let v = lay(g);
    ok('sperm donor: line from the donor and the mother, none from the couple', v.arts.length === 2 && v.arts.some((x) => x.kind === 'mother' && x.person === mo) && !v.couples.find((x) => x.id === u.id).kids);
    ok('donor is the genetic parent', ancestors(g, 'p1').has(sp) && !ancestors(g, 'p1').has(fa) && relationTo(g, sp, 'en') === 'sperm donor' && v.pos[sp].y === v.pos[mo].y);
    dropArt(g, 'p1', 'sperm');
    ok('removing a donor removes the unlinked person', !g.people[sp] && !g.arts.length);
    ok('an aunt can be the egg donor', setArt(g, 'p1', 'egg', sis) === sis && ancestors(g, 'p1').has(sis) && !ancestors(g, 'p1').has(mo) && artLetter(g, sis) === 'D');
    const gc = setArt(g, 'p1', 'gest', null);
    ok('a gestational carrier is not a genetic parent', artLetter(g, gc) === 'G' && !ancestors(g, 'p1').has(gc) && bloodDegree(g, 'p1', gc) === 0);
    ok('refuses impossible donors', !setArt(g, 'p1', 'egg', 'p1') && !setArt(g, 'p1', 'egg', mo) && !setArt(g, 'p1', 'sperm', sis) && !setArt(g, mo, 'egg', 'p1'));
    ok('donors: files and layout', !check(g) && JSON.stringify(parseDoc(JSON.stringify(g)).arts) === JSON.stringify(g.arts));
    ok('refuses broken donor links', throws(() => { const b = cloneDoc(g); b.arts[0].person = 'p999'; parseDoc(JSON.stringify(b)); }));
  }

  // moving by hand
  {
    const g = buildFamily({ ...none, brothers: 2, sisters: 1 }), a = lay(g), row = a.rows[a.pos.p1.gen], far = row[row.length - 1], n = a.pos[far].x - a.pos.p1.x + 60;
    g.people.p1.nudge = n; const b = lay(g);
    ok('a moved person stays where they were put', Math.abs(b.pos.p1.x - a.pos.p1.x - n) <= 1, b.pos.p1.x - a.pos.p1.x);
    ok('the others make room', !check(g), check(g));
    const c = layout(g, {}, { id: 'p1', dx: 37 });
    ok('while dragging only that person moves', Object.keys(c.pos).every((x) => c.pos[x].x === b.pos[x].x + (x === 'p1' ? 37 : 0)));
  }

  // shareable copy
  {
    const g = buildExample(), P = g.people, W = 'SECRETWORD';
    Object.values(P).forEach((p) => Object.assign(p, { name: W, notes: W, eth: W, place: W, job: W, childless: 'choice', reason: W, birth: 'AMAB', smoke: 'now', drink: 'harm', carer: true }));
    Object.values(g.unions).forEach((x) => Object.assign(x, { reason: W, year: W, endYear: W })); g.homes[0].name = W; Object.keys(g.meta).forEach((k) => { g.meta[k] = W; });
    const kid = Object.keys(P)[1]; P[kid].age = '94'; P[kid].aff[g.conditions[0].id] = '92';
    const before = JSON.stringify(g), z = shareDoc(g), text = JSON.stringify(z);
    ok('shareable copy has no private text', !text.includes(W) && !z.ties.length && !z.homes.length && !/AMAB|"now"|"harm"|"carer":true/.test(text));
    ok('shareable copy caps ages at 90+', z.people[kid].age === '90+' && z.people[kid].aff[g.conditions[0].id] === '90+' && z.people.p1.age === '38');
    ok('the record itself is not changed', JSON.stringify(g) === before);
  }

  // published family-history criteria
  {
    const mk = (codes) => { const g = buildFamily({ ...none, brothers: 1, sisters: 1, pUncles: 1, mAunts: 1 }), c = {}; codes.forEach((k) => { const id = 'c' + g.next++; g.conditions.push({ id, name: '', code: k }); c[k] = id; }); const [fa, mo] = fatherMother(g, parentsOf(g, 'p1')), [gf, gm] = fatherMother(g, parentsOf(g, mo)), un = parentsOf(g, fa).children.find((x) => x !== fa), au = parentsOf(g, mo).children.find((x) => x !== mo); return { g, c, P: g.people, fa, mo, gf, gm, un, au }; };
    const q = (g) => familyCriteria(g).hits.map((x) => x.rule + x.q).join();
    let k = mk(['breast', 'ovary', 'bowel']);
    ok('criteria: nothing recorded, nothing met', q(k.g) === '');
    k.P.p1.aff[k.c.breast] = '30'; ok('criteria: the proband alone does not count for FHS-7', q(k.g) === '', q(k.g));
    k.P[k.au].aff[k.c.breast] = '49'; ok('criteria: aunt with breast cancer at 49', q(k.g) === 'fhs5', q(k.g));
    k.P[k.au].aff[k.c.breast] = '50'; ok('criteria: at 50 the age question is not met', q(k.g) === '', q(k.g));
    k.P[k.au].aff[k.c.breast] = ''; ok('criteria: asks for a missing age', familyCriteria(k.g).ask.join() === k.au);
    k.P[k.au].age = '45'; ok('criteria: age now under 50 is enough', q(k.g) === 'fhs5');
    k.P[k.un].aff[k.c.breast] = '70'; ok('criteria: man with breast cancer, and two relatives', q(k.g) === 'fhs3,fhs5,fhs6,fhs7', q(k.g));
    k = mk(['breast', 'ovary']); k.P[k.mo].aff[k.c.breast] = '70'; k.P[k.mo].aff[k.c.ovary] = '72'; ok('criteria: mother with both cancers', q(k.g) === 'fhs1,fhs4', q(k.g));
    k = mk(['breast']); const hub = addPartner(k.g, 'p1'), hm = addParents(k.g, hub); k.P[hm.b].aff[k.c.breast] = '40'; ok("criteria: the partner's family does not count", q(k.g) === '');
    k = mk(['bowel', 'endo']); k.P[k.gf].aff[k.c.bowel] = '60'; k.P[k.mo].aff[k.c.endo] = '48'; ok('criteria: two relatives are not Amsterdam II', !q(k.g).includes('lynch'));
    k.P[k.au].aff[k.c.bowel] = '55'; ok('criteria: Amsterdam II', q(k.g).includes('lynch0'), q(k.g));
    k.P[k.mo].aff[k.c.endo] = '52'; ok('criteria: Amsterdam II needs one before 50', !q(k.g).includes('lynch'));
    k = mk(['bowel']); const kids = parentsOf(k.g, 'p1').children; kids.forEach((x) => { k.P[x].aff[k.c.bowel] = '40'; }); ok('criteria: Amsterdam II needs two generations', !q(k.g).includes('lynch'));
    k = mk(['chd']); k.P[k.fa].aff[k.c.chd] = '55'; k.P[k.mo].aff[k.c.chd] = '65'; k.P[k.un].aff[k.c.chd] = '40'; ok('criteria: heart disease at 55 (male) or 65 (female) is not early', q(k.g) === '', q(k.g));
    k.P[k.fa].aff[k.c.chd] = '54'; k.P[k.mo].aff[k.c.chd] = '64'; ok('criteria: early heart disease', familyCriteria(k.g).hits[0].who.length === 2);
    ok('ages are read carefully', range('40s')[1] < 50 && range('6 mo')[1] === 0.5 && range('about 50') === null && range('<50')[1] < 50);
    { const g = buildThrones(), by = (n) => Object.keys(g.people).find((x) => g.people[x].name === n), dj = unionsOf(g, by('Jon Snow'))[0];
      ok('Daenerys and Jon: valid, aunt and nephew, F = 1/4', !throws(() => parseDoc(JSON.stringify(g))) && !check(g) && kinName(g, dj, TEXT.en) === 'aunt and nephew' && kinCoef(g, dj.a, dj.b) === 1 / 4, [check(g), kinCoef(g, dj.a, dj.b), kinName(g, dj, TEXT.en)].join());
      ok('her parents: siblings whose parents were siblings, F = 3/8', kinCoef(g, by('Aerys II'), by('Rhaella')) === 3 / 8); }
    { const g = buildVictoria(), Q = g.people, c = g.conditions[0].id, sick = Object.values(Q).filter((p) => c in p.aff), mum = (p) => { const u = parentsOf(g, p.id); return u && Q[fatherMother(g, u)[1]]; };
      ok('Queen Victoria: valid, 9 affected men', !throws(() => parseDoc(JSON.stringify(g))) && !check(g) && sick.length === 9 && sick.every((p) => p.sex === 'M'), [check(g), sick.length].join());
      ok('Queen Victoria: X-linked, every affected man has a carrier mother', sick.every((p) => mum(p) && c in mum(p).car));
      ok('Queen Victoria: each carrier has an affected father or a carrier mother', Object.values(Q).filter((p) => c in p.car && p.name !== 'Queen Victoria').every((p) => { const u = parentsOf(g, p.id), [f, m] = fatherMother(g, u); return c in Q[f].aff || c in Q[m].car; })); }
    { const g = newDoc(); g.look = { font: 'times', color: 'blue' }; g.people.p1.color = 'red'; const b = parseDoc(JSON.stringify(g));
      ok('font and colours are saved in the file', b.look.font === 'times' && b.look.color === 'blue' && b.people.p1.color === 'red');
      g.look = { font: 'x;}', color: 7 }; g.people.p1.color = 'url(#a)'; const c = parseDoc(JSON.stringify(g)); delete g.look; const o = parseDoc(JSON.stringify(g));
      ok('unknown font or colour, and older files, fall back to standard', c.look.font === '' && c.look.color === '' && c.people.p1.color === '' && o.look.font === '');
      const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0), con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
      ok('every colour is readable on paper and on the dark screen', COLORS.every((k) => con(TINT[k][0], '#ffffff') >= 4.5 && con(TINT[k][1], '#151f32') >= 4.5)); }
    { const nx = 12, ny = 12, f = new Float64Array(nx * ny).map((_, c) => Math.hypot((c % nx) - 1, Math.floor(c / nx) - 6) - 4), l = traceField({ f, nx, ny, X0: 0, Y0: 0 });
      ok('a moving outline that passes the edge still closes', l.length === 1 && l[0].every(Boolean));
      const one = layout(buildThrones(), {}), two = buildExample(), b2 = layout(two, {}); one.homes = b2.homes.map((h) => ({ ...h, X0: h.X0 - 900, Y0: h.Y0 - 300 }));
      ok('and an outline from another drawing does too', [0, 0.05, 0.3, 0.6, 0.9].every((q) => mixLayout(two, one, b2, q).homes.every((h) => h.loops.every((x) => x.every(Boolean))))); }
    { const g = buildRudeus(), by = (n) => Object.keys(g.people).find((x) => g.people[x].name === n), us = unionsOf(g, 'p1');
      ok('Rudeus: valid, three partners, Eris a second cousin (F = 1/64)', !throws(() => parseDoc(JSON.stringify(g))) && !check(g) && us.length === 3 && kinCoef(g, 'p1', by('Eris')) === 1 / 64 && !kinship(g, 'p1', by('Roxy')), [check(g), kinCoef(g, 'p1', by('Eris'))].join());
      const au = unionsOf(g, by('Aisha'))[0]; ok('Ars and Aisha: half aunt and nephew, F = 9/128', kinName(g, au, TEXT.en) === 'half aunt and nephew' && kinCoef(g, au.a, au.b) === 9 / 128, `${kinName(g, au, TEXT.en)} ${kinCoef(g, au.a, au.b)}`);
      { const l = lay(g), x = (n) => l.pos[by(n)].x; ok('Rudeus: siblings in birth order', x('Rudeus') < x('Norn') && x('Ars') < x('Christina') && x('Lara') < x('Lily') && x('Lucie') < x('Sieghart')); }
      ok('Aisha is a half-sister', sharedCount(g, 'p1', by('Aisha')) === 1 && sharedCount(g, 'p1', by('Norn')) === 2); }
    for (const [n, g] of [['Rudeus', buildRudeus()], ...[3, 4, 5].map((k) => { const d = newDoc('M'); for (let i = 0; i < k; i++) { const q = addPartner(d, 'p1'), u = unionsOf(d, 'p1').slice(-1)[0]; u.children.push(mkPerson(d, 'M'), mkPerson(d, 'F')); if (!q) break; } return [`${k} partners`, d]; })]) {
      const l = layout(g, {}), xs = {}; let same = '';
      Object.values(g.unions).filter((u) => u.children.length).forEach((u) => { const q = l.pos[u.a], w = l.pos[u.b], v = (q.x + w.x) / 2 + l.geo[u.id].dx; (xs[q.gen] = xs[q.gen] || []).forEach((z) => { if (Math.abs(z - v) < 8) same += `${u.id} `; }); xs[q.gen].push(v); });
      ok(`${n}: each couple has its own line to the children`, !same, same);
    }
    { const d = buildFamily({ sex: 'F', brothers: 1, sisters: 1, sons: 0, daughters: 0, grandparents: true, pUncles: 1, pAunts: 0, mUncles: 0, mAunts: 1 }), u = parentsOf(d, 'p1'), pu = parentsOf(d, fatherMother(d, u)[0]), f = fatherMother(d, u)[0], unc = pu.children.find((x) => x !== f), at = (x) => layout(d, {}).pos[x].x;
      d.people[f].age = '60'; d.people[unc].age = '50'; orderByAge(d, pu); ok('an uncle younger than the father stands on his right', at(f) < at(unc) && !check(d));
      d.people[unc].age = '70'; ok('new ages change the order', orderByAge(d, pu) && at(unc) < at(f) && !orderByAge(d, pu));
      d.people[unc].status = 'dead'; d.people[unc].age = '20'; ok('age at death does not', !orderByAge(d, pu));
      moveSibling(d, unc, 1); ok('order set by hand is kept in the file', parseDoc(JSON.stringify(d)).unions[pu.id].ordered && at(f) < at(unc)); }
    { const g = buildOedipus(), u = Object.values(g.unions)[1];
      ok('Oedipus: valid, mother and son, F = 1/4', !throws(() => parseDoc(JSON.stringify(g))) && !check(g) && kinName(g, u, TEXT.en) === 'mother and son' && kinCoef(g, u.a, u.b) === 1 / 4, [check(g), kinCoef(g, u.a, u.b)].join()); }
    { const g = buildExample(), ids = Object.keys(g.people), l0 = layout(g, {});
      g.memos.push({ id: 'm900', text: 'Lives with aunt\nsince 2019', near: 'p1', dx: 60, dy: -70 }); g.look.size = 'xl';
      const b = parseDoc(JSON.stringify(g));
      ok('text notes and text size are saved in the file', b.memos[0].text === 'Lives with aunt\nsince 2019' && b.memos[0].dy === -70 && b.look.size === 'xl' && b.next > 900);
      ok('a note is left out of the shareable version', !JSON.stringify(shareDoc(g)).includes('Lives with aunt'));
      ok('a note to a missing person is refused', throws(() => parseDoc(JSON.stringify({ ...g, memos: [{ id: 'm1', text: 'x', near: 'p999' }] }))));
      const l1 = layout(g, rooms(g, Object.fromEntries(ids.map((x) => [x, ['a', 'b', 'c']])))), l2 = layout({ ...g, look: { ...g.look, size: '' } }, Object.fromEntries(ids.map((x) => [x, ['a', 'b', 'c']])));
      ok('larger text gets more room between generations', l1.y[1] > l2.y[1] && l1.memos[0].x === l1.pos.p1.x + 60);
      const far = { ...g, memos: [{ id: 'm1', text: 'far away', near: 'p1', dx: 2000, dy: -900 }] }, lf = layout(far, {}), m = lf.memos[0];
      ok('the sheet grows to hold a note placed outside it', lf.box.y <= m.y && lf.box.x + lf.box.w >= m.x + m.w && lf.box.w > l0.box.w);
      const h = cloneDoc(g), other = ids.find((x) => x !== 'p1' && removalSet(g, x).length); h.memos[0].near = other; const many = ids.filter((x) => x !== 'p1'), k = removeMany(h, many);
      ok('deleting several people keeps the proband and the note', Object.keys(h.people).join() === 'p1' && k === ids.length - 1 && h.memos[0].near === 'p1' && !check(h));
      const c = g.conditions[0].id, e = cloneDoc(g); markMany(e, ids, c, true); ok('marking several keeps ages already typed', ids.every((x) => c in e.people[x].aff) && e.people.p1.aff[c] === g.people.p1.aff[c]);
      markMany(e, ids, c, false); ok('and can take the mark off all', ids.every((x) => !(c in e.people[x].aff)));
      ok('blood relatives leave out partners', !litBy(g, { k: 'blood', id: 'p1' }).has(partnerIn(unionsOf(g, 'p1')[0], 'p1')) && litBy(g, { k: 'blood', id: 'p1' }).has('p1') && litBy(g, { k: 'dx', id: 'c9999' }) === null);
      const n = named(g, TEXT.en, true), ln = layout(n, {}); ok('find: by condition, relationship and several words', findPeople(n, ln, 'en', 'breast').length === 2 && findPeople(n, ln, 'en', 'breast MOTHER').length === 1 && !findPeople(n, ln, 'en', 'zzz').length); }
    ok('example family opens and is valid', !throws(() => parseDoc(JSON.stringify(buildExample()))) && !check(buildExample()));
  }

  // parent and child, brother and sister
  for (const [sex, k] of [['F', 'a'], ['M', 'b']]) for (const at of [0, 1, 2]) for (const other of [0, 1]) {
    const g = buildFamily({ ...none, sex, brothers: 1, sisters: 1, pUncles: 1, mAunts: 1 }), pu = parentsOf(g, 'p1'), kid = pu.children[at], up = pu[k];
    if (other) { addPartner(g, kid); addChild(g, kid, 'M'); }
    const name = `${k === 'a' ? 'father' : 'mother'} and child ${at}${other ? ' with another partner' : ''}`, was = pu.children.join();
    ok(`${name}: can be linked`, linkPartners(g, kid, up));
    const u = unionsOf(g, up).slice(-1)[0], c = addChild(g, kid, 'F', u.id), L = lay(g), cp = L.couples.find((x) => x.id === u.id), hit = Object.entries(L.pos).filter(([p, q]) => p !== up && p !== kid && cp.pts.slice(1).some((e, i) => { const [x0, y0] = cp.pts[i]; return q.x + 19 > Math.min(x0, e[0]) && q.x - 19 < Math.max(x0, e[0]) && q.y + 19 > Math.min(y0, e[1]) && q.y - 19 < Math.max(y0, e[1]); }));
    ok(`${name}: rows, line, F and reopening`, !check(g) && L.pos[kid].gen === L.pos[up].gen + 1 && L.pos[c].gen === L.pos[kid].gen + 1 && isConsang(g, u) && /^(father|mother) and (son|daughter)$/.test(kinName(g, u, TEXT.en)) && kinCoef(g, up, kid) === 1 / 4 && !hit.length && pu.children.join() === was && !throws(() => parseDoc(JSON.stringify(g))), [check(g), hit.join()].join());
  }
  {
    const g = buildFamily({ ...none, brothers: 2, sisters: 2 }), sibs = parentsOf(g, 'p1').children, row = () => { const L = lay(g); return sibs.slice().sort((a, b) => L.pos[a].x - L.pos[b].x).join(); }, was = row();
    linkPartners(g, sibs[0], sibs[1]); ok('brother and sister as partners keep the birth order', row() === was && !check(g));
    linkPartners(g, sibs[1], sibs[4]); addChild(g, sibs[4], 'M'); ok('also when they do not stand side by side', row() === was && !check(g), row() + check(g));
  }
  // partners who are relatives
  {
    const want = { sb: ['1,1', 1 / 4], c1: ['2,2', 1 / 16], c2: ['3,3', 1 / 64], cc: ['2,3', 1 / 32], pc: ['2,3', 1 / 32], ua: ['1,2', 1 / 8], nn: ['1,2', 1 / 8] }, wrong = [];
    Object.keys(want).forEach((k) => [0, 1].forEach((x) => [0, 1].forEach((y) => ['new', 'partner', 'parents'].forEach((how) => ['M', 'F'].forEach((sex) => {
      const g = buildFamily({ ...none, sex, brothers: 1, pUncles: 1 }); let id = 'p1', uid = '';
      if (how === 'partner') { addPartner(g, id); uid = unionsOf(g, id)[0].id; addChild(g, id, 'M'); }
      if (how === 'parents') { const u = parentsOf(g, id); id = u.a; uid = u.id; }
      const r = joinKin(g, id, uid, k, x, y), u = r && g.unions[r.union];
      // the parents' own grandparents are drawn, so an uncle, aunt, niece or nephew may not fit there; everything else must
      if (!r) { if (how !== 'parents') wrong.push(k + x + y + how + ' refused'); return; }
      const c = check(g);
      if (c || kinship(g, u.a, u.b).join() !== want[k][0] || kinCoef(g, u.a, u.b) !== want[k][1] || sharedCount(g, u.a, u.b) !== 2 || !isConsang(g, u) || throws(() => parseDoc(JSON.stringify(g)))) wrong.push(k + x + y + how + sex + c);
    })))));
    ok('every kind of related partner is drawn with the right relationship and F', !wrong.length, wrong.slice(0, 6).join());
    { const g = newDoc('F'), r = joinKin(g, 'p1', '', 'sb', 0, 0), q = r.added, u = parentsOf(g, 'p1'); ok('a brother as partner: both joined to new parents', u && u === parentsOf(g, q) && g.people[q].sex === 'M' && Object.keys(g.people).length === 4 && kinName(g, unionsOf(g, 'p1')[0], TEXT.en) === 'siblings' && !check(g)); }
    const g = buildFamily(none), [fa, mo] = fatherMother(g, parentsOf(g, 'p1'));
    ok('parents who are 1st cousins', joinKin(g, fa, parentsOf(g, 'p1').id, 'c1', 0, 1) && kinCoef(g, fa, mo) === 1 / 16);
    ok('double 1st cousins: F = 1/8', joinKin(g, fa, parentsOf(g, 'p1').id, 'c1', 1, 0) && kinCoef(g, fa, mo) === 1 / 8 && kinName(g, parentsOf(g, 'p1'), TEXT.en) === 'double 1st cousins', kinName(g, parentsOf(g, 'p1'), TEXT.en));
    const h = newDoc('F'), hf = fatherMother(h, addParents(h, 'p1'))[0], hs = addHalfSibling(h, hf, 0, 'F'), hc = addChild(h, hs, 'M'); linkPartners(h, 'p1', hc);
    ok('half 1st cousins: F = 1/32', kinCoef(h, 'p1', hc) === 1 / 32 && kinName(h, unionsOf(h, 'p1')[0], TEXT.en) === 'half 1st cousins', [kinCoef(h, 'p1', hc), kinName(h, unionsOf(h, 'p1')[0], TEXT.en)]);
    const w = newDoc('F'), wf = fatherMother(w, addParents(w, 'p1'))[0], wt = addTwin(w, wf); w.people[wf].zyg = w.people[wt].zyg = 'mz'; const wc = addChild(w, wt, 'M'); linkPartners(w, 'p1', wc);
    ok('children of identical twins count as half-siblings: F = 1/8', kinCoef(w, 'p1', wc) === 1 / 8, kinCoef(w, 'p1', wc));
    const a = newDoc('F'); a.people.p1.adopted = 'in'; ok('no blood relationship through adoption', joinKin(a, 'p1', '', 'c1', 0, 0) === false);
    ok('unrelated partners: F = 0', (() => { const z = newDoc('F'), q = addPartner(z, 'p1'); return kinCoef(z, 'p1', q) === 0; })());
    ok('F as a fraction', fraction(1 / 16) === '1/16 (6.25%)' && fraction(3 / 32) === '3/32 (9.38%)' && fraction(1 / 64) === '1/64 (1.56%)', fraction(3 / 32));
  }

  // deletion
  d = buildFamily({ ...none, mAunts: 1 });
  const mum = parentsOf(d, d.proband).b, a = parentsOf(d, mum).children.find((c) => c !== mum);
  addChild(d, a, 'M');
  ok('deleting an aunt takes her partner and child', removalSet(d, a).length === 3, removalSet(d, a).length);
  ok('the proband cannot be deleted', removalSet(d, d.proband).length === 0);
  removePerson(d, a);
  ok('no broken links after deletion', !throws(() => parseDoc(JSON.stringify(d))));

  // saved files
  d.conditions.push({ id: 'c' + d.next++, name: 'Test', code: '' });
  d.people.p1.aff[d.conditions[0].id] = '45';
  ok('diagnosis label', labelLines(d, d.people.p1, TEXT.en, true).join() === 'dx Test 45 y', labelLines(d, d.people.p1, TEXT.en, true));
  Object.assign(d.people.p1, { eth: 'Thai', place: 'Bangkok', reviewed: true });
  const { next, ...x } = d, { next: n2, ...y } = parseDoc(JSON.stringify(d));
  ok('save and open gives the same pedigree', JSON.stringify(x) === JSON.stringify(y));
  const breaks = (f) => { const b = cloneDoc(d); f(b); return throws(() => parseDoc(JSON.stringify(b))); };
  ok('refuses files that are not pedigrees', throws(() => parseDoc('{}')) && throws(() => parseDoc('null')) && throws(() => parseDoc('x')));
  ok('refuses broken links', breaks((b) => { Object.values(b.unions)[0].children.push('p999'); }));
  ok('refuses a person who is their own ancestor', breaks((b) => { b.unions.u900 = { a: 'p1', b: mum, children: [parentsOf(b, 'p1').a] }; }));
  ok('refuses unlinked people', breaks((b) => { b.people.p900 = blankPerson('p900', 'M'); }));

  // random families: every kind of edit, layout rules checked each time
  let seed = 7; const kinds = Object.keys(KIN);
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
  const bad = {}; let slow = 0;
  // left to right in birth order wherever it is known
  const inOrder = (d) => { const l = lay(d); return Object.values(d.unions).every((u) => u.children.every((a, i) => u.children.slice(i + 1).every((b) => l.pos[a].gen !== l.pos[b].gen || !orderKnown(d, u, a, b) || (d.people[a].twin && d.people[a].twin === d.people[b].twin) || l.pos[a].x < l.pos[b].x))); };
  for (let k = 0; k < 120; k++) {
    const f = newDoc(rnd(2) ? 'M' : 'F');
    for (let i = 0; i < 6 + rnd(22); i++) {
      const ids = Object.keys(f.people), p = ids[rnd(ids.length)], s = rnd(2) ? 'M' : 'F';
      [() => addParents(f, p), () => addSibling(f, p, s), () => addSibling(f, p, s), () => addChild(f, p, s), () => addChild(f, p, s), () => addPartner(f, p), () => addTwin(f, p), () => linkPartners(f, p, ids[rnd(ids.length)]), () => moveSibling(f, p, 1), () => setArt(f, p, ART[rnd(3)], rnd(2) ? null : ids[rnd(ids.length)]), () => { f.people[p].nudge = rnd(400) - 200; }, () => { if (rnd(3) === 0) removePerson(f, p); }][rnd(10)]();
    }
    if (k % 4 === 1) { const c = cloneDoc(f); if (joinKin(c, 'p1', '', kinds[rnd(6)], rnd(2), rnd(2))) { const r = check(c); if (r) bad['relative: ' + r] = (bad['relative: ' + r] || 0) + 1; } }
    const t0 = performance.now(), r = check(f);
    slow = Math.max(slow, performance.now() - t0);
    if (r) bad[r] = (bad[r] || 0) + 1;
    { const c = cloneDoc(f); Object.values(c.people).forEach((p, i) => { p.nudge = 0; p.age = (i * 7 + k) % 3 ? String(5 + ((i * 37 + k * 11) % 80)) : ''; }); Object.values(c.unions).forEach((u, i) => { orderByAge(c, u); u.ordered = (i + k) % 4 === 0; }); const w = check(c); if (w) bad['ages: ' + w] = 1; if (!inOrder(c)) bad.birthOrder = (bad.birthOrder || 0) + 1; }
    // households picked at random: members inside, everyone else outside
    const all0 = Object.keys(f.people);
    if (k % 3 === 0) {
      saveHome(f, null, '', all0.filter(() => rnd(3) === 0).concat(f.proband).filter((x, i, a) => a.indexOf(x) === i));
      if (all0.length > 1) setTie(f, all0[0], all0[rnd(all0.length - 1) + 1], TIES[rnd(TIES.length)]);
      if (!homeCheck(f)) bad.household = (bad.household || 0) + 1;
      if (lay(f).ties.some((x) => x.pts.length < 5)) bad.tie = (bad.tie || 0) + 1;
    }
    if (Object.keys(f.people).some((x) => x !== f.proband && ['en', 'th'].some((l) => { const w = relationTo(f, x, l); return !w || /undefined|null|NaN/.test(w); }))) bad.relationship = (bad.relationship || 0) + 1;
    if (throws(() => parseDoc(JSON.stringify(f)))) bad.reopen = (bad.reopen || 0) + 1;
  }
  ok('120 random families keep every layout rule', !Object.keys(bad).length, JSON.stringify(bad));
  ok('layout is quick', slow < 400, slow);

  {
    const rd = (x, d = newDoc('F')) => readEntry(x, d), dx = (e) => e.dx.map((q) => `${q.code || q.name}:${q.car ? 'car' : q.onset}`).join(), is = (x, want, d) => { const e = rd(x, d), got = e.err ? `!${e.err}` : `${e.rel.k}${e.rel.side ?? ''}${e.rel.sex || ''}|${e.dead ? 'd' : ''}${e.age}|${dx(e)}|${e.left.join('/')}${e.neg.length ? `|no:${e.neg}` : ''}${e.health ? `|${e.health}` : ''}${e.steps.map((x) => `>${x.k}${x.sex || ''}`).join('')}`; ok(`quick entry reads: ${x}`, got === want, got); };
    is('mother 61 breast 48', 'parent1F|61|breast:48|'); is('Mum 61, breast ca 48, DM', 'parent1F|61|breast:48,dm:|'); is('father d 72 mi 60', 'parent0M|d72|chd:60|');
    is('father died of stroke 70', 'parent0M|d70|stroke:|'); is('dad died at 66, colon cancer 60', 'parent0M|d66|bowel:60|'); is('mgm d. 66 ovarian 64', 'gparent1F|d66|ovary:64|');
    is('maternal aunt 58 ovarian cancer 55', 'psib1F|58|ovary:55|'); is("mother's brother 60", 'psib1M|60||'); is('uncle paternal 70 htn dm50', 'psib0M|70|htn:,dm:50|'); is('aunt 50', '!side');
    is('sister 34 no breast cancer', 'sibF|34|||no:breast'); is('sister 34 no diabetes or htn, asthma', 'sibF|34|asthma:||no:dm,htn'); is('brother possible thalassemia', 'sibM|||possible thalassemia');
    is('brother 41y carrier thalassemia', 'sibM|41|thal:car|'); is('son 3mo', 'childM|3 mo||'); is('son 10 thal carrier', 'childM|10|thal:car|'); is('daughter 7 lupus 5', 'childF|7|lupus:5|');
    is('mother 1950', '!word'); is('cousin 40', '!side'); is('brother in law 40', '!start'); is('mother 61 father 65', '!word'); is('mother 61 48', '!word'); is("wife's father 60", 'partnerF|60||>parentM'); is('mother-in-law 60', 'partner|60||>parentF'); is('mother brca1 61', 'parent1F|61||');
    is('แม่ 61 มะเร็งเต้านม 48', 'parent1F|61|breast:48|'); is('แม่อายุ61ปีเป็นเบาหวานตอนอายุ50', 'parent1F|61|dm:50|'); is('พ่อเสียชีวิต 72 เบาหวาน 55', 'parent0M|d72|dm:55|'); is('ป้าฝ่ายแม่ ๕๘ มะเร็งรังไข่', 'psib1F|58|ovary:|'); is('ตา 80', 'gparent1M|80||'); is('ยาย ตาย 80', 'gparent1F|d80||'); is('ลุง 60', '!side'); is('น้องชาย 20 ไม่เป็นเบาหวาน', 'sibM|20|||no:dm');
    // several links, person numbers, denials
    is("maternal aunt's daughter 40 breast 38", 'psib1F|40|breast:38|>childF'); is("aunt's son 40", '!side'); is("brother's son 10", 'sibM|10||>childM'); is('maternal cousin 40', 'cousin1U|40||'); is('paternal male cousin 40', 'cousin0M|40||'); is('nephew 10 asthma', 'niblingM|10|asthma:|'); is('granddaughter 3', 'gchildF|3||'); is("mother's father's brother 80", 'gparent1M|80||>sibM'); is('son-in-law 30', 'childF|30||>partnerM');
    is('step mother 60', '!start'); is('second cousin 40', '!start'); is("brother's 40", '!start'); is("brother's friend 40", '!start'); is("sister's husband's brother 40", 'sibF|40||>partnerM>sibM');
    is('ลูกสาวของป้าฝ่ายแม่ 40 มะเร็งเต้านม 38', 'psib1F|40|breast:38|>childF'); is('ลูกชายพี่สาว 10', 'sibF|10||>childM'); is('ลูกพี่ลูกน้องฝ่ายพ่อ 40', 'cousin0U|40||'); is('หลานชาย 5', 'lanM|5||'); is('แม่ของสามี 70', 'partnerM|70||>parentF'); is('ลูกเขย 40', 'childF|40||>partnerM'); is('แม่เลี้ยง 60', '!start'); is('ลูกเลี้ยง 10', '!start'); is('พ่อตาย 72', 'parent0M|d72||'); is('ลูกอายุ 10', 'childU|10||');
    is('mother 61 no known problems', 'parent1F|61|||well'); is('mother 61 well', 'parent1F|61|||well'); is('brother 40 healthy', 'sibM|40|||well'); is('father unknown', 'parent0M||||unknown'); is('father age unknown, dm 50', 'parent0M|?|dm:50|'); is('father 60 history unknown', 'parent0M|60|||unknown'); is('แม่ 61 ไม่มีโรคประจำตัว', 'parent1F|61|||well'); is('พ่อ 70 แข็งแรงดี', 'parent0M|70|||well'); is('พี่ชาย 40 ไม่เป็นเบาหวานหรือมะเร็งเต้านม', 'sibM|40|||no:dm,breast');
    is('sister no dm htn', 'sibF|||no dm htn'); is('sister no dm and htn 50', 'sibF|||no dm and htn 50'); is('sister no lupus', 'sibF|||no lupus'); is('sister no longer smoking', 'sibF|||no longer smoking'); is('sister not well', 'sibF|||not well'); is('sister possible dm', 'sibF|||possible dm'); is('sister without breast cancer, ovary 50', 'sibF||ovary:50||no:breast'); is('sister unknown cancer', 'sibF|||unknown cancer');
    const guess = (x) => { const e = rd(x), q = e.dx[0]; return e.err ? e.guess.join() : q.guess.map((y) => y[0]).join(); };
    ok('a misspelt condition is offered, not changed', guess('mother brest 48') === 'breast' && guess('mother diabetis') === 'dm' && guess('mother hypertenson') === 'htn' && guess('แม่ เบาหาน') === 'dm' && rd('mother brest 48').dx[0].name === 'brest', [guess('mother brest 48'), guess('mother diabetis'), guess('mother hypertenson'), guess('แม่ เบาหาน')]);
    ok('other conditions are not "corrected"', ['lupus', 'gout', 'epilepsy', 'glaucoma', 'migraine', 'schizophrenia', 'anemia', 'copd', 'gerd', 'goitre', 'rickets', 'autism'].every((x) => !guess('mother ' + x)), ['lupus', 'gout', 'epilepsy', 'glaucoma', 'migraine', 'schizophrenia', 'anemia', 'copd', 'gerd', 'goitre', 'rickets', 'autism'].filter((x) => guess('mother ' + x)));
    ok('a misspelt relative is offered', guess('mohter 61') === 'mother' && guess('neice 10') === 'niece', [guess('mohter 61'), guess('neice 10')]);
    {
      const F = () => buildFamily({ sex: 'F', brothers: 1, sisters: 1, sons: 1, daughters: 0, grandparents: true, pUncles: 0, pAunts: 0, mUncles: 0, mAunts: 1 }), rel = (q, x, l = 'en') => relationTo(q, x, l);
      const run = (x, q = F(), nums = {}) => { const e = readEntries(x, q, nums)[0], z = putEntry(q, e); return { ...z, q, e, rel: z.id && !z.err && rel(q, z.id) }; };
      const c = run('maternal cousin 40 breast 38'); ok('a cousin goes under the only aunt drawn', c.rel === 'maternal 1st cousin' && c.made && q0(c.q, c.via) === 'maternal aunt' && !check(c.q), [c.rel, c.err]);
      function q0(q, x) { return rel(q, x); }
      const n = run('nephew 10'); ok('a nephew asks whose son when there are several', n.err === 'who' && n.ask.length === 2 && chainText('III-1', n.links, 'en') === "III-1's son" && chainText('III-1', n.links, 'th') === 'ลูกชายของ III-1', [n.err, n.ask]);
      const m = run('paternal cousin 30'); ok('a cousin with no uncle or aunt drawn offers both', m.err === 'who' && !m.ask.length && m.make.map((x) => linkWord(x, 'en')).join() === 'paternal uncle,paternal aunt' && chainText(linkWord(m.make[1], 'en'), m.links, 'en') === "paternal aunt's child");
      const g = run('granddaughter 3'); ok('a granddaughter goes under the only child', g.rel === 'granddaughter' && !check(g.q), g.rel);
      const b = run("brother's son 10"); ok("a brother's son goes under the brother drawn", b.rel === 'nephew' && !check(b.q), b.rel);
      const w = run("husband's mother 70 dm 50"); ok("the husband's mother is drawn", w.rel === "partner's mother" && !check(w.q), w.rel);
      const l = run("maternal grandmother's sister 80"); ok("a grandmother's sister is drawn", l.rel === 'maternal great-aunt' && !check(l.q), l.rel);
      const th = run('ลูกชายของป้าฝ่ายพ่อ 30'); ok('Thai chain adds the aunt and her son', th.rel === 'paternal 1st cousin' && !check(th.q), th.rel);
      { const q = F(), lay = layout(q, Object.fromEntries(Object.keys(q.people).map((x) => [x, []]))), nums = personNumbers(lay), a = Object.keys(q.people).find((x) => rel(q, x) === 'maternal aunt'), N = placeName(lay, a), z = run(`${N} 58 ovary 55`, q, nums); ok('a person number fills in that person', z.id === a && q.people[a].age === '58' && !z.made); const y = run(`${N}'s daughter 30`, q, nums), k = run(`ลูกชายของ${N} 28`, q, nums); ok("a number's child, in both languages", y.rel === 'maternal 1st cousin' && k.rel === 'maternal 1st cousin' && q.people[k.id].sex === 'M', [y.rel, k.err, k.rel]); ok('a number that is not drawn is refused', readEntry('IX-9 40', q, nums).err === 'start'); }
      const q = F(), M = putEntry(q, readEntry('mother 61 breast 48', q)).id, again = putEntry(q, readEntry('mother no breast cancer', q));
      ok('a recorded condition stays when the line says no', again.clash.length === 1 && !q.people[M].neg.length && q.people[M].aff[q.conditions[0].id] === '48');
      putEntry(q, readEntry('mother no dm', q)); ok('a denial is kept on the person, without a new condition in the legend', q.people[M].neg.join() === 'dm' && q.conditions.length === 1);
      putEntry(q, readEntry('mother dm 60', q)); ok('a later diagnosis replaces the denial', !q.people[M].neg.length);
      // what is missing, what was asked, and the summary
      const gp = familyGaps(q), one = (x) => gp.rows.find((y) => y.id === x), au = Object.keys(q.people).find((x) => rel(q, x) === 'maternal aunt');
      ok('missing: ages and health of close relatives', one(au).age && one(au).health && !one(M) && one('p1') && gp.sides.join() === '0,1', [gp.sides, gp.rows.length]);
      q.people[au].status = 'dead'; q.people[au].age = '58'; addDxTo(q, au, '', 'ovary'); const g2 = familyGaps(q);
      ok('missing: age at diagnosis comes first', g2.rows[0].id === au && g2.rows[0].onset.length === 1 && !g2.rows[0].age && !g2.rows[0].cause);
      q.unk[0] = true; const g3 = familyGaps(q); ok("missing: a side marked unknown is not asked about", !g3.sides.length && !g3.rows.some((x) => sideOf(q, x.id) === 0) && g3.rows.some((x) => rel(q, x.id) === 'father'));
      q.asked = { ovary: 'no', stroke: 'no', bowel: 'unk', cancer: 'no' };
      ok('a recorded relative wins over "none"', askedOf(q, 'ovary') === 'yes' && askedOf(q, 'cancer') === 'yes' && askedOf(q, 'stroke') === 'no');
      const back = parseDoc(JSON.stringify(q)); ok('answers are saved and read back', back.asked.stroke === 'no' && back.unk[0] && !back.unk[1]); ok('bad answers in a file are ignored', (() => { const x = JSON.parse(JSON.stringify(q)); x.asked = { stroke: 'yes', evil: 'no' }; x.unk = 'x'; x.people.p1.health = 'bad'; x.people.p1.neg = [1, '', null, 'dm']; const y = parseDoc(JSON.stringify(x)); return !Object.keys(y.asked).length && y.people.p1.health === '' && y.people.p1.neg.join() === '1,dm'; })());
      ok('files from before still open', (() => { const x = JSON.parse(JSON.stringify(q)); delete x.asked; delete x.unk; Object.values(x.people).forEach((p) => { delete p.health; delete p.neg; }); return parseDoc(JSON.stringify(x)).people.p1.neg.length === 0; })());
      Object.assign(q.people[M], { name: 'Somying', status: 'dead', notes: 'told by Somchai' }); q.people.p1.age = '38'; const son = Object.keys(q.people).find((x) => rel(q, x) === 'son'); q.people[son].health = 'well'; q.people[son].age = '10';
      const T1 = summaryText(q, 'en'), T2 = summaryText(q, 'th'), T3 = summaryText(q, 'en', true);
      ok('summary in English', ['Patient, female, 38: health not recorded', 'Mother: diabetes at 60, breast cancer at 48, died at 61', 'Maternal aunt: ovarian cancer (age at diagnosis not recorded), died at 58', 'No known conditions: son 10', 'Asked, none in the family: Stroke', "Not known: Colorectal cancer, Father's side", 'Criteria met'].every((x) => T1.replace('breast cancer at 48, diabetes at 60', 'diabetes at 60, breast cancer at 48').includes(x)), T1);
      ok('summary leaves out names, and notes unless asked', !/Somying|Somchai/.test(T1 + T2) && T3.includes('told by Somchai') && !T3.includes('Somying'));
      ok('summary in Thai', T2.includes('มะเร็งเต้านม วินิจฉัยเมื่ออายุ 48 ปี') && T2.includes('เสียชีวิตเมื่ออายุ 61 ปี') && !/[a-z]{4}/.test(T2.replace(/FHS|Lynch|Amsterdam/g, '')), T2);
      for (const k of Object.keys(EXAMPLES)) { const x = EXAMPLES[k](), y = summaryText(x, 'en') + summaryText(x, 'th'); ok(`summary of ${k}`, y.length > 80 && !/undefined|null|NaN|\[object/.test(y) && !Object.values(x.people).some((p) => p.name.length > 3 && y.includes(p.name)) && familyGaps(x).rows.every((z) => x.people[z.id]), y); }
    }
    const d = buildFamily({ sex: 'F', brothers: 1, sisters: 0, sons: 0, daughters: 0, grandparents: true, pUncles: 0, pAunts: 0, mUncles: 0, mAunts: 0 }), n0 = Object.keys(d.people).length, put = (x) => readEntries(x, d).map((e) => putEntry(d, e));
    d.people.p1.age = '38';
    const [m, b, a, b2] = put('mother 61 breast 48; brother 41; maternal aunt 58 ovary 55; brother 30');
    ok('quick entry fills in who is drawn and adds the others', !m.made && !b.made && a.made && b2.made && Object.keys(d.people).length === n0 + 2 && d.people[m.id].aff[d.conditions[0].id] === '48' && !check(d), [m.made, b.made, a.made, b2.made]);
    ok('quick entry keeps birth order', parentsOf(d, 'p1').children.join() === [b.id, 'p1', b2.id].join());
    ok('quick entry puts an elder sister first', (() => { const q = put('older sister')[0].id, u = parentsOf(d, 'p1'); return u.children.indexOf(q) < u.children.indexOf('p1'); })());
    ok('quick entry works from one person', (() => { const q = newDoc('F'); readEntries('mgf d 80; husband 40; son 10; paternal half brother 20', q).forEach((e) => putEntry(q, e)); return !check(q) && Object.values(q.people).length === 9; })());
  }

  // made-up clinical families and practice
  {
    const fit = (q) => { const x = practiceDoc(q, 'x'); return Object.fromEntries(patternCheck(x, x.conditions[0].id).rows.map((r) => [r.k, r.fit])); };
    PRACTICE.forEach((q) => { const x = q.build(), y = practiceDoc(q, 'x'); ok(`practice ${q.k} is a valid family`, !check(x) && !throws(() => parseDoc(JSON.stringify(x))) && !check(y));
      ok(`practice ${q.k} has an explanation and a source`, [TEXT.en, TEXT.th].every((t) => typeof t.prWhy[q.k] === 'string' && (t.prWhy[q.k] || q.k === 'fhs')) && practiceRef()[q.k].every((r) => /^https:/.test(r[1])));
      if (q.ask === 'inh') { const f = fit(q); ok(`practice ${q.k}: the rules allow the answer`, f[q.ans] === 'yes', JSON.stringify(f)); ok(`practice ${q.k} hides carriers, blood types and the name`, Object.values(y.people).every((p) => !Object.keys(p.car).length && !p.thA && !p.thB) && y.conditions.every((c) => c.name === 'x' && !c.code)); } });
    ok('every pattern is asked once', PRACTICE.filter((q) => q.ask === 'inh').map((q) => q.ans).sort().join() === [...PATTERNS].sort().join());
    const P = Object.fromEntries(PRACTICE.map((q) => [q.k, q])), rules = (q) => [...new Set(familyCriteria(q.build()).hits.map((h) => h.rule))].join();
    ok('criteria answers', rules(P.fhs) === 'fhs' && rules(P.lynch) === 'fhs,lynch' && rules(P.heart) === 'heart' && practiceAnswer(P.none) === 'no' && practiceAnswer(P.lynch) === 'yes');
    ok('marks: right, near, wrong', practiceMark(P.midd, 'MT') === 'right' && practiceMark(P.midd, 'AD') === 'near' && practiceMark(P.hd, 'XR') === 'wrong' && practiceMark(P.hd, 'AR') === 'wrong' && practiceMark(P.none, 'yes') === 'wrong');
    const th = buildThal(), u = Object.values(th.unions).pop(); ok('thalassaemia example: 1 in 4 for the next child', thalRisk(th.people[u.a], th.people[u.b]).severe === 4);
    ok('typed disease names are translated', nameDx(buildHD(), TEXT.th).conditions[0].name === TEXT.th.exDx['Huntington disease']);
  }

  // years of life
  {
    const v = EXAMPLES.victoria(), bad = Object.values(v.people).filter((p) => { const m = /^(\d{4})–(\d{4})$/.exec(p.lived); return m ? ![0, 1].includes(m[2] - m[1] - p.age) : p.name !== 'Maurice'; });
    ok('Victoria: every age at death fits the years', !bad.length, bad.map((p) => [p.name, p.lived, p.age].join(' ')).join('; '));
    ok('years are kept in the file', parseDoc(JSON.stringify(v)).people.p1.lived === '1853–1884');
    ok('years are left out of the shareable version', Object.values(shareDoc(v).people).every((p) => !p.lived));
    ok('years are drawn under the name, and hidden with it', labelLines(v, v.people.p1, TEXT.en, true).includes('1853–1884') && !labelLines(v, v.people.p1, TEXT.en, false).includes('1853–1884'));
    ok('years are not in the summary', !/18\d\d/.test(summaryText(v, 'en')));
    const c = EXAMPLES.cleopatra(), rel = (n) => relationTo(c, Object.values(c.people).find((p) => p.name === n).id, 'en');
    ok('Cleopatra VII is the index person, with brothers as partners', c.people[c.proband].name === 'Cleopatra VII' && unionsOf(c, c.proband).length === 4 && !check(c), rel('Ptolemy XIII'));
    for (const k of Object.keys(EXAMPLES)) { const l = layout(EXAMPLES[k](), {}), far = l.rows.flatMap((r) => r.slice(1).map((p, i) => l.pos[p].x - l.pos[r[i]].x)); ok(`example ${k}: nobody drifts far from the row`, l.box.w < 2300 && Math.min(...far, 100) >= 100 && Math.max(...far, 0) < 500, `${l.box.w} ${Math.max(...far)}`); }
    ok('Harry Potter: Harry is the index person', EXAMPLES.potter().people.p1.name === 'Harry Potter' && !check(EXAMPLES.potter()));
  }

  const keys = (o) => (o && typeof o === 'object' ? Object.keys(o).map((k) => k + ':' + keys(o[k])).join() : typeof o);
  ok('EN and TH have the same strings', keys(TEXT.en) === keys(TEXT.th));
  ok('Thai text wraps', wrapText('มะเร็งเต้านมและมะเร็งรังไข่ในครอบครัว').length > 1);

  // the screen
  const tick = () => new Promise((r) => setTimeout(r, 60));
  const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
  const type = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  await tick();
  ok('first visit opens the quick start', $('[role=dialog]'));
  for (const k of Object.keys(EXAMPLES)) {
    $('[data-example]').click(); await tick(); ok(`example ${k} is in the list`, $(`[data-ex=${k}]`)); $(`[data-ex=${k}]`).click(); await new Promise((r) => setTimeout(r, 400));
    ok(`example ${k} opens`, $('.canvas [data-person]') && !$('[role=dialog]') && all('.canvas [data-person]').length === Object.keys(EXAMPLES[k]().people).length);
    $('[data-menu-bar=file]').click(); await tick(); $('[data-menu-item=newF]').click(); await tick();
  }
  $('[data-create]').click(); await tick();
  ok('draws proband, parents, grandparents', all('[data-person]').length === 7, all('[data-person]').length);
  ok('proband selected', $('[data-panel]'));
  ok('parents button off when parents exist', $('[data-add=parents]').disabled);
  $('[data-add=brother]').click(); await tick();
  $('[data-add=sister]').click(); await tick();
  ok('siblings added one after another', all('[data-person]').length === 9);
  ok('the cursor waits for the age of the person just added', document.activeElement === $('[data-quick-age]') && $('.person.fresh'));
  type($('[data-quick-age]'), '41'); await tick();
  ok('the age goes to the new person, not the selected one', $('.person.fresh').getAttribute('aria-label').includes('41') && !$('.person.sel').getAttribute('aria-label').includes('41'));
  $('[data-quick-next]').click(); await tick();
  ok('done closes the quick age box', !$('[data-quick]') && $('.person.sel'));
  $('[data-tool=undo]').click(); await tick();
  $('[data-add=daughter]').click(); await tick();
  ok('adding a child adds a partner', all('[data-person]').length === 11);
  $('[data-tab=health]').click(); await tick();
  type($('[data-cond]'), '<b>CA</b>'); await tick();
  $('[data-cond]').form.requestSubmit(); await tick();
  ok('condition is plain text on the sheet', $('#sheet').textContent.includes('<b>CA</b>'));
  ok('selected person is marked affected', $('.person.sel').getAttribute('aria-label').includes('CA'));
  const back = all('[data-tool=undo]')[0];
  back.click(); await tick(); back.click(); await tick();
  ok('undo', all('[data-person]').length === 9);
  $('[data-tool=redo]').click(); await tick();
  ok('redo', all('[data-person]').length === 11);
  {
    const at = () => all('.canvas [data-person]').findIndex((x) => x.classList.contains('sel')), from = $('.person.sel').getAttribute('data-person'), seen = new Set();
    for (let i = 0; i < 11; i++) { seen.add($('.person.sel').getAttribute('data-person')); $('[data-age]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(); }
    ok('Enter in Age goes round the whole family, cursor in Age', seen.size === 11 && $('.person.sel').getAttribute('data-person') === from && document.activeElement === $('[data-age]'), [seen.size, at()]);
  }
  ok('+ buttons only where a relative can be added', $('[data-plus=sib]') && $('[data-plus=child]') && !$('[data-plus=parents]') && !$('[data-plus=partner]'));
  $('[data-plus=child]').click(); await tick();
  $('[data-plus-add=son]').click(); await tick();
  ok('+ on the drawing adds a child to the same couple', all('.canvas [data-person]').length === 12 && $('[data-quick-age]'));
  $('[data-tool=undo]').click(); await tick();
  $('[data-tab=fam]').click(); await tick();
  {
    const n = all('.canvas [data-person]').length;
    $('[data-kin]').open = true; $('[data-kin] [data-kin-draw]').click(); await tick();
    ok('a cousin as partner is added with the shared ancestors', $('[data-quick-age]') && all('.canvas [data-person]').length > n + 1 && $('[data-f]').textContent.includes('1/16') && $('#sheet').textContent.includes('1st'), $('[data-f]') && $('[data-f]').textContent);
    $('[data-tool=undo]').click(); await tick(); $('[data-tab=fam]').click(); await tick();
    $('[data-kin]').open = true; [...$('[data-kin]').querySelectorAll('button')].find((x) => x.textContent === 'Brother or sister').click(); await tick(); $('[data-kin] [data-kin-draw]').click(); await tick();
    ok('a brother or sister as partner is added beside the parents already drawn', all('.canvas [data-person]').length === n + 1 && $('[data-f]').textContent.includes('1/4') && $('#sheet').textContent.includes('siblings'), $('[data-f]') && $('[data-f]').textContent);
    $('[data-tool=undo]').click(); await tick();
  }
  {
    const n = () => all('.canvas [data-person]').length, was = n();
    ok('computer: one toolbar, with tabs', all('[role=toolbar]').length === 1 && all('[data-menu-bar]').length === 7 && all('[role=tab][data-menu-bar]').length === 6);
    for (const [k, x] of [['insert', 'household'], ['review', 'review'], ['view', 'zoomIn'], ['help', 'guide'], ['home', 'copy']]) { $(`[data-menu-bar=${k}]`).click(); await tick(); ok(`tab ${k} shows its buttons`, $(`[data-ribbon] [data-menu-item=${x}]`) && $(`[data-menu-bar=${k}]`).getAttribute('aria-selected') === 'true' && all('[data-ribbon] [role=group]').every((g) => g.getAttribute('aria-label'))); }
    $('[data-menu-bar=help]').click(); await tick(); ok('the Help tab shows the version number', $('[data-tool=log]').textContent.includes(LOG[0].v)); $('[data-tool=log]').click(); await tick(); ok('it opens the update log, with the month the sources were checked', !!$('[data-checked]') && document.body.textContent.includes(LOG[0].en[0]) && LOG.every((e) => e.en.length === e.th.length)); $('[role=dialog] button').click(); await new Promise((r) => setTimeout(r, 300)); $('[data-menu-bar=home]').click(); await tick();
    $('[data-ribbon] [data-fold]').click(); await tick(); ok('the toolbar folds away', !$('[data-ribbon]'));
    $('[data-menu-bar=view]').click(); await tick(); ok('a tab shows it for a moment', $('[data-ribbon] [data-menu-item=fit]')); $('[data-bar]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await tick(); ok('and it goes when something else is pressed', !$('[data-ribbon]'));
    $('[data-tabs] [data-fold]').click(); await tick(); $('[data-menu-bar=home]').click(); await tick(); ok('the toolbar can be kept open again', $('[data-ribbon] [data-rib=dead]'));
    ok('toolbar names the selected person', /[IVX]+-\d+/.test($('[data-who]').textContent));
    $('[data-tool=sib]').click(); await tick(); $('[data-rib=sister]').click(); await tick();
    ok('toolbar adds a relative of the selected person', n() === was + 1 && $('[data-quick-age]'));
    $('[data-tool=undo]').click(); await tick();
    $('[data-tool=dx]').click(); await tick(); $('[data-rib-dx=dm]').click(); await tick();
    ok('toolbar marks a condition and opens Health', $('.person.sel').getAttribute('aria-label').includes('Diabetes') && $('[data-tab=health]').getAttribute('aria-selected') === 'true' && $('[data-menu]'));
    $('[data-rib-dx=dm]').click(); await tick();
    ok('pressing it again takes the mark away', !$('.person.sel').getAttribute('aria-label').includes('Diabetes'));
    $('[data-tool=dx]').click(); $('[data-tool=undo]').click(); await tick(); $('[data-tool=undo]').click(); await tick();
    ok('pressing another button closes the menu', !$('[data-menu]'));
    {
      const el = (x) => $(`.canvas [data-person="${x}"]`), me = $('.person.sel').getAttribute('data-person'), other = all('.canvas [data-person]').map((x) => x.getAttribute('data-person')).find((x) => x !== me);
      ok('general tools and person tools', $('[data-rib=dead]') && $('[data-tool=save]'));
      const enter = async (x) => { el(x).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(); };
      $('[data-tool=select]').click(); await tick(); await enter(other);
      if ($('[data-group]')) {
        const dm = () => all('.canvas .person.sel').filter((x) => x.getAttribute('aria-label').includes('Diabetes')).length;
        ok('toolbar counts the group', $('[data-who]').textContent.startsWith('2') && $('[data-tool=tie]').disabled);
        $('[data-tool=dx]').click(); await tick(); $('.menu [data-rib-dx=dm]').click(); await tick(); ok('toolbar marks a condition for the whole group', dm() === 2);
        $('[data-tool=undo]').click(); await tick(); ok('one undo takes it back for everyone', dm() === 0);
        $('[data-group] [aria-label=Close]').click(); await tick();
      } else ok('Select makes a group', false);
      ok('no one chosen: person tools stay in place, greyed out', $('[data-rib=dead]').disabled && $('[data-rib=parents]').disabled && $('[data-tool=tie]').disabled && $('[data-tool=find]').textContent.includes('Find'));
      await enter(me);
    }
    $('[data-tool=tie]').click(); await tick(); $('[data-rib-tie=close]').click(); await tick();
    ok('while a line is being drawn the person tools wait', $('[data-tool=sib]').disabled && $('.canvas.linking'));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await tick();
    ok('Escape goes back to the person', !$('[data-tool=sib]').disabled && n() === was);
    const press = async (o) => { const e = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...o }); (o.on || window).dispatchEvent(e); await tick(); return e.defaultPrevented; };
    for (const [key, code] of [['b', 'KeyB'], ['ห', 'KeyS'], ['N', 'KeyN'], ['d', 'KeyD'], ['g', 'KeyG'], ['t', 'KeyT']]) {
      const stopped = await press({ key, code });
      ok(`key ${code} adds a relative, also on a Thai keyboard`, stopped && n() > was);
      ok(`key ${code}: letters typed in the age box do not add people`, await (async () => { const m = n(); await press({ key: 'b', code: 'KeyB', on: $('[data-quick-age]') }); return n() === m; })());
      while (n() > was) { $('[data-tool=undo]').click(); await tick(); }
    }
    await press({ key: 'x', code: 'KeyX' }); ok('key X marks deceased', $('[data-rib=dead]').getAttribute('aria-pressed') === 'true'); await press({ key: 'z', ctrlKey: true });
    ok('Ctrl+Z undoes', $('[data-rib=dead]').getAttribute('aria-pressed') === 'false');
    ok('Ctrl+P opens Print / image', (await press({ key: 'p', ctrlKey: true })) && $('[data-export=png]')); await press({ key: 'Escape', on: $('[data-export=png]') }); await new Promise((x) => setTimeout(x, 300));
    { const mk = URL.createObjectURL; let saved = 0; URL.createObjectURL = (b) => { saved++; return mk.call(URL, new Blob([])); }; await press({ key: 's', ctrlKey: true, on: $('.canvas') }); URL.createObjectURL = mk; ok('Ctrl+S saves the file', saved === 1); }
    {
      const id = $('.person.sel').getAttribute('data-person'), set = (e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); };
      ok('texts on the drawing say what they show', $(`[data-text="id|${id}"]`) && !document.querySelector('#sheet [data-text]'));
      await press({ key: 'F2' }); const e = $('[data-text-edit] input'); ok('F2 edits the text on the drawing', !!e); set(e, 'Zed'); await tick(); $('[data-text-edit]').requestSubmit(); await tick();
      ok('edited text is drawn', $(`[data-text="name|${id}"]`).textContent === 'Zed' && !$('[data-text-edit]'));
      await press({ key: 'F2' }); set($('[data-text-edit] input'), 'No'); await tick(); await press({ key: 'Escape', on: $('[data-text-edit] input') });
      ok('Escape leaves the text', $(`[data-text="name|${id}"]`).textContent === 'Zed'); $('[data-tool=undo]').click(); await tick(); ok('the edit is one undo step', !$(`[data-text="name|${id}"]`));
    }
    {
      await press({ key: 'b', code: 'KeyB' }); await press({ key: 'Enter', on: $('[data-quick-age]') }); $('[data-quick]') && $('[data-quick]').requestSubmit(); await new Promise((x) => setTimeout(x, 1200));
      const me = $('.person.sel').getAttribute('data-person'), mid = (x) => { const q = $(`[data-person="${x}"] .halo`).getBoundingClientRect(); return { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 }; };
      const bro = all('.canvas [data-person]').map((x) => x.getAttribute('data-person')).sort((a, b) => b.slice(1) - a.slice(1))[0], dad = all('.canvas [data-person]').map((x) => x.getAttribute('data-person')).find((x) => $(`[data-person="${x}"]`).getAttribute('aria-label').startsWith('I-1,'));
      const drag = async (to, drop) => { const h = $('[data-plus=partner]') || $('[data-plus=sib]'), go = (type, o) => h.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 9, pointerType: 'mouse', ...o })); go('pointerdown', mid(me)); go('pointermove', to); await tick(); const w = $('[data-pull-word]') ? $('[data-pull-word]').textContent : ''; if (drop) go('pointerup', to); else go('pointercancel', to); await tick(); return w; };
      ok('pulling a line onto a grandparent is refused', (await drag(mid(dad), true)) === TEXT.en.pullNo && !$('.line.sel'));
      ok('letting go in empty space does nothing', (await drag({ clientX: 5, clientY: 5 }, true)) === '' && !$('[data-pull]'));
      ok('pulling a line to a brother shows consanguineous', (await drag(mid(bro), true)) === 'Consanguineous: siblings');
      ok('dropping it makes them partners, F = 1/4', $('.line.sel') && $('[data-f]').textContent.includes('1/4'), $('[data-f]') && $('[data-f]').textContent);
      while (n() > was) { $('[data-tool=undo]').click(); await tick(); }
      $(`[data-person="${me}"]`).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
    }
    await press({ key: '?' }); ok('? lists the shortcuts', $('[data-keys-on]')); $('[data-keys-on]').click(); await tick(); await press({ key: 'Escape', on: $('[data-keys-on]') }); await new Promise((x) => setTimeout(x, 300));
    await press({ key: 'b', code: 'KeyB' }); ok('letter keys can be switched off', n() === was);
    await press({ key: '?' }); $('[data-keys-on]').click(); await tick(); await press({ key: 'Escape', on: $('[data-keys-on]') }); await new Promise((x) => setTimeout(x, 300));
    $('[data-tab=fam]').click(); $('[data-tool=partner]').click(); await tick(); $('[data-menu] [data-kin-draw]').click(); await tick();
    ok('Partner menu draws a cousin and closes', n() > was + 1 && !$('[data-menu]') && $('[data-f]')); $('[data-tool=undo]').click(); await tick();
    $('[data-tab=fam]').click(); await tick();
  }
  const tie = async (k) => { $('[data-tool=tie]').click(); await tick(); $(`[data-rib-tie=${k}]`).click(); await tick(); };
  await tie('conflict');
  const other = all('[data-person]').find((x) => !x.classList.contains('sel'));
  other.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
  ok('relationship added from the panel', $('[data-tie-row]') && $('.canvas [data-tie=conflict]') && $('#sheet').textContent.includes('Conflict'));
  for (const k of TIES) {
    all('[data-person]').find((x) => x.classList.contains('sel')) || all('[data-person]')[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
    const who = all('[data-person]').filter((x) => !x.classList.contains('sel'))[TIES.indexOf(k) + 1];
    await tie(k);
    who.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(); await tick();
    ok(`adding "${k}" on screen`, $(`.canvas [data-tie=${k}]`));
    if (!$('.canvas')) return out;
  }
  $('[data-new-home]').click(); await tick();
  all('[data-person]').slice(0, 2).forEach((x) => x.setAttribute('data-t', '1'));
  for (const x of all('[data-t]')) { x.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(); }
  $('[data-home-done]').click(); await tick();
  ok('household added by tapping', $('.canvas [data-home]') && $('#sheet').textContent.includes('Home 1'));
  $('.canvas .line').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
  ok('tapping a household edge opens it', $('[data-home-bar]'));
  [...$('[data-home-bar]').querySelectorAll('button')].find((x) => x.textContent === 'Cancel').click(); await tick();
  all('.canvas .line').find((x) => x.getAttribute('data-line')[0] === 'r' && x.getAttribute('aria-label').startsWith('Conflict')).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
  $('[data-set-tie=close]').click(); await tick();
  ok('relationship changed by tapping its line', $('[data-line-panel]') && $('[data-set-tie=close]').getAttribute('aria-pressed') === 'true');
  all('.canvas .line').find((x) => x.getAttribute('data-line')[0] === 'u').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick();
  ok('partner line opens the partner details', $('[data-line-panel]').textContent.includes('Divorced'));
  $('[data-tool=export]').click(); await tick();
  ok('print preview shows the full record first', $('[data-preview]').textContent.includes('Home 1') && $('#sheet').textContent.includes('Home 1'));
  [...$('[role=dialog]').querySelectorAll('button')].find((x) => x.textContent === 'Shareable').click(); await tick();
  ok('shareable version is what gets printed', !$('[data-preview]').textContent.includes('Home 1') && !$('#sheet').textContent.includes('Home 1') && !$('#sheet [data-tie]'));
  await new Promise((x) => setTimeout(x, 0)); $('[role=dialog] [aria-label=Close]').click(); await new Promise((x) => setTimeout(x, 300));
  {
    ok('unsaved changes show a dot', $('[data-unsaved]') && $('[data-save-state]').textContent.includes('Not saved'));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: '/', code: 'Slash', bubbles: true, cancelable: true })); await tick();
    const people0 = () => { const m = $('.canvas [data-person=p1]').getAttribute('aria-label'); return /\d+\s*y/.test(m); };
    const box = () => $('[data-entry] input'), n = all('.canvas [data-person]').length;
    ok('/ opens quick entry with the cursor in it', box() && document.activeElement === box());
    type(box(), 'aunt 58 ovary 55'); await tick(); ok('an aunt needs a side', $('[data-entry-add]').disabled && $('[data-entry-side="1"]')); $('[data-entry-side="1"]').click(); await tick();
    ok('choosing the side completes the line', box().value === 'maternal aunt 58 ovary 55' && !$('[data-entry-add]').disabled && $('[data-entry-read]').textContent.includes('Ovarian cancer 55'), box().value);
    { const v = box().value; type(box(), 'patient 99'); await tick(); ok('quick entry says when it changes a recorded age', $('[data-entry-read]').textContent.includes('to 99') || !people0()); type(box(), v); await tick(); }
    $('[data-entry]').requestSubmit(); await tick(); ok('Enter adds the relative and clears the line', box().value === '' && all('.canvas [data-person]').length === n + 1 && $('[data-bar]').textContent.includes('Added'));
    $('[data-tool=undo]').click(); await tick(); ok('one undo takes the entry back', all('.canvas [data-person]').length === n);
    const mk = URL.createObjectURL; URL.createObjectURL = () => mk.call(URL, new Blob([])); $('[data-tool=save]') ? $('[data-tool=save]').click() : window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true })); await tick(); URL.createObjectURL = mk;
    ok('saving takes the dot away', !$('[data-unsaved]') && $('[data-save-state]').textContent.includes('Saved to file'));
  }
  {
    const box = () => $('[data-entry] input'), n = all('.canvas [data-person]').length;
    type(box(), 'brother brest 40'); await tick(); ok('quick entry offers the right spelling', $('[data-entry-mean=breast]')); $('[data-entry-mean=breast]').click(); await tick(); ok('the spelling is corrected in the line', box().value === 'brother breast 40', box().value);
    type(box(), 'mother 61; nephew 10, no dm'); await tick(); const who = all('[data-entry-who]'); ok('quick entry asks whose son', who.length > 1 && $('[data-entry-add]').disabled, who.length); who[0].click(); await tick();
    ok('the choice completes the line', /^mother 61; \S+'s son 10, no dm$/.test(box().value) && !$('[data-entry-add]').disabled, box().value); type(box(), ''); await tick();
    const menu = async (bar, item) => { $(`[data-menu-bar=${bar}]`).click(); await tick(); $(`[data-menu-item=${item}]`).click(); await tick(); }, shut = async () => { $('[role=dialog] [aria-label=Close]').click(); await new Promise((x) => setTimeout(x, 300)); };
    await menu('review', 'miss'); ok('what is missing opens', all('[data-miss]').length > 2);
    const row = all('[data-miss]').find((x) => x.querySelector('[data-miss-age]') && x.querySelector('[data-miss-health]')), id = row.getAttribute('data-miss'), again = () => $(`[data-miss="${id}"]`);
    type(again().querySelector('[data-miss-age]'), '7'); await tick(); type(again().querySelector('[data-miss-age]'), '72'); await tick(); again().querySelector('[data-miss-health=well]').click(); await tick();
    ok('missing details are filled in on the spot', again() && $(`.canvas [data-person="${id}"]`).getAttribute('aria-label').includes('72') && $('#sheet').textContent.includes('well'));
    $('[data-ask-dx=stroke] [data-ask-set=no]').click(); await tick(); ok('asked, none goes on the printed sheet', $('#sheet').textContent.includes('Asked, none in the family: Stroke'));
    await shut(); ok('filled-in people leave the list', (await menu('review', 'miss'), !(again() && again().querySelector('[data-miss-age]')))); const go = all('[data-miss] button')[0], gid = go.closest('[data-miss]').getAttribute('data-miss'); go.click(); await new Promise((x) => setTimeout(x, 300)); ok('tapping a person in the list goes to them', $('.person.sel').getAttribute('data-person') === gid && $('[data-tab=health]').getAttribute('aria-selected') === 'true');
    await menu('review', 'sum'); ok('summary opens as text', $('[data-sum]').value.startsWith('Family history') && $('[data-sum]').value.includes('Asked, none in the family: Stroke')); await shut();
    // recover unsaved work
    const kept = () => Object.keys(localStorage).filter((k) => k.startsWith('ped-keep:'));
    ok('nothing is kept on the device unless switched on', kept().length === 0);
    await menu('file', 'keep'); $('[data-keep-on]').click(); await tick(); ok('unsaved work is kept once switched on', kept().length === 1 && JSON.parse(localStorage.getItem(kept()[0])).doc.asked.stroke === 'no');
    const mk = URL.createObjectURL; URL.createObjectURL = () => mk.call(URL, new Blob([])); await shut(); window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true })); await tick(); URL.createObjectURL = mk; ok('saving to a file removes the copy', kept().length === 0);
    localStorage.setItem('ped-keep:old', JSON.stringify({ at: Date.now() - 8 * 864e5, doc: newDoc() })); localStorage.setItem('ped-keep:bad', '{'); localStorage.setItem('ped-keep:ok', JSON.stringify({ at: Date.now(), doc: newDoc() }));
    const f = await keptByOthers('me'); ok('old and damaged copies are deleted, others offered', f.length === 1 && f[0].k === 'ped-keep:ok' && kept().join() === 'ped-keep:ok');
    await menu('file', 'keep'); $('[data-keep-on]').click(); await tick(); ok('switching it off deletes every copy', kept().length === 0); await shut();
  }
  {
    const wait = (ms = 330) => new Promise((x) => setTimeout(x, ms)), menu = async (bar, item) => { $(`[data-menu-bar=${bar}]`).click(); await tick(); $(`[data-menu-item=${item}]`).click(); await tick(); }, shut = async () => { $('[role=dialog] [aria-label=Close]').click(); await wait(); };
    const choose = async (el, v) => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('change', { bubbles: true })); await tick(); };
    const right = async (el) => { await wait(950); const r = (el.querySelector('.halo') || el).getBoundingClientRect(); el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); await tick(); };
    const me = () => $('.canvas [data-person=p1]'), n = all('.canvas [data-person]').length;
    await right(me()); ok('right-click on a person opens their menu', $('[data-ctx-menu]') && $('[data-ctx=brother]') && $('.person.sel').getAttribute('data-person') === 'p1', $('[data-ctx-menu]') && $('[data-ctx-menu]').textContent);
    $('[data-ctx=tie]').click(); await tick(); ok('relationship opens inside the menu', all('[data-ctx^=tie-]').length === TIES.length); $('[data-ctx=back]').click(); await tick();
    $('[data-ctx=brother]').click(); await tick(); ok('the menu adds a relative and closes', !$('[data-ctx-menu]') && all('.canvas [data-person]').length === n + 1); $('[data-tool=undo]').click(); await tick();
    await right(me()); $('[data-ctx-menu]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await tick(); ok('Escape closes the menu', !$('[data-ctx-menu]'));
    await menu('review', 'thal'); const pick = () => all('[role=dialog] [data-thal]');
    ok('thalassaemia couple opens with two people', pick().length === 4, pick().length);
    for (const [i, v] of [[0, 'a1'], [1, 'b'], [2, 'a1'], [3, 'e']]) await choose(pick()[i], v);
    ok('the couple risk is shown', $('[data-thal-result]').textContent.includes('7 in 16') && $('[data-out=barts]').textContent.includes('1 in 4'), $('[data-thal-result]').textContent); await shut();
    ok('the types are on the drawing', $('#sheet').textContent.includes('α-thal 1 trait'));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', ctrlKey: true, bubbles: true })); await tick(); [...$('[role=dialog]').querySelectorAll('button')].find((x) => x.textContent === 'Full record').click(); await tick(); await shut();
    await menu('review', 'fam'); await choose($('[data-stage]'), '4'); for (let i = 0; i < 5; i++) { $(`[data-apgar="${i}-1"]`).click(); await tick(); }
    ok('APGAR adds up', $('[data-apgar-sum]').textContent.startsWith('5/10')); await shut(); ok('the assessment is on the printed sheet', $('#sheet').textContent.includes('Family APGAR: 5/10'));
    await menu('review', 'eco'); $('[data-eco-add=work]').click(); await tick(); $('[data-eco-add=vhv]').click(); await tick(); [...$('[data-eco-edit]').querySelectorAll('button')].find((x) => x.textContent === 'Stressful').click(); await tick();
    ok('ecomap draws the circles and is what prints', all('.eco [data-eco-node]').length === 2 && $('.eco [data-eco-line=stress]') && $('#sheet [data-eco-sheet]') && !$('#sheet').textContent.includes('Family APGAR')); await shut();
    ok('the genogram prints again after closing the ecomap', !$('#sheet [data-eco-sheet]'));
    await menu('insert', 'example'); $('[data-ex=victoria]').click(); await tick(); if ($('[data-ex-go]')) $('[data-ex-go]').click(); await wait();
    $('[data-menu-bar=layout]').click(); await tick(); ok('Layout shows the page edges', $('.canvas [data-pages="1"]') && $('[data-page-info]').textContent.includes('1 page'));
    $('[data-tool=port]').click(); await tick(); $('[data-tool=margin]').click(); await tick(); $('[data-page=wide]').click(); await tick(); ok('paper settings reach the printer', $('#sheet style').textContent.includes('size:210mm 297mm;margin:20mm'), $('#sheet style').textContent);
    $('[data-tool=manyPages]').click(); await tick(); ok('several pages: as many frames as printed pages', all('#sheet .tile').length > 1 && +$('.canvas [data-pages]').getAttribute('data-pages') === all('#sheet .tile').length, all('#sheet .tile').length);
    $('[data-menu-bar=home]').click(); await tick(); ok('the page edges go away with the tab', !$('.canvas [data-pages]')); localStorage.removeItem('ped-page');
    // age box, copying a style, templates, part of the family, zoom, full screen, pattern
    await menu('insert', 'example'); $('[data-ex=family]').click(); await tick(); if ($('[data-ex-go]')) $('[data-ex-go]').click(); await wait(900);
    { const now = () => JSON.parse(sessionStorage.getItem('ped-doc')), drawn = () => all('.canvas [data-person]').length, type = async (e, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); await tick(); }, choose1 = async (x) => { $(`.canvas [data-person=${x}]`).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await tick(); };
      await choose1('p1'); $('[data-menu-bar=home]').click(); await tick();
      if ($('[data-rib-age]')) { await type($('[data-rib-age]'), '44'); ok('age from the toolbar', now().people.p1.age === '44'); }
      $('[data-tool=dx]').click(); await tick(); await type($('[data-rib-onset]'), '33'); ok('age at diagnosis from the toolbar', Object.values(now().people.p1.aff).includes('33')); $('[data-tool=dx]').click(); await tick();
      const to = Object.keys(now().people).find((x) => x !== 'p1' && !Object.keys(now().people[x].aff).length);
      if ($('[data-tool=paint]')) { $('[data-tool=paint]').click(); await tick(); await choose1(to); ok('copy style from the toolbar', Object.keys(now().people[to].aff).length === 1 && !!$('[data-paint-done]')); $('[data-paint-done]').click(); await tick(); ok('copying ends', !$('[data-paint-done]')); }
      const n0 = drawn(); $('[data-menu-bar=view]').click(); await tick(); $('[data-tool=only]').click(); await tick(); $('[data-only=side1]').click(); await wait(900);
      ok('only one side is drawn, nothing is deleted', drawn() < n0 && !!$('[data-only-pill]') && Object.keys(now().people).length === n0, `${drawn()} of ${n0}`); ok('the printed sheet says it is a part', $('#sheet').textContent.includes('Showing'));
      $('[data-only-off]').click(); await wait(900); ok('everyone is back', drawn() === n0 && !$('#sheet').textContent.includes('Showing'));
      await type($('[data-zoom]'), '0'); await tick(); ok('zoom slider sets 100%', $('[data-zoom-100]').textContent === '100%', $('[data-zoom-100]').textContent);
      await menu('view', 'full2'); await wait(); ok('full screen hides the tools', !$('header') && !$('#ribbon') && !!$('[data-full-off]')); $('[data-full-off]').click(); await wait(); ok('full screen ends', !!$('header'));
      await menu('review', 'inh'); ok('pattern window', all('[data-pattern]').length === 5); await shut();
      await menu('insert', 'tpl'); ok('five templates', all('[data-tpl]').length === 5); $('[data-tpl=blended]').click(); await wait(900); ok('template opens', drawn() === 7 && !$('[role=dialog]'), drawn()); $('[data-tool=undo]').click(); await wait(900); ok('undo brings the family back', drawn() === n0); }
    await menu('insert', 'example'); $('[data-ex=victoria]').click(); await tick(); if ($('[data-ex-go]')) $('[data-ex-go]').click(); await wait(900);
    { const names = () => $('#sheet').textContent; await menu('insert', 'example'); ok('every example says what it teaches', all('[data-ex-teach]').length === Object.keys(EXAMPLES).length && all('[data-ex-teach]').every((x) => x.textContent) && $('[data-ex=victoria]').textContent.includes('X-linked recessive'));
      { const got = () => all('[data-ex]').map((x) => x.dataset.ex).join(), find = async (v) => { type($('[data-ex-find]'), v); await tick(); return got(); }, chip = async (w) => { [...$('[role=dialog]').querySelectorAll('button')].find((x) => x.textContent === w).click(); await tick(); return got(); };
        ok('every example has a type, and a pattern when a disease is drawn', Object.keys(EXAMPLES).every((k) => TEXT.en.exType[(EX_INFO[k] || [])[0]] && !!EX_INFO[k][1] === EXAMPLES[k]().conditions.length > 0 && (!EX_INFO[k][1] || TEXT.en.inhT[EX_INFO[k][1]])));
        ok('search: disease in either spelling, person, Thai', await find('hemophilia') === 'victoria' && await find('HAEMOPHILIA') === 'victoria' && await find('hermione') === 'potter' && await find('คลีโอ') === 'cleopatra', got());
        ok('search with no result can be cleared', await find('zzz') === '' && !!$('[data-ex-none]')); $('[data-ex-clear]').click(); await tick(); ok('all examples are back', all('[data-ex]').length === Object.keys(EXAMPLES).length && $('[data-ex-find]').value === '');
        ok('filter by type and by pattern', await chip('Historical') === 'victoria,cleopatra' && await chip('X-linked recessive') === 'victoria' && await chip('Myth') === '' && !!$('[data-ex-none]')); $('[data-ex-clear]').click(); await tick(); }
      $('[data-ex=oedipus]').click(); await wait(); ok('an example opens at once when nothing is unsaved', !$('[role=dialog]') && names().includes('Oedipus')); $('[data-tool=undo]').click(); await wait(); ok('after undo the earlier drawing is back and unsaved', names().includes('Leopold') && !!$('[data-unsaved]'));
      await menu('insert', 'example'); $('[data-ex=oedipus]').click(); await tick(); ok('an unsaved drawing: asks first', !!$('[data-ex-save]') && names().includes('Leopold')); $('[data-ex-back]').click(); await tick(); ok('back to the list, nothing changed', !!$('[data-ex=oedipus]') && names().includes('Leopold'));
      const was = HTMLAnchorElement.prototype.click, files = []; HTMLAnchorElement.prototype.click = function () { files.push(this.download); }; $('[data-ex=oedipus]').click(); await tick(); $('[data-ex-save]').click(); await wait(); HTMLAnchorElement.prototype.click = was; ok('saves the drawing, then opens the example', files.length === 1 && /json$/.test(files[0]) && names().includes('Oedipus') && !$('[data-unsaved]'), files); $('[data-tool=undo]').click(); await wait(); }
    { // practice
      const was = sessionStorage.getItem('ped-doc'); await menu('help', 'practice'); ok('practice opens with a family', !!$('[data-pr]') && all('[data-pr-pic] svg text').length > 8 && !$('[data-pr-next]'));
      let right = 0; for (let n = 0; n < PRACTICE.length; n++) { const q = PRACTICE.find((x) => x.k === $('[data-pr]').dataset.pr), good = n % 2 === 0, x = good ? practiceAnswer(q) : (q.ask === 'inh' ? PATTERNS : ['yes', 'no']).find((k) => k !== practiceAnswer(q));
        const before = $('[role=dialog]').textContent; if (q.ask === 'inh' && !/the disease/.test(before)) ok(`the name is hidden in ${q.k}`, false); $(`[data-pr-pick=${x}]`).click(); await tick(); right += good; if ((($('[data-pr-mark]') || { dataset: {} }).dataset.prMark === 'right') !== good) ok(`practice marks ${q.k}`, false, x);
        if (n === 0) { { const other = all('[data-pr-pick]').find((e) => e.dataset.prPick !== x); other.click(); await tick(); ok('an answer cannot be changed', $(`[data-pr-pick=${x}]`).getAttribute('aria-pressed') === 'true' && other.getAttribute('aria-pressed') === 'false'); } }
        $('[data-pr-next]').click(); await tick(); }
      ok('the score is right', $('[data-pr-result]').textContent === TEXT.en.prDone(right, PRACTICE.length), $('[data-pr-result]').textContent); $('[data-pr-again]').click(); await tick(); ok('practice starts again', $('[data-pr-score]').textContent === '0 correct'); $('[role=dialog] button[aria-label]').click(); await wait(); ok('practice leaves the drawing alone', sessionStorage.getItem('ped-doc') === was && !$('[role=dialog]')); }
    { // sticky notes
      const note = () => $('.canvas [data-sticky]'), put = async (k) => { await menu('insert', k); const r = $('.canvas svg').getBoundingClientRect(), at = { bubbles: true, clientX: r.left + 90, clientY: r.top + 60, pointerId: 1, pointerType: 'mouse', button: 0 }, e = $('.canvas svg'); e.dispatchEvent(new PointerEvent('pointerdown', at)); e.dispatchEvent(new PointerEvent('pointerup', at)); await wait(); };
      const write = async (v) => { const e = $('[data-text-edit] textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); await tick(); };
      await put('sticky'); ok('a sticky note is written where the drawing was tapped', !!$('[data-text-edit] textarea') && $('[data-hue=yellow]').getAttribute('aria-pressed') === 'true'); await write('Call the lab'); $('[data-note-done]').click(); await wait();
      ok('it is yellow, on the drawing and on paper', note() && note().dataset.sticky === 'yellow' && $('#sheet [data-sticky=yellow]') && $('#sheet').textContent.includes('Call the'));
      { const g = $('.canvas .memo'); g.focus(); g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await wait(); } $('[data-hue=pink]').click(); await tick(); $('[data-note-done]').click(); await wait(); ok('the colour alone can be changed', note().dataset.sticky === 'pink');
      const kept = parseDoc(sessionStorage.getItem('ped-doc')); ok('text and colour are saved in the file', kept.memos.length === 1 && kept.memos[0].color === 'pink' && kept.memos[0].text === 'Call the lab' && parseDoc(JSON.stringify({ ...kept, memos: [{ ...kept.memos[0], color: 'url(x)' }] })).memos[0].color === '' && !shareDoc(kept).memos.length);
      $('[data-tool=undo]').click(); await tick(); ok('undo gives the earlier colour', note().dataset.sticky === 'yellow'); $('[data-tool=undo]').click(); await tick(); ok('undo takes the note away', !note());
      await put('note'); ok('a text note has no colour', $('[data-hue=""]').getAttribute('aria-pressed') === 'true'); await write('Plain'); $('[data-note-done]').click(); await wait(); ok('a text note stays plain', !note() && !!$('.canvas .memo')); $('[data-tool=undo]').click(); await tick();
      await put('sticky'); $('[data-note-done]').click(); await wait(); ok('an empty sticky note is not kept', !$('.canvas .memo')); }
    await menu('review', 'risk'); ok('next child opens on the patient, X-linked', $('[data-risk-mode]').value === 'XR' && $('[data-risk=son]') && $('[data-risk=girl1]').textContent.includes('Certain'), $('[data-risk-out]') && $('[data-risk-out]').textContent);
    await choose($('[data-risk-mode]'), 'AR'); ok('the carrier number is asked for a recessive pattern', !!$('[data-risk-freq]') && !!$('[data-risk-sways]')); await choose($('[data-risk-mode]'), 'MT'); ok('no number for mitochondria', !!$('[data-risk-mt]')); await shut();
    await menu('review', 'time'); ok('timeline lists events and is what prints', all('[data-event]').length > 60 && $('#sheet [data-time-sheet]') && $('#sheet').textContent.includes('Queen Victoria: born'), $('#sheet').textContent.slice(0, 200)); { const n1 = all('[data-event]').length; $('[data-time-kind=died]').click(); await tick(); ok('a kind of event can be left out', all('[data-event]').length < n1 && !$('[data-event=died]')); }
    $('[data-event] button').click(); await wait(); ok('an event leads to the person', !$('[data-time]') && !!$('.person.sel') && !$('#sheet [data-time-sheet]'));
    { const now = navigator.canShare, sh = navigator.share, sent = []; Object.defineProperty(navigator, 'canShare', { configurable: true, value: (x) => !/json$/.test(x.files[0].name) }); Object.defineProperty(navigator, 'share', { configurable: true, value: async (x) => { sent.push(x.files[0]); } });
      await menu('file', 'send'); const seg = async (w) => { [...$('[role=dialog]').querySelectorAll('button')].find((x) => x.textContent === w).click(); for (let i = 0; i < 60 && (await wait(50), $('[data-send-go]').disabled); i++); };
      ok('sending starts with the version without private details', !$('[data-send-warn]')); await seg('Family file'); $('[data-send-go]').click(); await wait(); const txt = sent[0] && await sent[0].text();
      ok('the family file is sent as text, without names', sent.length === 1 && /shareable.*txt$/.test(sent[0].name) && !/Victoria|Leopold/.test(txt) && Object.keys(parseDoc(txt).people).length > 30 && !$('[role=dialog]'), sent[0] && sent[0].name);
      await menu('file', 'send'); await seg('Full record'); ok('the full record is sent with a warning', !!$('[data-send-warn]')); await seg('Family file'); $('[data-send-go]').click(); await wait(); ok('the full family file holds the names', /Leopold/.test(await sent[1].text()));
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: now }); Object.defineProperty(navigator, 'share', { configurable: true, value: sh }); }
    { const was = sessionStorage.getItem('ped-doc'); await menu('help', 'tour'); let seen = 0; for (let i = 0; i < 8; i++) { await wait(300); for (let k = 0; i && k < 40 && !$('[data-tour-ring]'); k++) await wait(100); if ($('[data-tour-ring]')) seen++; ok(`tour step ${i + 1}`, $('[data-tour]').getAttribute('data-tour') === String(i) && (i === 0 || !!$('[data-tour-ring]'))); $('[data-tour-next]').click(); } await wait(); ok('the tour ends and changes nothing', !$('[data-tour]') && sessionStorage.getItem('ped-doc') === was && localStorage.getItem('ped-tour') === '1', seen); localStorage.removeItem('ped-tour'); }
    $('[data-donate]').click(); await wait(); { const q = $('[data-donate-qr]'); ok('donate opens the PromptPay code', !!q && /^data:image\/jpeg/.test(q.src) && q.naturalWidth > 300 && q.getBoundingClientRect().bottom <= innerHeight); } await shut(); ok('donate closes', !$('[data-donate-qr]'));
  }
  return out;
};
