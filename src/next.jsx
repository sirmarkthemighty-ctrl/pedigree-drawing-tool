// Windows for sending, the chance for the next child, the family timeline and the guided tour. Built before app.jsx.

/* ---------- Send ---------- */
// make(what) gives a list of files to try: phones refuse some file types. The files are ready before the tap, because a browser only sends straight after one.
function SendModal({ t, share, setShare, make, onDownload, say, onClose }) {
  const [what, setWhat] = useState('png'), [got, setGot] = useState(null);
  useEffect(() => { let on = true; setGot(null); make(what).then((list) => { if (!on) return; let can = null; try { can = navigator.canShare && list.find((f) => navigator.canShare({ files: [f] })); } catch (e) {} setGot({ file: can || list[0], can: !!can }); }, () => { if (on) { setGot({ bad: true }); } }); return () => { on = false; }; }, [what, share, make]);
  const send = async () => { try { await navigator.share({ files: [got.file] }); onClose(); } catch (e) { if (e.name !== 'AbortError') setGot({ ...got, can: false }); } };
  const save = () => { onDownload(got.file); say(t.sendGot); onClose(); };
  return (
    <Modal title={t.send} t={t} onClose={onClose} footer={<button data-send-go={got && got.can ? 'share' : 'save'} disabled={!got || got.bad} className={PRIMARY} onClick={() => (got.can ? send() : save())}>{!got ? t.sendWait : got.can ? t.sendGo : t.sendSave}</button>}>
      <Seg label={t.sendWhat} value={what} options={[['png', t.sendPng], ['file', t.sendFile]]} onChange={setWhat} />
      <p className="text-xs text-slate-600">{what === 'png' ? t.sendPngQ : t.sendFileQ}</p>
      <Seg label={t.version} value={share} options={[[true, t.shareable], [false, t.full]]} onChange={setShare} />
      {share ? <div className="space-y-1.5"><p className="text-xs text-slate-600">{t.shareHides}</p><p className="text-xs font-semibold text-slate-700">{t.shareWarn}</p></div> : <p data-send-warn className="text-xs font-semibold text-amber-800">{t.sendFull}</p>}
      {got && got.bad && <p className="text-xs font-semibold text-amber-800">{t.imgFail}</p>}
      {got && !got.bad && !got.can && <p data-send-no className="text-xs text-slate-600">{t.sendNo}</p>}
    </Modal>
  );
}

/* ---------- Chance for the next child ---------- */
const RISK_REF = [['Ogino 2004', 'https://doi.org/10.1016/S1525-1578(10)60484-9'], ['Kingdom 2022', 'https://doi.org/10.3389/fgene.2022.920390'], ['Garagiola 2021', 'https://doi.org/10.1038/s41431-020-00742-4'], ['Xu 2023', 'https://doi.org/10.1136/jmg-2022-108920'], ['Dehainault 2017', 'https://doi.org/10.1038/ejhg.2016.174'], ['Bernardino Gomes 2021', 'https://doi.org/10.1093/hmg/ddab156']];
const sayChance = (t, p) => { const c = chance(p); return c.kind === 'low' ? t.rkLow : c.kind === 'all' ? t.rkAll : c.kind === 'most' ? t.rkMost : c.kind === 'pct' ? t.rkPct(c.pct) : `${c.about ? t.rkAbout + ' ' : ''}${t.inN(c.a, c.b)} (${c.pct}%)`; };
function RiskModal({ t, lang, doc, lay, start, onThal, onPerson, onClose }) {
  const n = (c) => Object.values(doc.people).filter((p) => c.id in p.aff).length, conds = [...doc.conditions].sort((a, b) => n(b) - n(a)), pairs = riskCouples(doc, start);
  const guess = (id) => { const c = doc.conditions.find((x) => x.id === id), r = patternCheck(doc, id); return !c ? 'AR' : c.code === 'haem' ? 'XR' : r.few ? 'AR' : r.rows[0].k; };
  const [cid, setCid] = useState(conds[0] ? conds[0].id : ''), [mode, setMode] = useState(() => guess(cid)), [pair, setPair] = useState(pairs[0] || ''), [all, setAll] = useState(false), [many, setMany] = useState('100');
  const N = Math.max(2, Math.min(100000, parseInt(many, 10) || 100)), cond = conds.find((x) => x.id === cid), thal = cond && cond.code === 'thal', ready = cond && pair && !thal;
  const r = useMemo(() => (ready ? nextChild(doc, pair, cid, mode, { all, oneIn: N }) : null), [doc, pair, cid, mode, all, N, ready]);
  const sways = useMemo(() => { if (!ready || mode !== 'AR' || !r || r.bad) return false; const o = nextChild(doc, pair, cid, mode, { oneIn: N * 10 }); return Math.abs(o.two - r.two) > 0.02 * r.two; }, [r]);
  const who = (x) => (doc.people[x] ? `${placeName(lay, x)}${doc.people[x].name ? ` ${doc.people[x].name}` : ''}` : t.rkNew), dom = mode === 'AD' || mode === 'XD';
  const couple = (k) => (k[0] === '+' ? `${who(k.slice(1))} + ${t.rkNew}` : `${who(doc.unions[k].a)} + ${who(doc.unions[k].b)}`);
  const row = (key, label, p, main) => <li key={key} data-risk={key} className="py-2 border-b border-slate-200 last:border-0 flex items-baseline justify-between gap-3"><span className={main ? 'text-sm font-bold text-slate-800' : 'text-xs text-slate-600'}>{label}</span><span className={`shrink-0 text-right ${main ? 'text-base font-extrabold text-indigo-700' : 'text-xs font-semibold text-slate-700'}`}>{sayChance(t, p)}</span></li>;
  const blank = ready && !dom && mode !== 'MT' ? Object.values(doc.people).filter((p) => bornP(p) && !p.health && !(cid in p.aff) && !(cid in p.car) && !(cond.code && p.neg.includes(cond.code))).length : 0;
  return (
    <Modal title={t.risk} t={t} onClose={onClose}>
      {!cond ? <p className="text-xs text-slate-700">{t.inhNone}</p> : !pair ? <p className="text-xs text-slate-700">{t.rkNoPair}</p> : <>
        <Pick label={t.rkPair} data-risk-pair value={pair} onChange={setPair} options={pairs.map((k) => [k, couple(k)])} />
        <Pick label={t.condName} data-risk-dx value={cid} onChange={(v) => { setCid(v); setMode(guess(v)); }} options={conds.map((x) => [x.id, `${x.name} (${n(x)})`])} />
        {thal ? <div className="space-y-2"><p className="text-xs text-slate-700">{t.rkThal}</p><button data-risk-thal onClick={onThal} className={`${BTN} min-h-[36px] px-3`}><Icon d={I.drop} className="w-3.5 h-3.5" />{t.thal}</button></div> : <>
          {(MANY_CAUSES.includes(cond.code) || CANCERS.includes(cond.code)) && <p className="text-xs font-semibold text-amber-800">{MANY_CAUSES.includes(cond.code) ? t.rkMany : t.rkCancer}</p>}
          <Pick label={t.rkMode} data-risk-mode value={mode} onChange={setMode} options={RISK_MODES.map((k) => [k, t.inhT[k]])} />
          {dom && <Seg label={t.rkIll} value={all} options={[[false, t.rkNotAll], [true, t.rkEvery]]} onChange={setAll} />}
          <div data-risk-out aria-live="polite" className="rounded-xl border border-slate-200 px-4 py-2">
            {r.mt ? <p data-risk-mt={r.mt} className="text-sm font-semibold text-slate-800 py-1.5">{t.rkMt[r.mt]}</p>
              : r.bad ? <p data-risk-bad={r.bad} className="text-sm font-semibold text-slate-800 py-1.5">{r.bad === 'big' ? t.rkBig : dom && all ? t.rkFresh : t.rkUnfit}</p>
              : <ul>
                {mode === 'AR' ? [row('sick', t.rkSick, r.two, true), row('car', t.rkCar, r.one), row('none', t.rkNone, r.none)]
                  : mode === 'AD' ? [row('sick', all ? t.rkSick : t.rkGene, r.one + r.two, true), row('none', t.rkNone, r.none)]
                  : mode === 'XR' ? [row('son', t.rkSon, r.son, true), row('girl1', t.rkGirl, r.girl1), ...(r.girl2 > 5e-5 ? [row('girl2', t.rkGirl2, r.girl2)] : [])]
                  : [row('son', all ? t.rkSon : t.rkSonGene, r.son, true), row('girl', all ? t.rkGirlSick : t.rkGirlGene, r.girl1 + r.girl2, true)]}
              </ul>}
          </div>
          {r.gene && <div className="space-y-1"><Label>{t.rkHow}</Label>{[r.a, r.b].map((x, i) => <p key={x} data-risk-parent={i} className="flex justify-between gap-3 text-xs text-slate-700"><span>{doc.people[x] ? <button onClick={() => onPerson(x)} className="font-bold text-indigo-700 hover:underline">{who(x)}</button> : t.rkNew}</span><span>{cid in (doc.people[x] || { aff: {} }).aff ? t.rkIsSick : sayChance(t, r.gene[i])}</span></p>)}</div>}
          {mode === 'AR' && !r.bad && <div className="space-y-1.5"><label className="flex items-center gap-2 text-xs text-slate-700"><span className="flex-1">{t.rkFreq}</span><span>{t.rkOneIn}</span><input data-risk-freq inputMode="numeric" className={`${FIELD} !w-20`} maxLength={6} value={many} onChange={(e) => setMany(e.target.value.replace(/\D/g, ''))} /></label>{sways && <p data-risk-sways className="text-xs font-semibold text-amber-800">{t.rkSways}</p>}</div>}
          <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">{[t.rkNote, ...(blank ? [t.rkBlank(blank)] : []), ...t.rkNotes[mode]].map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="text-[11px] text-slate-600">{t.source}: {RISK_REF.map(([a, u], i) => <React.Fragment key={u}>{i > 0 && ', '}<a className="text-indigo-600 underline" href={u} target="_blank" rel="noopener noreferrer">{a}</a></React.Fragment>)}</p>
        </>}
      </>}
    </Modal>
  );
}

/* ---------- Family timeline ---------- */
const EVENT_INK = { born: '#047857', couple: '#4338ca', dx: '#c2410c', end: '#b45309', died: '#334155' };
const EventDot = ({ kind }) => <svg viewBox="-8 -8 16 16" className="w-3.5 h-3.5 shrink-0" aria-hidden="true"><EventMark kind={kind} /></svg>;
const EventMark = ({ kind }) => { const c = EVENT_INK[kind]; return kind === 'dx' ? <path d="M-6 -6H6V6H-6Z" fill={c} stroke="#fff" /> : kind === 'died' ? <path d="M-5 -5L5 5M5 -5L-5 5" stroke="#94a3b8" strokeWidth="3" /> : kind === 'end' ? <path d="M-5 6L0 -6M0 6L5 -6" stroke={c} strokeWidth="2.500" /> : <circle r="6" fill={kind === 'born' ? c : '#fff'} stroke={c} strokeWidth="2.500" />; };
const eraYear = (t, e, be) => `${e.about ? '~' : ''}${e.y < 0 ? t.tmBC(-e.y) : e.y + (be ? 543 : 0)}`;
function eventWords(t, lang, doc, lay, e, names) {
  const who = e.ids.map((x) => { const p = doc.people[x]; return [placeName(lay, x), (names && p.name) || (x === doc.proband ? t.patient : relationTo(doc, x, lang))].filter(Boolean).join(' '); }).join(` ${t.sAnd} `);
  return `${who}: ${e.kind === 'dx' ? doc.conditions.find((c) => c.id === e.c).name : e.kind === 'end' ? t[e.how] : t.tmDo[e.kind]}`;
}
const shownEvents = (ev, view) => ev.list.filter((e) => !view.off.includes(e.kind === 'end' ? 'couple' : e.kind));
// Always black on white, in as many columns as the paper needs
function TimeSheet({ t, lang, doc, lay, ev, view, names }) {
  const list = shownEvents(ev, view), blocks = list.map((e) => ({ e, lines: wrapText(eventWords(t, lang, doc, lay, e, names), 40) })), H1 = 16, colW = 400;
  const high = (b) => b.lines.length * H1 + 8, total = blocks.reduce((s, b) => s + high(b), 0), cols = Math.max(1, Math.min(4, Math.ceil(total / 640))), goal = total / cols;
  let x = 0, y = 0, max = 0; const put = blocks.map((b) => { if (y >= goal && x < cols - 1) { x++; y = 0; } const at = [x * colW, y]; y += high(b); max = Math.max(max, y); return { ...b, at }; });
  const W = Math.max(cols * colW + 40, 640), H = max + 86, head = [t.time, doc.meta.title, doc.meta.date].filter(Boolean).join(', ');
  return (
    <svg data-time-sheet xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} fontFamily={FACE[doc.look.font]}>
      <rect width={W} height={H} fill="#ffffff" /><text x="20" y="30" fontSize="16" fontWeight="700" fill="#0f172a">{head}</text>
      {put.map(({ e, lines, at }, i) => <g key={i} transform={`translate(${20 + at[0]},${56 + at[1]})`} fontSize="12" fill="#0f172a"><text x="62" y="4" textAnchor="end" fontWeight="700">{eraYear(t, e, view.be)}</text><g transform="translate(78,0) scale(.8)"><EventMark kind={e.kind} /></g>
        <text>{lines.map((l, k) => <tspan key={k} x="92" y={4 + k * H1}>{l}</tspan>)}</text><text x={colW - 24} y="4" textAnchor="end" fill="#475569">{e.mine === undefined ? '' : e.mine}</text></g>)}
      <text x="20" y={H - 12} fontSize="11" fill="#475569">{t.tmFoot}</text>
    </svg>
  );
}
function TimeModal({ t, lang, doc, lay, ev, view, setView, names, onEvent, onPerson, onImage, onCopy, onClose }) {
  const list = shownEvents(ev, view), kinds = ['born', 'couple', 'dx', 'died'].filter((k) => ev.list.some((e) => e.kind === k || (k === 'couple' && e.kind === 'end')));
  const flip = (k) => setView({ ...view, off: view.off.includes(k) ? view.off.filter((x) => x !== k) : [...view.off, k] });
  return (
    <Modal title={t.time} t={t} onClose={onClose} size="max-w-2xl" footer={list.length > 0 && <div className="flex flex-wrap gap-1.5 justify-end"><button data-copy onClick={onCopy} className={`${BTN} h-10 px-3`}><Icon d={I.copy} className="w-3.5 h-3.5" />{t.copy}</button><button data-export="png" onClick={() => onImage('png')} className={`${BTN} h-10 px-3`}>{t.png}</button><button data-print className={PRIMARY} onClick={printPage}>{t.print}</button></div>}>
      <p className="text-xs text-slate-600">{ev.list.length ? t.tmNote : t.tmNone}</p>
      {ev.list.length > 0 && <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div role="group" aria-label={t.gShow} className="flex flex-wrap gap-1.5">{kinds.map((k) => <Toggle key={k} data-time-kind={k} on={!view.off.includes(k)} onClick={() => flip(k)}>{t.tmKind[k]}</Toggle>)}</div>
        <Seg label={t.tmEra} value={view.be} options={[[false, t.tmCE], [true, t.tmBE]]} onChange={(be) => setView({ ...view, be })} />
      </div>}
      {list.length > 0 && <ol data-time className="border-t border-slate-200">
        <li aria-hidden="true" className="border-b border-slate-200 flex gap-3 py-1.5 text-[11px] font-bold text-slate-500"><span className="w-20 shrink-0 text-right">{t.tmYear}</span><span className="flex-1" /><span className="shrink-0">{t.tmMine}</span></li>
        {list.map((e, i) => <li key={i} data-event={e.kind} className="border-b border-slate-200"><button onClick={() => onEvent(e)} className="w-full min-h-[38px] py-1 flex items-center gap-3 text-left hover:bg-slate-50 rounded-md"><b className="w-20 shrink-0 text-right text-xs tabular-nums text-slate-800">{i && list[i - 1].y === e.y && !list[i - 1].about === !e.about ? '' : eraYear(t, e, view.be)}</b><EventDot kind={e.kind} /><span className="flex-1 min-w-0 text-sm text-slate-700">{eventWords(t, lang, doc, lay, e, names)}</span><span className="w-10 shrink-0 text-right pr-1 text-xs tabular-nums text-slate-600">{e.mine === undefined ? '' : <><span className="sr-only">{t.tmMine} </span>{e.mine}</>}</span></button></li>)}
      </ol>}
      {ev.none.length > 0 && <div data-time-none className="space-y-1.5"><p className="text-xs font-semibold text-slate-700">{t.tmMiss}</p><div className="flex flex-wrap gap-1">{ev.none.slice(0, 40).map((x) => <button key={x} onClick={() => onPerson(x)} className="min-h-[30px] px-2 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">{placeName(lay, x)}</button>)}</div></div>}
      <p className="text-[11px] text-slate-600">{t.tmPriv}</p>
    </Modal>
  );
}

/* ---------- Practice ---------- */
const practiceRef = () => ({
  hd: [['Oosterloo 2024', 'https://doi.org/10.3233/JHD-231523'], ['Quarrell 2018', 'https://doi.org/10.1002/ajmg.b.32582']], thal: [['Fucharoen 2011', 'https://pubmed.ncbi.nlm.nih.gov/22089614/']],
  midd: [['Chaudhry 2026', 'https://doi.org/10.1111/dom.70240'], ['Tan 2026', 'https://doi.org/10.1016/j.ymgme.2026.110326']], xr: [['Dobyns 2004', 'https://doi.org/10.1002/ajmg.a.30123']], xld: [['Kamenický 2024', 'https://doi.org/10.1016/S0140-6736(24)01305-9']],
  fhs: [RULE_REF.fhs], lynch: [RULE_REF.lynch], heart: [RULE_REF.heart], none: [RULE_REF.fhs, RULE_REF.heart],
}); // a function: RULE_REF is defined further down in the built file
function PracticeModal({ t, lang, onClose }) {
  const [list, setList] = useState(() => shuffled(PRACTICE)), [i, setI] = useState(0), [got, setGot] = useState(''), [score, setScore] = useState(0), [big, setBig] = useState(false), top = useRef(null), end = i >= list.length, q = list[Math.min(i, list.length - 1)];
  const pic = useMemo(() => {
    const d = named(nameDx(got ? q.build() : practiceDoc(q, t.prDx), t), t); d.ties = []; d.homes = []; d.look = { font: '', color: '', size: 'l' };
    // short labels: the disease is named in the key, and beside the age only when there are several
    const words = (p) => [p.age && (p.status === 'dead' ? `${t.dAt} ${p.age}` : withUnit(p.age, t)), ...d.conditions.filter((c) => p.aff[c.id]).map((c) => `${t.dxAt} ${d.conditions.length > 1 ? `${c.name} ` : ''}${p.aff[c.id]}`), ...thalWords(p, t)].filter(Boolean).flatMap((s) => wrapText(s, 14));
    const labels = Object.fromEntries(Object.values(d.people).map((p) => [p.id, words(p)])), lay = layout(d, rooms(d, labels));
    return { d, labels, lay, hits: q.ask === 'crit' ? familyCriteria(d).hits : [] };
  }, [q, !got, t]);
  const b = pic.lay.box, box = [b.x, b.y, b.w, b.h], go = (n) => { setGot(''); setI(n); setTimeout(() => { if (top.current) top.current.focus(); }, 0); };
  const pick = (x) => { if (got) return; setGot(x); if (practiceMark(q, x) === 'right') setScore(score + 1); };
  const mark = got && practiceMark(q, got), ans = practiceAnswer(q), text = (x) => (q.ask === 'inh' ? t.inhT[x] : x === 'yes' ? t.prYes : t.prNo);
  const fits = useMemo(() => { if (q.ask !== 'inh') return {}; const d = practiceDoc(q, 'x'); return Object.fromEntries(patternCheck(d, d.conditions[0].id).rows.map((r) => [r.k, r.fit])); }, [q]);
  if (end) return (
    <Modal key="end" title={t.prT} t={t} onClose={onClose} footer={<div className="flex gap-1.5 justify-end"><button data-pr-again onClick={() => { setList(shuffled(PRACTICE)); setScore(0); go(0); }} className={`${BTN} h-10 px-3`}>{t.prAgain}</button><button className={PRIMARY} onClick={onClose}>{t.done}</button></div>}>
      <p data-pr-result className="text-2xl font-extrabold text-slate-800">{t.prDone(score, list.length)}</p><p className="text-sm text-slate-700">{t.prDoneNote}</p>
    </Modal>
  );
  return (
    <Modal key="ask" title={t.prT} t={t} onClose={onClose} size="max-w-2xl" footer={got ? <div className="flex justify-end"><button data-pr-next className={PRIMARY} onClick={() => go(i + 1)}>{i + 1 < list.length ? t.prNext : t.prEnd}</button></div> : undefined}>
      <div className="flex justify-between text-xs font-bold text-slate-600"><span>{t.prN(i + 1, list.length)}</span><span data-pr-score>{t.prScore(score)}</span></div>
      <h3 ref={top} tabIndex={-1} data-pr={q.k} className="text-base font-extrabold text-slate-800 outline-none">{t.prAsk[q.ask]}</h3>
      <div data-pr-pic role="group" tabIndex={0} aria-label={t.prZoom} className="relative rounded-lg border border-slate-200 overflow-x-auto preview"><svg className={`practice${big ? ' big' : ''}`} color="#0f172a" viewBox={box.join(' ')} style={{ '--w': `${box[2]}px` }}><Drawing doc={pic.d} lay={pic.lay} labels={pic.labels} t={t} ink="#0f172a" paper="#ffffff" uid="pr" /></svg></div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-700"><span data-pr-key className="contents">{pic.d.conditions.map((c, n) => <span key={c.id} className="flex items-center gap-1.5"><svg className="w-4 h-4 shrink-0" viewBox="-8 -8 16 16"><rect x="-8" y="-8" width="16" height="16" fill="#ffffff" /><path d={sector(n, pic.d.conditions.length, 7)} fill="#0f172a" /><rect x="-7" y="-7" width="14" height="14" fill="none" stroke="#0f172a" strokeWidth="1.4" /></svg>{c.name}</span>)}{Object.values(pic.d.people).some((p) => Object.keys(p.car).length > 0) && <span>{t.carrierK}</span>}</span><button type="button" data-pr-big aria-pressed={big} onClick={() => setBig(!big)} className={`${BTN} h-9 px-2.5 ml-auto`}><Icon d={big ? I.minus : I.plus} className="w-3.5 h-3.5" />{big ? t.prSmall : t.prBig}</button></div>
      {!got && <p className="text-[11px] text-slate-600">{t.prHint}</p>}
      <div className="grid gap-1.5" role="group" aria-label={t.prAsk[q.ask]}>{(q.ask === 'inh' ? PATTERNS : ['yes', 'no']).map((x) => <button key={x} type="button" data-pr-pick={x} aria-pressed={got === x} aria-disabled={!!got} onClick={() => pick(x)} className={`min-h-[42px] px-3 rounded-lg border text-left text-sm font-semibold flex items-center justify-between gap-2 ${got && x === ans ? 'bg-emerald-50 border-emerald-600 text-emerald-700' : got === x ? 'bg-amber-50 border-amber-600 text-amber-800' : `bg-white border-slate-200 text-slate-700 ${got ? '' : 'hover:bg-slate-50'}`}`}><span>{text(x)}</span>{got && <span className="shrink-0 flex items-center gap-1 text-xs">{x === ans ? <Icon d={I.check} className="w-4 h-4" /> : q.ask === 'inh' ? t.inhFit[fits[x]] : null}</span>}</button>)}</div>
      <div role="status">{got && <div data-pr-mark={mark} className="space-y-2">
        <p className="text-sm font-extrabold text-slate-800">{t.prMark[mark]}{mark !== 'right' && `. ${t.prIs(text(ans))}`}</p>
        {[...new Set(pic.hits.map((h) => h.rule))].map((r) => <div key={r} className="text-sm text-slate-700"><b>{t.rule[r]}</b><ul className="list-disc pl-5">{pic.hits.filter((h) => h.rule === r).map((h) => <li key={h.q}>{h.q > 0 && `${t.fhsQ[h.q]}: `}{h.who.map((x) => relationTo(pic.d, x, lang)).join(', ')}</li>)}</ul></div>)}
        {t.prWhy[q.k] && <p className="text-sm text-slate-700">{t.prWhy[q.k]}</p>}
        <p className="text-[11px] text-slate-600">{t.prSrc} {practiceRef()[q.k].map(([a, u], n) => <React.Fragment key={u}>{n > 0 && ', '}<a className="text-indigo-600 underline" href={u} target="_blank" rel="noopener noreferrer">{a}</a></React.Fragment>)}</p>
      </div>}</div>
    </Modal>
  );
}

/* ---------- Guided tour ---------- */
// A drawing that is zoomed far out has no + buttons: then the buttons for adding relatives are shown instead.
// show(i) prepares the screen for step i. The ring follows its target, because the drawing and the panels still move.
const TOUR_AT = (wide, me) => [null, `.canvas [data-person="${me}"] .halo`, document.querySelector('[data-plus]') ? '[data-plus]' : wide ? '[data-tool=partner]' : '[data-add]', '[data-tab=health]', '[data-tool=undo]', wide ? '[data-menu-bar=review]' : '[data-tool=menu]', wide ? '[data-tool=save]' : '[data-tool=export]', '[data-tool=key]'];
function Tour({ t, wide, me, show, onClose }) {
  const [i, setI] = useState(0), [at, setAt] = useState(null), [tall, setTall] = useState(200), card = useRef(null), n = t.tour.length, go = (k) => { setI(k); show(k); };
  useEffect(() => {
    const look = () => { const q = TOUR_AT(wide, me)[i], all = q ? [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((r) => r.width) : [], l = Math.min(...all.map((r) => r.left)), y = Math.min(...all.map((r) => r.top)); setAt((w) => { const v = all.length ? [l, y, Math.max(...all.map((r) => r.right)) - l, Math.max(...all.map((r) => r.bottom)) - y].map(Math.round) : null; return w && v && w.join() === v.join() ? w : v; }); if (card.current) setTall(card.current.offsetHeight); };
    look(); const id = setInterval(look, 120); return () => clearInterval(id);
  }, [i, wide, me]);
  useEffect(() => { const e = card.current.querySelector('[data-tour-next]'); if (e) e.focus({ preventScroll: true }); }, [i]);
  const keys = (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight' && i < n - 1) go(i + 1); else if (e.key === 'ArrowLeft' && i) go(i - 1);
    if (e.key === 'Tab') { const f = [...card.current.querySelectorAll('button')], a = document.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  };
  const W = window.innerWidth, H = viewH(), w = Math.min(340, W - 24), pad = 6, mid = [(W - w) / 2, (H - tall) / 2];
  const pos = !at ? mid : [Math.max(12, Math.min(W - w - 12, at[0] + at[2] / 2 - w / 2)), at[1] + at[3] + pad + 12 + tall < H ? at[1] + at[3] + pad + 12 : at[1] - pad - 12 - tall > 8 ? at[1] - pad - 12 - tall : mid[1]];
  return (
    <div role="dialog" aria-modal="true" aria-label={t.tourT} data-tour={i} onKeyDown={keys} className="fixed inset-0 z-50 overflow-hidden">
      <i data-tour-ring={at ? '' : undefined} aria-hidden="true" className="absolute rounded-xl" style={at ? { left: at[0] - pad, top: at[1] - pad, width: at[2] + 2 * pad, height: at[3] + 2 * pad, boxShadow: '0 0 0 3px #818cf8, 0 0 0 9999px rgba(15,23,42,.6)', transition: 'all .25s ease' } : { inset: 0, borderRadius: 0, background: 'rgba(15,23,42,.6)' }} />
      <div ref={card} className="absolute bg-white rounded-2xl p-4 space-y-3" style={{ left: pos[0], top: pos[1], width: w }}>
        <div aria-live="polite"><p className="text-[11px] font-bold text-slate-500">{t.tourN(i + 1, n)}</p><h2 className="text-base font-extrabold text-slate-800">{t.tour[i][0]}</h2><p className="pt-1 text-sm text-slate-700">{t.tour[i][1]}</p></div>
        <div className="flex items-center gap-1.5">{i < n - 1 && <button data-tour-skip onClick={onClose} className="h-10 mr-auto text-xs font-bold text-slate-600 underline">{t.tourSkip}</button>}{i > 0 && <button data-tour-back onClick={() => go(i - 1)} className={`${BTN} h-10 px-3 ${i === n - 1 ? 'ml-auto' : ''}`}>{t.back}</button>}<button data-tour-next onClick={() => (i === n - 1 ? onClose() : go(i + 1))} className={PRIMARY}>{i === n - 1 ? t.done : t.next}</button></div>
      </div>
    </div>
  );
}
