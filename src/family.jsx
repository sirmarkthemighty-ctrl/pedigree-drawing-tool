// Windows for thalassaemia couples, the family assessment, the ecomap and page setup, and the right-click menu.
// Built before app.jsx: nothing here runs until the app draws it.

// Some websites do not let a page in a frame print, and then nothing happens at all: say so
function printPage() {
  let on = false; const f = () => { on = true; };
  window.addEventListener('beforeprint', f); window.print();
  setTimeout(() => { window.removeEventListener('beforeprint', f); if (!on && window.self !== window.top) window.dispatchEvent(new Event('ped-noprint')); }, 700);
}
// The height on the screen: less than the window when a website shows this page in a frame that is too tall
const viewH = () => parseInt(document.documentElement.style.getPropertyValue('--view'), 10) || window.innerHeight;
function Pick({ label, value, options, onChange, ...rest }) {
  return <label className="block min-w-0"><Label>{label}</Label><select className={FIELD} value={value} onChange={(e) => onChange(e.target.value)} {...rest}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>;
}

/* ---------- Thalassaemia ---------- */
function ThalPick({ t, p, id, act }) {
  return <div className="space-y-2">{['thA', 'thB'].map((g) => <Pick key={g} label={t.thGene[g]} data-thal={`${g}-${id}`} value={p[g]} options={[['', t.thNo], ...Object.keys(TH_ALLELES[g]).map((k) => [k, t[g][k]])]} onChange={(v) => act((d) => { setThal(d, id, g, v); })} />)}</div>;
}
function ThalResult({ t, p, q }) {
  const r = thalRisk(p, q), rows = r.list.filter((x) => x.n), wait = r.list.filter((x) => x.n === null);
  if (r.none) return <p className="text-xs text-slate-600">{t.thFill}</p>;
  const chance = (n, of) => { const [a, b] = oneIn(n, of); return a === b ? t.thAll : t.inN(a, b); };
  return (
    <div data-thal-result aria-live="polite" className="space-y-2">
      <p className={`text-sm font-bold ${r.severe ? 'text-rose-700' : 'text-slate-800'}`}>{r.severe === null ? t.thPart : r.severe ? t.thSevere(chance(r.severe, 16)) : t.thNone}</p>
      {rows.length > 0 && <ul className="divide-y divide-slate-200 border-y border-slate-200">{rows.map((x) => <li key={x.key} data-out={x.key} className="py-2 flex items-start justify-between gap-3 text-xs"><span className="min-w-0"><b className="text-slate-800">{t.thOut[x.key][0]}</b><span className="block text-slate-600">{t.thOut[x.key][1]}</span></span><b className="shrink-0 text-slate-800">{chance(x.n, 4)}</b></li>)}</ul>}
      {wait.length > 0 && <p className="text-xs text-amber-800 font-semibold">{t.thWait(wait.map((x) => t.thOut[x.key][0]).join(', '))}</p>}
    </div>
  );
}
function ThalModal({ t, lang, doc, lay, start, act, onClose }) {
  const us = Object.values(doc.unions), mine = us.filter((u) => u.a === start || u.b === start), first = mine[mine.length - 1] || unionsOf(doc, doc.proband).slice(-1)[0] || us[0];
  const [uid, setUid] = useState(first ? first.id : ''), u = doc.unions[uid];
  const who = (x) => `${placeName(lay, x)} ${x === doc.proband ? t.proband : relationTo(doc, x, lang)}`, name = (x) => (doc.people[x].name ? `, ${doc.people[x].name}` : '');
  return (
    <Modal title={t.thal} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      {!u ? <p className="text-xs text-slate-700">{t.thPair}</p> : <>
        {us.length > 1 && <Pick label={t.thCouple} data-thal-pair value={uid} onChange={setUid} options={us.map((x) => [x.id, `${who(x.a)} + ${who(x.b)}`])} />}
        {[u.a, u.b].map((x) => <section key={x} className="space-y-2"><h3 className="text-sm font-extrabold text-slate-800">{who(x)}{name(x)}</h3><ThalPick t={t} p={doc.people[x]} id={x} act={act} /></section>)}
        <div className="border-t border-slate-200 pt-3 space-y-1"><Label>{t.thEach}</Label><ThalResult t={t} p={doc.people[u.a]} q={doc.people[u.b]} /></div>
      </>}
      <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">{t.thNotes.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="text-[11px] text-slate-600">{t.source}: {[['Jomoui 2024', '10.7717/peerj.17054'], ['Yamsri 2010', '10.1002/pd.2514']].map(([n, x], i) => <React.Fragment key={x}>{i > 0 && ', '}<a className="text-indigo-600 underline" href={`https://doi.org/${x}`} target="_blank" rel="noopener noreferrer">{n}</a></React.Fragment>)}</p>
    </Modal>
  );
}

/* ---------- Family assessment ---------- */
function FamModal({ t, doc, act, onClose }) {
  const f = doc.fam, guess = stageGuess(doc), n = apgarSum(f);
  const set = (k, v, tag) => act((d) => { d.fam[k] = v; }, tag);
  return (
    <Modal title={t.fam} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      <section className="space-y-2">
        <Pick label={t.famStage} data-stage value={f.stage} onChange={(v) => set('stage', v)} options={[['', t.notRec], ...t.stages.map((x, i) => [String(i + 1), `${i + 1}. ${x} (${t.stageOf[i]})`])]} />
        {guess && guess.stage && guess.stage !== f.stage && <button data-stage-guess onClick={() => set('stage', guess.stage)} className={`${BTN} min-h-[36px] px-3 text-left`}>{t.stageTry(t.stages[guess.stage - 1])}</button>}
        {guess && !guess.stage && !f.stage && <p className="text-xs text-slate-600">{t.stageAsk}</p>}
      </section>
      <section className="space-y-3 border-t border-slate-200 pt-3">
        <h3 className="text-sm font-extrabold text-slate-800">{t.famApgar}</h3>
        <p className="text-xs text-slate-600">{t.apHow}</p>
        {t.apItems.map(([name, what], i) => (
          <div key={i} role="group" aria-label={name} className="space-y-1">
            <p className="text-xs text-slate-700"><b>{name}</b>: {what}</p>
            <div className="flex flex-wrap gap-1.5">{['2', '1', '0'].map((v) => <Toggle key={v} data-apgar={`${i}-${v}`} on={f.apgar[i] === v} onClick={() => act((d) => { d.fam.apgar[i] = f.apgar[i] === v ? '' : v; })}>{t.apOpt[v]} ({v})</Toggle>)}</div>
          </div>))}
        <Input label={t.famWho} value={f.by} maxLength={60} onChange={(v) => set('by', v, 'fam.by')} />
        <p data-apgar-sum aria-live="polite" className="text-sm font-bold text-slate-800">{n === null ? t.apLeft(f.apgar.filter((x) => x === '').length) : `${n}/10: ${t.apBand[apgarBand(n)]}`}</p>
        <p className="text-[11px] text-slate-600">{t.apNote} {t.source}: <a className="text-indigo-600 underline" href="https://doi.org/10.1186/s12930-016-0028-9" target="_blank" rel="noopener noreferrer">Takenaka 2016</a>, Smilkstein 1978.</p>
      </section>
    </Modal>
  );
}

/* ---------- Ecomap ---------- */
const ecoInk = (k) => (k === 'stress' ? '#be123c' : '#0f172a');
function EcoLine({ from, to, link, flow }) {
  const [x0, y0] = from, [x1, y1] = to, len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len, ink = ecoInk(link);
  const at = (s, o = 0) => `${(x0 + ux * s - uy * o).toFixed(1)} ${(y0 + uy * s + ux * o).toFixed(1)}`;
  const a = flow === 'out' || flow === 'both' ? 9 : 0, b = flow === 'in' || flow === 'both' ? 9 : 0; // an arrow at the family's end means the family receives
  let d = `M${at(a)}`;
  if (link === 'stress') { let s = 1; for (let i = a + 8; i < len - b - 8; i += 8) { d += `L${at(i, 6 * s)}`; s = -s; } }
  d += `L${at(len - b)}`;
  const head = (tip, back) => `M${at(tip)}L${at(back, 7)}L${at(back, -7)}Z`;
  return <g data-eco-line={link} stroke={ink} fill="none" strokeLinejoin="round"><path d={d} strokeWidth={link === 'strong' ? 5 : 1.8} strokeDasharray={link === 'weak' ? '7 6' : undefined} />{a > 0 && <path d={head(0, 13)} fill={ink} strokeWidth="1" />}{b > 0 && <path d={head(len, len - 13)} fill={ink} strokeWidth="1" />}</g>;
}
// Always black on white, like the printed genogram
function EcoSheet({ t, doc, lay, sel, onPick }) {
  const m = ecoLayout(doc, lay), kinds = ECO_LINKS.filter((k) => doc.eco.some((e) => e.link === k)), flows = doc.eco.some((e) => e.flow), conds = doc.conditions;
  const top = 34, W = Math.max(m.w, 620), key = [...kinds.map((k) => [k, t.ecoLink[k]]), ...(flows ? [['', t.ecoArrow]] : [])], H = top + m.h + 14 + key.length * 20, cx = W / 2, cy = top + m.h / 2;
  const head = [t.ecoT, doc.meta.title, doc.meta.date].filter(Boolean).join(', ');
  return (
    <svg data-eco-sheet color="#0f172a" xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} fontFamily={FACE[doc.look.font]}>
      <rect width={W} height={H} fill="#ffffff" />
      <text x="20" y="28" fontSize="16" fontWeight="700" fill="#0f172a">{head}</text>
      <g transform={`translate(${cx},${cy})`}>
        <circle r={m.R} fill="#ffffff" stroke="#475569" strokeWidth="2" />
        {Object.entries(m.at).map(([id, [x, y]]) => { const p = doc.people[id], lines = wrapText(p.name || placeName(lay, id), 12).slice(0, 2), age = isBorn(p) && p.age ? withUnit(p.age, t) : ''; return (
          <g key={id} transform={`translate(${x},${y})`}><g transform="scale(.8)"><PersonSymbol p={p} conds={conds} uid={`eco-${id}`} ink="#0f172a" paper="#ffffff" proband={id === doc.proband} letter="" /></g>
            <text textAnchor="middle" fontSize="11" fill="#0f172a">{[...lines, age].filter(Boolean).map((s, i) => <tspan key={i} x="0" y={32 + i * 12}>{s}</tspan>)}</text></g>); })}
        {m.nodes.map((n) => <EcoLine key={n.e.id} from={n.from} to={n.to} link={n.e.link} flow={n.e.flow} />)}
        {m.nodes.map(({ e, x, y }) => { const l = wrapText(e.name || t.eco[e.kind], 13).slice(0, 4); return (
          <g key={e.id} data-eco-node={e.id} transform={`translate(${x},${y})`} style={onPick ? { cursor: 'pointer' } : undefined} onClick={onPick ? () => onPick(e.id) : undefined}>
            <circle r={m.r} fill={sel === e.id ? '#eef2ff' : '#ffffff'} stroke={sel === e.id ? '#4f46e5' : '#0f172a'} strokeWidth={sel === e.id ? 3 : 1.6} />
            <text textAnchor="middle" fontSize="12" fontWeight="600" fill="#0f172a">{l.map((s, i) => <tspan key={i} x="0" y={4 + (i - (l.length - 1) / 2) * 14}>{s}</tspan>)}</text></g>); })}
      </g>
      {key.map(([k, label], i) => <g key={k || 'flow'} transform={`translate(20,${top + m.h + 20 + i * 20})`}><EcoLine from={[0, 0]} to={[44, 0]} link={k || 'plain'} flow={k ? '' : 'in'} /><text x="56" y="4" fontSize="12" fill="#0f172a">{label}</text></g>)}
    </svg>
  );
}
function EcoModal({ t, lang, doc, lay, act, onImage, onCopy, onHome, onClose }) {
  const [sel, setSel] = useState(doc.eco.length ? doc.eco[0].id : ''), e = doc.eco.find((x) => x.id === sel), home = ecoHome(doc), alone = !doc.homes.some((h) => h.members.includes(doc.proband));
  const set = (k, v, tag) => act((d) => { d.eco.find((x) => x.id === sel)[k] = v; }, tag);
  const add = (kind) => { let id; act((d) => { id = 'e' + d.next++; d.eco.push({ id, kind, name: '', link: 'plain', flow: '', who: '' }); }); setSel(id); };
  const full = doc.eco.length >= MAX_ECO;
  return (
    <Modal title={t.ecoT} t={t} onClose={onClose} size="max-w-5xl" footer={<div className="flex flex-wrap gap-1.5 justify-end"><button data-copy onClick={onCopy} className={`${BTN} h-10 px-3`}><Icon d={I.copy} className="w-3.5 h-3.5" />{t.copy}</button>{['png', 'svg'].map((k) => <button key={k} data-export={k} onClick={() => onImage(k)} className={`${BTN} h-10 px-3`}>{t[k]}</button>)}<button data-print className={PRIMARY} onClick={printPage}>{t.print}</button></div>}>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-4 space-y-4 lg:space-y-0">
        <div className="eco rounded-lg border border-slate-200 overflow-hidden"><EcoSheet t={t} doc={doc} lay={lay} sel={sel} onPick={setSel} /></div>
        <div className="space-y-4">
          {alone && <div className="space-y-1.5"><p className="text-xs text-slate-600">{t.ecoAlone}</p><button data-eco-home onClick={onHome} className={`${BTN} min-h-[36px] px-3`}><Icon d={I.home} className="w-3.5 h-3.5" />{t.household}</button></div>}
          <div><Label>{t.ecoAdd}</Label><div className="flex flex-wrap gap-1.5">{ECO_KINDS.map((k) => <button key={k} data-eco-add={k} disabled={full} onClick={() => add(k)} className="min-h-[34px] px-2.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold">{t.eco[k]}</button>)}</div>{full && <p className="pt-1 text-[11px] text-slate-600">{t.ecoFull(MAX_ECO)}</p>}</div>
          {doc.eco.length > 1 && <Pick label={t.ecoOn} data-eco-pick value={e ? sel : ''} options={[...(e ? [] : [['', '']]), ...doc.eco.map((x) => [x.id, x.name || t.eco[x.kind]])]} onChange={setSel} />}
          {e && <div data-eco-edit className="space-y-3 border-t border-slate-200 pt-3">
            <Input label={t.ecoName} placeholder={t.eco[e.kind]} value={e.name} maxLength={50} onChange={(v) => set('name', v, `${sel}.name`)} />
            <Seg label={t.ecoBond} value={e.link} options={ECO_LINKS.map((k) => [k, t.ecoLink[k]])} onChange={(v) => set('link', v)} />
            <Seg label={t.ecoFlow} value={e.flow} options={ECO_FLOWS.map((k) => [k, t.ecoFlows[k || 'none']])} onChange={(v) => set('flow', v)} />
            {home.length > 1 && <Pick label={t.ecoWith} data-eco-who value={home.includes(e.who) ? e.who : ''} options={[['', t.ecoAll], ...home.map((x) => [x, `${placeName(lay, x)} ${doc.people[x].name || (x === doc.proband ? t.proband : relationTo(doc, x, lang))}`])]} onChange={(v) => set('who', v)} />}
            <button data-eco-del onClick={() => { act((d) => { d.eco = d.eco.filter((x) => x.id !== sel); }); setSel(''); }} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"><Icon d={I.trash} className="w-3.5 h-3.5" />{t.del}</button>
          </div>}
          <p className="text-[11px] text-slate-600">{t.ecoNote}</p>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- Page setup ---------- */
function PageLines({ rects, t, dark }) {
  const ink = dark ? '#94a3b8' : '#64748b', n = rects.length;
  return <g data-pages={n} fill="none" pointerEvents="none">{rects.map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} stroke={ink} strokeWidth="1.2" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" /><text x={x + w - 10} y={y + h - 10} textAnchor="end" fontSize={Math.max(12, w / 80)} fill={ink}>{t.pageN(i + 1, n)}</text></g>)}</g>;
}
const pageWord = (t, frames) => t.pageInfo(frames.rects.length, Math.round(frames.pt * 2) / 2);
function PageSeg({ t, page, setPage }) {
  return <div className="space-y-3">
    <Seg label={t.paper} value={page.size} options={Object.keys(PAPER).map((k) => [k, t.papers[k]])} onChange={(v) => setPage({ size: v })} />
    <Seg label={t.orient} value={page.land} options={[[true, t.land], [false, t.port]]} onChange={(v) => setPage({ land: v })} />
    <Seg label={t.margin} value={page.margin} options={Object.keys(MARGINS).map((k) => [k, `${t.margins[k]} (${MARGINS[k]} mm)`])} onChange={(v) => setPage({ margin: v })} />
    <Seg label={t.legend} value={page.legend} options={LEGEND_AT.map((k) => [k, t.legAt[k]])} onChange={(v) => setPage({ legend: v })} />
    {page.legend === 'none' && <p className="text-xs font-semibold text-amber-800">{t.legNone}</p>}
    <Seg label={t.headT} value={page.title} options={[[true, t.headOn], [false, t.headOff]]} onChange={(v) => setPage({ title: v })} />
  </div>;
}
const pageCss = (page) => { const one = pageBox(page), many = pageBox(page, 6); return `@page{size:${one.w}mm ${one.h}mm;margin:${one.m}mm}@media print{#sheet svg:not(svg svg){max-height:${one.ih}mm}#sheet .tile svg:not(svg svg){max-height:${many.ih}mm}}`; };

/* ---------- Right-click (or press and hold) menu ---------- */
// at = { x, y, id: a person, a line, a household or '', memo: a text or sticky note }
function CtxMenu({ t, at, doc, lay, lang, run, onClose }) {
  const box = useRef(null), [page, setPage] = useState('main'), [pos, setPos] = useState([at.x, at.y]), p = doc.people[at.id];
  useLayoutEffect(() => { const e = box.current, r = [e.offsetWidth, e.offsetHeight]; setPos([Math.max(8, Math.min(at.x, window.innerWidth - r[0] - 8)), Math.max(8, Math.min(at.y, viewH() - r[1] - 8))]); const b = e.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); }, [at, page]);
  useEffect(() => { const f = (e) => { if (!box.current || !box.current.contains(e.target)) onClose(); }; document.addEventListener('pointerdown', f, true); window.addEventListener('resize', onClose); return () => { document.removeEventListener('pointerdown', f, true); window.removeEventListener('resize', onClose); }; }, []);
  const keys = (e) => {
    e.stopPropagation(); // letters and Escape belong to the menu while it is open
    if (e.key === 'Escape') { if (page !== 'main') setPage('main'); else onClose(); return; }
    if (e.key === 'Tab') { e.preventDefault(); onClose(); return; }
    const all = [...box.current.querySelectorAll('button:not(:disabled)')], i = all.indexOf(document.activeElement), to = { ArrowDown: (i + 1) % all.length, ArrowUp: (i - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); all[to].focus(); }
  };
  const item = (key, icon, label, go, x) => <MenuItem key={key} role="menuitem" data-ctx={key} icon={typeof icon === 'string' ? undefined : icon} ic={typeof icon === 'string' ? icon : undefined} onClick={() => { onClose(); go(); }} {...x}>{label}</MenuItem>;
  const more = (key, ic, label) => <MenuItem key={key} role="menuitem" aria-haspopup="true" data-ctx={key} ic={ic} hint="›" onClick={() => setPage(key)}>{label}</MenuItem>, rule = <div className="my-1 border-t border-slate-200" />;
  const back = <MenuItem role="menuitem" data-ctx="back" ic={I.left} onClick={() => setPage('main')}>{t.back}</MenuItem>;
  const body = () => {
    if (at.memo) return <>{item('memoEdit', I.edit, t.editText, run.memoEdit)}{item('memoDel', I.trash, t.noteDel, run.memoDel)}</>;
    if (p && page === 'dx') return <>{back}{rule}{doc.conditions.map((c, i) => item(`dx-${c.code || c.id}`, <Swatch i={i} n={doc.conditions.length} size={14} />, c.name, () => run.dx(c.id), { hint: c.id in p.aff ? '✓' : c.id in p.car ? t.carrier : '', 'aria-pressed': c.id in p.aff }))}{item('dxMore', I.plus, t.otherDx, run.dxMore)}</>;
    if (p && page === 'tie') return <>{back}{rule}{TIES.map((k) => item(`tie-${k}`, <TieIcon type={k} />, k === 'abuse' ? t.abuseBy : t[k], () => run.tie(k)))}</>;
    if (p) {
      const born = isBorn(p), gone = at.id === doc.proband ? 0 : removalSet(doc, at.id).length;
      return <>
        {['parents', 'partner', 'brother', 'sister', 'son', 'daughter'].filter((k) => canAdd(doc, at.id, k)).map((k) => item(k, addIcon(doc, at.id, k, 'w-6 h-5 -ml-1 shrink-0'), t[k], () => run.grow(k)))}{rule}
        {item('paint', I.brush, t.paint, run.paint, { disabled: !canPaint(doc, at.id) })}{born && more('dx', I.flag, t.dxBtn)}{more('tie', I.link, t.tieBtn)}
        {born && item('dead', p.status === 'dead' ? I.check : 'M5 5h14v14H5z|M3 21L21 3', t.dead, run.dead, { 'aria-pressed': p.status === 'dead' })}
        {item('edit', I.edit, t.editText, run.edit)}{gone > 0 && <>{rule}{item('del', I.trash, gone > 1 ? t.delMore(gone) : t.del, run.del)}</>}
      </>;
    }
    if (at.id) return item('line', I.edit, t.editLine, run.line);
    return <>{item('sticky', I.sticky, t.sticky, run.sticky)}{item('note', I.note, t.note, run.note)}{item('entry', I.entry, t.entry, run.entry)}{item('selAll', I.fit, t.selAll, run.selAll)}{rule}{item('fit', I.fit, t.fit, run.fit)}{item('copy', I.copy, t.copy, run.copy)}{item('export', I.print, t.export, run.export)}</>;
  };
  return (
    <div ref={box} data-ctx-menu role="menu" aria-label={p ? placeName(lay, at.id) : t.menu} onKeyDown={keys} onContextMenu={(e) => e.preventDefault()} style={{ left: pos[0], top: pos[1] }} className="menu fixed z-40 w-60 max-h-[calc(var(--view,100vh)-16px)] overflow-y-auto p-1.5 rounded-xl border border-slate-200 bg-white shadow-sm">
      {p && <p className="px-2.5 pt-1 pb-1.5 text-[11px] font-bold text-slate-600">{placeName(lay, at.id)} {at.id === doc.proband ? t.proband : relationTo(doc, at.id, lang)}{page === 'tie' && <span className="block font-normal">{t.lineTo}</span>}</p>}
      {body()}
    </div>
  );
}

/* ---------- Templates ---------- */
function TemplateModal({ t, onPick, onClose }) {
  const list = useMemo(() => Object.keys(TEMPLATES).map((k) => { const d = TEMPLATES[k](); return [k, d, layout(d, {})]; }), []);
  return (
    <Modal title={t.tpl} t={t} onClose={onClose} size="max-w-2xl">
      <p className="text-xs text-slate-600">{t.tplHint}</p>
      <ul className="grid sm:grid-cols-2 gap-2">{list.map(([k, d, l]) => { const b = l.box, none = Object.fromEntries(Object.keys(d.people).map((x) => [x, []])); return (
        <li key={k}><button type="button" data-tpl={k} onClick={() => onPick(k)} className="w-full h-full text-left rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-3 space-y-2 text-slate-700">
          <svg viewBox={[b.x + 30, b.y, b.w - 30, b.h].join(' ')} className="w-full h-24" aria-hidden="true"><Drawing doc={d} lay={{ ...l, y: [] }} labels={none} t={t} ink="currentColor" paper="transparent" uid={`tpl-${k}`} brief /></svg>
          <b className="block text-sm text-slate-800">{t.tpls[k][0]}</b><span className="block text-xs text-slate-600">{t.tpls[k][1]}</span></button></li>); })}</ul>
    </Modal>
  );
}

/* ---------- Inheritance pattern ---------- */
const INH_REF = [['Toufaily 2018', 'https://doi.org/10.1002/bdr2.1101'], ['Kingdom 2022', 'https://doi.org/10.3389/fgene.2022.920390'], ['Dobyns 2004', 'https://doi.org/10.1002/ajmg.a.30123'], ['Garagiola 2021', 'https://doi.org/10.1038/s41431-020-00742-4'], ['Bernardino Gomes 2021', 'https://doi.org/10.1093/hmg/ddab156'], ['Tarp 2000', 'https://pubmed.ncbi.nlm.nih.gov/11107991/']];
function PatternModal({ t, doc, lay, onPerson, onClose }) {
  const n = (c) => Object.values(doc.people).filter((p) => c.id in p.aff).length, list = [...doc.conditions].sort((a, b) => n(b) - n(a)), [cid, setCid] = useState(list[0] ? list[0].id : ''), c = doc.conditions.find((x) => x.id === cid), r = c && patternCheck(doc, cid);
  const who = (ids) => <span className="flex flex-wrap gap-1 pt-1">{ids.map((x) => <button key={x} onClick={() => onPerson(x)} className="min-h-[30px] px-2 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">{placeName(lay, x)}</button>)}</span>;
  const look = { yes: ['text-emerald-700', I.check], less: ['text-amber-800', I.minus], no: ['text-slate-600', I.x] };
  return (
    <Modal title={t.inh} t={t} onClose={onClose}>
      {!c ? <p className="text-xs text-slate-700">{t.inhNone}</p> : <>
        <Pick label={t.condName} data-inh value={cid} onChange={setCid} options={list.map((x) => [x.id, `${x.name} (${n(x)})`])} />
        {(MANY_CAUSES.includes(c.code) || CANCERS.includes(c.code)) && <p className="text-xs font-semibold text-amber-800">{MANY_CAUSES.includes(c.code) ? t.inhMany : t.inhCancer}</p>}
        {r.few ? <p data-inh-few className="text-xs text-slate-700">{t.inhFew}</p> : <ul className="divide-y divide-slate-200 border-y border-slate-200">{r.rows.map((x) => (
          <li key={x.k} data-pattern={x.k} data-fit={x.fit} className="py-2.5 space-y-1">
            <p className="flex items-start justify-between gap-3 text-sm"><b className="text-slate-800">{t.inhT[x.k]}</b><span className={`shrink-0 flex items-center gap-1 text-xs font-bold ${look[x.fit][0]}`}><Icon d={look[x.fit][1]} className="w-3.5 h-3.5" />{t.inhFit[x.fit]}</span></p>
            {x.not.length > 0 && <div className="text-xs text-slate-600">{t.inhNot[x.k]}{who(x.not)}</div>}
            {x.fresh.length > 0 && <div className="text-xs text-slate-600">{t.inhNew}{who(x.fresh)}</div>}
            {x.rare.length > 0 && <div className="text-xs text-slate-600">{t.inhRare[x.k]}{who(x.rare)}</div>}
          </li>))}</ul>}
      </>}
      <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">{t.inhNotes.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="text-[11px] text-slate-600">{t.inhSrc} {INH_REF.map(([a, u], i) => <React.Fragment key={u}>{i > 0 && ', '}<a className="text-indigo-600 underline" href={u} target="_blank" rel="noopener noreferrer">{a}</a></React.Fragment>)}</p>
    </Modal>
  );
}

/* ---------- Part of the family, zoom slider ---------- */
function OnlyList({ t, doc, only, setOnly }) {
  const all = Object.keys(doc.people).length, size = useMemo(() => Object.fromEntries(ONLY.map((k) => [k, Object.keys(onlyDoc(doc, k).people).length])), [doc]);
  return <div data-only-list>{['', ...ONLY].map((k) => <MenuItem key={k} data-only={k || 'all'} on={only === k} hint={String(k ? size[k] : all)} onClick={() => setOnly(k)}>{t.onlyBy[k || 'all']}</MenuItem>)}<p className="px-2.5 pt-1.5 pb-1 text-[11px] text-slate-600">{t.onlyNote}</p></div>;
}
// bus: { k, set } carries the zoom from the drawing, so that only the slider is drawn again
function ZoomBar({ t, bus, api, light }) {
  const [k, setK] = useState(bus.current.k || 1), go = (v) => api.current.zoomTo(v), step = (f) => api.current.zoom(f);
  useEffect(() => { bus.current.set = setK; setK(bus.current.k || 1); return () => { bus.current.set = null; }; }, []);
  const b = (ic, label, to) => <button aria-label={label} title={label} onClick={() => step(to)} className="w-7 h-7 rounded-md flex items-center justify-center hover:ring-1 ring-current"><Icon d={ic} className="w-3.5 h-3.5" /></button>;
  return <span data-zoom-bar className={`shrink-0 flex items-center gap-0.5 ${light ? 'text-white' : 'text-slate-600'}`}>{b(I.minus, t.zoomOut, 0.8)}<input type="range" data-zoom aria-label={t.gZoom} aria-valuetext={`${Math.round(k * 100)}%`} className="w-24 accent-indigo-600" min={Math.log(0.1)} max={Math.log(4)} step="0.01" value={Math.log(k)} onChange={(e) => go(Math.exp(+e.target.value))} />{b(I.plus, t.zoomIn, 1.25)}<button data-zoom-100 title={t.zoom100} aria-label={`${Math.round(k * 100)}%. ${t.zoom100}`} onClick={() => go(1)} className="w-11 h-7 rounded-md text-right pr-1 tabular-nums hover:underline">{Math.round(k * 100)}%</button></span>;
}
