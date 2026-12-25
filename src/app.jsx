const { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } = React;

/* ---------- Icons ---------- */
const Icon = ({ d, className = 'w-4 h-4' }) => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{d.split('|').map((p, i) => <path key={i} d={p} />)}</svg>);
const DONATE_QR = '__DONATE_QR__'; // src/donate-qr.jpg, put in by build.js
const I = {
  quiz: 'M2.500 9L12 4.500 21.500 9 12 13.500z|M6.500 11v5c0 1.500 2.500 3 5.500 3s5.500-1.500 5.500-3v-5|M21.500 9v5.500',
  send: 'M21 3L10 14|M21 3l-7 18-4-7-7-4z', risk: 'M7 6a2.500 2.500 0 1 0 0-.01|M14.500 3.500h5v5h-5z|M9.500 6h5|M12 6v8|M12 14l5 4-5 4-5-4z', time: 'M7 3v18|M7 7h.01M11 7h9|M11 12h6|M11 17h8|M5 7h4|M5 12h4|M5 17h4', tour: 'M12 21s7-6.500 7-11a7 7 0 1 0-14 0c0 4.500 7 11 7 11|M12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  heart: 'M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 12 19 15 12 20z',  brush: 'M9 11l8-8 4 4-8 8|M9 11c-4 0-4 4-6 9 5-1 10-1 10-5z', family3: 'M4 3h5v5H4z|M15 3h5v5h-5z|M9 5.5h6|M12 5.5V13|M9.5 13h5v5h-5z', full: 'M3 4h18v12H3z|M8 20h8|M12 16v4', part: 'M3 5h7v14H3z|M14 5h1M18 5h1M21 8v1M21 12v1M21 16v1M18 19h1M14 19h1', dna: 'M7 3c0 7 10 11 10 18|M17 3c0 7-10 11-10 18|M8 6h8|M8 18h8',
  check: 'M5 12l5 5L20 7', down: 'M6 9l6 6 6-6', menu: 'M4 6h16|M4 12h16|M4 18h16', undo: 'M8.5 3.5L3.5 8.5l5 5|M3.5 8.5H14a6 6 0 0 1 0 12H8', redo: 'M15.5 3.5l5 5-5 5|M20.5 8.5H10a6 6 0 0 0 0 12h6',
  plus: 'M12 5v14|M5 12h14', minus: 'M5 12h14', fit: 'M8 3H5a2 2 0 0 0-2 2v3|M21 8V5a2 2 0 0 0-2-2h-3|M3 16v3a2 2 0 0 0 2 2h3|M16 21h3a2 2 0 0 0 2-2v-3',
  x: 'M18 6 6 18|M6 6l12 12', open: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  text: 'M5 3h14v18H5z|M9 8h6|M9 12h6|M9 16h3', miss: 'M9 4h6v3H9z|M9 5H5v16h14V5h-4|M10 11.5a2 2 0 1 1 2.6 1.9c-.4.1-.6.4-.6 .9|M12 17.5h.01', entry: 'M3 6h18v12H3z|M7 10h.01|M11 10h.01|M15 10h.01|M8 14h8', disk: 'M5 3h11l4 4v14H4V4a1 1 0 0 1 1-1z|M8 3v5h7V3|M8 21v-7h8v7', save: 'M12 3v12|M7 10l5 5 5-5|M5 21h14', image: 'M3 5h18v14H3z|M3 16l5-5 4 4 3-3 6 6', print: 'M6 9V3h12v6|M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2|M6 14h12v7H6z',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20|M12 16v-4|M12 8h.01', edit: 'M12 20h9|M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8|M12 2v2|M12 20v2|M4.9 4.9l1.4 1.4|M17.7 17.7l1.4 1.4|M2 12h2|M20 12h2|M6.3 17.7l-1.4 1.4|M19.1 4.9l-1.4 1.4', moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
  flag: 'M5 21V4|M5 4h13l-3 4.5L18 13H5', tidy: 'M4 5h16|M4 19h16|M8 9v6|M12 9v6|M16 9v6', swap: 'M7 4L3 8l4 4|M3 8h14|M17 12l4 4-4 4|M21 16H7',
  find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14|M20 20l-4-4', hl: 'M9 14l-3 3v3h4l2-2|M9 14l5 4|M9 14l7-10 5 4-7 10', copy: 'M9 9h11v11H9z|M5 15H4V4h11v1', note: 'M5 8V5h14v3|M12 5v14|M9 19h6', sticky: 'M4 4h16v11l-5 5H4z|M15 20v-5h5|M8 9h8|M8 13h4', select: 'M4 8V4h4|M12 4h1|M17 4h3v4|M20 12v1|M4 12v4|M4 20h4|M13 12l8 3-3.5 1.5L16 20z',
  home: 'M3 11l9-8 9 8|M5 9.5V21h14V9.5|M10 21v-6h4v6',
  drop: 'M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z', fam: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7|M2.5 20a6.5 6.5 0 0 1 13 0|M16 4.5a3.5 3.5 0 0 1 0 6|M18 14.5a6.5 6.5 0 0 1 3.5 5.5', eco: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7|M5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4|M19 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4|M12 23a2 2 0 1 0 0-4 2 2 0 0 0 0 4|M6.5 6.5l3 3|M17.5 6.5l-3 3|M12 15.5V19',
  left: 'M15 18l-6-6 6-6', right: 'M9 18l6-6-6-6', trash: 'M3 6h18|M8 6V4h8v2|M19 6l-1 14H6L5 6', link: 'M9 12h6|M8 7H7a5 5 0 0 0 0 10h1|M16 7h1a5 5 0 0 1 0 10h-1',
};

/* ---------- Dark theme layer (Bedside UI: remaps the light classes when <html> is .dark) ---------- */
(() => {
  const tints = { indigo: ['165,180,252', '129,140,248', '99,102,241'], rose: ['253,164,175', '251,113,133', '244,63,94'], amber: ['252,211,77', '251,191,36', '245,158,11'] };
  const rules = [];
  const add = (cls, decl, hover) => rules.push(`html.dark .${cls.replace(/[:/]/g, (m) => '\\' + m)}${hover ? ':hover' : ''}{${decl}}`);
  Object.entries({
    'bg-white': 'background-color:#151f32', 'bg-slate-50': 'background-color:#101a2b', 'bg-slate-100': 'background-color:#0b1220',
    'text-slate-900': 'color:#f1f5f9', 'text-slate-800': 'color:#e2e8f0', 'text-slate-700': 'color:#cbd5e1', 'text-slate-600': 'color:#a8b4c6', 'text-slate-500': 'color:#94a3b8',
    'border-slate-100': 'border-color:#1d2940', 'border-slate-200': 'border-color:#263449', 'border-slate-300': 'border-color:#33435c',
  }).forEach(([c, v]) => add(c, v));
  add('hover:bg-slate-50', 'background-color:#1b2740', true);
  add('hover:bg-slate-100', 'background-color:#1f2c45', true);
  Object.entries(tints).forEach(([f, [c300, c400, c500]]) => {
    add(`bg-${f}-50`, `background-color:rgba(${c500},.12)`);
    add(`hover:bg-${f}-100`, `background-color:rgba(${c500},.26)`, true);
    add(`border-${f}-200`, `border-color:rgba(${c500},.35)`);
    add(`text-${f}-600`, `color:rgb(${c400})`);
    ['700', '800'].forEach((s) => add(`text-${f}-${s}`, `color:rgb(${c300})`));
  });
  const el = document.createElement('style');
  el.id = 'dark-theme-layer';
  el.textContent = rules.join('\n');
  document.head.appendChild(el);
})();

/* ---------- Update log ---------- */
// Newest first, one entry a day. The first number is the version shown in the Help tab and, on a phone, in the menu
const LOG = [
  { v: '1.2.1', date: '2026-12-25', en: ['Version number and update log added, in the Help tab. On a phone they are in the menu.'], th: ['เพิ่มเลขเวอร์ชันและประวัติการอัปเดตในแท็บวิธีใช้ บนโทรศัพท์อยู่ในเมนู'] },
  { v: '1.2.0', date: '2026-12-24', en: ['Symbols checked against the NSGC standard (2022, corrected 2025).', 'Each condition has its own line pattern for carriers.', 'A symbol can stand for several people of unknown number (n).', 'P is shown only when the patient is affected. A well person who asks for advice has the arrow alone.'],
    th: ['ตรวจสอบสัญลักษณ์กับมาตรฐาน NSGC (2022 แก้ไข 2025)', 'พาหะของแต่ละโรคมีลายเส้นต่างกัน', 'หนึ่งสัญลักษณ์แทนหลายคนที่ไม่ทราบจำนวนได้ (n)', 'แสดง P เฉพาะเมื่อผู้ป่วยเป็นโรค ผู้ที่ไม่ป่วยแต่มาขอคำปรึกษามีเฉพาะลูกศร'] },
  { v: '1.1.0', date: '2026-12-23', en: ['Family templates, inheritance pattern check, chance for the next child and family timeline.', 'Thalassaemia couple risk, family assessment and ecomap.', 'Examples, practice mode, sticky notes and a guided tour.'],
    th: ['แม่แบบครอบครัว ตรวจรูปแบบการถ่ายทอด โอกาสของลูกคนถัดไป และเส้นเวลาครอบครัว', 'ความเสี่ยงธาลัสซีเมียของคู่ การประเมินครอบครัว และ ecomap', 'ตัวอย่าง โหมดฝึกหัด กระดาษโน้ต และการแนะนำการใช้งาน'] },
  { v: '1.0.0', date: '2026-12-22', en: ['First version.'], th: ['เวอร์ชันแรก'] },
];
const CHECKED = '2026-12'; // the month the symbols were last checked against the standard: change it only after such a check

/* ---------- Text ---------- */
const TEXT = {
  en: {
    title: 'Genogram Maker', newF: 'New', open: 'Open', save: 'Save', image: 'Image', print: 'Print', details: 'Details', key: 'Key', undo: 'Undo', redo: 'Redo',
    toLight: 'Light mode', toDark: 'Dark mode', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit to screen', shut: 'Close', canvas: 'Pedigree drawing',
    hint: 'Tap a person to add relatives or details', people: (n) => (n === 1 ? '1 person' : `${n} people`), notSaved: 'Not saved', allSaved: 'Saved to file', saveNew: 'Save (not saved yet)', map: 'Overview: tap to move there', moreDx: 'More conditions', dxTip: 'Use Condition on the toolbar to mark one.', dxOff: 'Take the mark away', lossT: 'Pregnancy or loss', menuDraw: 'Drawing', entry: 'Quick entry', entryPh: 'mother 61 breast 48', entryAdd: 'Add', entryNew: 'New', entryFill: 'Fills in', entryHelp: 'Relative of the patient, age, then each condition with its age at diagnosis. Also: d 72 (died at 72), no diabetes, well, carrier, name Anna, brother’s son, III-1 (a person on the drawing). Put ; between people.', entryErr: { start: (w) => `Start with a relative, such as mother, brother or maternal aunt${w ? `. Not understood: ${w}` : ''}`, side: (w) => `${w}: mother’s side or father’s side?`, word: (w) => `Not understood: ${w}`, full: 'No more than 8 conditions fit on one drawing.' }, entryOwn: 'new condition', entryLeft: (x) => `Left out: ${x}`, entryLate: 'Age at diagnosis is above the age. Check it.', entryWas: (a, b) => `Changes ${a} to ${b}`, entryDone: (x) => `Added: ${x}`, linkHint: 'Tap the partner of', cancel: 'Cancel',
    health: 'Health', sWell: 'No known conditions', sUnk: 'Health unknown', wellShort: 'well', unkShort: 'health unknown', noShort: 'no', negQ: 'Asked, does not have', anyCancer: 'Any cancer',
    askNone: 'Asked, none in the family', askUnk: 'Not known', askNo: 'None', askDk: 'Unknown', askNot: 'Not asked', askYes: 'Recorded',
    sum: 'Summary', sumT: 'Written summary', sumNote: 'Names, residence, relationship lines and households are left out. Check the text before pasting it into a record; you can edit it here first.', sumNotes: 'Include notes (may contain names)', sumCopy: 'Copy text', sumCopied: 'Text copied', sumLang: 'Language of the text',
    sHead: 'Family history', sPatient: 'Patient', sAnd: 'and', sAt: (x) => ` at ${x}`, sNoOnset: ' (age at diagnosis not recorded)', sUnkOnset: ' (age at diagnosis unknown)', sDied: (x) => `died at ${x}`, sDiedNo: 'died, age not recorded', sDiedUnk: 'died, age unknown', sCar: (x) => `carrier of ${x}`, sNot: (l) => `no ${l.join(', no ')}`, sNoRec: 'Health not recorded', sMet: 'Criteria met (a prompt to review, not a diagnosis)',
    miss: 'Missing', missT: "What's missing", missNote: 'Fill in here, or tap a person to go to them. Type ? for an age the family does not know.', missNone: 'Nothing is missing for the close blood relatives drawn.', missCause: 'Cause of death', missSide: (x) => `${x}: nothing recorded`, missSideUnk: 'History unknown', missAsk: 'Asked about the whole family', missAskNote: '“None” means you asked and no blood relative has it. Conditions already on the drawing are marked as recorded.', missGo: "See what's missing", mHist: 'History',
    keep: 'Recover unsaved work', keepOn: 'Keep a copy of unsaved work on this device', keepNote: 'If the browser closes by accident, the app offers the drawing the next time it is opened on this device. The copy holds everything entered, including names.', keepWarn: 'Anyone who uses this browser could open it. Leave this off on a shared computer.', keepEnd: 'The copy is removed when you save the drawing to a file, when you turn this off, or when the app is next opened after 7 days.', keepFound: 'Unsaved drawing found on this device', keepOpen: 'Open it', keepDel: 'Delete it', keepGot: 'Unsaved drawing opened. Save it to a file.', privacyKeep: 'Nothing is uploaded. A copy of unsaved work is kept on this device, because “Recover unsaved work” is on.',
    entryWho: (w) => `${w}: whose child?`, entryWhich: (w) => `${w}: which one?`, entryBorn: 'This person is recorded as a pregnancy or loss.', entryMean: 'Did you mean', entryOf: (x) => `child of ${x}`, entryClash: (x) => `Already recorded, and stays: ${x}`,
    addRel: 'Add relative', parents: 'Parents', partner: 'Partner', brother: 'Brother', sister: 'Sister', son: 'Son', daughter: 'Daughter', twin: 'Twin', pregnancy: 'Pregnancy',
    childWith: 'Child with', sex: 'Sex', M: 'Male', F: 'Female', U: 'Unknown', status: 'Status',
    alive: 'Living', dead: 'Deceased', preg: 'Pregnancy', sb: 'Stillbirth', sab: 'Miscarriage', top: 'Termination', ect: 'Ectopic',
    age: 'Age', ageDead: 'Age at death', ageGest: 'Gestation', agePh: '45 or 3 mo', gestPh: '12 wk', name: 'Initials or first name', eth: 'Ethnicity', place: 'Residence', reviewed: 'Records reviewed', reviewedK: 'Documented evaluation, records reviewed', degree: 'Relationship', degreePh: 'e.g. 2nd cousins',
    conditions: 'Affected by', addCond: 'Add condition', addCondPh: 'e.g. breast cancer', onset: 'Age at diagnosis', add: 'Add', maxCond: 'Up to 8 conditions per pedigree', removeCond: 'Remove condition from the pedigree',
    gene: 'Gene status', none: 'None', carrier: 'Carrier', presym: 'Presymptomatic', notes: 'Notes', notesPh: 'Cause of death, test result',
    more: 'More', role: 'Role', proband: 'Proband', makeProband: 'Set as proband', consultand: 'Consultand', adopted: 'Adoption', in: 'Adopted in', out: 'Adopted out', count: 'Number of people in this symbol', many: 'Number unknown (n)', manyK: 'Several people, number unknown', carrierKey: 'Carrier: one line pattern for each condition',
    order: 'Birth order', orderQ: 'Ages also put living brothers and sisters in order.', earlier: 'Born earlier', later: 'Born later', zyg: 'Twin type', mz: 'Identical', dz: 'Fraternal',
    withP: 'Partner', pStatus: 'Partner status', together: 'Married', cohab: 'Living together', sep: 'Separated', div: 'Divorced', ties: 'Relationship with another person', tieHint: { any: 'Tap the person they have this relationship with:', abuse: 'Tap the person who is harmed by' }, close: 'Close', fused: 'Very close', distant: 'Distant', conflict: 'Conflict', closeConflict: 'Close but in conflict', cutoff: 'Cut off', abuse: 'Abuse', abuseBy: 'Abuse by this person', by: 'by', tieDel: 'Remove relationship', household: 'Household', homes: 'Lives in', newHome: 'New household', homeHint: 'Circle the people in this home, or tap each one', homeName: 'Household name', homeN: (n) => `Home ${n}`, chosen: (n) => `${n} selected`, homeK: 'People living in the same home', consang: 'Consanguineous', childless: 'No children', choice: 'By choice', infertile: 'Infertile', linkP: 'Link to a person already drawn',
    clear: 'Clear details', del: 'Delete', delMore: (n) => `Delete (${n} people)`, removed: (n) => (n === 1 ? 'Deleted 1 person' : `Deleted ${n} people`), linkBad: 'These two cannot be linked as partners',
    quick: 'New pedigree', quickSub: 'Enter the family size. You can change everything later.', patient: 'Patient (proband)', brothers: 'Brothers', sisters: 'Sisters', sons: 'Sons', daughters: 'Daughters',
    gp: 'Include grandparents', pUncles: "Father's brothers", pAunts: "Father's sisters", mUncles: "Mother's brothers", mAunts: "Mother's sisters", create: 'Draw pedigree', replace: 'This replaces the current drawing. You can undo it.',
    dTitle: 'Family or reference', dInf: 'Informant', dRec: 'Recorded by', dDate: 'Date', dHint: 'Printed on the sheet and the image.', showNames: 'Show names', showRel: 'Show relationship to the proband', moreRel: 'More relatives', side0: "Father's side", side1: "Mother's side", sideWord: ['paternal', 'maternal'], gparents: 'Grandparents', uncle: 'Uncle', aunt: 'Aunt', halfB: 'Half-brother', halfS: 'Half-sister', done: 'Done',
    bad: 'This file is not a pedigree saved from this tool', opened: 'Pedigree opened', saved: 'File saved', imgFail: 'The image could not be made. Use Print instead.', png: 'PNG image', svg: 'SVG (editable)',
    privacy: 'Nothing is uploaded. The drawing stays in this browser tab until you close it, so save a file to keep it.',
    disc: 'Drawing aid for healthcare professionals. Check the pedigree against the history before using it.',
    keySource: 'Symbols follow the NSGC pedigree standard (2022, corrected 2025). Relationship lines and households are genogram marks. References:', couple: 'Married or partners', consL: 'Consanguineous', twinsMz: 'Identical twins', twinsDz: 'Fraternal twins', unkTwin: 'Twins, type unknown', affected: 'Affected', several: 'Several people', probandK: 'Proband (P): first affected person to seek care', consK: 'Consultand (arrow alone): person asking for advice', adoptK: 'Adopted (dashed line = adopted in)', numK: 'Roman numeral = generation, number = person',
    kinPair: (k, a, b) => (k === '0,1' ? `${{ M: 'father', F: 'mother' }[a] || 'parent'} and ${{ M: 'son', F: 'daughter' }[b] || 'child'}` : `${{ M: 'uncle', F: 'aunt' }[a] || 'uncle/aunt'} and ${{ M: 'nephew', F: 'niece' }[b] || 'niece/nephew'}`),
    kin: { '0,1': 'parent and child', '1,1': 'siblings', '1,2': 'uncle/aunt and niece/nephew', '2,2': '1st cousins', '2,3': '1st cousins once removed', '3,3': '2nd cousins', '3,4': '2nd cousins once removed', '4,4': '3rd cousins' }, related: 'related',
    dxAt: 'dx', yr: 'y', dAt: 'd.',
    tabs: { fam: 'Family', health: 'Health', more: 'More' }, menu: 'Menu', next: 'Next', nextP: 'Next person', prevP: 'Previous person', added: 'Added', plus: { parents: 'Add parents', partner: 'Add partner', sib: 'Add brother or sister', child: 'Add child' }, shortDx: 'Short disease names on the drawing (e.g. DM 50)', dxK: 'Diagnosed (number = age at diagnosis)',
    mLayout: 'Layout', gPaper: 'Paper', gPages: 'Pages', papers: { a4: 'A4', a3: 'A3', letter: 'Letter' }, orient: 'Direction', land: 'Landscape', port: 'Portrait', margin: 'Margins', margins: { narrow: 'Narrow', normal: 'Normal', wide: 'Wide' }, manyBtn: 'Several pages', pageSet: 'Page setup', pageN: (a, b) => (b > 1 ? `Page ${a} of ${b}` : 'Page'), pageInfo: (n, pt) => `${n === 1 ? '1 page' : `${n} pages`}. The standard text prints at about ${pt} pt.`, pageSmall: 'This is hard to read. Use larger paper or several pages.', pageFits: 'Everything already fits on one page',
    back: 'Back', editLine: 'Edit this line', source: 'Source', gGene: 'Genetics', gFamMed: 'Family medicine',
    thal: 'Thalassaemia couple', thType: 'Thalassaemia type', thGene: { thA: 'Alpha globin', thB: 'Beta globin and Hb E' }, thNo: 'Not known', thA: { n: 'Normal', a2: 'α-thal 2 trait', cs: 'Hb Constant Spring trait', a1: 'α-thal 1 trait', a22: 'Homozygous α-thal 2', a2cs: 'α-thal 2 / Hb CS', cscs: 'Homozygous Hb CS', hbh: 'Hb H disease', hbhcs: 'Hb H-CS disease' }, thB: { n: 'Normal', b: 'β-thal trait', e: 'Hb E trait', ee: 'Homozygous Hb E', be: 'β-thal/Hb E disease', bb: 'Homozygous β-thal' },
    thOut: { barts: ["Hb Bart's hydrops fetalis", 'Severe: homozygous α-thal 1'], hbh: ['Hb H disease', 'Not one of the three severe diseases of the Thai programme'], hbhcs: ['Hb H-CS disease', 'Not one of the three severe diseases of the Thai programme'], bb: ['Homozygous β-thalassaemia', 'Severe, depending on the mutations'], be: ['β-thal/Hb E disease', 'Mild to severe, depending on the mutations'], ee: ['Homozygous Hb E', 'Usually no illness'] },
    thPair: 'Add a partner first: this needs two parents.', thCouple: 'Couple', thEach: 'Chance for each pregnancy', thFill: 'Choose the types of both partners.', thAll: 'Every pregnancy', inN: (a, b) => `${a} in ${b}`, thSevere: (x) => `Severe thalassaemia: ${x === 'Every pregnancy' ? 'every pregnancy' : x}`, thNone: 'No risk of the three severe diseases from the types entered', thPart: 'The severe risk cannot be worked out yet', thWait: (x) => `Depends on a type that is not known: ${x}.`, thSum: 'Severe thalassaemia risk for each pregnancy',
    thNotes: ['Severe means Hb Bart’s hydrops, homozygous β-thalassaemia or β-thal/Hb E, the three diseases that the Thai programme aims to prevent.', 'Normal haemoglobin typing does not exclude α-thal 1. Choose “Normal” for alpha only when testing has excluded it.', 'Rare types are not included. Confirm by DNA testing and genetic counselling before any decision.'],
    fam: 'Family assessment', famStage: 'Family life cycle', famApgar: 'Family APGAR', famBy: 'answered by', famWho: 'Answered by', stages: ['Couple without children', 'Childbearing family', 'Family with preschool children', 'Family with school-age children', 'Family with teenagers', 'Launching family', 'Middle-aged parents', 'Ageing family'], stageOf: ['no children yet', 'oldest under 2½ years', 'oldest 2½ to 5', 'oldest 6 to 12', 'oldest 13 to 19', 'first to last child leaving home', 'children gone, until retirement', 'from retirement'], stageTry: (x) => `Use suggestion: ${x}`, stageAsk: 'The oldest child is 20 or older: ask who still lives at home.',
    apHow: 'Ask with the questionnaire wording your clinic uses. The words below only say what each part is about.', apItems: [['Adaptation', 'help from the family when in trouble'], ['Partnership', 'talking things over and sharing problems'], ['Growth', 'support for new activities and directions'], ['Affection', 'showing affection and responding to feelings'], ['Resolve', 'sharing time together']], apOpt: { 2: 'Almost always', 1: 'Some of the time', 0: 'Hardly ever' }, apBand: { good: 'good function', mod: 'moderate dysfunction', sev: 'severe dysfunction' }, apLeft: (n) => (n === 5 ? 'Not scored' : `${n} still to answer`), apNote: 'It shows how satisfied one person is with the family, not a diagnosis.',
    ecoT: 'Ecomap', eco: { work: 'Work', school: 'School', kin: 'Relatives', friends: 'Friends', neigh: 'Neighbours', faith: 'Temple or religion', clinic: 'Health centre', hospital: 'Hospital', vhv: 'Village health volunteer', welfare: 'Welfare', money: 'Money or debt', leisure: 'Leisure', other: 'Other' }, ecoLink: { plain: 'Ordinary', strong: 'Strong', weak: 'Weak', stress: 'Stressful' }, ecoFlows: { none: 'No arrow', in: 'To the family', out: 'From the family', both: 'Both ways' }, ecoArrow: 'Arrow: which way support or energy flows', ecoAdd: 'Add', ecoFull: (n) => `Up to ${n} circles.`, ecoOn: 'Edit', ecoName: 'Name', ecoBond: 'Link', ecoFlow: 'Support flows', ecoWith: 'Linked to', ecoAll: 'The whole household', ecoAlone: 'Only the patient is in the centre. Circle the household to show who lives together.', ecoNote: 'Kept in the same file as the genogram. It shows names, so there is no shareable version.',
    mInsert: 'Insert', mReview: 'Review', quickBar: 'Quick buttons', gImage: 'Image', gText: 'Text', gPerson: 'Person', gRel: 'Relationship', gEditing: 'Editing', gWrite: 'Typing', gFamily: 'Family', gStart: 'Drawing', gCheck: 'Criteria', gZoom: 'Zoom', gShow: 'Show', bigger: 'Larger text', smaller: 'Smaller text', fold: 'Fold the toolbar away', unfold: 'Keep the toolbar open', mFile: 'File', mHome: 'Home', mFindHl: 'Find and select', findBtn: 'Find', font: 'Font', fonts: { '': 'Standard', arial: 'Arial', times: 'Times New Roman', sarabun: 'TH Sarabun New' }, textCol: 'Text colour', sizeT: 'Text size', sizes: { s: 'Small', '': 'Standard', l: 'Large', xl: 'Extra large' }, find: 'Find a person', findPh: 'Name, number, condition, relationship', findNo: 'No one found', findN: (n) => (n === 1 ? '1 person' : `${n} people`), hl: 'Highlight', hlNote: 'On this screen only. Prints and images stay complete.', hlDx: 'People with or carrying', hlBlood: (x) => `Blood relatives of ${x}`, hlOff: 'Show everyone', hlNone: 'Add a condition or select a person first.', copy: 'Copy image', copied: 'Image copied. It includes names and notes.', copiedShare: 'Shareable image copied, without private details.', copyFail: 'This browser did not allow copying. Use Print / image instead.', note: 'Text note', sticky: 'Sticky note', huePlain: 'No colour, plain text note', noteHint: 'Tap where the note should go', noteDel: 'Delete note', noteNew: 'New note', select: 'Select several', selAll: 'Select everyone', selAdd: 'Shift+click', selHint: 'Tap people, or drag a box around them', selNoneYet: 'No one selected yet', selNote: 'Undo reverses each change for the whole group.', selDel: 'The proband cannot be deleted.', selRow: 'Several people', selectBtn: 'Select', copyBtn: 'Copy', printBtn: 'Print', groupQ: 'What you change here applies to everyone selected', forN: (n) => `For the ${n} selected`, symCol: 'Symbol colour', textBtn: 'Text', symBtn: 'Symbol', textColQ: 'For all text on the diagram', symColQ: 'For the selected person', look: 'Font, size and colour', hue: 'Colour', colors: { '': 'Black', yellow: 'Yellow', pink: 'Pink', grey: 'Grey', red: 'Red', orange: 'Orange', green: 'Green', teal: 'Teal', blue: 'Blue', purple: 'Purple' }, mEdit: 'Edit', mView: 'View', mHelp: 'Help', pickFirst: 'Select a person first', dxBtn: 'Condition', tieBtn: 'Relationship', otherDx: 'Another condition…', dxOf: 'Tap to mark or unmark', lineTo: 'Then tap the other person',
    pullTo: 'or drag to a person to link as partners', pullNo: 'Cannot be linked as partners',
    editText: 'Edit text', autoText: 'Leave empty to use the automatic text.', condName: 'Condition',
    sibBtn: 'Sibling', childBtn: 'Child', selNow: 'Selected', partnerNew: 'New partner', partnerMore: 'Partner options', keysT: 'Keyboard shortcuts', keysNote: 'Letter keys act on the selected person and wait while you type in a box.', keysOn: 'Use letter keys', keysMenu: 'Show this list',
    kinQ: 'Partner is a relative', kinIs: "The partner is this person's", kinT: { sb: 'Brother or sister', c1: '1st cousin', c2: '2nd cousin', cc: "1st cousin's child", pc: "Parent's 1st cousin", ua: 'Uncle or aunt', nn: 'Niece or nephew', other: 'Other' }, kinMine: 'Related through this person’s', kinTheirs: 'Related through the partner’s', father: 'Father', mother: 'Mother', kinDraw: 'Draw the shared ancestors', kinSib: 'Connect both to the same parents', kinSibHint: 'Both are joined to one pair of parents. If no parents are drawn yet, they are added.', kinHint: 'Shared ancestors are added to the drawing. Check that the lines match the history.', kinBad: 'These families cannot be joined this way, because their earlier generations are already drawn or a donor or adoption breaks the blood line', kinOr: 'If the relative is already on the drawing:', half: (x) => `half ${x}`, dbl: (x) => `double ${x}`, fCoef: 'Inbreeding coefficient (F) of their children', fNote: 'Estimate from the relatives drawn. Relatedness that is not drawn is not counted.',
    tpl: 'Family templates', tplBtn: 'Templates', tplHint: 'Opens in place of the current drawing. Undo brings it back.', tpls: { nuclear: ['Nuclear family', 'Two parents and their children in one home'], three: ['Three generations', 'Grandparents, parents, brother and sister, partner and children'], single: ['Single parent', 'Separated parents; the children live with their mother'], blended: ['Blended family', 'A couple with a child together and a child each from before'], grand: ['Grandparents raising a grandchild', 'The grandmother is marked as main caregiver'] },
    donate: 'Donate', donateT: 'Support this tool', donateQ: 'This tool is free to use. If it helps your practice, you can support its development by scanning this PromptPay QR code with your banking app.', donateScan: 'Scan with a Thai banking app (PromptPay / Thai QR Payment).', donateNote: 'Donations are voluntary and do not change the tool.', donateAlt: 'PromptPay QR code for donations', paintBtn: 'Copy style', paint: 'Copy symbol style', paintHint: (x) => `Click people to give them the symbol colour and conditions of ${x}. Ages at diagnosis are not copied.`, paintNo: 'This person has no symbol colour or condition to copy',
    titleBtn: 'Title', legAt: { bottom: 'Below', top: 'Above', right: 'On the right', none: 'Not printed' }, legNone: 'Without the legend, readers cannot tell what the shading means.', headT: 'Title and details', headOn: 'Print', headOff: 'Leave out', gOnPage: 'On the page',
    only: 'Show part of the family', onlyBtn: 'Show part', onlyBy: { all: 'Everyone', near1: 'Close family (first degree)', near2: 'First and second degree', side0: 'Father’s side', side1: 'Mother’s side' }, onlyNote: 'Hides the others; nothing is deleted. Prints and images show the same part and say so. Partners stay with their family.', onlyNow: (x, a, b) => `Showing: ${x} (${a} of ${b})`, onlyAll: 'Show everyone', onlyEnd: 'Showing everyone again, so that this person can be seen',
    full2: 'Full screen', fullOut: 'Leave full screen', zoom100: 'Zoom to 100%',
    inh: 'Inheritance pattern', inhBtn: 'Pattern', inhNone: 'Add a condition to someone first.', inhMany: 'This condition usually has many causes. One-gene patterns seldom apply to it.', inhCancer: 'Most cancers are not inherited, even in families with several cases. Use Criteria to decide about referral.', inhFew: 'At least two affected people are needed to compare patterns.',
    inhT: { AD: 'Autosomal dominant', AR: 'Autosomal recessive', XR: 'X-linked recessive', XD: 'X-linked dominant', MT: 'Mitochondrial (maternal)' }, inhFit: { yes: 'Can fit', less: 'Fits less well', no: 'Does not fit' },
    inhNew: 'Both parents are unaffected; would need a new mutation or a parent with the gene but no illness:', inhSrc: 'Checked against:', inhNot: { AD: 'Several affected people whose parents are both unaffected:', AR: 'Unaffected, but both parents are affected:', XR: 'Affected father and son. A father gives his son no X, and the mother is not known to be a carrier:', XD: 'Affected father and son, unaffected daughter of an affected man, or several affected people with unaffected parents:', MT: 'The father is affected and the mother is not:' },
    inhRare: { AD: 'Needs a carrier who is well:', AR: 'Needs the other, unrelated parent to be a carrier too:', XR: 'Needs a woman who is ill although she carries only one changed gene:', XD: 'Needs a carrier who is well:', MT: 'Mother and child differ: the amount of the mutation varies, or it is new:' },
    inhNotes: ['A teaching aid, not a diagnosis. Several patterns often fit a small family.', 'Many X-linked conditions lie between recessive and dominant, because women are affected to very different degrees.', 'New mutations, carriers without illness, people still too young to be ill, and another father can all make the true pattern look wrong.', 'People with unknown health are not counted as unaffected. “Can fit” does not mean likely.'],
    printNo: 'This website blocks printing. Save the PNG image and print that.', send: 'Send', sendWhat: 'What to send', sendPng: 'Picture', sendFile: 'Family file', sendPngQ: 'A picture of the drawing, for a chat or an email.', sendFileQ: 'The family itself. The other person opens it in Genogram Maker (File, Open) and can continue the drawing.', sendGo: 'Choose an app', sendSave: 'Save it, then attach', sendWait: 'Preparing …', sendGot: 'Saved. Attach the file in your chat or email app.', sendFull: 'This version holds everything entered, including names and notes. Send it only to someone who may see the record, through a channel your hospital allows.', sendNo: 'This browser cannot pass a file to another app. Save it first, then attach it there.',
    risk: 'Chance for the next child', riskBtn: 'Next child', rkPair: 'Couple', rkNew: 'an unrelated partner', rkMode: 'Inheritance pattern', rkNoPair: 'Add a partner to someone first.', rkThal: 'Thalassaemia has its own tool, which uses the blood types of both partners.',
    rkMany: 'This condition usually has many causes, so these one-gene numbers seldom apply to it.', rkCancer: 'Most cancers are not caused by one inherited gene. Use this only when a gene change has been found in the family.', rkIll: 'Does everyone with the gene become ill?', rkNotAll: 'No, or not sure', rkEvery: 'Yes, everyone',
    rkSick: 'Affected', rkGene: 'Inherits the gene', rkCar: 'Carrier, well', rkNone: 'Does not have the gene', rkSon: 'Each son: affected', rkGirl: 'Each daughter: carrier', rkGirl2: 'Each daughter: two changed copies', rkSonGene: 'Each son: inherits the gene', rkGirlGene: 'Each daughter: inherits the gene', rkGirlSick: 'Each daughter: affected',
    rkLow: 'Very low', rkAll: 'Certain', rkMost: 'over 99%', rkPct: (p) => `about ${p}%`, rkAbout: 'about', rkHow: 'Chance that each parent has the gene', rkIsSick: 'Affected', rkFreq: 'Carriers among people without a family history', rkOneIn: '1 in', rkSways: 'The result depends on this number. Enter the carrier frequency for this condition in the partner’s population.',
    rkFresh: 'This drawing does not fit unless there was a new mutation. For a child with a new mutation and healthy parents, the chance that it happens again is usually given as about 1%, because a parent can carry it in some egg or sperm cells.', rkUnfit: 'The family as drawn does not fit this pattern. Try another pattern or check who is affected.', rkBig: 'This family has too many related couples to work out here.',
    rkMt: { yes: 'All children receive the mother’s mitochondria. How ill each child becomes cannot be predicted, because the amount of the mutation varies.', line: 'The mother belongs to the affected mother’s line and may carry the mutation without illness. The chance cannot be given as a number.', no: 'Not passed on by a father. Nobody in this mother’s line is recorded as affected.', unk: 'The mother of this couple is not recorded as female, so her line cannot be followed.' },
    rkNote: 'The same chance applies to every pregnancy, whatever happened before. For teaching and preparation; confirm with genetic testing and counselling.', rkBlank: (n) => (n === 1 ? '1 person whose health is not recorded is counted as healthy.' : `${n} people whose health is not recorded are counted as healthy.`),
    rkNotes: { AR: ['Healthy relatives are taken to be old enough for the illness to have shown.'], AD: ['A parent with the gene passes it on in 1 of 2. With “No, or not sure”, a healthy relative may still have the gene.', 'Being ill can be less likely than having the gene.'], XR: ['An affected boy may have a new mutation. His mother is then not a carrier, and the true chance is lower than shown.', 'Women who carry the gene can also have symptoms.', 'If an affected woman has two changed copies, all her sons are affected.'], XD: ['Women are affected to very different degrees.'], MT: ['Some mitochondrial diseases come from ordinary genes and follow the other patterns.'] },
    time: 'Family timeline', timeBtn: 'Timeline', tmBC: (y) => `${y} BC`, tmDo: { born: 'born', couple: 'married or together', died: 'died' }, tmKind: { born: 'Births', couple: 'Couples', dx: 'Illness', died: 'Deaths' }, tmEra: 'Years', tmCE: 'CE', tmBE: 'BE', tmYear: 'Year', tmMine: 'Patient’s age', tmFoot: '~ worked out from an age, within about a year. Right column: age of the patient that year.',
    tmNote: 'Tap an event to go to the person. A year with ~ is worked out from an age and can be a year off.', tmNone: 'No years yet. Enter ages, years of life, or the year a couple married.', tmMiss: 'No year known. Add an age or years of life:', tmPriv: 'The picture and the print hold years, and names if names are shown. Do not share them as an anonymous version.',
    tourT: 'Guided tour', tourBtn: 'Tour', tourSkip: 'Skip', tourN: (a, b) => `${a} of ${b}`, tourNew: 'First time here?', tourGo: 'Take the one-minute tour',
    tour: [['Draw a family in minutes', 'This tour shows the main buttons. It changes nothing on your drawing.'], ['Start with the patient', 'The arrow marks the patient. Tap any person to change them.'], ['Add relatives with +', 'Tap a + beside the chosen person, or an add button, for parents, a partner, brothers and sisters, or children.'], ['Mark illnesses', 'Under Health, choose a condition and type the age at diagnosis.'], ['Made a mistake?', 'Undo takes back the last change. You can undo many times.'], ['Check the history', 'Here are What’s missing, referral criteria, the inheritance pattern and the family timeline.'], ['Save your work', 'Nothing is uploaded, so save to a file before you close. You can also print or send a picture.'], ['Not sure about a symbol?', 'Key explains every symbol and line. That is all you need to start.']],
    prT: 'Practice', prIntro: 'Made-up families. Nothing here changes your drawing.', prN: (a, b) => `Question ${a} of ${b}`, prScore: (n) => `${n} correct`, prAsk: { inh: 'Which inheritance pattern fits best?', crit: 'Does the patient (arrow) meet a family-history criterion in this tool?' }, prYes: 'Yes, at least one', prNo: 'No', prDx: 'the disease', prHint: 'Filled = ill. Ages are ages now, at death (d.) or at diagnosis (dx).', prMark: { right: 'Correct', near: 'Possible, but another pattern fits better', wrong: 'Not this one' }, prIs: (x) => `Best answer: ${x}`, prNext: 'Next', prEnd: 'See result', prDone: (a, b) => `${a} of ${b} correct`, prDoneNote: 'Real families are smaller and less clear than these. Use the answers to learn, not to diagnose.', prAgain: 'Start again', prSrc: 'Source:', prZoom: 'Family drawing', prBig: 'Larger', prSmall: 'Fit',
    prWhy: { hd: 'Huntington disease. Men and women are ill in every generation, and a father passed it to his son. That speaks against X-linked inheritance, and mitochondria do not come from the father. Each child of an affected person has a 1 in 2 chance of inheriting the gene. The youngest fell ill at 19: illness can start much earlier when the gene comes from the father. Guidelines advise against testing well people under 18.', thal: 'β-thalassaemia/Hb E disease. A brother and a sister are ill and both parents are well: the mother carries β-thalassaemia and the father carries Hb E. Each further child again has a 1 in 4 chance. X-linked recessive fits less well, because a girl is ill and her father is well.', midd: 'Mitochondrial diabetes and hearing loss. All children of the affected women are ill, and none of the affected man’s children. Mitochondria come only from the mother. A dominant gene is possible, but this split would then be a rare coincidence. Real families are less clear: some people with the mutation have only diabetes, or no symptoms yet.', xr: 'Haemophilia. Only males are ill, and they are related through women who are well. The affected grandfather has a healthy son, who received his Y, and two daughters who must be carriers. Autosomal recessive is possible, but then both unrelated fathers would have to be carriers too.', xld: 'X-linked hypophosphataemia. All daughters of the affected man are ill and none of his sons, because daughters receive his X and sons his Y. Affected women pass it on to sons and daughters alike, each with a 1 in 2 chance. Autosomal dominant is possible, but this split would then be a coincidence.', none: 'The grandmother was 78 at her breast cancer, and she is the only relative with it. The father was 66 when his heart disease was found; the limit for a father is under 55. Not meeting a criterion does not rule out an inherited risk.', heart: 'The father was 51 when his heart disease was found; the limit for a father is under 55. This raises the patient’s own risk, but is not a reason for genetic testing by itself. The grandmother’s breast cancer at 78 meets no criterion.', fhs: '', lynch: 'Three relatives in two generations, one ill before 50, and one is the parent of the other two. Womb cancer counts too. Familial adenomatous polyposis has to be ruled out.' }, exDx: { 'Huntington disease': 'Huntington disease', 'Diabetes and hearing loss': 'Diabetes and hearing loss', 'X-linked hypophosphataemia': 'X-linked hypophosphataemia' }, 
    log: 'Update log', logV: `Version ${LOG[0].v}`, checked: 'Sources checked:',
    crash: 'Something went wrong', crashDo: 'Your drawing is kept in this tab. Reload to continue; the last change may be missing.', reload: 'Reload', legend: 'Legend', export: 'Print / image', review: 'Criteria', guide: 'Short guide', example: 'See an example', exFind: 'Search by name, disease or person', exKind: 'Type', exAll: 'All', exType: { made: 'Made-up', history: 'Historical', myth: 'Myth', fiction: 'Fiction' }, exInh: 'Inheritance pattern, if a disease is shown', exNone: 'No example fits.', exClear: 'Show all', exCount: (n) => (n === 1 ? '1 example' : `${n} examples`), exTeach: { family: 'Family history of cancer, and when to refer', thal: 'Two carriers: a 1 in 4 chance for each child', hd: 'Illness in every generation, and earlier in the youngest', lynch: 'Bowel and womb cancer in one family: the Amsterdam II criteria', midd: 'Passed on by mothers, never by fathers', victoria: 'X-linked recessive inheritance', cleopatra: 'Marriage between relatives, over many generations', oedipus: 'Parent and child as partners', potter: 'Identical twins, and several families in one drawing', thrones: 'How relatedness adds up over generations', rudeus: 'Several partners and half-relatives' }, exAsk: 'Your drawing is not saved', exAskQ: (x) => `“${x}” will take the place of your drawing. Save your drawing to a file first?`, exSave: 'Save, then open', exGo: 'Open without saving', exPick: 'Examples', exOpen: 'Opens in place of the current drawing. Undo brings it back.', cases: { family: ['Made-up family', 'Breast and ovarian cancer over three generations, with relationships and a household'], thal: ['Thalassaemia family', 'Made-up. The mother carries β-thalassaemia, the father Hb E, and two of three children are ill'], hd: ['Huntington disease', 'Made-up. Three generations; the patient is well and has an ill brother'], lynch: ['Lynch syndrome', 'Made-up. Colorectal and endometrial cancer on the mother’s side'], midd: ['Mitochondrial diabetes and hearing loss', 'Made-up. All children of the affected women are ill, and none of the affected man’s'], victoria: ['Queen Victoria and haemophilia', 'History. X-linked inheritance: carrier mothers, affected sons in four royal families'], cleopatra: ['Cleopatra and the Ptolemies', 'History, from Ptolemy I. Brother and sister marriages and an uncle and niece. Main line only; many years are approximate'], potter: ['Harry Potter', 'Fiction, with spoilers. The Potter, Evans, Dursley and Weasley families, with twins'], oedipus: ['Oedipus', 'Greek myth. Mother and son, and their four children'], thrones: ['Daenerys Targaryen and Jon Snow', 'Fiction. Aunt and nephew, after two generations of brother and sister marriages'], rudeus: ['Mushoku Tensei: Rudeus Greyrat', 'Fiction, with spoilers. Three partners, a second cousin, and a half-aunt and nephew'] }, version: 'Version', full: 'Full record', shareable: 'Shareable',
    shareHides: 'Leaves out names, years of life, notes, text notes, residence, ethnicity, sex at birth, occupation, smoking, alcohol, caregiver, reasons and years, relationship lines, households, the family assessment and the sheet heading. Ages from 90 are shown as 90+.', shareWarn: 'This is not full anonymisation: a family can still be recognised from its shape, ages or a rare disease. Check the preview first.', fullWarn: 'Includes everything entered, such as names, abuse and conflict.', paper: 'Paper', onePage: 'One page', manyPages: (n) => `${n} pages, larger`, pageOf: (a, b, r, c) => `Page ${a} of ${b} (row ${r}, column ${c})`, preview: 'Preview',
    carrierOf: 'carrier:', carrierK: 'Lines = carrier', affectedK: 'Solid = affected', presymK: 'Upright line = gene found, no symptoms yet', common: 'Common conditions', birthSex: 'Sex assigned at birth, if different', AMAB: 'Male (AMAB)', AFAB: 'Female (AFAB)', UAAB: 'Unassigned (UAAB)', noKids: 'No children', reason: 'Reason', reasonPh: 'e.g. vasectomy',
    lived: 'Years of life', livedPh: 'e.g. 1819–1901', social: 'Social history', smoke: 'Smoking', drink: 'Alcohol', never: 'Never', ex: 'Ex-smoker', now: 'Smoker', no: 'None', yes: 'Drinks', harm: 'Harmful use', notRec: 'Not recorded', job: 'Occupation', carer: 'Main caregiver', year: 'Year married or together', endYear: 'Year separated or divorced', m_: 'm.', sep_: 'sep.', div_: 'div.',
    art: 'Assisted conception', egg: 'Egg donor', sperm: 'Sperm donor', gest: 'Gestational carrier', artHint: { egg: 'Tap the egg donor, if already drawn', sperm: 'Tap the sperm donor, if already drawn', gest: 'Tap the gestational carrier, if already drawn' }, newPerson: 'Add a new person', artBad: 'This person cannot have that role for this child', donorK: 'Egg or sperm donor', gestK: 'Gestational carrier', childK1: 'No children (by choice or not known)', childK2: 'Infertility',
    position: 'Position', posHint: 'Drag the selected person sideways, or use the buttons.', nudgeL: 'Move left', nudgeR: 'Move right', tidy: 'Automatic layout', harmer: 'Swap direction', between: 'Relationship', partners: 'Partners', why: 'Reason for this pedigree',
    dx: { dm: 'Diabetes', htn: 'Hypertension', chd: 'Coronary heart disease', stroke: 'Stroke', lipid: 'High cholesterol', thal: 'Thalassaemia', haem: 'Haemophilia', asthma: 'Asthma', breast: 'Breast cancer', ovary: 'Ovarian cancer', bowel: 'Colorectal cancer', endo: 'Endometrial cancer', lynchx: 'Small bowel, ureter or renal pelvis cancer' },
    rTitle: 'Family history criteria', rIntro: 'Published criteria that this family history meets. A prompt to review the history, not a diagnosis.', rNone: 'None of the criteria below are met by what has been recorded. This does not mean the risk is low.', rAsk: 'Add the age at diagnosis to check fully:', rChecked: 'What is checked', rLimits: 'Only conditions chosen from the common list are checked, for blood relatives of the proband. Not checked: cancer in both breasts (FHS-7 question 2), ancestry, gene results.',
    rule: { fhs: 'Hereditary breast cancer (FHS-7)', lynch: 'Lynch syndrome (Amsterdam II)', heart: 'Early heart disease in the family' },
    ruleDo: { fhs: 'One positive answer is enough to consider referral for genetic risk assessment. Tested in women in primary care in Brazil.', lynch: 'Three or more relatives with a Lynch-related cancer, one a first-degree relative of the other two, over two generations, one diagnosed before 50. Exclude familial adenomatous polyposis and confirm by pathology. Consider genetics referral.', heart: 'First-degree relative affected before 55 (male) or 65 (female). A risk-enhancing factor when estimating cardiovascular risk. Only coronary heart disease is checked.' },
    fhsQ: { 1: 'First-degree relative with breast or ovarian cancer', 3: 'Man with breast cancer', 4: 'Woman with both breast and ovarian cancer', 5: 'Woman with breast cancer before 50', 6: 'Two or more relatives with breast or ovarian cancer', 7: 'Two or more relatives with breast or colorectal cancer' },
    steps: [['Start', 'Enter the family size in New. Parents and grandparents are drawn for you.'], ['Add people', 'Tap a person, then a + beside them, or choose a relative (toolbar on a computer, Family tab on a phone). Type the age straight away.'], ['Partner is a relative', 'Open the arrow under Partner on the toolbar (Family tab on a phone) and choose how. The shared ancestors are drawn, and the inbreeding coefficient (F) is estimated.'], ['Quick entry', 'Press / or Quick entry and type a line such as: mother 61 breast 48. Check the reading, then press Enter.'], ['Record illness', 'Choose a condition (Condition on the toolbar, Health tab on a phone), then type the age at diagnosis in Health. Next person moves on.'], ['Link two people already drawn', 'Tap one person, then drag the + beside them onto the other. They become partners, with a double line if they are related.'], ['Edit text on the drawing', 'Click a number, name, age, diagnosis or note and type. On a phone, tap the person first, then the text.'], ['Edit a line', 'Tap a partner line, a relationship line or the edge of a household.'], ['Move someone', 'Tap a person, then drag them sideways. Use two fingers to zoom.'], ['Work with several people', 'Press Select several, then tap people or drag a box. On a computer, Shift+click also works.'], ['Add a text note', 'Press Text note, tap a place and type. Drag the note to move it. Shareable leaves it out.'], ['Check the history', 'Missing lists ages and health still to ask about, and lets you record “asked, none” or “unknown”. Summary writes the history as text to copy.'], ['Right-click', 'Right-click a person, a line or an empty place for the usual actions. On a phone, press and hold.'], ['Thalassaemia couple', 'In Review, enter the types of both partners to see the chance of severe disease for each pregnancy.'], ['Family medicine', 'Review also has the family life cycle, the family APGAR and the ecomap.'], ['Page setup', 'The Layout tab sets the paper and margins and shows where the pages end. On a phone, use Print / image.'], ['Keep it', 'Press Save to keep a file. Use Print / image to share, and choose Shareable to hide private details.']],
  },
  th: {
    title: 'Genogram Maker', newF: 'สร้างใหม่', open: 'เปิด', save: 'บันทึก', image: 'รูปภาพ', print: 'พิมพ์', details: 'รายละเอียด', key: 'สัญลักษณ์', undo: 'เลิกทำ', redo: 'ทำซ้ำ',
    toLight: 'โหมดสว่าง', toDark: 'โหมดมืด', zoomIn: 'ขยาย', zoomOut: 'ย่อ', fit: 'พอดีหน้าจอ', shut: 'ปิด', canvas: 'แผนผังพงศาวลี',
    hint: 'แตะที่บุคคลเพื่อเพิ่มญาติหรือข้อมูล', people: (n) => `${n} คน`, notSaved: 'ยังไม่บันทึก', allSaved: 'บันทึกลงไฟล์แล้ว', saveNew: 'บันทึก (ยังไม่ได้บันทึก)', map: 'ภาพรวม: แตะเพื่อเลื่อนไปตำแหน่งนั้น', moreDx: 'โรคอื่น ๆ', dxTip: 'กด โรค บนแถบเครื่องมือเพื่อเลือกโรค', dxOff: 'นำเครื่องหมายออก', lossT: 'การตั้งครรภ์หรือการสูญเสียครรภ์', menuDraw: 'แผนผัง', entry: 'พิมพ์เร็ว', entryPh: 'แม่ 61 มะเร็งเต้านม 48', entryAdd: 'เพิ่ม', entryNew: 'เพิ่มใหม่', entryFill: 'กรอกให้', entryHelp: 'ญาติของผู้ป่วย อายุ แล้วตามด้วยโรคและอายุที่วินิจฉัย ใช้ได้อีก: เสียชีวิต 72, ไม่เป็นเบาหวาน, แข็งแรงดี, พาหะ, ชื่อ สมศรี, ลูกชายของพี่สาว, III-1 (คนบนแผนผัง) คั่นแต่ละคนด้วย ;', entryErr: { start: (w) => `เริ่มด้วยญาติ เช่น แม่ พี่ชาย หรือ ป้าฝ่ายแม่${w ? ` ไม่เข้าใจ: ${w}` : ''}`, side: (w) => `${w}: ฝ่ายแม่หรือฝ่ายพ่อ`, word: (w) => `ไม่เข้าใจ: ${w}`, full: 'หนึ่งแผนผังใส่ได้ไม่เกิน 8 โรค' }, entryOwn: 'โรคใหม่', entryLeft: (x) => `ไม่ได้บันทึก: ${x}`, entryLate: 'อายุที่วินิจฉัยมากกว่าอายุ โปรดตรวจสอบ', entryWas: (a, b) => `เปลี่ยน ${a} เป็น ${b}`, entryDone: (x) => `เพิ่มแล้ว: ${x}`, linkHint: 'แตะคู่ของ', cancel: 'ยกเลิก',
    health: 'สุขภาพ', sWell: 'ไม่มีโรคที่ทราบ', sUnk: 'ไม่ทราบสุขภาพ', wellShort: 'ไม่มีโรค', unkShort: 'ไม่ทราบสุขภาพ', noShort: 'ไม่เป็น', negQ: 'ถามแล้ว ไม่เป็น', anyCancer: 'มะเร็งทุกชนิด',
    askNone: 'ถามแล้ว ไม่มีในครอบครัว', askUnk: 'ไม่ทราบ', askNo: 'ไม่มี', askDk: 'ไม่ทราบ', askNot: 'ยังไม่ได้ถาม', askYes: 'บันทึกแล้ว',
    sum: 'สรุป', sumT: 'สรุปเป็นข้อความ', sumNote: 'ไม่รวมชื่อ ที่อยู่ เส้นความสัมพันธ์ และครัวเรือน ตรวจข้อความก่อนวางลงเวชระเบียน และแก้ไขที่นี่ได้', sumNotes: 'รวมหมายเหตุ (อาจมีชื่อบุคคล)', sumCopy: 'คัดลอกข้อความ', sumCopied: 'คัดลอกข้อความแล้ว', sumLang: 'ภาษาของข้อความ',
    sHead: 'ประวัติครอบครัว', sPatient: 'ผู้ป่วย', sAnd: 'กับ', sAt: (x) => ` วินิจฉัยเมื่ออายุ ${x}`, sNoOnset: ' (ไม่ได้บันทึกอายุที่วินิจฉัย)', sUnkOnset: ' (ไม่ทราบอายุที่วินิจฉัย)', sDied: (x) => `เสียชีวิตเมื่ออายุ ${x}`, sDiedNo: 'เสียชีวิต ไม่ได้บันทึกอายุ', sDiedUnk: 'เสียชีวิต ไม่ทราบอายุ', sCar: (x) => `พาหะ${x}`, sNot: (l) => `ไม่เป็น${l.join(', ไม่เป็น')}`, sNoRec: 'ไม่ได้บันทึกสุขภาพ', sMet: 'เข้าเกณฑ์ (ใช้เตือนให้ทบทวน ไม่ใช่การวินิจฉัย)',
    miss: 'ข้อมูลที่ขาด', missT: 'ข้อมูลที่ยังขาด', missNote: 'กรอกที่นี่ได้เลย หรือแตะบุคคลเพื่อไปยังบุคคลนั้น หากครอบครัวไม่ทราบอายุ ให้พิมพ์ ?', missNone: 'ญาติสายเลือดใกล้ชิดที่วาดไว้มีข้อมูลครบแล้ว', missCause: 'สาเหตุการเสียชีวิต', missSide: (x) => `${x}: ยังไม่มีข้อมูล`, missSideUnk: 'ไม่ทราบประวัติ', missAsk: 'คำถามเกี่ยวกับทั้งครอบครัว', missAskNote: '“ไม่มี” หมายถึงถามแล้วและไม่มีญาติสายเลือดเป็นโรคนี้ โรคที่อยู่บนแผนผังแล้วจะแสดงว่าบันทึกแล้ว', missGo: 'ดูข้อมูลที่ยังขาด', mHist: 'ประวัติ',
    keep: 'กู้คืนงานที่ยังไม่บันทึก', keepOn: 'เก็บสำเนางานที่ยังไม่บันทึกไว้ในเครื่องนี้', keepNote: 'หากเบราว์เซอร์ปิดโดยไม่ตั้งใจ แอปจะเสนอให้เปิดแผนผังเดิมในครั้งถัดไปบนเครื่องนี้ สำเนามีทุกอย่างที่กรอก รวมถึงชื่อ', keepWarn: 'ผู้ที่ใช้เบราว์เซอร์นี้อาจเปิดดูได้ ไม่ควรเปิดใช้บนคอมพิวเตอร์ที่ใช้ร่วมกัน', keepEnd: 'สำเนาจะถูกลบเมื่อบันทึกแผนผังลงไฟล์ เมื่อปิดตัวเลือกนี้ หรือเมื่อเปิดแอปอีกครั้งหลังครบ 7 วัน', keepFound: 'พบแผนผังที่ยังไม่บันทึกในเครื่องนี้', keepOpen: 'เปิด', keepDel: 'ลบ', keepGot: 'เปิดแผนผังที่ยังไม่บันทึกแล้ว โปรดบันทึกลงไฟล์', privacyKeep: 'ไม่มีการอัปโหลดข้อมูล มีสำเนางานที่ยังไม่บันทึกเก็บไว้ในเครื่องนี้ เพราะเปิดใช้ “กู้คืนงานที่ยังไม่บันทึก”',
    entryWho: (w) => `${w}: ลูกของใคร`, entryWhich: (w) => `${w}: คนไหน`, entryBorn: 'บุคคลนี้บันทึกเป็นการตั้งครรภ์หรือการสูญเสียครรภ์', entryMean: 'หมายถึง', entryOf: (x) => `ลูกของ ${x}`, entryClash: (x) => `บันทึกไว้แล้วและคงไว้: ${x}`,
    addRel: 'เพิ่มญาติ', parents: 'พ่อแม่', partner: 'คู่', brother: 'พี่/น้องชาย', sister: 'พี่/น้องสาว', son: 'ลูกชาย', daughter: 'ลูกสาว', twin: 'แฝด', pregnancy: 'ตั้งครรภ์',
    childWith: 'ลูกกับ', sex: 'เพศ', M: 'ชาย', F: 'หญิง', U: 'ไม่ทราบ', status: 'สถานะ',
    alive: 'มีชีวิต', dead: 'เสียชีวิต', preg: 'ตั้งครรภ์', sb: 'ตายคลอด', sab: 'แท้งเอง', top: 'ยุติการตั้งครรภ์', ect: 'ท้องนอกมดลูก',
    age: 'อายุ', ageDead: 'อายุที่เสียชีวิต', ageGest: 'อายุครรภ์', agePh: '45, 3 เดือน', gestPh: '12 สัปดาห์', name: 'อักษรย่อหรือชื่อต้น', eth: 'เชื้อชาติ', place: 'ที่อยู่ (จังหวัด)', reviewed: 'ตรวจสอบเวชระเบียนแล้ว', reviewedK: 'มีบันทึกการประเมิน ตรวจสอบเวชระเบียนแล้ว', degree: 'ความเกี่ยวข้อง', degreePh: 'เช่น 2nd cousins',
    conditions: 'เป็นโรค', addCond: 'เพิ่มโรค', addCondPh: 'เช่น มะเร็งเต้านม', onset: 'อายุที่วินิจฉัย', add: 'เพิ่ม', maxCond: 'ไม่เกิน 8 โรคต่อหนึ่งแผนผัง', removeCond: 'ลบโรคนี้ออกจากแผนผัง',
    gene: 'สถานะยีน', none: 'ไม่มี', carrier: 'พาหะ', presym: 'มียีน ยังไม่มีอาการ', notes: 'หมายเหตุ', notesPh: 'สาเหตุการเสียชีวิต ผลตรวจ',
    more: 'เพิ่มเติม', role: 'บทบาท', proband: 'Proband', makeProband: 'ตั้งเป็น proband', consultand: 'ผู้ขอคำปรึกษา', adopted: 'บุตรบุญธรรม', in: 'รับเข้ามา', out: 'ยกให้ผู้อื่น', count: 'จำนวนคนในสัญลักษณ์นี้', many: 'ไม่ทราบจำนวน (n)', manyK: 'หลายคน ไม่ทราบจำนวน', carrierKey: 'พาหะ: หนึ่งลายเส้นต่อหนึ่งโรค',
    order: 'ลำดับการเกิด', orderQ: 'อายุที่กรอกจะช่วยเรียงพี่น้องที่ยังมีชีวิตให้ด้วย', earlier: 'เลื่อนซ้าย', later: 'เลื่อนขวา', zyg: 'ชนิดแฝด', mz: 'แฝดเหมือน', dz: 'แฝดต่างไข่',
    withP: 'คู่', pStatus: 'สถานะคู่', together: 'แต่งงาน', cohab: 'อยู่กินด้วยกัน', sep: 'แยกกันอยู่', div: 'หย่า', ties: 'ความสัมพันธ์กับบุคคลอื่น', tieHint: { any: 'แตะคนที่มีความสัมพันธ์นี้กับ', abuse: 'แตะผู้ที่ถูกกระทำโดย' }, close: 'ใกล้ชิด', fused: 'ใกล้ชิดมาก', distant: 'ห่างเหิน', conflict: 'ขัดแย้ง', closeConflict: 'ใกล้ชิดแต่ขัดแย้ง', cutoff: 'ตัดขาด', abuse: 'ทำร้าย', abuseBy: 'คนนี้เป็นผู้ทำร้าย', by: 'โดย', tieDel: 'ลบความสัมพันธ์', household: 'ครัวเรือน', homes: 'อาศัยอยู่ใน', newHome: 'เพิ่มครัวเรือน', homeHint: 'วาดวงรอบคนที่อยู่บ้านเดียวกัน หรือแตะทีละคน', homeName: 'ชื่อครัวเรือน', homeN: (n) => `บ้าน ${n}`, chosen: (n) => `เลือก ${n} คน`, homeK: 'คนที่อยู่บ้านเดียวกัน', consang: 'แต่งงานในเครือญาติ', childless: 'ไม่มีบุตร', choice: 'โดยตั้งใจ', infertile: 'มีบุตรยาก', linkP: 'เชื่อมกับคนที่อยู่ในแผนผังแล้ว',
    clear: 'ล้างข้อมูล', del: 'ลบ', delMore: (n) => `ลบ (${n} คน)`, removed: (n) => `ลบแล้ว ${n} คน`, linkBad: 'เชื่อมสองคนนี้เป็นคู่กันไม่ได้',
    quick: 'สร้างพงศาวลีใหม่', quickSub: 'ใส่จำนวนคนในครอบครัว แก้ไขภายหลังได้ทั้งหมด', patient: 'ผู้ป่วย (proband)', brothers: 'พี่/น้องชาย', sisters: 'พี่/น้องสาว', sons: 'ลูกชาย', daughters: 'ลูกสาว',
    gp: 'รวมปู่ย่าตายาย', pUncles: 'พี่/น้องชายของพ่อ', pAunts: 'พี่/น้องสาวของพ่อ', mUncles: 'พี่/น้องชายของแม่', mAunts: 'พี่/น้องสาวของแม่', create: 'วาดพงศาวลี', replace: 'แผนผังปัจจุบันจะถูกแทนที่ กดเลิกทำได้',
    dTitle: 'ครอบครัวหรือเลขอ้างอิง', dInf: 'ผู้ให้ประวัติ', dRec: 'ผู้บันทึก', dDate: 'วันที่', dHint: 'แสดงในเอกสารที่พิมพ์และรูปภาพ', showNames: 'แสดงชื่อ', showRel: 'แสดงความสัมพันธ์กับ proband', moreRel: 'ญาติอื่น', side0: 'ฝ่ายพ่อ', side1: 'ฝ่ายแม่', sideWord: ['ฝ่ายพ่อ', 'ฝ่ายแม่'], gparents: 'ปู่ย่า/ตายาย', uncle: 'ลุง/อา/น้าชาย', aunt: 'ป้า/อา/น้าหญิง', halfB: 'พี่/น้องชายต่างพ่อแม่', halfS: 'พี่/น้องสาวต่างพ่อแม่', done: 'เสร็จ',
    bad: 'ไฟล์นี้ไม่ใช่พงศาวลีที่บันทึกจากเครื่องมือนี้', opened: 'เปิดพงศาวลีแล้ว', saved: 'บันทึกไฟล์แล้ว', imgFail: 'สร้างรูปภาพไม่สำเร็จ ให้ใช้การพิมพ์แทน', png: 'รูปภาพ PNG', svg: 'SVG (แก้ไขได้)',
    privacy: 'ไม่มีการส่งข้อมูลออก แผนผังอยู่ในแท็บนี้จนกว่าจะปิด ให้บันทึกไฟล์หากต้องการเก็บไว้',
    disc: 'เครื่องมือช่วยวาดสำหรับบุคลากรทางการแพทย์ ตรวจสอบกับประวัติก่อนนำไปใช้',
    keySource: 'สัญลักษณ์ตามมาตรฐาน NSGC (2022 แก้ไข 2025) เส้นความสัมพันธ์และครัวเรือนเป็นสัญลักษณ์ genogram อ้างอิง:', couple: 'คู่', consL: 'แต่งงานในเครือญาติ', twinsMz: 'แฝดเหมือน', twinsDz: 'แฝดต่างไข่', unkTwin: 'แฝด ไม่ทราบชนิด', affected: 'เป็นโรค', several: 'หลายคน', probandK: 'Proband (P): ผู้ป่วยคนแรกที่มารับการรักษา', consK: 'ผู้ขอคำปรึกษา (consultand): มีลูกศรอย่างเดียว', adoptK: 'บุตรบุญธรรม (เส้นประ = รับเข้ามา)', numK: 'เลขโรมัน = รุ่น, ตัวเลข = บุคคล',
    kinPair: (k, a, b) => (k === '0,1' ? `${{ M: 'พ่อ', F: 'แม่' }[a] || 'พ่อ/แม่'}กับ${{ M: 'ลูกชาย', F: 'ลูกสาว' }[b] || 'ลูก'}` : `${{ M: 'ลุง/น้า/อา', F: 'ป้า/น้า/อา' }[a] || 'ลุงป้าน้าอา'}กับ${{ M: 'หลานชาย', F: 'หลานสาว' }[b] || 'หลาน'}`),
    kin: { '0,1': 'พ่อ/แม่กับลูก', '1,1': 'พี่น้อง', '1,2': 'ลุงป้าน้าอากับหลาน', '2,2': 'ลูกพี่ลูกน้อง', '2,3': '1st cousins once removed', '3,3': '2nd cousins', '3,4': '2nd cousins once removed', '4,4': '3rd cousins' }, related: 'เป็นญาติกัน',
    dxAt: 'วินิจฉัย', yr: 'ปี', dAt: 'เสียชีวิต',
    tabs: { fam: 'ครอบครัว', health: 'สุขภาพ', more: 'อื่น ๆ' }, menu: 'เมนู', next: 'ถัดไป', nextP: 'คนถัดไป', prevP: 'คนก่อนหน้า', added: 'เพิ่มแล้ว', plus: { parents: 'เพิ่มพ่อแม่', partner: 'เพิ่มคู่', sib: 'เพิ่มพี่น้อง', child: 'เพิ่มลูก' }, shortDx: 'ใช้ชื่อโรคแบบย่อในแผนผัง (เช่น DM 50)', dxK: 'ได้รับการวินิจฉัย (ตัวเลข = อายุที่วินิจฉัย)',
    mLayout: 'เค้าโครง', gPaper: 'กระดาษ', gPages: 'หน้า', papers: { a4: 'A4', a3: 'A3', letter: 'Letter' }, orient: 'แนวกระดาษ', land: 'แนวนอน', port: 'แนวตั้ง', margin: 'ขอบกระดาษ', margins: { narrow: 'แคบ', normal: 'ปกติ', wide: 'กว้าง' }, manyBtn: 'หลายหน้า', pageSet: 'ตั้งค่าหน้ากระดาษ', pageN: (a, b) => (b > 1 ? `หน้า ${a} จาก ${b}` : 'หน้ากระดาษ'), pageInfo: (n, pt) => `${n} หน้า ตัวอักษรมาตรฐานพิมพ์ขนาดประมาณ ${pt} pt`, pageSmall: 'อ่านยาก ใช้กระดาษใหญ่ขึ้นหรือพิมพ์หลายหน้า', pageFits: 'ทั้งหมดอยู่ในหน้าเดียวแล้ว',
    back: 'กลับ', editLine: 'แก้ไขเส้นนี้', source: 'ที่มา', gGene: 'พันธุศาสตร์', gFamMed: 'เวชศาสตร์ครอบครัว',
    thal: 'คู่เสี่ยงธาลัสซีเมีย', thType: 'ชนิดธาลัสซีเมีย', thGene: { thA: 'แอลฟาโกลบิน', thB: 'บีตาโกลบินและฮีโมโกลบินอี' }, thNo: 'ไม่ทราบ', thA: { n: 'ปกติ', a2: 'พาหะ α-thal 2', cs: 'พาหะ Hb Constant Spring', a1: 'พาหะ α-thal 1', a22: 'Homozygous α-thal 2', a2cs: 'α-thal 2 / Hb CS', cscs: 'Homozygous Hb CS', hbh: 'โรค Hb H', hbhcs: 'โรค Hb H-CS' }, thB: { n: 'ปกติ', b: 'พาหะ β-thal', e: 'พาหะ Hb E', ee: 'Homozygous Hb E', be: 'โรค β-thal/Hb E', bb: 'Homozygous β-thal' },
    thOut: { barts: ["Hb Bart's hydrops fetalis", 'รุนแรง: homozygous α-thal 1'], hbh: ['โรค Hb H', 'ไม่ใช่หนึ่งในสามโรครุนแรงตามโครงการของไทย'], hbhcs: ['โรค Hb H-CS', 'ไม่ใช่หนึ่งในสามโรครุนแรงตามโครงการของไทย'], bb: ['Homozygous β-thalassaemia', 'รุนแรง ขึ้นกับชนิดการกลายพันธุ์'], be: ['โรค β-thal/Hb E', 'เล็กน้อยถึงรุนแรง ขึ้นกับชนิดการกลายพันธุ์'], ee: ['Homozygous Hb E', 'มักไม่มีอาการ'] },
    thPair: 'เพิ่มคู่ก่อน เพราะต้องใช้ข้อมูลของพ่อและแม่', thCouple: 'คู่', thEach: 'โอกาสในการตั้งครรภ์แต่ละครั้ง', thFill: 'เลือกชนิดของทั้งสองคน', thAll: 'ทุกการตั้งครรภ์', inN: (a, b) => `${a} ใน ${b}`, thSevere: (x) => `ธาลัสซีเมียชนิดรุนแรง: ${x}`, thNone: 'ไม่เสี่ยงต่อสามโรครุนแรงจากชนิดที่กรอก', thPart: 'ยังคำนวณความเสี่ยงโรครุนแรงไม่ได้', thWait: (x) => `ขึ้นกับชนิดที่ยังไม่ทราบ: ${x}`, thSum: 'ความเสี่ยงธาลัสซีเมียชนิดรุนแรงในการตั้งครรภ์แต่ละครั้ง',
    thNotes: ['รุนแรง หมายถึง Hb Bart’s hydrops, homozygous β-thalassaemia และ β-thal/Hb E ซึ่งเป็นสามโรคที่โครงการของไทยมุ่งป้องกัน', 'ผลตรวจชนิดฮีโมโกลบินปกติไม่ได้ตัด α-thal 1 ออก เลือก “ปกติ” ของแอลฟาเมื่อตรวจยืนยันแล้วเท่านั้น', 'ไม่รวมชนิดที่พบน้อย ยืนยันด้วยการตรวจดีเอ็นเอและให้คำปรึกษาทางพันธุศาสตร์ก่อนตัดสินใจ'],
    fam: 'ประเมินครอบครัว', famStage: 'วงจรชีวิตครอบครัว', famApgar: 'Family APGAR', famBy: 'ผู้ตอบ', famWho: 'ผู้ตอบ', stages: ['คู่สมรสยังไม่มีบุตร', 'ครอบครัวที่มีบุตรเล็ก', 'ครอบครัวที่มีบุตรวัยก่อนเรียน', 'ครอบครัวที่มีบุตรวัยเรียน', 'ครอบครัวที่มีบุตรวัยรุ่น', 'ครอบครัวที่บุตรเริ่มแยกออกไป', 'พ่อแม่วัยกลางคน', 'ครอบครัววัยสูงอายุ'], stageOf: ['ยังไม่มีบุตร', 'บุตรคนโตอายุต่ำกว่า 2½ ปี', 'บุตรคนโต 2½ ถึง 5 ปี', 'บุตรคนโต 6 ถึง 12 ปี', 'บุตรคนโต 13 ถึง 19 ปี', 'บุตรคนแรกจนถึงคนสุดท้ายออกจากบ้าน', 'บุตรออกไปหมดจนถึงเกษียณ', 'ตั้งแต่เกษียณ'], stageTry: (x) => `ใช้คำแนะนำ: ${x}`, stageAsk: 'บุตรคนโตอายุ 20 ปีขึ้นไป ให้ถามว่าใครยังอยู่ที่บ้าน',
    apHow: 'ถามด้วยถ้อยคำในแบบสอบถามที่คลินิกใช้ ข้อความด้านล่างบอกเพียงว่าแต่ละข้อเกี่ยวกับอะไร', apItems: [['Adaptation', 'ความช่วยเหลือจากครอบครัวเมื่อมีปัญหา'], ['Partnership', 'การพูดคุยและร่วมแก้ปัญหา'], ['Growth', 'การสนับสนุนให้ทำสิ่งใหม่'], ['Affection', 'การแสดงความรักและตอบสนองความรู้สึก'], ['Resolve', 'การใช้เวลาร่วมกัน']], apOpt: { 2: 'เกือบทุกครั้ง', 1: 'บางครั้ง', 0: 'แทบไม่เคย' }, apBand: { good: 'ทำหน้าที่ได้ดี', mod: 'บกพร่องปานกลาง', sev: 'บกพร่องรุนแรง' }, apLeft: (n) => (n === 5 ? 'ยังไม่ได้ให้คะแนน' : `เหลืออีก ${n} ข้อ`), apNote: 'แสดงความพึงพอใจของคนหนึ่งคนต่อครอบครัว ไม่ใช่การวินิจฉัย',
    ecoT: 'แผนผังนิเวศ (Ecomap)', eco: { work: 'ที่ทำงาน', school: 'โรงเรียน', kin: 'ญาติ', friends: 'เพื่อน', neigh: 'เพื่อนบ้าน', faith: 'วัดหรือศาสนา', clinic: 'รพ.สต. / ศูนย์สุขภาพ', hospital: 'โรงพยาบาล', vhv: 'อสม.', welfare: 'สวัสดิการ', money: 'การเงินหรือหนี้สิน', leisure: 'งานอดิเรก', other: 'อื่น ๆ' }, ecoLink: { plain: 'ทั่วไป', strong: 'แน่นแฟ้น', weak: 'ห่างเหิน', stress: 'ตึงเครียด' }, ecoFlows: { none: 'ไม่มีลูกศร', in: 'สู่ครอบครัว', out: 'จากครอบครัว', both: 'สองทาง' }, ecoArrow: 'ลูกศร: ทิศทางของการช่วยเหลือหรือพลังงาน', ecoAdd: 'เพิ่ม', ecoFull: (n) => `ได้ไม่เกิน ${n} วง`, ecoOn: 'แก้ไข', ecoName: 'ชื่อ', ecoBond: 'ความสัมพันธ์', ecoFlow: 'ทิศทางการช่วยเหลือ', ecoWith: 'เชื่อมกับ', ecoAll: 'ทั้งครัวเรือน', ecoAlone: 'ตรงกลางมีเพียงผู้ป่วย วงครัวเรือนเพื่อแสดงว่าใครอยู่ด้วยกัน', ecoNote: 'บันทึกในไฟล์เดียวกับแผนผังครอบครัว มีชื่อแสดงอยู่ จึงไม่มีฉบับสำหรับแบ่งปัน',
    mInsert: 'แทรก', mReview: 'ตรวจทาน', quickBar: 'ปุ่มด่วน', gImage: 'รูปภาพ', gText: 'ข้อความ', gPerson: 'บุคคล', gRel: 'ความสัมพันธ์', gEditing: 'แก้ไข', gWrite: 'พิมพ์', gFamily: 'ครอบครัว', gStart: 'แผนผัง', gCheck: 'เกณฑ์', gZoom: 'ย่อ/ขยาย', gShow: 'แสดง', bigger: 'ข้อความใหญ่ขึ้น', smaller: 'ข้อความเล็กลง', fold: 'พับแถบเครื่องมือ', unfold: 'เปิดแถบเครื่องมือค้างไว้', mFile: 'ไฟล์', mHome: 'หน้าแรก', mFindHl: 'ค้นหาและเลือก', findBtn: 'ค้นหา', font: 'แบบอักษร', fonts: { '': 'มาตรฐาน', arial: 'Arial', times: 'Times New Roman', sarabun: 'TH Sarabun New' }, textCol: 'สีข้อความ', sizeT: 'ขนาดตัวอักษร', sizes: { s: 'เล็ก', '': 'มาตรฐาน', l: 'ใหญ่', xl: 'ใหญ่มาก' }, find: 'ค้นหาบุคคล', findPh: 'ชื่อ หมายเลข โรค ความสัมพันธ์', findNo: 'ไม่พบ', findN: (n) => `${n} คน`, hl: 'เน้น', hlNote: 'เฉพาะบนหน้าจอ ภาพและงานพิมพ์ยังครบทุกคน', hlDx: 'ผู้ที่เป็นโรคหรือเป็นพาหะ', hlBlood: (x) => `ญาติทางสายเลือดของ ${x}`, hlOff: 'แสดงทุกคน', hlNone: 'เพิ่มโรคหรือเลือกบุคคลก่อน', copy: 'คัดลอกภาพ', copied: 'คัดลอกภาพแล้ว มีชื่อและหมายเหตุอยู่ด้วย', copiedShare: 'คัดลอกภาพสำหรับแบ่งปันแล้ว ไม่มีข้อมูลส่วนตัว', copyFail: 'เบราว์เซอร์นี้ไม่อนุญาตให้คัดลอก ใช้ พิมพ์ / รูปภาพ แทน', note: 'ข้อความอิสระ', sticky: 'กระดาษโน้ต', huePlain: 'ไม่มีสี เป็นข้อความธรรมดา', noteHint: 'แตะตำแหน่งที่ต้องการวางข้อความ', noteDel: 'ลบข้อความ', noteNew: 'ข้อความใหม่', select: 'เลือกหลายคน', selAll: 'เลือกทุกคน', selAdd: 'Shift+คลิก', selHint: 'แตะทีละคน หรือลากกรอบล้อมรอบ', selNoneYet: 'ยังไม่ได้เลือก', selNote: 'เลิกทำ จะย้อนการเปลี่ยนแปลงของทั้งกลุ่ม', selDel: 'ลบ proband ไม่ได้', selRow: 'หลายคน', selectBtn: 'เลือก', copyBtn: 'คัดลอก', printBtn: 'พิมพ์', groupQ: 'การเปลี่ยนแปลงตรงนี้มีผลกับทุกคนที่เลือก', forN: (n) => `สำหรับ ${n} คนที่เลือก`, symCol: 'สีสัญลักษณ์', textBtn: 'ข้อความ', symBtn: 'สัญลักษณ์', textColQ: 'ใช้กับข้อความทั้งหมดบนแผนผัง', symColQ: 'ใช้กับบุคคลที่เลือก', look: 'แบบอักษร ขนาด และสี', hue: 'สี', colors: { '': 'ดำ', yellow: 'เหลือง', pink: 'ชมพู', grey: 'เทา', red: 'แดง', orange: 'ส้ม', green: 'เขียว', teal: 'เขียวอมฟ้า', blue: 'น้ำเงิน', purple: 'ม่วง' }, mEdit: 'แก้ไข', mView: 'มุมมอง', mHelp: 'วิธีใช้', pickFirst: 'เลือกบุคคลก่อน', dxBtn: 'โรค', tieBtn: 'ความสัมพันธ์', otherDx: 'โรคอื่น…', dxOf: 'แตะเพื่อเลือกหรือยกเลิก', lineTo: 'จากนั้นแตะอีกคน',
    pullTo: 'หรือลากไปยังบุคคลเพื่อเชื่อมเป็นคู่', pullNo: 'เชื่อมเป็นคู่ไม่ได้',
    editText: 'แก้ไขข้อความ', autoText: 'เว้นว่างเพื่อใช้ข้อความอัตโนมัติ', condName: 'ชื่อโรค',
    sibBtn: 'พี่น้อง', childBtn: 'ลูก', selNow: 'เลือกอยู่', partnerNew: 'เพิ่มคู่', partnerMore: 'ตัวเลือกของคู่', keysT: 'ปุ่มลัด', keysNote: 'ปุ่มตัวอักษรใช้กับบุคคลที่เลือก และไม่ทำงานขณะพิมพ์ในช่อง', keysOn: 'ใช้ปุ่มตัวอักษร', keysMenu: 'แสดงรายการนี้',
    kinQ: 'คู่เป็นญาติกัน', kinIs: 'คู่มีความเกี่ยวข้องเป็น', kinT: { sb: 'พี่น้อง', c1: 'ลูกพี่ลูกน้อง (1st cousin)', c2: '2nd cousin', cc: 'ลูกของลูกพี่ลูกน้อง', pc: 'ลูกพี่ลูกน้องของพ่อ/แม่', ua: 'ลุง ป้า น้า อา', nn: 'หลาน (ลูกของพี่น้อง)', other: 'อื่น ๆ' }, kinMine: 'เป็นญาติผ่านทางฝ่ายบุคคลนี้', kinTheirs: 'เป็นญาติผ่านทางฝ่ายคู่', father: 'พ่อ', mother: 'แม่', kinDraw: 'วาดบรรพบุรุษร่วม', kinSib: 'เชื่อมทั้งคู่กับพ่อแม่เดียวกัน', kinSibHint: 'ทั้งสองคนจะเชื่อมกับพ่อแม่คู่เดียวกัน ถ้ายังไม่ได้วาดพ่อแม่ ระบบจะเพิ่มให้', kinHint: 'ระบบจะเพิ่มบรรพบุรุษร่วมในแผนผัง โปรดตรวจว่าเส้นตรงกับประวัติ', kinBad: 'เชื่อมสองครอบครัวแบบนี้ไม่ได้ เพราะวาดรุ่นก่อนหน้าไว้แล้ว หรือมีผู้บริจาคหรือการรับบุตรบุญธรรมคั่นสายเลือด', kinOr: 'หากญาติคนนี้อยู่ในแผนผังแล้ว', half: (x) => `${x} (half)`, dbl: (x) => `${x} (double)`, fCoef: 'สัมประสิทธิ์การผสมเลือดชิด (F) ของลูก', fNote: 'ประมาณจากญาติที่วาดไว้ ไม่นับความเป็นญาติที่ไม่ได้วาด',
    tpl: 'แม่แบบครอบครัว', tplBtn: 'แม่แบบ', tplHint: 'เปิดแทนแผนผังปัจจุบัน กดเลิกทำเพื่อเรียกคืนได้', tpls: { nuclear: ['ครอบครัวเดี่ยว', 'พ่อแม่และลูกอยู่บ้านเดียวกัน'], three: ['ครอบครัวสามรุ่น', 'ปู่ย่าตายาย พ่อแม่ พี่น้อง คู่ และลูก'], single: ['พ่อหรือแม่เลี้ยงเดี่ยว', 'พ่อแม่แยกกันอยู่ ลูกอยู่กับแม่'], blended: ['ครอบครัวผสม', 'คู่ที่มีลูกด้วยกัน และต่างมีลูกติดคนละหนึ่งคน'], grand: ['ตายายเลี้ยงหลาน', 'ระบุยายเป็นผู้ดูแลหลัก'] },
    donate: 'สนับสนุน', donateT: 'สนับสนุนเครื่องมือนี้', donateQ: 'เครื่องมือนี้ใช้ได้ฟรี หากเป็นประโยชน์ต่อการทำงาน สามารถสนับสนุนการพัฒนาได้โดยสแกน QR พร้อมเพย์นี้ด้วยแอปธนาคาร', donateScan: 'สแกนด้วยแอปธนาคารของไทย (พร้อมเพย์ / Thai QR Payment)', donateNote: 'การสนับสนุนเป็นความสมัครใจ และไม่มีผลต่อการทำงานของเครื่องมือ', donateAlt: 'QR พร้อมเพย์สำหรับสนับสนุนผู้พัฒนา', paintBtn: 'คัดลอกแบบ', paint: 'คัดลอกรูปแบบสัญลักษณ์', paintHint: (x) => `คลิกบุคคลที่ต้องการให้มีสีสัญลักษณ์และโรคเหมือน ${x} อายุที่วินิจฉัยจะไม่ถูกคัดลอก`, paintNo: 'บุคคลนี้ไม่มีสีสัญลักษณ์หรือโรคให้คัดลอก',
    titleBtn: 'ชื่อเรื่อง', legAt: { bottom: 'ด้านล่าง', top: 'ด้านบน', right: 'ด้านขวา', none: 'ไม่พิมพ์' }, legNone: 'หากไม่มีคำอธิบาย ผู้อ่านจะไม่ทราบความหมายของแถบสี', headT: 'ชื่อเรื่องและรายละเอียด', headOn: 'พิมพ์', headOff: 'ไม่พิมพ์', gOnPage: 'บนหน้ากระดาษ',
    only: 'แสดงบางส่วนของครอบครัว', onlyBtn: 'แสดงบางส่วน', onlyBy: { all: 'ทุกคน', near1: 'ญาติใกล้ชิด (ลำดับที่ 1)', near2: 'ญาติลำดับที่ 1 และ 2', side0: 'ฝ่ายพ่อ', side1: 'ฝ่ายแม่' }, onlyNote: 'ซ่อนคนอื่นไว้โดยไม่ลบ งานพิมพ์และภาพแสดงส่วนเดียวกันพร้อมระบุไว้ คู่แสดงพร้อมครอบครัวของตน', onlyNow: (x, a, b) => `กำลังแสดง: ${x} (${a} จาก ${b} คน)`, onlyAll: 'แสดงทุกคน', onlyEnd: 'กลับมาแสดงทุกคนแล้ว เพื่อให้เห็นบุคคลนี้',
    full2: 'เต็มจอ', fullOut: 'ออกจากเต็มจอ', zoom100: 'ขนาด 100%',
    inh: 'รูปแบบการถ่ายทอดทางพันธุกรรม', inhBtn: 'การถ่ายทอด', inhNone: 'เพิ่มโรคให้บุคคลในแผนผังก่อน', inhMany: 'โรคนี้มักเกิดจากหลายปัจจัย รูปแบบยีนเดี่ยวมักใช้ไม่ได้', inhCancer: 'มะเร็งส่วนใหญ่ไม่ได้ถ่ายทอดทางพันธุกรรม แม้มีหลายคนในครอบครัว ใช้ เกณฑ์ เพื่อพิจารณาส่งต่อ', inhFew: 'ต้องมีผู้เป็นโรคอย่างน้อยสองคนจึงเปรียบเทียบได้',
    inhT: { AD: 'ยีนเด่นบนออโตโซม (autosomal dominant)', AR: 'ยีนด้อยบนออโตโซม (autosomal recessive)', XR: 'ยีนด้อยบนโครโมโซม X (X-linked recessive)', XD: 'ยีนเด่นบนโครโมโซม X (X-linked dominant)', MT: 'ไมโทคอนเดรีย (ผ่านทางแม่)' }, inhFit: { yes: 'เป็นไปได้', less: 'เข้าได้น้อยกว่า', no: 'ไม่เข้ากัน' },
    inhNew: 'พ่อและแม่ไม่เป็นโรค ต้องเป็นการกลายพันธุ์ใหม่ หรือพ่อแม่มียีนแต่ไม่มีอาการ:', inhSrc: 'ตรวจสอบกับ:', inhNot: { AD: 'ผู้เป็นโรคหลายคนที่พ่อและแม่ไม่เป็นโรค:', AR: 'ไม่เป็นโรค แต่พ่อและแม่เป็นโรคทั้งคู่:', XR: 'พ่อและลูกชายเป็นโรค พ่อไม่ได้ให้โครโมโซม X แก่ลูกชาย และไม่ทราบว่าแม่เป็นพาหะ:', XD: 'พ่อและลูกชายเป็นโรค ลูกสาวที่ไม่เป็นโรคของพ่อที่เป็นโรค หรือผู้เป็นโรคหลายคนที่พ่อแม่ไม่เป็นโรค:', MT: 'พ่อเป็นโรคแต่แม่ไม่เป็น:' },
    inhRare: { AD: 'ต้องมีพาหะที่ไม่มีอาการ:', AR: 'พ่อหรือแม่อีกคนซึ่งไม่ใช่ญาติต้องเป็นพาหะด้วย:', XR: 'ต้องเป็นผู้หญิงที่มีอาการแม้มียีนผิดปกติเพียงชุดเดียว:', XD: 'ต้องมีพาหะที่ไม่มีอาการ:', MT: 'แม่และลูกต่างกัน: ปริมาณการกลายพันธุ์ต่างกัน หรือเป็นการกลายพันธุ์ใหม่:' },
    inhNotes: ['ใช้เพื่อการเรียนรู้ ไม่ใช่การวินิจฉัย ครอบครัวเล็กมักเข้าได้หลายรูปแบบ', 'โรคที่ถ่ายทอดทางโครโมโซม X หลายโรคอยู่ระหว่างยีนด้อยกับยีนเด่น เพราะผู้หญิงมีอาการมากน้อยต่างกัน', 'การกลายพันธุ์ใหม่ พาหะที่ไม่มีอาการ ผู้ที่อายุยังน้อย และการมีพ่อคนละคน อาจทำให้รูปแบบจริงดูไม่เข้ากัน', 'ผู้ที่ไม่ทราบสุขภาพจะไม่นับว่าไม่เป็นโรค และ “เป็นไปได้” ไม่ได้แปลว่าน่าจะใช่'],
    printNo: 'เว็บไซต์นี้ไม่อนุญาตให้พิมพ์ ให้บันทึกรูปภาพ PNG แล้วพิมพ์แทน', send: 'ส่ง', sendWhat: 'สิ่งที่จะส่ง', sendPng: 'รูปภาพ', sendFile: 'ไฟล์ครอบครัว', sendPngQ: 'รูปของแผนผัง สำหรับแชตหรืออีเมล', sendFileQ: 'ข้อมูลครอบครัวทั้งหมด ผู้รับเปิดใน Genogram Maker (ไฟล์ > เปิด) แล้ววาดต่อได้', sendGo: 'เลือกแอป', sendSave: 'บันทึกแล้วแนบเอง', sendWait: 'กำลังเตรียม …', sendGot: 'บันทึกแล้ว แนบไฟล์ในแอปแชตหรืออีเมลได้เลย', sendFull: 'ฉบับนี้มีข้อมูลทั้งหมดที่กรอก รวมทั้งชื่อและหมายเหตุ ส่งเฉพาะผู้ที่มีสิทธิ์ดูเวชระเบียน ผ่านช่องทางที่โรงพยาบาลอนุญาต', sendNo: 'เบราว์เซอร์นี้ส่งไฟล์ไปแอปอื่นโดยตรงไม่ได้ ให้บันทึกก่อนแล้วแนบเอง',
    risk: 'โอกาสในลูกคนถัดไป', riskBtn: 'ลูกคนถัดไป', rkPair: 'คู่สมรส', rkNew: 'คู่ที่ไม่ใช่ญาติ', rkMode: 'รูปแบบการถ่ายทอด', rkNoPair: 'เพิ่มคู่สมรสให้บุคคลในแผนผังก่อน', rkThal: 'ธาลัสซีเมียมีเครื่องมือแยก ซึ่งใช้ชนิดของพาหะของทั้งคู่',
    rkMany: 'โรคนี้มักเกิดจากหลายปัจจัย ตัวเลขของยีนเดี่ยวจึงมักใช้ไม่ได้', rkCancer: 'มะเร็งส่วนใหญ่ไม่ได้เกิดจากยีนเดี่ยวที่ถ่ายทอด ใช้เฉพาะเมื่อพบยีนผิดปกติในครอบครัวแล้ว', rkIll: 'ผู้ที่มียีนเป็นโรคทุกคนหรือไม่', rkNotAll: 'ไม่ทุกคน หรือไม่แน่ใจ', rkEvery: 'เป็นทุกคน',
    rkSick: 'เป็นโรค', rkGene: 'ได้รับยีนผิดปกติ', rkCar: 'เป็นพาหะ ไม่มีอาการ', rkNone: 'ไม่มียีนผิดปกติ', rkSon: 'ลูกชายแต่ละคน: เป็นโรค', rkGirl: 'ลูกสาวแต่ละคน: เป็นพาหะ', rkGirl2: 'ลูกสาวแต่ละคน: มียีนผิดปกติสองชุด', rkSonGene: 'ลูกชายแต่ละคน: ได้รับยีน', rkGirlGene: 'ลูกสาวแต่ละคน: ได้รับยีน', rkGirlSick: 'ลูกสาวแต่ละคน: เป็นโรค',
    rkLow: 'ต่ำมาก', rkAll: 'แน่นอน', rkMost: 'มากกว่า 99%', rkPct: (p) => `ประมาณ ${p}%`, rkAbout: 'ประมาณ', rkHow: 'โอกาสที่พ่อแม่แต่ละคนมียีน', rkIsSick: 'เป็นโรค', rkFreq: 'พาหะในคนที่ไม่มีประวัติครอบครัว', rkOneIn: '1 ใน', rkSways: 'ผลขึ้นกับตัวเลขนี้ ให้ใส่ความถี่ของพาหะโรคนี้ในประชากรของคู่สมรส',
    rkFresh: 'แผนผังนี้เข้าได้เฉพาะเมื่อเกิดการกลายพันธุ์ใหม่ ถ้าลูกมีการกลายพันธุ์ใหม่และพ่อแม่ปกติ โอกาสเกิดซ้ำมักระบุไว้ประมาณ 1% เพราะพ่อหรือแม่อาจมีการกลายพันธุ์ในไข่หรืออสุจิบางเซลล์', rkUnfit: 'ครอบครัวตามแผนผังไม่เข้ากับรูปแบบนี้ ลองรูปแบบอื่นหรือตรวจว่าใครเป็นโรค', rkBig: 'ครอบครัวนี้มีคู่ที่เป็นญาติกันมากเกินกว่าจะคำนวณที่นี่ได้',
    rkMt: { yes: 'ลูกทุกคนได้รับไมโทคอนเดรียจากแม่ แต่ทำนายความรุนแรงในลูกแต่ละคนไม่ได้ เพราะปริมาณการกลายพันธุ์ต่างกัน', line: 'แม่อยู่ในสายมารดาเดียวกับผู้เป็นโรค อาจมีการกลายพันธุ์โดยไม่มีอาการ ไม่สามารถระบุโอกาสเป็นตัวเลขได้', no: 'พ่อไม่ถ่ายทอดโรคนี้ และไม่มีผู้เป็นโรคในสายมารดาของแม่คนนี้', unk: 'ไม่ได้ระบุว่าใครเป็นแม่ จึงตามสายมารดาไม่ได้' },
    rkNote: 'โอกาสนี้เท่ากันทุกการตั้งครรภ์ ไม่ว่าลูกคนก่อนจะเป็นอย่างไร ใช้เพื่อการเรียนรู้และเตรียมข้อมูล ต้องยืนยันด้วยการตรวจและการให้คำปรึกษาทางพันธุศาสตร์', rkBlank: (n) => `นับ ${n} คนที่ไม่ได้บันทึกสุขภาพว่าไม่เป็นโรค`,
    rkNotes: { AR: ['ถือว่าญาติที่ไม่เป็นโรคมีอายุมากพอที่โรคจะแสดงอาการแล้ว'], AD: ['พ่อหรือแม่ที่มียีนถ่ายทอดให้ลูก 1 ใน 2 ถ้าเลือก “ไม่ทุกคน หรือไม่แน่ใจ” ญาติที่ไม่เป็นโรคอาจยังมียีน', 'โอกาสป่วยอาจน้อยกว่าโอกาสมียีน'], XR: ['เด็กชายที่เป็นโรคอาจเกิดจากการกลายพันธุ์ใหม่ แม่จึงอาจไม่เป็นพาหะ และโอกาสจริงต่ำกว่าที่แสดง', 'ผู้หญิงที่เป็นพาหะอาจมีอาการได้', 'ถ้าผู้หญิงที่เป็นโรคมียีนผิดปกติสองชุด ลูกชายทุกคนจะเป็นโรค'], XD: ['ผู้หญิงมีอาการมากน้อยต่างกันมาก'], MT: ['โรคไมโทคอนเดรียบางโรคเกิดจากยีนทั่วไป และถ่ายทอดตามรูปแบบอื่น'] },
    time: 'ลำดับเวลาของครอบครัว', timeBtn: 'ลำดับเวลา', tmBC: (y) => `${y} ก่อน ค.ศ.`, tmDo: { born: 'เกิด', couple: 'แต่งงานหรืออยู่ด้วยกัน', died: 'เสียชีวิต' }, tmKind: { born: 'การเกิด', couple: 'คู่สมรส', dx: 'การเจ็บป่วย', died: 'การเสียชีวิต' }, tmEra: 'ปี', tmCE: 'ค.ศ.', tmBE: 'พ.ศ.', tmYear: 'ปี', tmMine: 'อายุผู้ป่วย', tmFoot: '~ คำนวณจากอายุ คลาดเคลื่อนได้ราว 1 ปี คอลัมน์ขวา: อายุผู้ป่วยในปีนั้น',
    tmNote: 'แตะเหตุการณ์เพื่อไปที่บุคคลนั้น ปีที่มี ~ คำนวณจากอายุ อาจคลาดเคลื่อน 1 ปี', tmNone: 'ยังไม่มีปี ให้ใส่อายุ ปีเกิด–ปีเสียชีวิต หรือปีที่แต่งงาน', tmMiss: 'ไม่ทราบปี ให้เพิ่มอายุหรือปีเกิด–ปีเสียชีวิต:', tmPriv: 'รูปและฉบับพิมพ์มีปี และมีชื่อถ้าเปิดแสดงชื่อ อย่าใช้เป็นฉบับไม่ระบุตัวตน',
    tourT: 'แนะนำการใช้งาน', tourBtn: 'แนะนำ', tourSkip: 'ข้าม', tourN: (a, b) => `${a} จาก ${b}`, tourNew: 'ใช้ครั้งแรกหรือไม่', tourGo: 'ดูแนะนำ 1 นาที',
    tour: [['วาดครอบครัวได้ในไม่กี่นาที', 'แนะนำปุ่มหลัก โดยไม่เปลี่ยนแผนผังของคุณ'], ['เริ่มจากผู้ป่วย', 'ลูกศรชี้ผู้ป่วย แตะบุคคลใดก็ได้เพื่อแก้ไข'], ['เพิ่มญาติด้วย +', 'แตะ + ข้างบุคคลที่เลือก หรือปุ่มเพิ่มญาติ เพื่อเพิ่มพ่อแม่ คู่สมรส พี่น้อง หรือลูก'], ['ระบุโรค', 'ในแท็บสุขภาพ เลือกโรคแล้วพิมพ์อายุที่วินิจฉัย'], ['ทำผิดหรือไม่', 'ปุ่มเลิกทำย้อนการแก้ไขล่าสุด กดซ้ำได้หลายครั้ง'], ['ตรวจทานประวัติ', 'ที่นี่มีข้อมูลที่ยังขาด เกณฑ์ส่งต่อ รูปแบบการถ่ายทอด และลำดับเวลาของครอบครัว'], ['บันทึกงาน', 'ไม่มีการอัปโหลดข้อมูล จึงต้องบันทึกเป็นไฟล์ก่อนปิด และพิมพ์หรือส่งรูปได้'], ['ไม่แน่ใจเรื่องสัญลักษณ์', 'ปุ่มคำอธิบายบอกความหมายของทุกสัญลักษณ์และเส้น เท่านี้ก็เริ่มได้แล้ว']],
    prT: 'แบบฝึกหัด', prIntro: 'ครอบครัวสมมติ ไม่มีผลต่อแผนผังของคุณ', prN: (a, b) => `ข้อ ${a} จาก ${b}`, prScore: (n) => `ถูก ${n} ข้อ`, prAsk: { inh: 'รูปแบบการถ่ายทอดใดเข้าได้ดีที่สุด', crit: 'ผู้ป่วย (ลูกศร) เข้าเกณฑ์ประวัติครอบครัวข้อใดในเครื่องมือนี้หรือไม่' }, prYes: 'เข้าเกณฑ์อย่างน้อยหนึ่งข้อ', prNo: 'ไม่เข้าเกณฑ์', prDx: 'โรคนี้', prHint: 'ทึบ = เป็นโรค อายุที่แสดงคืออายุปัจจุบัน อายุเมื่อเสียชีวิต หรืออายุเมื่อวินิจฉัย', prMark: { right: 'ถูกต้อง', near: 'เป็นไปได้ แต่มีรูปแบบอื่นที่เข้าได้ดีกว่า', wrong: 'ยังไม่ใช่' }, prIs: (x) => `คำตอบที่ดีที่สุด: ${x}`, prNext: 'ข้อถัดไป', prEnd: 'ดูผล', prDone: (a, b) => `ถูก ${a} จาก ${b} ข้อ`, prDoneNote: 'ครอบครัวจริงมักเล็กกว่าและไม่ชัดเจนเท่านี้ ใช้เพื่อการเรียนรู้ ไม่ใช่การวินิจฉัย', prAgain: 'เริ่มใหม่', prSrc: 'อ้างอิง:', prZoom: 'แผนผังครอบครัว', prBig: 'ขยาย', prSmall: 'พอดีจอ',
    prWhy: { hd: 'โรคฮันติงตัน มีผู้ป่วยทั้งชายและหญิงในทุกรุ่น และพ่อถ่ายทอดให้ลูกชาย จึงไม่น่าใช่การถ่ายทอดทางโครโมโซม X และไมโทคอนเดรียไม่ได้มาจากพ่อ ลูกแต่ละคนของผู้ป่วยมีโอกาส 1 ใน 2 ที่จะได้รับยีน ผู้ที่อายุน้อยที่สุดเริ่มป่วยเมื่ออายุ 19 ปี เพราะโรคอาจเริ่มเร็วขึ้นมากเมื่อได้รับยีนจากพ่อ แนวทางไม่แนะนำให้ตรวจผู้ที่ยังไม่มีอาการและอายุต่ำกว่า 18 ปี', thal: 'โรคเบต้าธาลัสซีเมีย/ฮีโมโกลบินอี พี่ชายและน้องสาวเป็นโรค แต่พ่อและแม่ไม่เป็น แม่เป็นพาหะเบต้าธาลัสซีเมีย และพ่อเป็นพาหะฮีโมโกลบินอี ลูกคนต่อไปแต่ละคนมีโอกาส 1 ใน 4 เช่นเดิม ยีนด้อยบนโครโมโซม X เข้าได้น้อยกว่า เพราะมีเด็กหญิงเป็นโรคทั้งที่พ่อไม่เป็น', midd: 'เบาหวานและการสูญเสียการได้ยินจากไมโทคอนเดรีย ลูกทุกคนของผู้หญิงที่เป็นโรคป่วย แต่ลูกของผู้ชายที่เป็นโรคไม่ป่วยเลย เพราะไมโทคอนเดรียมาจากแม่เท่านั้น ยีนเด่นก็เป็นไปได้ แต่การแบ่งเช่นนี้จะเป็นเรื่องบังเอิญที่พบยาก ครอบครัวจริงมักไม่ชัดเจนเท่านี้ บางคนมีการกลายพันธุ์แต่เป็นเพียงเบาหวาน หรือยังไม่มีอาการ', xr: 'โรคฮีโมฟีเลีย มีเฉพาะผู้ชายที่ป่วย และเป็นญาติกันผ่านผู้หญิงที่ไม่ป่วย คุณตาที่เป็นโรคมีลูกชายที่ไม่ป่วยเพราะได้รับโครโมโซม Y ส่วนลูกสาวสองคนต้องเป็นพาหะ ยีนด้อยบนออโตโซมก็เป็นไปได้ แต่พ่อของเด็กทั้งสองครอบครัวซึ่งไม่ใช่ญาติกันต้องเป็นพาหะด้วย', xld: 'ภาวะฟอสเฟตในเลือดต่ำชนิด X-linked ลูกสาวทุกคนของผู้ชายที่เป็นโรคป่วย แต่ลูกชายไม่ป่วยเลย เพราะลูกสาวได้รับโครโมโซม X และลูกชายได้รับโครโมโซม Y ผู้หญิงที่เป็นโรคถ่ายทอดให้ลูกชายและลูกสาวได้เท่ากัน โอกาส 1 ใน 2 ยีนเด่นบนออโตโซมก็เป็นไปได้ แต่การแบ่งเช่นนี้จะเป็นเรื่องบังเอิญ', none: 'คุณย่าเป็นมะเร็งเต้านมเมื่ออายุ 78 ปี และเป็นญาติคนเดียวที่เป็น พ่อพบโรคหัวใจเมื่ออายุ 66 ปี เกณฑ์สำหรับพ่อคือก่อนอายุ 55 ปี การไม่เข้าเกณฑ์ไม่ได้แปลว่าไม่มีความเสี่ยงทางพันธุกรรม', heart: 'พ่อพบโรคหัวใจเมื่ออายุ 51 ปี เกณฑ์สำหรับพ่อคือก่อนอายุ 55 ปี ทำให้ผู้ป่วยมีความเสี่ยงสูงขึ้น แต่ไม่ใช่ข้อบ่งชี้ให้ตรวจพันธุกรรมโดยลำพัง มะเร็งเต้านมของคุณย่าเมื่ออายุ 78 ปีไม่เข้าเกณฑ์ใด', fhs: '', lynch: 'ญาติสามคนในสองรุ่น หนึ่งคนป่วยก่อนอายุ 50 ปี และหนึ่งคนเป็นพ่อของอีกสองคน มะเร็งเยื่อบุโพรงมดลูกนับรวมด้วย ต้องแยกโรค familial adenomatous polyposis ออกก่อน' }, exDx: { 'Huntington disease': 'โรคฮันติงตัน', 'Diabetes and hearing loss': 'เบาหวานและการสูญเสียการได้ยิน', 'X-linked hypophosphataemia': 'ภาวะฟอสเฟตในเลือดต่ำชนิด X-linked' }, 
    log: 'ประวัติการอัปเดต', logV: `เวอร์ชัน ${LOG[0].v}`, checked: 'ตรวจสอบแหล่งอ้างอิงล่าสุด:',
    crash: 'เกิดข้อผิดพลาด', crashDo: 'แผนผังยังอยู่ในแท็บนี้ โหลดใหม่เพื่อทำต่อ การแก้ไขล่าสุดอาจหายไป', reload: 'โหลดใหม่', legend: 'คำอธิบาย', export: 'พิมพ์/รูปภาพ', review: 'เกณฑ์', guide: 'วิธีใช้ย่อ', example: 'ดูตัวอย่าง', exFind: 'ค้นหาจากชื่อ โรค หรือบุคคล', exKind: 'ประเภท', exAll: 'ทั้งหมด', exType: { made: 'สมมติ', history: 'ประวัติศาสตร์', myth: 'ตำนาน', fiction: 'เรื่องแต่ง' }, exInh: 'รูปแบบการถ่ายทอด (ถ้ามีโรค)', exNone: 'ไม่พบตัวอย่างที่ตรง', exClear: 'แสดงทั้งหมด', exCount: (n) => `${n} ตัวอย่าง`, exTeach: { family: 'ประวัติมะเร็งในครอบครัว และเมื่อใดควรส่งต่อ', thal: 'พ่อและแม่เป็นพาหะ ลูกแต่ละคนมีโอกาส 1 ใน 4', hd: 'มีผู้ป่วยทุกรุ่น และเริ่มป่วยเร็วขึ้นในรุ่นหลัง', lynch: 'มะเร็งลำไส้และเยื่อบุโพรงมดลูกในครอบครัวเดียว: เกณฑ์ Amsterdam II', midd: 'ถ่ายทอดผ่านแม่ ไม่ผ่านพ่อ', victoria: 'การถ่ายทอดแบบยีนด้อยบนโครโมโซม X', cleopatra: 'การแต่งงานระหว่างญาติต่อเนื่องหลายรุ่น', oedipus: 'พ่อแม่กับลูกเป็นคู่กัน', potter: 'แฝดแท้ และหลายครอบครัวในแผนผังเดียว', thrones: 'ความเป็นญาติที่สะสมเพิ่มขึ้นในแต่ละรุ่น', rudeus: 'มีคู่หลายคน และญาติต่างพ่อหรือต่างแม่' }, exAsk: 'แผนผังของคุณยังไม่ได้บันทึก', exAskQ: (x) => `“${x}” จะเปิดแทนแผนผังของคุณ ต้องการบันทึกแผนผังเป็นไฟล์ก่อนหรือไม่`, exSave: 'บันทึกแล้วเปิด', exGo: 'เปิดโดยไม่บันทึก', exPick: 'ตัวอย่าง', exOpen: 'เปิดแทนแผนผังปัจจุบัน กดเลิกทำเพื่อเรียกคืนได้', cases: { family: ['ครอบครัวสมมติ', 'มะเร็งเต้านมและรังไข่ในสามรุ่น พร้อมความสัมพันธ์และครัวเรือน'], thal: ['ครอบครัวธาลัสซีเมีย', 'สมมติ แม่เป็นพาหะเบต้าธาลัสซีเมีย พ่อเป็นพาหะฮีโมโกลบินอี ลูกสองในสามคนเป็นโรค'], hd: ['โรคฮันติงตัน (Huntington disease)', 'สมมติ สามรุ่น ผู้ป่วยยังไม่มีอาการ และมีพี่ชายเป็นโรค'], lynch: ['กลุ่มอาการลินช์ (Lynch syndrome)', 'สมมติ มะเร็งลำไส้ใหญ่และเยื่อบุโพรงมดลูกทางฝั่งแม่'], midd: ['เบาหวานและการสูญเสียการได้ยินจากไมโทคอนเดรีย', 'สมมติ ลูกทุกคนของผู้หญิงที่เป็นโรคป่วย แต่ลูกของผู้ชายที่เป็นโรคไม่ป่วย'], victoria: ['สมเด็จพระราชินีนาถวิกตอเรียกับโรคฮีโมฟีเลีย', 'ประวัติศาสตร์ การถ่ายทอดผ่านโครโมโซม X แม่เป็นพาหะ ลูกชายเป็นโรค ในสี่ราชวงศ์'], cleopatra: ['คลีโอพัตราและราชวงศ์ทอเลมี', 'ประวัติศาสตร์ เริ่มจากทอเลมีที่ 1 มีการแต่งงานระหว่างพี่น้อง และลุง/อากับหลาน แสดงเฉพาะสายหลัก ปีส่วนใหญ่เป็นค่าประมาณ'], potter: ['แฮร์รี่ พอตเตอร์', 'เรื่องแต่ง มีการเปิดเผยเนื้อเรื่อง ครอบครัวพอตเตอร์ อีแวนส์ เดอร์สลีย์ และวีสลีย์ พร้อมฝาแฝด'], oedipus: ['Oedipus', 'เทพปกรณัมกรีก แม่กับลูกชาย และลูกสี่คนของทั้งคู่'], thrones: ['Daenerys Targaryen และ Jon Snow', 'เรื่องแต่ง ป้า/น้ากับหลาน หลังการแต่งงานระหว่างพี่น้องสองรุ่น'], rudeus: ['Mushoku Tensei: Rudeus Greyrat', 'เรื่องแต่ง มีการเปิดเผยเนื้อเรื่อง คู่สามคน ลูกพี่ลูกน้องชั้นที่สอง และอาต่างแม่กับหลานชาย'] }, version: 'รูปแบบ', full: 'ข้อมูลครบ', shareable: 'สำหรับเผยแพร่',
    shareHides: 'ตัดชื่อ ปีเกิดและปีเสียชีวิต หมายเหตุ ข้อความอิสระ ที่อยู่ เชื้อชาติ เพศกำเนิด อาชีพ บุหรี่ แอลกอฮอล์ ผู้ดูแล เหตุผลและปี เส้นความสัมพันธ์ ครัวเรือน การประเมินครอบครัว และหัวกระดาษออก อายุตั้งแต่ 90 ปีแสดงเป็น 90+', shareWarn: 'ไม่ใช่การทำให้ระบุตัวตนไม่ได้โดยสมบูรณ์ ครอบครัวอาจยังถูกจำได้จากโครงสร้าง อายุ หรือโรคหายาก ตรวจตัวอย่างก่อนทุกครั้ง', fullWarn: 'มีข้อมูลทั้งหมดที่กรอก เช่น ชื่อ การทำร้าย และความขัดแย้ง', paper: 'กระดาษ', onePage: 'หน้าเดียว', manyPages: (n) => `${n} หน้า ขนาดใหญ่ขึ้น`, pageOf: (a, b, r, c) => `หน้า ${a} จาก ${b} (แถว ${r} คอลัมน์ ${c})`, preview: 'ตัวอย่าง',
    carrierOf: 'พาหะ', carrierK: 'ลายเส้น = พาหะ', affectedK: 'ทึบ = เป็นโรค', presymK: 'เส้นตั้ง = พบยีน ยังไม่มีอาการ', common: 'โรคที่พบบ่อย', birthSex: 'เพศกำเนิด หากต่างจากปัจจุบัน', AMAB: 'ชาย (AMAB)', AFAB: 'หญิง (AFAB)', UAAB: 'ไม่ได้ระบุ (UAAB)', noKids: 'ไม่มีบุตร', reason: 'เหตุผล', reasonPh: 'เช่น ทำหมันชาย',
    lived: 'ปีเกิด–ปีเสียชีวิต', livedPh: 'เช่น 1819–1901', social: 'ประวัติทางสังคม', smoke: 'บุหรี่', drink: 'แอลกอฮอล์', never: 'ไม่เคยสูบ', ex: 'เคยสูบ เลิกแล้ว', now: 'สูบบุหรี่', no: 'ไม่ดื่ม', yes: 'ดื่ม', harm: 'ดื่มแบบอันตราย', notRec: 'ไม่ได้บันทึก', job: 'อาชีพ', carer: 'ผู้ดูแลหลัก', year: 'ปีที่แต่งงานหรืออยู่ด้วยกัน', endYear: 'ปีที่แยกหรือหย่า', m_: 'แต่ง', sep_: 'แยก', div_: 'หย่า',
    art: 'เทคโนโลยีช่วยการเจริญพันธุ์', egg: 'ผู้บริจาคไข่', sperm: 'ผู้บริจาคอสุจิ', gest: 'ผู้ตั้งครรภ์แทน', artHint: { egg: 'แตะผู้บริจาคไข่ หากมีในแผนผังแล้ว', sperm: 'แตะผู้บริจาคอสุจิ หากมีในแผนผังแล้ว', gest: 'แตะผู้ตั้งครรภ์แทน หากมีในแผนผังแล้ว' }, newPerson: 'เพิ่มคนใหม่', artBad: 'คนนี้มีบทบาทนั้นกับเด็กคนนี้ไม่ได้', donorK: 'ผู้บริจาคไข่หรืออสุจิ', gestK: 'ผู้ตั้งครรภ์แทน', childK1: 'ไม่มีบุตร (โดยตั้งใจหรือไม่ทราบเหตุผล)', childK2: 'มีบุตรยาก',
    position: 'ตำแหน่ง', posHint: 'ลากคนที่เลือกไปด้านข้าง หรือใช้ปุ่ม', nudgeL: 'ไปทางซ้าย', nudgeR: 'ไปทางขวา', tidy: 'จัดวางอัตโนมัติ', harmer: 'สลับทิศทาง', between: 'ความสัมพันธ์', partners: 'คู่', why: 'เหตุผลที่ทำพงศาวลี',
    dx: { dm: 'เบาหวาน', htn: 'ความดันโลหิตสูง', chd: 'โรคหลอดเลือดหัวใจ', stroke: 'โรคหลอดเลือดสมอง', lipid: 'ไขมันในเลือดสูง', thal: 'ธาลัสซีเมีย', haem: 'ฮีโมฟีเลีย', asthma: 'หอบหืด', breast: 'มะเร็งเต้านม', ovary: 'มะเร็งรังไข่', bowel: 'มะเร็งลำไส้ใหญ่และไส้ตรง', endo: 'มะเร็งเยื่อบุโพรงมดลูก', lynchx: 'มะเร็งลำไส้เล็ก ท่อไต หรือกรวยไต' },
    rTitle: 'เกณฑ์จากประวัติครอบครัว', rIntro: 'เกณฑ์ที่ตีพิมพ์แล้วซึ่งประวัติครอบครัวนี้เข้าได้ ใช้เตือนให้ทบทวนประวัติ ไม่ใช่การวินิจฉัย', rNone: 'ข้อมูลที่บันทึกไว้ไม่เข้าเกณฑ์ด้านล่าง ไม่ได้แปลว่าความเสี่ยงต่ำ', rAsk: 'เพิ่มอายุที่วินิจฉัยเพื่อตรวจให้ครบ:', rChecked: 'สิ่งที่ตรวจ', rLimits: 'ตรวจเฉพาะโรคที่เลือกจากรายการโรคที่พบบ่อย ในญาติสายเลือดของ proband ไม่ได้ตรวจ: มะเร็งเต้านมสองข้าง (FHS-7 ข้อ 2) เชื้อสาย และผลตรวจยีน',
    rule: { fhs: 'มะเร็งเต้านมทางพันธุกรรม (FHS-7)', lynch: 'กลุ่มอาการลินช์ (Amsterdam II)', heart: 'โรคหัวใจก่อนวัยในครอบครัว' },
    ruleDo: { fhs: 'เข้าเกณฑ์เพียงข้อเดียวก็ควรพิจารณาส่งประเมินความเสี่ยงทางพันธุกรรม ศึกษาในผู้หญิงในหน่วยปฐมภูมิ ประเทศบราซิล', lynch: 'ญาติอย่างน้อย 3 คนเป็นมะเร็งที่เกี่ยวกับลินช์ โดยคนหนึ่งเป็นญาติสายตรงลำดับแรกของอีกสองคน อย่างน้อย 2 รุ่น และมีผู้ได้รับการวินิจฉัยก่อนอายุ 50 ปี ต้องแยก familial adenomatous polyposis และยืนยันด้วยผลพยาธิวิทยา พิจารณาส่งปรึกษาพันธุศาสตร์', heart: 'ญาติสายตรงลำดับแรกเป็นโรคก่อนอายุ 55 ปี (ชาย) หรือ 65 ปี (หญิง) เป็นปัจจัยเพิ่มความเสี่ยงเมื่อประเมินความเสี่ยงโรคหัวใจและหลอดเลือด ตรวจเฉพาะโรคหลอดเลือดหัวใจ' },
    fhsQ: { 1: 'ญาติสายตรงลำดับแรกเป็นมะเร็งเต้านมหรือรังไข่', 3: 'ผู้ชายเป็นมะเร็งเต้านม', 4: 'ผู้หญิงเป็นทั้งมะเร็งเต้านมและรังไข่', 5: 'ผู้หญิงเป็นมะเร็งเต้านมก่อนอายุ 50 ปี', 6: 'ญาติ 2 คนขึ้นไปเป็นมะเร็งเต้านมหรือรังไข่', 7: 'ญาติ 2 คนขึ้นไปเป็นมะเร็งเต้านมหรือลำไส้ใหญ่' },
    steps: [['เริ่มต้น', 'กด สร้างใหม่ แล้วใส่จำนวนคนในครอบครัว ระบบวาดพ่อแม่และปู่ย่าตายายให้'], ['เพิ่มคน', 'แตะที่บุคคล แล้วแตะ + ข้างตัว หรือเลือกญาติ (แถบเครื่องมือบนคอมพิวเตอร์ แท็บ ครอบครัว บนโทรศัพท์) จากนั้นพิมพ์อายุได้ทันที'], ['คู่เป็นญาติกัน', 'กดลูกศรใต้ปุ่ม คู่ บนแถบเครื่องมือ (แท็บ ครอบครัว บนโทรศัพท์) แล้วเลือกความเกี่ยวข้อง ระบบวาดบรรพบุรุษร่วมและประมาณค่า F ให้'], ['พิมพ์เร็ว', 'กด / หรือ พิมพ์เร็ว แล้วพิมพ์ เช่น แม่ 61 มะเร็งเต้านม 48 ตรวจสิ่งที่ระบบอ่านได้ แล้วกด Enter'], ['บันทึกโรค', 'เลือกโรค (ปุ่ม โรค บนแถบเครื่องมือ หรือแท็บ สุขภาพ บนโทรศัพท์) แล้วพิมพ์อายุที่วินิจฉัยในแท็บ สุขภาพ แตะ คนถัดไป เพื่อทำต่อ'], ['เชื่อมสองคนที่วาดไว้แล้ว', 'แตะคนหนึ่ง แล้วลาก + ข้างตัวไปวางบนอีกคน ทั้งสองจะเป็นคู่กัน และเป็นเส้นคู่หากเป็นญาติกัน'], ['แก้ไขข้อความบนแผนผัง', 'คลิกที่หมายเลข ชื่อ อายุ โรค หรือหมายเหตุ แล้วพิมพ์ บนโทรศัพท์ให้แตะบุคคลก่อน แล้วแตะข้อความ'], ['แก้ไขเส้น', 'แตะเส้นคู่ เส้นความสัมพันธ์ หรือขอบของครัวเรือน'], ['ย้ายตำแหน่ง', 'แตะที่บุคคล แล้วลากไปด้านข้าง ใช้สองนิ้วเพื่อซูม'], ['ทำพร้อมกันหลายคน', 'กด เลือกหลายคน แล้วแตะทีละคนหรือลากกรอบล้อมรอบ บนคอมพิวเตอร์ใช้ Shift+คลิก ได้ด้วย'], ['เพิ่มข้อความอิสระ', 'กด ข้อความอิสระ แตะตำแหน่งแล้วพิมพ์ ลากเพื่อย้าย ฉบับสำหรับแบ่งปันจะไม่มีข้อความนี้'], ['ตรวจประวัติ', 'ข้อมูลที่ขาด แสดงอายุและสุขภาพที่ยังไม่ได้ถาม และบันทึก “ถามแล้ว ไม่มี” หรือ “ไม่ทราบ” ได้ ส่วน สรุป เขียนประวัติเป็นข้อความให้คัดลอก'], ['คลิกขวา', 'คลิกขวาที่คน เส้น หรือที่ว่างเพื่อเรียกคำสั่งที่ใช้บ่อย บนโทรศัพท์ให้กดค้าง'], ['คู่เสี่ยงธาลัสซีเมีย', 'ในแท็บ ตรวจทาน กรอกชนิดของทั้งสองคนเพื่อดูโอกาสเกิดโรครุนแรงในการตั้งครรภ์แต่ละครั้ง'], ['เวชศาสตร์ครอบครัว', 'แท็บ ตรวจทาน มีวงจรชีวิตครอบครัว Family APGAR และแผนผังนิเวศ'], ['ตั้งค่าหน้ากระดาษ', 'แท็บ เค้าโครง ใช้ตั้งกระดาษและขอบ และแสดงว่าหน้าสิ้นสุดตรงไหน บนโทรศัพท์ใช้เมนูพิมพ์ / รูปภาพ'], ['เก็บงาน', 'กด บันทึก เพื่อเก็บไฟล์ ใช้ พิมพ์/รูปภาพ เพื่อส่งต่อ และเลือก สำหรับเผยแพร่ เพื่อซ่อนข้อมูลส่วนตัว']],
  },
};
// A typed name that means one of the common conditions gets its code, so the criteria can use it
const DX_ALIAS = { dm: ['diabetes', 'dm', 't2dm', 'type 2 diabetes', 'diabetes mellitus'], htn: ['ht', 'htn', 'high blood pressure', 'ความดัน'], chd: ['chd', 'cad', 'ihd', 'mi', 'heart attack', 'myocardial infarction', 'coronary artery disease', 'ischemic heart disease', 'ischaemic heart disease'], stroke: ['cva'], lipid: ['dyslipidemia', 'dyslipidaemia', 'dlp'], thal: ['thalassemia', 'thal'], breast: ['ca breast', 'breast ca'], ovary: ['ca ovary', 'ovary cancer', 'ovarian ca'], bowel: ['colon cancer', 'bowel cancer', 'rectal cancer', 'ca colon', 'ca rectum', 'crc', 'colorectal ca', 'มะเร็งลำไส้', 'มะเร็งลำไส้ใหญ่'], endo: ['ca endometrium', 'uterine cancer', 'womb cancer', 'มะเร็งมดลูก'] };
const codeFor = (name) => { const n = name.trim().toLowerCase(); return DX_CODES.find((c) => [TEXT.en.dx[c].toLowerCase(), TEXT.th.dx[c], ...(DX_ALIAS[c] || [])].includes(n)) || ''; };
// Usual clinical short forms, each written out in the legend. A condition typed by hand is never shortened.
const DX_SHORT = { dm: 'DM', htn: 'HT', chd: 'CHD', stroke: 'Stroke', lipid: 'DLP', thal: 'Thal', haem: 'Haemophilia', asthma: 'Asthma', breast: 'Breast CA', ovary: 'Ovarian CA', bowel: 'CRC', endo: 'Endometrial CA', lynchx: 'Bowel/ureter CA' };
const named = (doc, t, short) => ({ ...doc, conditions: doc.conditions.map((c) => ({ ...c, ...(c.code ? { name: t.dx[c.code] } : {}), ...(short ? { abbr: DX_SHORT[c.code] || c.name } : {}) })) });
// "1st cousins", "half 1st cousins", "double 1st cousins", or '' when no shared ancestor is drawn
const kinName = (doc, u, t) => { const k = kinship(doc, u.a, u.b), n = k ? sharedCount(doc, u.a, u.b) : 0, key = k && k.join(','), e = (key === '0,1' || key === '1,2') && elder(doc, u.a, u.b), x = k && (e ? t.kinPair(key, ...e.map((q) => doc.people[q].sex)) : t.kin[key] || t.related); return !k ? '' : k[0] > 0 && n === 1 ? t.half(x) : k.join() === '2,2' && n === 4 ? t.dbl(x) : x; };
const fraction = (v) => { let b = 1; while (v * b !== Math.round(v * b) && b < 2 ** 30) b *= 2; return `${v * b}/${b} (${+(v * 100).toPrecision(3)}%)`; };
const clipped = (s) => (s.length > 24 ? s.slice(0, 23) + '…' : s); // the full name stands beside its solid part
const legendName = (c) => (c.abbr && c.abbr !== c.name ? `${c.abbr} = ${c.name}` : c.name);
const REFS = [['Bennett 2022', 'https://doi.org/10.1002/jgc4.1621'], ['Correction 2025', 'https://doi.org/10.1002/jgc4.2020']];
// The names of the diseases that the made-up families type in, in the language of the screen
const nameDx = (d, t) => { d.conditions.forEach((c) => { if (!c.code) c.name = t.exDx[c.name] || c.name; }); return d; };
const RULE_REF = { fhs: ['Ashton-Prolla 2009', 'https://doi.org/10.1186/1471-2407-9-283'], lynch: ['Vasen 1999', 'https://doi.org/10.1016/s0016-5085(99)70510-x'], heart: ['AHA/ACC 2018', 'https://doi.org/10.1161/CIR.0000000000000625'] };
const REF_URL = 'https://humangenetics.medicine.uiowa.edu/resources/how-draw-pedigree';
const FONT = "'IBM Plex Sans','IBM Plex Sans Thai',-apple-system,'Segoe UI',sans-serif";
// Fonts already on the computer, so nothing is downloaded; the next one in the list steps in when one is missing
const FACE = { '': FONT, arial: "Arial,'Liberation Sans','Helvetica Neue',sans-serif", times: "'Times New Roman','Liberation Serif',Times,serif", sarabun: "'TH Sarabun New','TH SarabunPSK',Sarabun,'Sarabun New','IBM Plex Sans Thai',sans-serif" };
// [on white, on the dark screen]; all readable as small text
const TINT = { '': ['#0f172a', '#e2e8f0'], grey: ['#475569', '#cbd5e1'], red: ['#b91c1c', '#fca5a5'], orange: ['#c2410c', '#fdba74'], green: ['#15803d', '#86efac'], teal: ['#0f766e', '#5eead4'], blue: ['#1d4ed8', '#93c5fd'], purple: ['#7e22ce', '#d8b4fe'] };
const tint = (c, dark) => TINT[c][dark ? 1 : 0];

const isLoss = (s) => s === 'sb' || s === 'sab' || s === 'top' || s === 'ect';
const withUnit = (v, t) => (/^\d+\+?$/.test(v.trim()) ? `${v.trim()}\u00A0${t.yr}` : v.trim());
const withAge = (c, p) => [c.abbr || c.name, p.aff[c.id].trim().replace(/\s+/g, '\u00A0')].filter(Boolean).join('\u00A0');
function labelLines(doc, p, t, showNames, relLang) {
  const out = [], from = out.from = []; // from: the field that each line shows, for editing on the drawing
  const wide = Math.round(15 / SIZES[doc.look.size]);
  const add = (s, field = '') => { if (s) wrapText(s, wide).forEach((x) => { out.push(x); from.push(field); }); };
  if (relLang) add(relationTo(doc, p.id, relLang));
  if (showNames) add(p.name, 'name');
  if (showNames) add(p.lived, 'lived');
  if (p.birth) add(p.birth);
  if (p.status === 'dead') { if (p.age || !(showNames && p.lived)) add(`${t.dAt} ${p.age ? withUnit(p.age, t) : ''}`.trim(), 'age'); } // the years already say it
  else if (isLoss(p.status)) add(`${{ sb: 'SB', sab: 'SAB', top: 'TOP', ect: 'ECT' }[p.status]} ${p.age}`.trim(), 'age');
  else if (p.status === 'preg') add(p.age, 'age');
  else if (p.age) add(withUnit(p.age, t), 'age');
  const th = thalWords(p, t), bare = (c) => c.id in p.car && !(c.code === 'thal' && th.length); // the type says more than "carrier"
  if (doc.conditions.some((c) => c.abbr)) {
    const has = doc.conditions.filter((c) => c.id in p.aff), car = doc.conditions.filter(bare);
    if (has.length) add(`dx ${has.map((c) => withAge(c, p)).join(', ')}`, 'dx');
    if (car.length) add(`${t.carrierOf} ${car.map((c) => c.abbr).join(', ')}`);
  } else {
    doc.conditions.forEach((c) => { if (c.id in p.aff) add(`${t.dxAt} ${c.name} ${withUnit(p.aff[c.id], t)}`.trim(), 'dx'); });
    doc.conditions.forEach((c) => { if (bare(c)) add(`${t.carrierOf} ${c.name}`); });
  }
  th.forEach((x) => add(x));
  if (p.neg.length) add(`${t.noShort} ${p.neg.map((x) => (doc.conditions.some((c) => c.abbr) && DX_SHORT[x]) || negName(x, t)).join(', ')}`);
  if (p.health) add(p.health === 'well' ? t.wellShort : t.unkShort);
  add(p.notes, 'notes');
  if (p.childless && !unionsOf(doc, p.id).length) add(p.reason, 'reason');
  add(p.job, 'job');
  if (p.smoke === 'ex' || p.smoke === 'now') add(t[p.smoke]);
  if (p.drink === 'yes' || p.drink === 'harm') add(p.drink === 'yes' ? t.yes : `${t.drink}: ${t.harm}`);
  if (p.carer) add(t.carer);
  add(p.place, 'place');
  if (p.childless && !unionsOf(doc, p.id).length) out.push(''); // room for the mark under the symbol
  return out;
}

// Zoomed out on a phone: only the age and the conditions, in larger letters
const BIG = 20, BIG_H = 23;
function briefLines(doc, p, t) {
  const out = [], add = (x) => { if (x) out.push(...wrapText(x, 9)); };
  if (p.status === 'dead') add(`${t.dAt === 'd.' ? 'd.' : '†'}\u00A0${p.age}`.trim());
  else if (isLoss(p.status)) add({ sb: 'SB', sab: 'SAB', top: 'TOP', ect: 'ECT' }[p.status]);
  else add(p.age.trim());
  doc.conditions.forEach((c) => { if (c.id in p.aff) add(withAge(c, p)); });
  if (p.childless && !unionsOf(doc, p.id).length) out.push('');
  return out;
}
// the layout counts in ordinary lines, so taller letters ask for more of them
const briefRoom = (lines) => Array(Math.ceil((lines.length * BIG_H + 8) / LINE_H)).fill('');

/* ---------- Drawing ---------- */
// A symbol for an unknown number (n) stands for at least two people
const headCount = (doc, t) => { const P = Object.values(doc.people), n = P.reduce((k, x) => k + x.count, 0); return t.people(P.some((x) => x.many) ? `${n}+` : n); };
// The part of a symbol that condition i of n fills: all, a half, a quarter, or a wedge
const sector = (i, n, r) => {
  const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  if (n <= 1) return box(-r, -r, 2 * r, 2 * r);
  if (n === 2) return box(i ? 0 : -r, -r, r, 2 * r);
  if (n <= 4) return box([-r, 0, 0, -r][i], [-r, -r, 0, 0][i], r, r);
  const k = n <= 6 ? 6 : 8, at = (j) => `${(Math.sin((j * 2 * Math.PI) / k) * r * 1.6).toFixed(2)} ${(-Math.cos((j * 2 * Math.PI) / k) * r * 1.6).toFixed(2)}`;
  return `M0 0L${at(i)}L${at(i + 1)}Z`;
};
const spokes = (n, r) => { if (n < 2) return ''; if (n === 2) return `M0 ${-r}V${r}`; if (n <= 4) return `M0 ${-r}V${r}M${-r} 0H${r}`; const k = n <= 6 ? 6 : 8; return Array.from({ length: k }, (_, j) => `M0 0L${(Math.sin((j * 2 * Math.PI) / k) * r * 1.6).toFixed(2)} ${(-Math.cos((j * 2 * Math.PI) / k) * r * 1.6).toFixed(2)}`).join(''); };
const hatch = (r, step = 5) => { let d = ''; for (let y = -r + step / 2; y < r; y += step) d += `M${-r} ${y}H${r}`; return d; };
// Carriers: one line pattern for each condition (NSGC 2022), in the order of the conditions
const slant = (r, s, step = 6) => { let d = ''; for (let x = -2 * r + step / 2; x < 2 * r; x += step) d += `M${x - r * s} ${r}L${x + r * s} ${-r}`; return d; };
const upright = (r, step = 5) => { let d = ''; for (let x = -r + step / 2; x < r; x += step) d += `M${x} ${-r}V${r}`; return d; };
const dots = (r, step = 5) => { let d = ''; for (let y = -r + step / 2; y < r; y += step) for (let x = -r + step / 2; x < r; x += step) d += `M${x} ${y}h.01`; return d; };
const zigzag = (r, step = 6) => { let d = ''; for (let y = -r + step / 2; y < r + step; y += step) { d += `M${-r} ${y}`; for (let x = -r + 3, up = 1; x <= r + 3; x += 3, up = !up) d += `L${x} ${y - (up ? 3 : 0)}`; } return d; };
const CAR_LINES = [hatch, upright, (r) => slant(r, 1), (r) => slant(r, -1), (r) => hatch(r) + upright(r), dots, (r) => slant(r, 1) + slant(r, -1), zigzag];
const carLines = (i, r) => CAR_LINES[Math.max(0, i) % CAR_LINES.length](r);
const shapeOf = (p) => {
  const r = SYM / 2;
  if (TRIANGLE[p.status]) return <path d={`M0 ${-r * 0.7}L${r * 0.8} ${r * 0.6}H${-r * 0.8}Z`} />;
  if (p.sex === 'M') return <rect x={-r + 1.5} y={-r + 1.5} width={SYM - 3} height={SYM - 3} />;
  if (p.sex === 'F') return <circle r={r - 1} />;
  return <path d={`M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`} />;
};
// P only for someone affected; a well person who asks for advice (consultand) has the arrow alone (NSGC 2022, figure 2)
const isProband = (p) => Object.keys(p.aff).length > 0 && !p.consultand;
const PersonSymbol = React.memo(function PersonSymbol({ p, conds, uid, ink, paper, proband, letter }) {
  const r = SYM / 2, on = conds.map((c, i) => (c.id in p.aff ? i : -1)).filter((i) => i >= 0), n = conds.length;
  const car = p.gene === 'carrier' ? [-1] : conds.map((c, i) => (c.id in p.car && !(c.id in p.aff) ? i : -1)).filter((i) => i >= 0);
  const clip = `${uid}-clip`;
  const inner = p.many ? 'n' : p.count > 1 ? String(p.count) : p.status === 'preg' ? 'P' : letter || '';
  const covered = on.length > 0 && on.length === n && [1, 2, 4, 6, 8].includes(n);
  const small = !!TRIANGLE[p.status];
  return (
    <g stroke={ink} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <clipPath id={clip}>{shapeOf(p)}</clipPath>
      <g fill={paper} stroke="none">{shapeOf(p)}</g>
      {car.map((i) => <g key={'c' + i + n} className="mark" clipPath={`url(#${clip})`}><clipPath id={`${clip}${i}`}><path d={sector(Math.max(0, i), i < 0 ? 1 : n, r)} /></clipPath><path clipPath={`url(#${clip}${i})`} d={carLines(i, r)} strokeWidth="1.7" /></g>)}
      {n > 1 && on.length + car.length > 0 && !small && <g clipPath={`url(#${clip})`} strokeWidth="1"><path d={spokes(n, r)} /></g>}
      <g clipPath={`url(#${clip})`} fill={ink}>{on.map((i) => <path key={i + '/' + n} className="mark" d={sector(i, n, r)} stroke={n > 1 ? paper : 'none'} strokeWidth="1.4" />)}</g>
      {shapeOf(p)}
      {p.gene === 'presym' && <path className="mark" d={`M0 ${-r + 1}V${r - 1}`} stroke={covered ? paper : ink} strokeWidth="2.4" />}
      {inner && <text textAnchor="middle" y="5.5" fontSize="15" fontWeight="700" fill={covered ? paper : ink} stroke={covered ? 'none' : paper} strokeWidth="3" paintOrder="stroke">{inner}</text>}
      {(p.status === 'dead' || p.status === 'sb' || p.status === 'top' || p.status === 'ect') && <path className="mark" d={small ? 'M-19 17L19 -19' : `M${-r - 6} ${r + 6}L${r + 6} ${-r - 6}`} />}
      {p.adopted && <path className="mark" d={`M${-r - 1} ${-r - 5}H${-r - 7}V${r + 5}H${-r - 1}M${r + 1} ${-r - 5}H${r + 7}V${r + 5}H${r + 1}`} />}
      {p.reviewed && <text className="mark" data-star x={r + (p.adopted ? 13 : 7)} y={r + 9} fontSize="19" fontWeight="700" fill={ink} stroke={paper} strokeWidth="3" paintOrder="stroke" textAnchor="middle">*</text>}
      {(proband || p.consultand) && (
        // the arrow comes from the lower left; it sits lower when a death line already ends there
        <g transform={p.status === 'dead' || p.status === 'sb' || p.adopted ? `translate(${-r - (p.adopted ? 9 : 1)},${r - 14})` : `translate(${-r + (p.sex === 'M' || small ? 0 : 4)},${r - (p.sex === 'M' ? 2 : 5)})`}>
          <path d="M-17 11L-3 2" /><path d="M-3 2L-11 2.6L-7.2 8.6Z" fill={ink} strokeWidth="1" />
          {proband && isProband(p) && <text x="-26" y="20" fontSize="13" fontWeight="700" fill={ink} stroke="none" textAnchor="middle">P</text>}
        </g>
      )}
    </g>
  );
});

const TIE_COLOR = (type, dark) => (type === 'close' || type === 'fused' ? (dark ? '#34d399' : '#047857') : type === 'distant' || type === 'cutoff' ? (dark ? '#fbbf24' : '#b45309') : dark ? '#fb7185' : '#be123c');
// Each relationship has its own pattern as well as a colour, so it still reads on a black-and-white print
// Where a line can be tapped, and the glow while it is selected
const Hit = ({ id, d, label, on, onPick }) => (
  <g role="button" tabIndex={0} aria-label={label} aria-pressed={on} data-line={id} className={`line${on ? ' sel' : ''}`} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(id); } }}>
    <path d={d} fill="none" stroke="#6366f1" strokeWidth="10" strokeLinecap="round" className="glow" /><path d={d} fill="none" stroke="#000" strokeOpacity="0" strokeWidth="20" pointerEvents="stroke" />
  </g>
);
function TieLine({ type, pts, dark }) {
  if (pts.length < 3) return null;
  const n = pts.length, nor = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  // a line that is still drawing itself has only a few points: stay inside it
  const off = (at, o) => { const i = Math.max(0, Math.min(n - 1, at)), [x, y] = nor(i); return `${(pts[i][0] + x * o).toFixed(1)} ${(pts[i][1] + y * o).toFixed(1)}`; };
  const line = (o, i0 = 0, i1 = n) => { let d = ''; for (let i = i0; i < i1; i++) d += (i === i0 ? 'M' : 'L') + off(i, o); return d; };
  const zig = (amp, end = n) => { let d = 'M' + off(0, 0), s = 1; for (let i = 2; i < end - 2; i += 3) { d += 'L' + off(i, amp * s); s = -s; } return d + 'L' + off(end - 1, 0); };
  const c = TIE_COLOR(type, dark), h = n >> 1;
  const d = {
    close: () => line(-2.2) + line(2.2), fused: () => line(-4) + line(0) + line(4), distant: () => line(0), conflict: () => zig(4.5), closeConflict: () => line(-6) + line(6) + zig(4),
    cutoff: () => `${line(0, 0, h - 2)}${line(0, h + 3)}M${off(h - 3, -7)}L${off(h - 3, 7)}M${off(h + 3, -7)}L${off(h + 3, 7)}`, abuse: () => zig(4.5, Math.max(6, n - 4)),
  }[type]();
  return (
    <g fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" data-tie={type}>
      <path d={d} strokeDasharray={type === 'distant' ? '1 6' : undefined} strokeWidth={type === 'distant' ? 2.6 : 1.8} />
      {type === 'abuse' && <path d={`M${off(n - 1, 0)}L${off(Math.max(0, n - 6), 6)}L${off(Math.max(0, n - 6), -6)}Z`} fill={c} />}
    </g>
  );
}
const TIE_SAMPLE = Array.from({ length: 24 }, (_, i) => [i * 2 - 23, 0]);
const TieIcon = ({ type, dark }) => <svg viewBox="-26 -9 52 18" className="w-11 h-4 shrink-0" aria-hidden="true"><TieLine type={type} pts={TIE_SAMPLE} dark={dark} /></svg>;
const HOME_LINE = (dark) => (dark ? '#94a3b8' : '#475569');

const homePath = (m) => m.loops.map((l) => { const mid = l.map((p, k) => { const q = l[(k + 1) % l.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); return `M${mid[l.length - 1].map((v) => v.toFixed(1)).join(' ')}` + l.map((p, k) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid[k][0].toFixed(1)} ${mid[k][1].toFixed(1)}`).join('') + 'Z'; }).join('');
function Home({ m, t, dark, paper, name, brief, edit }) {
  const d = homePath(m);
  return (
    <g data-home={m.id}>
      {!name && <path d={d} fill={HOME_LINE(dark)} fillOpacity=".08" fillRule="evenodd" stroke={HOME_LINE(dark)} strokeWidth="1.8" strokeDasharray="7 5" />}
      {name && <text x={m.at[0]} y={m.at[1]} opacity={m.o} fontSize={brief ? 17 : 11} fontWeight="700" fill={HOME_LINE(dark)} stroke={paper} strokeWidth="3" paintOrder="stroke" data-text={edit ? `home|${m.id}` : undefined}>{m.name || t.homeN(m.n + 1)}</text>}
    </g>
  );
}

// a path with square corners, moved sideways by o (for double lines)
const bentPath = (pts, o = 0) => { const nor = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }; return `M${pts.map((p, i) => { const m = i ? nor(pts[i - 1], p) : null, n = i < pts.length - 1 ? nor(p, pts[i + 1]) : null, bend = m && n && Math.abs(m[0] * n[0] + m[1] * n[1]) < 0.5, v = bend ? [m[0] + n[0], m[1] + n[1]] : m || n; return `${p[0] + v[0] * o} ${p[1] + v[1] * o}`; }).join('L')}`; };
const couplePath = (c) => { const r = SYM / 2; if (c.pts) return bentPath(c.pts); return c.liftY != null ? `M${c.l.x + 7} ${c.liftY}H${c.r.x - 7}` : `M${c.l.x + (c.l.y === c.r.y ? r + 6 : 0)} ${c.l.y}L${c.r.x - (c.l.y === c.r.y ? r + 6 : 0)} ${c.r.y}`; };
function Couple({ c, doc, lay, ink, txt, t, brief, edit }) {
  const r = SYM / 2, out = [];
  const dash = c.u.status === 'cohab' ? '6 5' : undefined;
  const lines = (d, dashed) => out.push(<path key={'l' + out.length} d={d} strokeDasharray={dashed ? dash : undefined} />);
  const { l, r: rt } = c;
  if (c.pts) (c.consang ? [-2.5, 2.5] : [0]).forEach((o) => lines(bentPath(c.pts, o), true));
  else if (c.liftY != null) {
    const go = (o) => lines(`M${l.x + 7} ${l.y - r + 2}V${c.liftY + o}H${rt.x - 7}V${rt.y - r + 2}`, true);
    go(0); if (c.consang) out.push(<path key="c2" d={`M${l.x + 7} ${c.liftY - 4}H${rt.x - 7}`} />);
  } else if (l.y === rt.y) {
    (c.consang ? [-2.5, 2.5] : [0]).forEach((o) => lines(`M${l.x + r - 1} ${l.y + o}H${rt.x - r + 1}`, true));
  } else {
    // partners from different generations
    const len = Math.hypot(rt.x - l.x, rt.y - l.y) || 1, ux = (rt.x - l.x) / len, uy = (rt.y - l.y) / len;
    (c.consang ? [-2.5, 2.5] : [0]).forEach((o) => lines(`M${l.x + ux * r - uy * o} ${l.y + uy * r + ux * o}L${rt.x - ux * r - uy * o} ${rt.y - uy * r + ux * o}`, true));
  }
  const my = c.from, k = c.kids;
  // genogram marks: one stroke = separated, two = divorced
  if (c.u.status === 'sep' || c.u.status === 'div') { const sx = c.pts ? (c.dx + c.bend) / 2 + 4 : (c.dx + rt.x - (c.liftY != null ? 7 : r)) / 2; lines(c.u.status === 'sep' ? `M${sx - 3} ${my + 8}L${sx + 3} ${my - 8}` : `M${sx - 6} ${my + 8}L${sx} ${my - 8}M${sx} ${my + 8}L${sx + 6} ${my - 8}`); }
  if (c.u.childless && !c.u.children.length) {
    const e = my + 32;
    lines(`M${c.dx} ${my}V${e}M${c.dx - 9} ${e}H${c.dx + 9}${c.u.childless === 'infertile' ? `M${c.dx - 9} ${e + 5}H${c.dx + 9}` : ''}`);
    if (!brief) wrapText(c.u.reason || '', 13).forEach((x, i) => out.push(<text key={'cl' + i} x={c.dx} y={e + 18 + i * 11} fontSize="10" textAnchor="middle" fill={txt} stroke="none" data-text={edit ? `reason|${c.id}` : undefined}>{x}</text>));
  }
  if (k) {
    lines(`M${c.dx} ${my + (c.consang && c.liftY == null ? 2.5 : 0)}V${k.barY}`);
    if (k.hi > k.lo) lines(`M${k.lo} ${k.barY}H${k.hi}`);
    k.groups.forEach((g) => {
      const pts = g.ids.map((id) => ({ id, ...lay.pos[id] }));
      pts.forEach((q) => {
        const s = doc.people[q.id], top = q.y - (TRIANGLE[s.status] ? r * 0.7 : r) + 1;
        out.push(<path key={'k' + q.id} d={`M${g.x} ${k.barY}L${q.x} ${top}`} strokeDasharray={s.adopted === 'in' ? '5 5' : undefined} />);
      });
      if (g.ids.length > 1 && g.zyg === 'mz') {
        const a = pts.reduce((m, q) => (q.x < m.x ? q : m)), b = pts.reduce((m, q) => (q.x > m.x ? q : m)), f = 0.55;
        lines(`M${g.x + (a.x - g.x) * f} ${k.barY + (a.y - r - k.barY) * f}H${g.x + (b.x - g.x) * f}`);
      }
      if (g.ids.length > 1 && !g.zyg) out.push(<text key={'z' + g.twin} x={g.x} y={k.barY + 21} textAnchor="middle" fontSize="13" fontWeight="700" fill={ink} stroke="none">?</text>);
    });
  }
  // the relationship is written above the line
  const kinText = c.consang && (c.u.degree || kinName(doc, c.u, t));
  const years = [c.u.year && `${t.m_} ${c.u.year}`, c.u.endYear && (c.u.status === 'sep' || c.u.status === 'div') && `${t[c.u.status + '_']} ${c.u.endYear}`].filter(Boolean);
  const kinN = kinText ? wrapText(kinText, 11) : [], kinLines = [...kinN, ...years], up = c.u.status === 'sep' || c.u.status === 'div' ? 12 : 7;
  return (
    <g stroke={ink} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={c.o < 1 ? c.o : undefined}>
      {out}
      {!brief && kinLines.map((s, i) => <text key={'r' + i} x={c.dx} y={my - up - (kinLines.length - 1 - i) * 11} textAnchor="middle" fontSize="10" fill={txt} stroke="none" data-text={edit ? `${i < kinN.length ? 'degree' : 'years'}|${c.id}` : undefined}>{s}</text>)}
    </g>
  );
}

// lit: when set, everyone else is drawn faintly (on the screen only)
function Drawing({ doc, lay, labels, t, ink, paper, uid, sel, fresh, onPick, onLine, dark, brief, lit, onMemo }) {
  const z = brief ? 1 : SIZES[doc.look.size];
  const conds = doc.conditions, txt = tint(doc.look.color, dark);
  const picked = (id) => (sel instanceof Set ? sel.has(id) : sel === id);
  return (
    <g fontFamily={FACE[doc.look.font]}>
      {lay.homes.map((m) => <Home key={m.id} m={m} t={t} dark={dark} paper={paper} />)}
      {lay.y.map((y, g) => <text key={g} x={lay.box.x + 8} y={y + 5} fontSize={brief ? 20 : 14 * z} fontWeight="600" fill={txt}>{ROMAN[lay.rowGen ? lay.rowGen[g] : g] || g + 1}</text>)}
      {lay.couples.map((c) => <Couple key={c.id} c={c} doc={doc} lay={lay} ink={ink} txt={txt} t={t} brief={brief} edit={!!onLine && !brief} />)}
      {lay.arts.map((m) => <path key={m.id} d={`M${m.pts.map((q) => q.join(' ')).join('L')}`} stroke={ink} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={m.o < 1 ? m.o : undefined} />)}
      {onLine && lay.homes.filter((m) => !m.gone).map((m) => <Hit key={m.id} id={m.id} d={homePath(m)} label={`${t.household}: ${m.name || t.homeN(m.n + 1)}`} onPick={onLine} />)}
      {onLine && lay.couples.map((c) => <Hit key={c.id} id={c.id} d={couplePath(c)} on={sel === c.id} label={`${t.partners}: ${placeName(lay, c.u.a)}, ${placeName(lay, c.u.b)}`} onPick={onLine} />)}
      {onLine && lay.ties.filter((m) => m.pts.length > 2).map((m) => <Hit key={m.id} id={m.id} d={`M${m.pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}`} on={sel === m.id} label={`${t[m.type]}: ${placeName(lay, m.a)}, ${placeName(lay, m.b)}`} onPick={onLine} />)}
      {lay.ties.map((m) => <TieLine key={m.id} type={m.type} pts={m.pts} dark={dark} />)}
      {lay.rows.flat().map((id) => {
        const p = doc.people[id], q = lay.pos[id], say = (k) => (k && onLine && !brief ? { 'data-text': `${k}|${id}` } : undefined);
        const act = onPick ? {
          role: 'button', tabIndex: 0, 'aria-pressed': picked(id), 'data-person': id,
          'aria-label': [placeName(lay, id), t[p.sex], id === doc.proband ? t.proband : '', t[p.status], p.name, p.age, p.reviewed ? t.reviewed : '', ...conds.filter((c) => c.id in p.aff).map((c) => c.name), ...conds.filter((c) => c.id in p.car).map((c) => `${t.carrierOf} ${c.name}`)].filter(Boolean).join(', '),
          onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(id); } },
        } : {};
        return (
          <g key={id} transform={`translate(${q.x},${q.y})`} opacity={lit && !lit.has(id) ? 0.2 : q.o < 1 ? q.o : undefined} data-dim={lit && !lit.has(id) ? '' : undefined} className={onPick ? `person${picked(id) ? ' sel' : ''}${fresh && fresh[0] === id ? ' fresh' : ''}` : undefined} {...act}>
            {onPick && <rect x="-32" y="-30" width="64" height="74" fill="transparent" />}
            {onPick && <rect className="halo" x="-30" y="-30" width="60" height="60" rx="14" fill="none" stroke="#6366f1" strokeWidth="2.5" />}
            <PersonSymbol p={p} conds={conds} uid={`${uid}-${id}`} ink={p.color ? tint(p.color, dark) : ink} paper={paper} proband={id === doc.proband} letter={artLetter(doc, id)} />
            {p.childless && !unionsOf(doc, id).length && <path d={`M0 ${SYM / 2}V${SYM / 2 + 10}M-9 ${SYM / 2 + 10}H9${p.childless === 'infertile' ? `M-9 ${SYM / 2 + 14}H9` : ''}`} stroke={ink} strokeWidth="1.8" fill="none" />}
            {p.eth && !brief && !parentsOf(doc, id) && <text textAnchor="middle" y={-SYM / 2 - 10} fontSize={11 * z} fill={txt} {...say('eth')}>{p.eth}</text>}
            <text textAnchor="middle" fill={txt} fontSize={11 * z} stroke={paper} strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" transform={p.childless && !unionsOf(doc, id).length ? `translate(0,${LINE_H})` : undefined}>
              <tspan x="0" y={SYM / 2 + (brief ? 20 : 8 + 10 * z)} fontSize={brief ? 16 : 10 * z} fontWeight="700" {...say('id')}>{placeName(lay, id)}</tspan>
              {labels[id].map((s, i) => <tspan key={i} x="0" y={SYM / 2 + (brief ? 40 + i * BIG_H : 8 + 10 * z + (i + 1) * LINE_H * z)} fontSize={brief ? BIG : undefined} {...say((labels[id].from || NONE)[i])}>{s}</tspan>)}
            </text>
          </g>
        );
      })}
      {lay.homes.map((m) => <Home key={m.id} name m={m} t={t} dark={dark} paper={paper} brief={brief} edit={!!onLine && !brief} />)}
      {lay.memos.map((m) => {
        const mark = onMemo ? { 'data-text': `memo|${m.id}` } : undefined, tint = STICKY[m.color], [w, h] = [m.w, m.h];
        return (
          <g key={m.id} transform={`translate(${m.x},${m.y})${brief ? ' scale(1.5)' : ''}`} data-memo={m.id} className={onMemo ? 'memo' : undefined} {...(onMemo ? { role: 'button', tabIndex: 0, 'aria-label': `${tint ? t.sticky : t.note}: ${m.text}`, onKeyDown: (e) => onMemo(e, m.id) } : {})}>
            {tint ? <><path d={`M3 4H${w + 2}V${h - 11}L${w - 11} ${h + 3}H3Z`} fill="#0f172a" opacity=".14" /><path className="paper" data-sticky={m.color} d={`M0 0H${w}V${h - 14}L${w - 14} ${h}H0Z`} fill={tint[0]} stroke={tint[1]} strokeWidth=".8" strokeLinejoin="round" {...mark} /><path d={`M${w} ${h - 14}H${w - 14}V${h}Z`} fill={tint[1]} opacity=".45" {...mark} /></>
              : <rect width={w} height={h} rx="6" fill={paper} stroke={HOME_LINE(dark)} strokeWidth="1" {...mark} />}
            <text fontSize={m.px} fill={tint ? '#0f172a' : txt} {...mark}>{m.lines.map((s, i) => <tspan key={i} x={tint ? 10 : 8} y={((tint ? 9 : 5) + m.px * (0.95 + i * 1.27)).toFixed(1)} {...mark}>{s}</tspan>)}</text>
          </g>
        );
      })}
    </g>
  );
}

const Swatch = ({ i, n, size = 16, ink = 'currentColor' }) => (
  <svg viewBox="-11 -11 22 22" width={size} height={size} className="shrink-0" aria-hidden="true"><svg x="-10" y="-10" width="20" height="20" viewBox="-10 -10 20 20"><path d={sector(i, n, 10)} fill={ink} />{n > 4 && <path d={spokes(n, 10)} stroke={ink} strokeWidth=".8" />}</svg><rect x="-10" y="-10" width="20" height="20" fill="none" stroke={ink} strokeWidth="1.6" /></svg>
);
// Extra legend lines, only for marks that are in the drawing: [picture inside a 20 px box, text]
const marks = (doc, t) => {
  const P = Object.values(doc.people), has = (l) => P.some((p) => artLetter(doc, p.id) === l), letter = (l) => <text y="4.5" fontSize="12" fontWeight="700" textAnchor="middle" fill="currentColor" stroke="none">{l}</text>;
  return [
    P.some((p) => p.gene === 'carrier') && [<path d={hatch(9, 4.5)} />, t.carrierK],
    ...doc.conditions.map((c, i) => P.some((p) => c.id in p.car && !(c.id in p.aff)) && [<svg x="-9" y="-9" width="18" height="18" viewBox="-9 -9 18 18"><path d={carLines(i, 9)} /></svg>, `${t.carrierOf} ${clipped(c.abbr || c.name)}`]),
    P.some((p) => p.gene === 'presym') && [<path d="M0 -9V9" strokeWidth="2.2" />, t.presymK],
    doc.conditions.some((c) => c.abbr && P.some((p) => p.aff[c.id])) && [<text y="4.5" fontSize="13" fontWeight="700" textAnchor="middle" fill="currentColor" stroke="none">dx</text>, t.dxK, true],
    has('D') && [letter('D'), t.donorK], has('G') && [letter('G'), t.gestK],
    P.some((p) => p.reviewed) && [<text y="10" fontSize="20" fontWeight="700" textAnchor="middle" fill="currentColor" stroke="none">*</text>, t.reviewedK, true],
  ].filter(Boolean);
};

// The whole sheet (heading, drawing, legend) in black on white, for print and image export
// view = [x, y, w, h] shows one part of it, for printing over several pages
const LAP = 90;
function sheetPlan(doc, lay, t, page = cleanPage()) {
  const PAGE = pagePx(page);
  const SIDE = 280, at = page.legend, m = page.title ? doc.meta : { title: '' }, more = at === 'none' ? [] : marks(doc, t), kinds = at === 'none' ? [] : TIES.filter((k) => doc.ties.some((x) => x.type === k)), homeKey = at !== 'none' && doc.homes.length > 0;
  const some = at !== 'none' && doc.conditions.length + kinds.length + more.length + homeKey > 0, main = Math.max(lay.box.w + 40, 640), W = main + (some && at === 'right' ? SIDE : 0), H0 = 30;
  const head = !page.title ? [doc.part].filter(Boolean) : [[t.why, m.why], [t.dInf, m.informant], [t.dRec, m.recorder], [t.dDate, m.date], ...askedLines(doc, t), ...famLines(doc, t)].filter((x) => x[1]).map(([a, b]) => `${a}: ${b}`).concat(doc.part || []);
  const headLines = wrapText(head.join('   '), Math.floor(W / 6.4));
  const titleLines = m.title ? wrapText(m.title, Math.floor(W / 11)) : [];
  const under = H0 + titleLines.length * 22 + headLines.length * 15, from = at === 'bottom' ? under + lay.box.h + 24 : under + 14, room = at === 'right' ? SIDE : W;
  let ly = from;
  const legend = [];
  (some ? doc.conditions : []).forEach((c, i) => { const lines = wrapText(legendName(c), Math.floor((at === 'right' ? room - 60 : W) / 6.8)); legend.push({ i, lines, y: ly }); ly += lines.length * 15 + 6; });
  const tieAt = ly;
  ly += (kinds.length + more.length) * 20 + (homeKey ? 20 : 0);
  const top = some && at === 'top' ? ly + 6 : under;
  const H = Math.max(ly + 10, at === 'bottom' ? 0 : top + lay.box.h + 20), cut = (len, page) => { const n = len <= page ? 1 : Math.ceil((len - LAP) / (page - LAP)); return Array.from({ length: n }, (_, i) => i * (page - LAP)); };
  const ys = cut(H, PAGE[1]), xs = cut(W, PAGE[0]);
  return { W, H, H0, titleLines, headLines, top, dx: (main - lay.box.w) / 2, lx: at === 'right' ? main : 0, homeKey, legend, kinds, more, tieAt, pages: ys.flatMap((y, r) => xs.map((x, c) => ({ r: r + 1, c: c + 1, view: [x, y, ...PAGE] }))) };
}
function Sheet({ doc, lay, labels, t, view, page, children }) {
  const { W, H, H0, titleLines, headLines, top, dx, lx, homeKey, legend, kinds, more, tieAt } = sheetPlan(doc, lay, t, page);
  return (
    <svg color="#0f172a" xmlns="http://www.w3.org/2000/svg" viewBox={view ? view.join(' ') : `0 0 ${W} ${H}`} width={view ? view[2] : W} height={view ? view[3] : H} fontFamily={FACE[doc.look.font]}>
      <rect width={W} height={H} fill="#ffffff" />
      {titleLines.map((s, i) => <text key={i} x="20" y={H0 + i * 22} fontSize="17" fontWeight="700" fill="#0f172a">{s}</text>)}
      {headLines.map((s, i) => <text key={i} x="20" y={H0 + titleLines.length * 22 + i * 15 - 4} fontSize="11" fill="#334155">{s}</text>)}
      <g transform={`translate(${dx - lay.box.x},${top - lay.box.y})`}><Drawing doc={doc} lay={lay} labels={labels} t={t} ink="#0f172a" paper="#ffffff" uid="s" /></g>
      <g data-sheet-legend transform={`translate(${lx},0)`}>
      {legend.map(({ i, lines, y }) => <g key={i}><svg x="21" y={y - 11} width="14" height="14" viewBox="-7 -7 14 14"><path d={sector(i, doc.conditions.length, 7)} fill="#0f172a" />{doc.conditions.length > 4 && <path d={spokes(doc.conditions.length, 7)} stroke="#0f172a" strokeWidth=".6" />}</svg><rect x="21" y={y - 11} width="14" height="14" fill="none" stroke="#0f172a" strokeWidth="1.4" />{lines.map((x, k) => <text key={k} x="44" y={y + k * 15} fontSize="12" fill="#0f172a">{x}</text>)}</g>)}
      {more.map(([pic, label, bare], i) => { const y = tieAt + (kinds.length + (homeKey ? 1 : 0) + i) * 20 - 4; return <g key={'m' + i} transform={`translate(28,${y})`}><g transform="scale(.75)" stroke="#0f172a" strokeWidth="1.6" fill="none">{pic}{!bare && <rect x="-9" y="-9" width="18" height="18" />}</g><text x="16" y="4" fontSize="12" fill="#0f172a">{label}</text></g>; })}
      {kinds.map((k, i) => <g key={k} transform={`translate(44,${tieAt + i * 20 - 4})`}><TieLine type={k} pts={TIE_SAMPLE} /><text x="32" y="4" fontSize="12" fill="#0f172a">{t[k]}</text></g>)}
      {homeKey && <g transform={`translate(44,${tieAt + kinds.length * 20 - 4})`}><rect x="-22" y="-7" width="44" height="14" rx="5" fill="none" stroke={HOME_LINE()} strokeWidth="1.6" strokeDasharray="6 4" /><text x="32" y="4" fontSize="12" fill="#0f172a">{t.homeK}</text></g>}
      </g>
      {children}
    </svg>
  );
}

/* ---------- Small controls ---------- */
const BTN = 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-sm font-bold text-xs';
const PRIMARY = 'inline-flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm font-bold text-sm px-4 h-10';
const FIELD = 'w-full h-9 rounded-lg border border-slate-300 bg-white text-slate-800 px-2.5 text-base sm:text-sm';
const Label = ({ children }) => <div className="text-[11px] font-bold text-slate-500 mb-1">{children}</div>;
const Seg = ({ label, value, options, onChange }) => (
  <div role="group" aria-label={label}>
    <Label>{label}</Label>
    <div className="flex flex-wrap gap-1.5">
      {options.map(([v, text]) => <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold ${value === v ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{text}</button>)}
    </div>
  </div>
);
const Input = ({ label, value, onChange, ...rest }) => <label className="block min-w-0"><Label>{label}</Label><input className={FIELD} value={value} onChange={(e) => onChange(e.target.value)} {...rest} /></label>;
const Stepper = ({ label, value, onChange, min = 0, max = 15 }) => (
  <div className="flex items-center justify-between gap-2" role="group" aria-label={label}>
    <span className="text-xs text-slate-700">{label}</span>
    <span className="flex items-center gap-1 shrink-0">
      <button type="button" aria-label={`${label} −`} disabled={value <= min} onClick={() => onChange(value - 1)} className={`${BTN} w-9 h-9`}><Icon d={I.minus} className="w-3.5 h-3.5" /></button>
      <span className="w-6 text-center text-sm font-bold text-slate-800" aria-live="polite">{value}</span>
      <button type="button" aria-label={`${label} +`} disabled={value >= max} onClick={() => onChange(value + 1)} className={`${BTN} w-9 h-9`}><Icon d={I.plus} className="w-3.5 h-3.5" /></button>
    </span>
  </div>
);

function Modal({ title, onClose, t, children, footer, size = 'max-w-md' }) {
  const box = useRef(null);
  useEffect(() => {
    const back = document.activeElement;
    box.current.focus();
    return () => { const a = document.activeElement; if ((!a || a === document.body) && back && back.isConnected && back.focus) back.focus(); };
  }, []);
  const trap = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    if (e.key !== 'Tab') return;
    const f = [...box.current.querySelectorAll('button:not(:disabled), input, select, textarea, a[href]')];
    const a = document.activeElement;
    if (e.shiftKey && (a === f[0] || a === box.current)) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  };
  return (
    <div role="dialog" aria-modal="true" aria-label={title} onKeyDown={trap} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3">
      <div ref={box} tabIndex={-1} style={{ outline: 'none' }} className={`bg-white rounded-2xl w-full ${size} max-h-full flex flex-col`}>
        <div className="flex items-center justify-between pl-4 pr-2 py-2 border-b border-slate-200">
          <h2 className="text-base font-extrabold text-slate-800">{title}</h2>
          <button onClick={onClose} aria-label={t.shut} title={t.shut} className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"><Icon d={I.x} /></button>
        </div>
        <div className="overflow-y-auto p-4 space-y-4">{children}</div>
        {footer && <div className="px-4 py-3 border-t border-slate-200 flex justify-end">{footer}</div>}
      </div>
    </div>
  );
}

// Keeps something on screen while it moves away after it has been closed
function Leaving({ children }) {
  const last = useRef(null), [, tick] = useState(0);
  if (children) last.current = children;
  const going = !children && last.current;
  useEffect(() => {
    if (!going) return undefined;
    const id = setTimeout(() => { last.current = null; tick((n) => n + 1); }, calm() ? 0 : 220);
    return () => clearTimeout(id);
  }, [going]);
  return <div className="contents" data-leaving={going ? '' : undefined} aria-hidden={going ? true : undefined}>{children || last.current}</div>;
}

/* ---------- Dialogs ---------- */
// "Recover unsaved work": off unless switched on. Each tab keeps its own copy, removed once the drawing is in a file.
const KEEP = 'ped-keep:', keptKeys = () => { try { return Object.keys(window.localStorage).filter((k) => k.startsWith(KEEP)); } catch (e) { return []; } };
const forget = (k) => { try { window.localStorage.removeItem(k); } catch (e) {} };
const readKept = (k) => { try { const x = JSON.parse(store('localStorage', k)); if (Date.now() - x.at > 7 * 864e5) throw new Error('old'); return { k, at: x.at, doc: parseDoc(JSON.stringify(x.doc)) }; } catch (e) { forget(k); return null; } };
// copies that belong to a tab still open are left alone
const keptByOthers = async (mine) => {
  let open = [];
  try { open = (await navigator.locks.query()).held.map((x) => x.name); } catch (e) {}
  return keptKeys().filter((k) => k !== KEEP + mine && !open.includes(k)).map(readKept).filter(Boolean).sort((a, b) => b.at - a.at);
};
const KeptList = ({ t, lang, kept, onOpen, onDrop }) => kept.length > 0 && (
  <div data-kept className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-2"><p className="text-xs font-bold text-amber-800">{t.keepFound}</p>
    {kept.map((x) => <div key={x.k} className="flex flex-wrap items-center gap-1.5 text-xs text-slate-700"><span className="flex-1 min-w-[9rem]">{x.doc.meta.title && `${x.doc.meta.title}, `}{t.people(Object.keys(x.doc.people).length)}, {new Date(x.at).toLocaleString(lang === 'th' ? 'th-TH' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
      <button type="button" data-kept-open onClick={() => onOpen(x)} className={`${PRIMARY} !h-9 !px-3 !text-xs`}>{t.keepOpen}</button><button type="button" data-kept-drop onClick={() => onDrop(x)} className={`${BTN} h-9 px-3`}>{t.keepDel}</button></div>)}
  </div>
);
function KeepModal({ t, on, setOn, onClose }) {
  return (
    <Modal title={t.keep} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      <p className="text-sm text-slate-700">{t.keepNote}</p>
      <p className="text-sm font-semibold text-rose-700">{t.keepWarn}</p>
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 min-h-[44px]"><input type="checkbox" data-keep-on className="w-5 h-5 accent-indigo-600" checked={on} onChange={(e) => setOn(e.target.checked)} />{t.keepOn}</label>
      <p className="text-xs text-slate-600">{t.keepEnd}</p>
    </Modal>
  );
}
function SummaryModal({ t, doc, lang, onClose }) {
  const [l, setL] = useState(lang), [notes, setNotes] = useState(false), auto = useMemo(() => summaryText(doc, l, notes), [doc, l, notes]);
  const [text, setText] = useState(auto), [done, setDone] = useState(false), box = useRef(null);
  useEffect(() => { setText(auto); }, [auto]);
  useEffect(() => { setDone(false); }, [text]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); } catch (e) { box.current.focus(); box.current.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} setDone(ok); }
  };
  return (
    <Modal title={t.sumT} t={t} onClose={onClose} footer={<div className="flex items-center gap-3"><span role="status" className="text-xs font-semibold text-indigo-700">{done ? t.sumCopied : ''}</span><button data-sum-copy className={PRIMARY} onClick={copy}>{t.sumCopy}</button></div>}>
      <p className="text-xs text-slate-600">{t.sumNote}</p>
      <Seg label={t.sumLang} value={l} options={[['en', 'English'], ['th', 'ไทย']]} onChange={setL} />
      <textarea ref={box} data-sum aria-label={t.sumT} lang={l} rows={13} className="w-full rounded-lg border border-slate-300 bg-white text-slate-800 p-2.5 text-base sm:text-sm leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} />
      <label className="flex items-center gap-2 text-xs text-slate-700 min-h-[34px]"><input type="checkbox" data-sum-notes className="w-4 h-4 accent-indigo-600" checked={notes} onChange={(e) => setNotes(e.target.checked)} />{t.sumNotes}</label>
    </Modal>
  );
}
// The rows stay in place while they are filled in; opening the list again shows what is left
function MissingModal({ t, lang, doc, lay, act, onPerson, onClose }) {
  const [start] = useState(() => familyGaps(doc)), ask = useRef(null), rows = start.rows.filter((x) => doc.people[x.id]);
  const set = (id, k, v) => act((d) => { d.people[id][k] = v; }, k === 'health' ? null : `${id}.${k}`);
  const small = `${FIELD} !w-[5.5rem]`;
  return (
    <Modal title={t.missT} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      <p className="text-xs text-slate-600">{rows.length || start.sides.length ? t.missNote : t.missNone}</p>
      {rows.length > 3 && <button type="button" data-to-ask onClick={() => ask.current.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' })} className={`${BTN} min-h-[36px] px-3`}>{t.missAsk}<Icon d={I.down} className="w-3.5 h-3.5" /></button>}
      {start.sides.map((n) => <div key={n} data-miss-side={n} className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700"><span className="flex-1 min-w-[9rem]">{t.missSide(t['side' + n])}</span><Toggle on={doc.unk[n]} onClick={() => act((d) => { d.unk[n] = !d.unk[n]; })}>{t.missSideUnk}</Toggle></div>)}
      {rows.length > 0 && <ul className="divide-y divide-slate-200 border-y border-slate-200">{rows.map((x) => { const p = doc.people[x.id], sick = Object.keys(p.aff).length > 0; return (
        <li key={x.id} data-miss={x.id} className="py-2.5 space-y-1.5">
          <button onClick={() => onPerson(x.id)} className="min-h-[30px] text-left text-xs font-bold text-indigo-700 hover:underline">{placeName(lay, x.id)} <span className="font-semibold text-slate-600">{x.id === doc.proband ? t.proband : relationTo(doc, x.id, lang)}</span></button>
          <div className="flex flex-wrap items-end gap-2">
            {x.onset.filter((c) => c in p.aff).map((c) => <label key={c} className="block"><Label>{doc.conditions.find((y) => y.id === c).name}: {t.onset}</Label><input data-miss-onset={c} className={small} maxLength={20} value={p.aff[c]} onChange={(e) => { const v = e.target.value; act((d) => { d.people[x.id].aff[c] = v; }, `${x.id}.${c}`); }} /></label>)}
            {x.age && <label className="block"><Label>{p.status === 'dead' ? t.ageDead : t.age}</Label><input data-miss-age className={small} maxLength={40} value={p.age} onChange={(e) => set(x.id, 'age', e.target.value)} /></label>}
            {x.cause && <label className="block flex-1 min-w-[9rem]"><Label>{t.missCause}</Label><input data-miss-cause className={FIELD} maxLength={200} value={p.notes} onChange={(e) => set(x.id, 'notes', e.target.value)} /></label>}
            {x.health && !sick && <div role="group" aria-label={t.health} className="flex flex-wrap gap-1.5">{[['well', t.sWell], ['unknown', t.sUnk]].map(([k, l]) => <Toggle key={k} data-miss-health={k} on={p.health === k} onClick={() => set(x.id, 'health', p.health === k ? '' : k)}>{l}</Toggle>)}</div>}
          </div>
        </li>); })}</ul>}
      <section ref={ask} className="space-y-2"><h3 className="text-sm font-extrabold text-slate-800">{t.missAsk}</h3><p className="text-xs text-slate-600">{t.missAskNote}</p>
        {ASK.map((k) => { const v = askedOf(doc, k); return (
          <div key={k} role="group" aria-label={negName(k, t)} data-ask-dx={k} className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-700"><span className="flex-1 min-w-[8rem]">{negName(k, t)}</span>
            {v === 'yes' ? <span className="text-slate-600 min-h-[34px] flex items-center">{t.askYes}: {kinWith(doc, k).slice(0, 4).map((x) => placeName(lay, x)).join(', ')}{kinWith(doc, k).length > 4 ? ' …' : ''}</span>
              : [['no', t.askNo], ['unk', t.askDk]].map(([a, l]) => <Toggle key={a} data-ask-set={a} on={v === a} onClick={() => act((d) => { if (v === a) delete d.asked[k]; else d.asked[k] = a; })}>{l}</Toggle>)}
          </div>); })}
      </section>
    </Modal>
  );
}
function QuickStart({ t, onTour, kept, keepOn, hasWork, onCreate, onClose, onExample, onGuide }) {
  const [q, setQ] = useState({ sex: 'F', brothers: 0, sisters: 0, sons: 0, daughters: 0, grandparents: true, pUncles: 0, pAunts: 0, mUncles: 0, mAunts: 0 });
  const step = (k) => <Stepper key={k} label={t[k]} value={q[k]} onChange={(v) => setQ({ ...q, [k]: v })} />;
  return (
    <Modal title={t.quick} t={t} onClose={onClose} footer={<><button type="button" data-example className={`${BTN} h-10 px-3`} onClick={onExample}>{t.example}</button><button type="button" data-guide className={`${BTN} h-10 px-3 ml-1.5 mr-auto`} onClick={onGuide}>{t.guide}</button><button className={PRIMARY} data-create onClick={() => onCreate(q)}>{t.create}</button></>}>
      {kept}
      {onTour && <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs text-slate-700"><span>{t.tourNew}</span><button type="button" data-tour-start onClick={onTour} className="min-h-[34px] font-bold text-indigo-700 underline">{t.tourGo}</button></div>}
      <p className="text-xs text-slate-600">{t.quickSub}{hasWork ? ' ' + t.replace : ''}</p>
      <Seg label={t.patient} value={q.sex} options={['F', 'M', 'U'].map((s) => [s, t[s]])} onChange={(sex) => setQ({ ...q, sex })} />
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5">{['brothers', 'sisters', 'sons', 'daughters'].map(step)}</div>
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 border-t border-slate-200 pt-3">{['pUncles', 'mUncles', 'pAunts', 'mAunts'].map(step)}</div>
      <label className="flex items-center gap-2 text-xs text-slate-700 min-h-[34px]"><input type="checkbox" className="w-4 h-4 accent-indigo-600" checked={q.grandparents} onChange={(e) => setQ({ ...q, grandparents: e.target.checked })} />{t.gp}</label>
      <p className="text-[11px] text-slate-500">{keepOn ? t.privacyKeep : t.privacy}</p>
    </Modal>
  );
}

function KeyModal({ t, dark, onClose }) {
  const P = (o) => ({ ...blankPerson('k', 'M'), ...o });
  const one = [{ id: 'c1' }], ink = 'currentColor', paper = 'transparent';
  const items = [
    [P({}), t.M], [P({ sex: 'F' }), t.F], [P({ sex: 'U' }), t.U], [P({ aff: { c1: '' } }), t.affected, one],
    [P({ sex: 'F', car: { c1: 1, c2: 1 } }), t.carrierKey, [{ id: 'c1' }, { id: 'c2' }]], [P({ sex: 'F', gene: 'presym' }), t.presym], [P({ status: 'dead' }), t.dead], [P({ sex: 'U', count: 3 }), t.several], [P({ sex: 'U', count: 2, many: true }), t.manyK],
    [P({ sex: 'U', status: 'preg' }), t.preg], [P({ sex: 'U', status: 'sb' }), t.sb + ' (SB)'], [P({ status: 'sab' }), t.sab + ' (SAB)'], [P({ status: 'top' }), t.top + ' (TOP)'],
    [P({ status: 'ect' }), t.ect + ' (ECT)'], [P({ adopted: 'in' }), t.adoptK], [P({ sex: 'F', aff: { c1: '' } }), t.probandK, one, true], [P({ sex: 'F', consultand: true }), t.consK],
    [P({}), t.donorK, null, false, 'D'], [P({ sex: 'F' }), t.gestK, null, false, 'G'], [P({ reviewed: true }), t.reviewedK],
  ];
  const line = (d, label) => [<svg viewBox="-40 -26 80 52" className="w-16 h-11 shrink-0" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden="true">{d}</svg>, label];
  const pair = <><rect x="-38" y="-9" width="18" height="18" /><circle cx="29" r="9" /></>;
  const tw = <><rect x="-27" y="6" width="16" height="16" /><rect x="11" y="6" width="16" height="16" /><path d="M0 -24V-16L-19 6M0 -16L19 6" /></>;
  const lines = [
    line(<>{pair}<path d="M-20 0H20" /></>, t.couple), line(<>{pair}<path d="M-20 0H20" strokeDasharray="5 4" /></>, t.cohab), line(<>{pair}<path d="M-20 0H20M-3 7L3 -7" /></>, t.sep), line(<>{pair}<path d="M-20 0H20M-5 7L1 -7M1 7L7 -7" /></>, t.div),
    line(<>{pair}<path d="M-20 -2.5H20M-20 2.5H20" /></>, t.consL), line(<><rect x="-38" y="-20" width="16" height="16" /><circle cx="30" cy="-12" r="8" /><path d="M-22 -12H22M0 -12V12M-8 12H8" /></>, t.childK1), line(<><rect x="-38" y="-20" width="16" height="16" /><circle cx="30" cy="-12" r="8" /><path d="M-22 -12H22M0 -12V12M-8 12H8M-8 17H8" /></>, t.childK2), line(<>{tw}<path d="M-10 -5H10" /></>, t.twinsMz), line(tw, t.twinsDz), line(<>{tw}<text y="2" textAnchor="middle" fontSize="13" fontWeight="700" fill="currentColor" stroke="none">?</text></>, t.unkTwin),
  ];
  return (
    <Modal title={t.key} t={t} onClose={onClose}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-800">
        {items.map(([p, label, conds, prob, letter], i) => <div key={i} className="flex items-center gap-2 text-[11px] leading-tight min-w-0"><svg viewBox="-50 -30 86 66" className="w-14 h-12 shrink-0" fontFamily={FONT} aria-hidden="true"><PersonSymbol p={p} conds={conds || []} uid={'key' + i} ink={ink} paper={paper} proband={prob} letter={letter} /></svg><span className="min-w-0">{label}</span></div>)}
        {lines.map(([svg, label], i) => <div key={'l' + i} className="flex items-center gap-1 text-[11px] leading-tight min-w-0">{svg}<span className="min-w-0">{label}</span></div>)}
        {TIES.map((k) => <div key={k} className="flex items-center gap-2 min-h-[28px] text-[11px] leading-tight min-w-0"><TieIcon type={k} dark={dark} /><span className="min-w-0">{t[k]}</span></div>)}
        <div className="flex items-center gap-2 min-h-[28px] text-[11px] leading-tight min-w-0"><svg viewBox="-26 -9 52 18" className="w-11 h-4 shrink-0" aria-hidden="true"><rect x="-24" y="-7" width="48" height="14" rx="5" fill="none" stroke={HOME_LINE(dark)} strokeWidth="1.8" strokeDasharray="6 4" /></svg><span className="min-w-0">{t.homeK}</span></div>
      </div>
      <p className="text-[11px] text-slate-600">{t.numK}</p>
      <p className="text-[11px] text-slate-600">{t.keySource} {REFS.map(([n, u]) => <React.Fragment key={u}><a className="text-indigo-600 underline" href={u} target="_blank" rel="noopener noreferrer">{n}</a>, </React.Fragment>)}<a className="text-indigo-600 underline" href={REF_URL} target="_blank" rel="noopener noreferrer">University of Iowa, How to Draw a Pedigree</a></p>
      <p className="text-[11px] text-slate-600">{t.disc}</p>
      <p className="text-[11px] text-slate-600">{t.privacy}</p>
      <p className="text-[11px] font-semibold text-slate-600">Made by Warodom Phaenthong, M.D.</p>
    </Modal>
  );
}

const KEYS = [['find', 'Ctrl+F'], ['copy', 'Ctrl+C'], ['selAll', 'Ctrl+A'], ['selRow', (x) => x.selAdd], ['editText', 'F2'], ['undo', 'Ctrl+Z'], ['redo', 'Ctrl+Y'], ['save', 'Ctrl+S'], ['open', 'Ctrl+O'], ['export', 'Ctrl+P'], ['entry', '/'], ['keysMenu', '?']];
function KeysModal({ t, on, setOn, onClose }) {
  const row = (label, key, off) => <li key={label} className={`flex items-center justify-between gap-3 py-1.5 text-sm text-slate-700 ${off ? 'opacity-50' : ''}`}><span>{label}</span><kbd className="px-2 py-0.5 rounded-md border border-slate-300 bg-slate-50 font-sans text-xs font-bold text-slate-700">{key}</kbd></li>;
  return (
    <Modal title={t.keysT} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      <div className="grid sm:grid-cols-2 gap-x-8">
        <ul>{Object.keys(ADD).map((k) => row(t[k], ADD[k][0].toUpperCase(), !on))}{row(t.dead, 'X', !on)}</ul>
        <ul>{KEYS.map(([k, x]) => row(t[k], typeof x === 'function' ? x(t) : x))}</ul>
      </div>
      <p className="text-xs text-slate-600">{t.keysNote}</p>
      <Toggle data-keys-on on={on} onClick={() => setOn(!on)}>{t.keysOn}</Toggle>
    </Modal>
  );
}
// Search in both languages, in the people's names too; British and American spelling count as the same
const plainText = (s) => s.toLowerCase().replace(/ae|oe/g, 'e');
const exampleText = () => Object.fromEntries(Object.keys(EXAMPLES).map((k) => [k, plainText([TEXT.en, TEXT.th].map((t) => [...t.cases[k], t.exTeach[k], t.exType[EX_INFO[k][0]], EX_INFO[k][1] ? t.inhT[EX_INFO[k][1]] : ''].join(' ')).join(' ') + ' ' + Object.values(EXAMPLES[k]().people).map((p) => p.name).join(' '))]));
// unsaved: the drawing on the screen is not in a file, so ask before an example takes its place
function ExamplesModal({ t, unsaved, onSave, onPick, onPractice, onClose }) {
  const [ask, setAsk] = useState(''), [q, setQ] = useState(''), [type, setType] = useState(''), [inh, setInh] = useState(''), hay = useMemo(exampleText, []);
  const all = Object.keys(EXAMPLES), words = plainText(q).split(/\s+/).filter(Boolean), kinds = (i) => [...new Set(all.map((k) => EX_INFO[k][i]).filter(Boolean))];
  const list = all.filter((k) => (!type || EX_INFO[k][0] === type) && (!inh || EX_INFO[k][1] === inh) && words.every((w) => hay[k].includes(w)));
  if (ask) return (
    <Modal key="ask" title={t.exAsk} t={t} onClose={onClose} footer={<div className="flex flex-wrap gap-1.5 justify-end"><button data-ex-back onClick={() => setAsk('')} className={`${BTN} h-10 px-3`}>{t.back}</button><button data-ex-go onClick={() => onPick(ask)} className={`${BTN} h-10 px-3`}>{t.exGo}</button><button data-ex-save className={PRIMARY} onClick={() => { onSave(); onPick(ask); }}>{t.exSave}</button></div>}>
      <p className="text-sm text-slate-700">{t.exAskQ(t.cases[ask][0])}</p>
    </Modal>
  );
  return (
    <Modal key="list" title={t.exPick} t={t} onClose={onClose} footer={<button data-to-practice onClick={onPractice} className={`${BTN} h-10 px-3`}><Icon d={I.quiz} className="w-3.5 h-3.5" />{t.prT}</button>}>
      <input data-ex-find type="search" className={FIELD} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.exFind} aria-label={t.exFind} />
      <Seg label={t.exKind} value={type} options={[['', t.exAll], ...kinds(0).map((k) => [k, t.exType[k]])]} onChange={setType} />
      <Seg label={t.exInh} value={inh} options={[['', t.exAll], ...kinds(1).map((k) => [k, t.inhT[k]])]} onChange={setInh} />
      <p role="status" className="sr-only">{t.exCount(list.length)}</p>
      {!list.length && <div data-ex-none className="text-sm text-slate-700">{t.exNone} <button type="button" data-ex-clear onClick={() => { setQ(''); setType(''); setInh(''); }} className="min-h-[36px] font-bold text-indigo-700 underline">{t.exClear}</button></div>}
      <ul className="space-y-2 min-h-[40vh]">{list.map((k) => <li key={k}><button type="button" data-ex={k} onClick={() => (unsaved ? setAsk(k) : onPick(k))} className="w-full text-left rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-3"><b className="block text-sm text-slate-800">{t.cases[k][0]}</b><span data-ex-teach className="block mt-0.5 text-xs font-bold text-indigo-700">{[t.exTeach[k], EX_INFO[k][1] && !t.exTeach[k].includes('X') && t.inhT[EX_INFO[k][1]]].filter(Boolean).join(' · ')}</span><span className="block mt-0.5 text-xs text-slate-600">{t.cases[k][1]}</span></button></li>)}</ul>
      <p className="text-xs text-slate-600">{t.exOpen}</p>
    </Modal>
  );
}
function GuideModal({ t, onClose, onExample, onTour }) {
  return (
    <Modal title={t.guide} t={t} onClose={onClose} footer={<><button data-example className={`${BTN} h-10 px-3`} onClick={onExample}>{t.example}</button><button data-tour-start className={`${BTN} h-10 px-3 ml-1.5 mr-auto`} onClick={onTour}>{t.tourT}</button><button className={PRIMARY} onClick={onClose}>{t.done}</button></>}>
      <ol className="space-y-3">{t.steps.map(([a, b], i) => <li key={i} className="flex gap-3"><span className="w-6 h-6 shrink-0 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center justify-center">{i + 1}</span><p className="text-sm text-slate-700 min-w-0"><b className="block text-slate-800">{a}</b>{b}</p></li>)}</ol>
    </Modal>
  );
}

function LogModal({ t, lang, onClose }) {
  return (
    <Modal title={t.log} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      <p data-checked className="text-xs text-slate-600">{t.checked} {new Date(`${CHECKED}-01T00:00`).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', { month: 'short', year: 'numeric' })}</p>
      {LOG.map((e) => <section key={e.v}><h3 className="text-sm font-bold text-slate-800">v{e.v} <span className="text-xs font-normal text-slate-600">{e.date}</span></h3><ul className="mt-1 pl-4 list-disc space-y-1 text-sm text-slate-700">{e[lang].map((x) => <li key={x}>{x}</li>)}</ul></section>)}
    </Modal>
  );
}

function ExportModal({ t, doc, lay, labels, share, setShare, page, setPage, onImage, onCopy, onPrint, onSend, onClose }) {
  const plan = sheetPlan(doc, lay, t, page), n = plan.pages.length, frames = pageFrames(plan, page);
  return (
    <Modal title={t.export} t={t} onClose={onClose} footer={<div className="flex flex-wrap gap-1.5 justify-end"><button data-copy onClick={onCopy} className={`${BTN} h-10 px-3`}><Icon d={I.copy} className="w-3.5 h-3.5" />{t.copy}</button>{['png', 'svg'].map((k) => <button key={k} data-export={k} onClick={() => onImage(k)} className={`${BTN} h-10 px-3`}>{t[k]}</button>)}<button data-send onClick={onSend} className={`${BTN} h-10 px-3`}><Icon d={I.send} className="w-3.5 h-3.5" />{t.send}</button><button data-print className={PRIMARY} onClick={onPrint}>{t.print}</button></div>}>
      <Seg label={t.version} value={share} options={[[false, t.full], [true, t.shareable]]} onChange={setShare} />
      {share ? <div className="space-y-1.5"><p className="text-xs text-slate-600">{t.shareHides}</p><p className="text-xs font-semibold text-slate-700">{t.shareWarn}</p></div> : <p className="text-xs text-slate-600">{t.fullWarn}</p>}
      {n > 1 && <Seg label={t.gPages} value={page.many} options={[[false, t.onePage], [true, t.manyPages(n)]]} onChange={(v) => setPage({ many: v })} />}
      <details data-page-set><summary className="text-xs font-bold text-slate-700 cursor-pointer py-1">{t.pageSet}: {t.papers[page.size]}, {page.land ? t.land : t.port}</summary><div className="pt-2"><PageSeg t={t} page={page} setPage={setPage} /></div></details>
      <div><Label>{t.preview}</Label><div data-preview className="preview rounded-lg border border-slate-200 overflow-hidden bg-white"><Sheet doc={doc} lay={lay} labels={labels} t={t} page={page} view={unite(frames.rects)}><PageLines rects={frames.rects} t={t} /></Sheet></div><p data-page-info className="pt-1 text-[11px] text-slate-600">{pageWord(t, frames)}{frames.pt < 5 ? ` ${t.pageSmall}` : ''}</p></div>
    </Modal>
  );
}

// The QR keeps its own white card in dark mode, so that it scans
function DonateModal({ t, onClose }) {
  return (
    <Modal title={t.donateT} t={t} onClose={onClose} size="max-w-sm">
      <p className="text-xs text-slate-600 text-center">{t.donateQ}</p>
      <div className="mx-auto w-fit max-w-full rounded-xl border border-slate-200 p-1.5" style={{ background: '#fff' }}><img data-donate-qr src={DONATE_QR} alt={t.donateAlt} className="block mx-auto w-auto max-w-full rounded-lg" style={{ maxHeight: '50vh' }} /></div>
      <p className="text-xs font-semibold text-slate-700 text-center">{t.donateScan}</p>
      <p className="text-[11px] text-slate-600 text-center">{t.donateNote}</p>
    </Modal>
  );
}

function ReviewModal({ t, lay, found, onPerson, onMissing, onClose }) {
  const who = (list) => list.map((x) => <button key={x} onClick={() => onPerson(x)} className="min-h-[30px] px-2 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold">{placeName(lay, x)}</button>);
  const rules = ['fhs', 'lynch', 'heart'], met = rules.filter((k) => found.hits.some((h) => h.rule === k));
  const about = (k) => <p className="text-xs text-slate-600">{t.ruleDo[k]} <a className="text-indigo-600 underline" href={RULE_REF[k][1]} target="_blank" rel="noopener noreferrer">{RULE_REF[k][0]}</a></p>;
  return (
    <Modal title={t.rTitle} t={t} onClose={onClose}>
      <p className="text-xs text-slate-600">{met.length ? t.rIntro : t.rNone}</p>
      {met.map((k) => <section key={k} data-rule={k} className="rounded-lg border border-slate-200 p-3 space-y-2"><h3 className="text-sm font-extrabold text-slate-800">{t.rule[k]}</h3>
        {found.hits.filter((h) => h.rule === k).map((h) => <div key={h.q} className="space-y-1">{h.q > 0 && <p className="text-xs font-semibold text-slate-700">{t.fhsQ[h.q]}</p>}<div className="flex flex-wrap gap-1">{who(h.who)}</div></div>)}
        {about(k)}</section>)}
      {found.ask.length > 0 && <div data-ask className="space-y-1"><p className="text-xs font-semibold text-slate-700">{t.rAsk}</p><div className="flex flex-wrap gap-1">{who(found.ask)}</div></div>}
      {met.length < rules.length && <div className="space-y-2 border-t border-slate-200 pt-3"><Label>{t.rChecked}</Label>{rules.filter((k) => !met.includes(k)).map((k) => <div key={k}><p className="text-xs font-semibold text-slate-700">{t.rule[k]}</p>{about(k)}</div>)}</div>}
      <button data-to-missing onClick={onMissing} className={`${BTN} min-h-[36px] px-3`}><Icon d={I.miss} className="w-3.5 h-3.5" />{t.missGo}</button>
      <p className="text-[11px] text-slate-600">{t.rLimits}</p>
    </Modal>
  );
}

function DetailsModal({ t, doc, setMeta, showNames, setShowNames, showRel, setShowRel, short, setShort, onClose }) {
  const f = (k, label, type) => <Input label={label} type={type || 'text'} value={doc.meta[k]} onChange={(v) => setMeta(k, v)} />;
  return (
    <Modal title={t.details} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      <p className="text-xs text-slate-600">{t.dHint}</p>
      {f('title', t.dTitle)}{f('why', t.why)}{f('informant', t.dInf)}{f('recorder', t.dRec)}{f('date', t.dDate, 'date')}
      <label className="flex items-center gap-2 text-xs text-slate-700 min-h-[34px]"><input type="checkbox" className="w-4 h-4 accent-indigo-600" checked={showNames} onChange={(e) => setShowNames(e.target.checked)} />{t.showNames}</label>
      <label className="flex items-center gap-2 text-xs text-slate-700 min-h-[34px]"><input type="checkbox" data-short className="w-4 h-4 accent-indigo-600" checked={short} onChange={(e) => setShort(e.target.checked)} />{t.shortDx}</label>
      <label className="flex items-center gap-2 text-xs text-slate-700 min-h-[34px]"><input type="checkbox" data-show-rel className="w-4 h-4 accent-indigo-600" checked={showRel} onChange={(e) => setShowRel(e.target.checked)} />{t.showRel}</label>
    </Modal>
  );
}

/* ---------- Person panel ---------- */
const Toggle = ({ on, onClick, children, ...rest }) => <button type="button" aria-pressed={on} onClick={onClick} className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold ${on ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`} {...rest}>{children}</button>;
// How the partner is related: choose, then the shared ancestors are drawn. u: the couple, or nothing for a new partner.
const relPartner = (id) => (d) => { addPartner(d, id); unionsOf(d, id).slice(-1)[0].consang = 'yes'; };
function KinPick({ t, id, u, onKin, onOther }) {
  const [kind, setKind] = useState('c1'), [mine, setMine] = useState(0), [theirs, setTheirs] = useState(0), [n, m] = KIN[kind] || [0, 0], sides = [[0, t.father], [1, t.mother]];
  return (
    <div data-kin-pick className="space-y-3">
      <Seg label={t.kinIs} value={kind} options={[...Object.keys(KIN), 'other'].map((k) => [k, t.kinT[k]])} onChange={setKind} />
      {n > 1 && <Seg label={t.kinMine} value={mine} options={sides} onChange={setMine} />}
      {m > 1 && <Seg label={t.kinTheirs} value={theirs} options={sides} onChange={setTheirs} />}
      {kind !== 'other' && <><p className="text-[11px] text-slate-600">{kind === 'sb' ? t.kinSibHint : t.kinHint}</p><button type="button" data-kin-draw onClick={() => onKin(id, u ? u.id : '', kind, mine, theirs)} className={`${PRIMARY} !h-9 !text-xs`}>{kind === 'sb' ? t.kinSib : t.kinDraw}</button></>}
      {kind === 'other' && onOther && <button type="button" data-kin-other onClick={onOther} className={`${PRIMARY} !h-9 !text-xs`}>{t.plus.partner}</button>}
      {kind === 'other' && !onOther && u && <Input label={t.degree} placeholder={t.degreePh} value={u.degree} onChange={u.setDegree} maxLength={40} />}
    </div>
  );
}
function UnionFields({ t, doc, u, me, act, setUnion, onKin }) {
  const kin = kinship(doc, u.a, u.b), over = u.status === 'sep' || u.status === 'div', text = (k) => (v) => act((d) => { d.unions[u.id][k] = v; }, `${u.id}.${k}`);
  return (
    <>
      <Seg label={t.pStatus} value={u.status} options={UNION_STATUS.map((x) => [x, t[x || 'together']])} onChange={(v) => setUnion(u.id, 'status', v)} />
      <div className="grid grid-cols-2 gap-2 items-end"><Input label={t.year} value={u.year} onChange={text('year')} maxLength={8} />{over && <Input label={t.endYear} value={u.endYear} onChange={text('endYear')} maxLength={8} />}</div>
      <Toggle on={isConsang(doc, u)} onClick={() => setUnion(u.id, 'consang', isConsang(doc, u) ? 'no' : 'yes')}>{t.consang}</Toggle>
      {isConsang(doc, u) && !kin && <KinPick t={t} id={me || u.a} u={{ ...u, setDegree: text('degree') }} onKin={onKin} />}
      {isConsang(doc, u) && kin && <div data-f><Label>{t.fCoef}</Label><p className="text-sm font-bold text-slate-800">{fraction(kinCoef(doc, u.a, u.b))} <span className="text-xs font-semibold text-slate-600">{kinName(doc, u, t)}</span></p><p className="text-[11px] text-slate-600">{t.fNote}</p></div>}
      {!u.children.length && <Seg label={t.childless} value={u.childless} options={[['', t.notRec], ['choice', t.choice], ['infertile', t.infertile]]} onChange={(v) => setUnion(u.id, 'childless', v)} />}
      {!u.children.length && u.childless && <Input label={t.reason} placeholder={t.reasonPh} value={u.reason} onChange={text('reason')} maxLength={26} />}
    </>
  );
}
const ROUND = 'w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100';
const SIDE = 'side bg-white border-t lg:border-t-0 lg:border-l border-slate-200 shrink-0 h-[44%] lg:h-auto lg:w-72 [@media(min-width:700px)]:!w-80 flex flex-col min-h-0';
const SideHead = ({ t, title, sub, onClose, children }) => (
  <div className="flex items-center justify-between pl-4 pr-2 py-1.5 border-b border-slate-200 shrink-0">
    <h2 className="text-lg font-extrabold text-slate-800 leading-tight min-w-0">{title}<span data-relation className="text-xs font-semibold text-slate-500 ml-2">{sub}</span></h2>
    <span className="flex shrink-0">{children}<button onClick={onClose} aria-label={t.shut} title={t.shut} className={ROUND}><Icon d={I.x} /></button></span>
  </div>
);
const TABS = ['fam', 'health', 'more'];
// Someone just added: type the age at once, without leaving the person being asked about
function QuickAge({ t, lang, doc, lay, fresh, act, onNext, onHealth }) {
  const id = fresh[0], p = doc.people[id], box = useRef(null), born = p.status === 'alive' || p.status === 'dead';
  useEffect(() => { if (box.current) box.current.focus({ preventScroll: true }); }, [id]);
  return (
    <form data-quick onSubmit={(e) => { e.preventDefault(); if (fresh.length < 2 && box.current) box.current.blur(); onNext(); }} className="shrink-0 px-4 py-2 border-b border-slate-200 bg-slate-50 space-y-1.5">
      <p className="text-xs text-slate-700" aria-live="polite">{t.added}: <b>{placeName(lay, id)}</b> {relationTo(doc, id, lang)}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <input ref={box} data-quick-age aria-label={`${born ? t.age : t.ageGest}: ${placeName(lay, id)}`} placeholder={born ? t.age : t.ageGest} enterKeyHint={fresh.length > 1 ? 'next' : 'done'} className={`${FIELD} flex-1 min-w-[60px]`} maxLength={40} autoComplete="off" value={p.age} onChange={(e) => { const v = e.target.value; act((d) => { d.people[id].age = v; }, `${id}.age`); }} />
        {born && <Toggle on={p.status === 'dead'} onClick={() => act((d) => { d.people[id].status = p.status === 'dead' ? 'alive' : 'dead'; })}>{t.dead}</Toggle>}
        <Toggle data-quick-health onClick={() => onHealth(id)}>{t.tabs.health}</Toggle>
        <button data-quick-next className={`${PRIMARY} !h-9 !px-3 !text-xs`}>{fresh.length > 1 ? t.next : t.done}</button>
      </div>
    </form>
  );
}
// Opened by tapping a partner line or a relationship line
function LinePanel({ t, doc, lay, id, act, setUnion, onKin, dark, onClose }) {
  const u = doc.unions[id], m = doc.ties.find((x) => x.id === id), [a, b] = u ? [u.a, u.b] : [m.a, m.b];
  return (
    <section data-line-panel aria-label={u ? t.partners : t.between} className={SIDE}>
      <SideHead t={t} title={`${placeName(lay, a)} ${!u && m.type === 'abuse' ? '→' : '–'} ${placeName(lay, b)}`} sub={u ? t.partners : t.between} onClose={onClose} />
      <div className="overflow-y-auto p-4 space-y-4 flex-1 min-h-0">
        {u ? <UnionFields t={t} doc={doc} u={u} act={act} setUnion={setUnion} onKin={onKin} /> : <>
          <div className="grid grid-cols-2 gap-1.5">{TIES.map((k) => <button key={k} data-set-tie={k} aria-pressed={m.type === k} onClick={() => act((d) => { d.ties.find((x) => x.id === id).type = k; })} className={`flex items-center gap-1.5 min-h-[38px] px-2 rounded-lg border text-left text-[11px] font-semibold leading-tight text-slate-700 ${m.type === k ? 'bg-indigo-50 border-indigo-600' : 'bg-white border-slate-200 hover:bg-slate-50'}`}><TieIcon type={k} dark={dark} /><span className="min-w-0">{t[k]}</span></button>)}</div>
          <div className="flex flex-wrap gap-1.5">
            {m.type === 'abuse' && <button onClick={() => act((d) => { const x = d.ties.find((y) => y.id === id); [x.a, x.b] = [x.b, x.a]; })} className={`${BTN} min-h-[36px] px-3`}><Icon d={I.swap} className="w-3.5 h-3.5" />{t.harmer}</button>}
            <button data-delete-tie onClick={() => act((d) => { setTie(d, m.a, m.b, ''); return null; })} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"><Icon d={I.trash} className="w-3.5 h-3.5" />{t.tieDel}</button>
          </div></>}
      </div>
    </section>
  );
}
// A small family: outlined = the selected person, filled = who is added. sex: M square, F circle, U diamond.
const RelIcon = ({ k, sex = 'U', className = 'w-6 h-5' }) => {
  const dot = (x, y, q, on) => { const a = { fill: on ? 'currentColor' : 'none' }; return q === 'M' ? <rect x={x - 3.5} y={y - 3.5} width="7" height="7" {...a} /> : q === 'F' ? <circle cx={x} cy={y} r="3.7" {...a} /> : <path d={`M${x} ${y - 4.4}l4.4 4.4-4.4 4.4-4.4-4.4z`} {...a} />; };
  const [lines, marks] = {
    parents: ['M9.5 5h9M14 5v8', [dot(6, 5, 'M', 1), dot(22, 5, 'F', 1), dot(14, 17, 'M')]],
    partner: ['M9.5 11h9', [dot(6, 11, sex === 'M' ? 'F' : 'M'), dot(22, 11, sex, 1)]],
    sib: ['M6 11.5V4h16v7.5M14 4V1', [dot(6, 15, 'M'), dot(22, 15, sex, 1)]],
    child: ['M14 8.5v4.5', [dot(14, 5, 'M'), dot(14, 17, sex, 1)]],
    twin: ['M6 11.5L14 2l8 9.5', [dot(6, 15, 'M'), dot(22, 15, 'M', 1)]],
  }[k];
  return <svg viewBox="0 0 28 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" className={className} aria-hidden="true"><path d={lines} />{marks.map((m, i) => React.cloneElement(m, { key: i }))}</svg>;
};
// What can be added to a person, the letter key for it, and its icon
const ADD = { parents: ['a', 'parents'], partner: ['p', 'partner'], brother: ['b', 'sib', 'M'], sister: ['s', 'sib', 'F'], twin: ['t', 'twin'], son: ['n', 'child', 'M'], daughter: ['d', 'child', 'F'], pregnancy: ['g', 'child', 'U'] };
const isBorn = (p) => p.status === 'alive' || p.status === 'dead';
const canPair = (doc, a, b) => isBorn(doc.people[a]) && isBorn(doc.people[b]) && mayPair(doc, a, b);
const canAdd = (doc, id, how) => (how === 'parents' ? !parentsOf(doc, id) : ['brother', 'sister', 'twin'].includes(how) || isBorn(doc.people[id]));
const addIcon = (doc, id, how, cls) => <RelIcon k={ADD[how][1]} sex={how === 'partner' ? (id ? opposite(doc.people[id].sex) : 'F') : ADD[how][2]} className={cls} />;
// Mark a condition on a person; a new one is added to the pedigree first
const clearPerson = (d, id) => { const p = d.people[id]; d.people[id] = { ...blankPerson(id, p.sex), twin: p.twin, zyg: p.zyg, nudge: p.nudge }; };
const addDxTo = (d, id, name, code) => {
  let c = d.conditions.find((x) => (code ? x.code === code : x.name.toLowerCase() === name.toLowerCase()));
  if (!c) { c = { id: 'c' + d.next++, name, code }; d.conditions.push(c); }
  delete d.people[id].car[c.id];
  if (!(c.id in d.people[id].aff)) d.people[id].aff[c.id] = '';
};
const markDx = (d, id, c, kind) => { const q = d.people[id], on = c in q[kind]; delete q.aff[c]; delete q.car[c]; if (!on) q[kind][c] = kind === 'aff' ? '' : 1; };
// The conditions this family does not have yet stay folded away; with none recorded they are all there is, so they show
function MoreDx({ t, doc, children }) {
  const none = !doc.conditions.length, [open, setOpen] = useState(none);
  useEffect(() => { setOpen(none); }, [none]);
  return <details data-more-dx open={open} onToggle={(e) => setOpen(e.currentTarget.open)}><summary className="text-xs font-bold text-slate-700 cursor-pointer py-1">{none ? t.common : t.moreDx}</summary><div className="flex flex-wrap gap-1.5 pt-1">{children}</div></details>;
}
const mini = (sex) => <svg viewBox="-23 -23 46 46" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">{shapeOf({ sex, status: 'alive' })}</svg>;
function Panel({ onThal, t, lang, doc, lay, id, act, grow, fresh, setFresh, tab, setTab, step, ageAt, onHealth, pickU, setUid, wide, setField, setUnion, onKin, startLink, startTie, startArt, editHome, dark, onClose }) {
  const p = doc.people[id], pu = parentsOf(doc, id), us = unionsOf(doc, id);
  const [cond, setCond] = useState('');
  const body = useRef(null);
  useEffect(() => { setCond(''); }, [id]);
  useEffect(() => { if (body.current) body.current.scrollTop = 0; }, [id, tab]);
  useEffect(() => { const e = ageAt && body.current && body.current.querySelector('[data-age]'); if (e) { e.focus(); e.select(); } }, [ageAt]);
  const born = p.status === 'alive' || p.status === 'dead';
  const rel = Object.keys(ADD).map((k) => [k, addIcon(doc, id, k), () => grow(k, id, ADD[k][1] === 'child' ? pickU : undefined), !canAdd(doc, id, k)]);
  const addDx = (name, code) => act((d) => { addDxTo(d, id, name, code); });
  const addCond = (e) => { e.preventDefault(); const name = cond.trim(); if (name) { addDx(name, codeFor(name)); setCond(''); } };
  const mark = (c, kind) => act((d) => { markDx(d, id, c, kind); });
  const nudge = (n) => act((d) => { d.people[id].nudge = Math.round(lay.pos[id].x - lay.auto[id] + n); });
  const solo = born && !us.length;
  const loss = !us.length && id !== doc.proband && <Seg label={t.lossT} value={p.status} options={STATUSES.map((x) => [x, t[x]])} onChange={(v) => setField(id, 'status', v)} />;
  const arrowOnly = id === doc.proband && !Object.keys(p.aff).length; // a patient who is well is drawn as a consultand
  const gone = id === doc.proband ? 0 : removalSet(doc, id).length;
  return (
    <section aria-label={placeName(lay, id)} data-panel className={SIDE}>
      <SideHead t={t} title={placeName(lay, id)} sub={id === doc.proband ? t.proband : relationTo(doc, id, lang)} onClose={onClose}>{Object.keys(doc.people).length > 1 && [[-1, I.left, t.prevP], [1, I.right, t.nextP]].map(([n, ic, l]) => <button key={n} data-step={n} onClick={() => step(n)} aria-label={l} title={l} className={ROUND}><Icon d={ic} /></button>)}</SideHead>
      <div role="tablist" aria-label={placeName(lay, id)} className="flex shrink-0 border-b border-slate-200 px-2">{TABS.map((k, i) => <button key={k} role="tab" data-tab={k} id={'tab-' + k} aria-controls="panel-body" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)} onKeyDown={(e) => { const n = { ArrowLeft: 2, ArrowRight: 1 }[e.key]; if (n) { const to = TABS[(i + n) % 3]; setTab(to); e.currentTarget.parentNode.querySelector(`[data-tab=${to}]`).focus(); } }} className={`flex-1 h-10 text-xs font-bold border-b-2 ${tab === k ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-600'}`}>{t.tabs[k]}</button>)}</div>
      {fresh.length > 0 && <QuickAge t={t} lang={lang} doc={doc} lay={lay} fresh={fresh} act={act} onNext={() => setFresh(fresh.slice(1))} onHealth={onHealth} />}
      <div ref={body} role="tabpanel" id="panel-body" aria-labelledby={'tab-' + tab} className="overflow-y-auto p-4 space-y-4 flex-1 min-h-0">
        {tab === 'fam' && <>
        <div role="group" aria-label={t.addRel}>
          {!wide && <Label>{t.addRel}</Label>}
          <div className={`grid grid-cols-4 gap-1.5 ${wide ? 'hidden' : ''}`}>
            {rel.map(([k, icon, go, off]) => <button key={k} data-add={k} disabled={off} onClick={go} className="flex flex-col items-center justify-center gap-1 min-h-[52px] rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold leading-tight px-0.5 min-w-0">{icon}<span>{t[k]}</span></button>)}
          </div>
          {us.length > 1 && <div className="mt-3"><Seg label={t.childWith} value={pickU} options={us.map((u) => [u.id, placeName(lay, partnerIn(u, id))])} onChange={setUid} /></div>}
          {born && <details key={'kin' + id + us.length} className={wide ? 'hidden' : 'mt-3'} data-kin>
            <summary className="text-xs font-bold text-slate-700 cursor-pointer">{t.kinQ}</summary>
            <div className="pt-2 space-y-3">
              <KinPick t={t} id={id} onKin={onKin} onOther={() => grow(relPartner(id), id)} />
              <div><p className="text-[11px] text-slate-600 mb-1.5">{t.kinOr}</p><button onClick={startLink} data-link className={`${BTN} min-h-[36px] px-3`}><Icon d={I.link} className="w-3.5 h-3.5" />{t.linkP}</button></div>
            </div>
          </details>}
          <details className="mt-3" data-more-relatives>
            <summary className="text-xs font-bold text-slate-700 cursor-pointer">{t.moreRel}</summary>
            {[0, 1].map((side) => {
              const par = pu && fatherMother(doc, pu)[side];
              return (
                <div key={side} role="group" aria-label={t['side' + side]} className="pt-2">
                  <Label>{t['side' + side]}</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {[['gparents', (d) => { addGrandparents(d, id, side); }, par && parentsOf(doc, par)], ['uncle', (d) => { addUncleAunt(d, id, side, 'M'); }], ['aunt', (d) => { addUncleAunt(d, id, side, 'F'); }], ['halfB', (d) => { addHalfSibling(d, id, side, 'M'); }], ['halfS', (d) => { addHalfSibling(d, id, side, 'F'); }]].map(([k, go, off]) => <button key={k} data-add={k + side} disabled={!!off} onClick={() => grow(go, id, k === 'gparents')} className="min-h-[34px] px-2.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold">{t[k]}</button>)}
                  </div>
                </div>
              );
            })}
          </details>
        </div>

        {us.map((u) => (
          <div key={u.id} className="border-t border-slate-200 pt-3 space-y-3">
            <Label>{t.withP} {placeName(lay, partnerIn(u, id))}{kinship(doc, u.a, u.b) ? ` · ${kinName(doc, u, t)}` : ''}</Label>
            <UnionFields t={t} doc={doc} u={u} me={id} act={act} setUnion={setUnion} onKin={onKin} />
          </div>
        ))}
        {solo && <div className="border-t border-slate-200 pt-3 space-y-3"><Seg label={t.childless} value={p.childless} options={[['', t.notRec], ['choice', t.choice], ['infertile', t.infertile]]} onChange={(v) => setField(id, 'childless', v)} />{p.childless && <Input label={t.reason} placeholder={t.reasonPh} value={p.reason} onChange={(v) => setField(id, 'reason', v)} maxLength={40} />}</div>}

        {(!wide || doc.ties.some((x) => x.a === id || x.b === id)) && <div role="group" aria-label={t.ties} className="border-t border-slate-200 pt-3">
          <Label>{t.ties}</Label>
          {doc.ties.filter((x) => x.a === id || x.b === id).map((x) => { const o = x.a === id ? x.b : x.a, r = relationTo(doc, o, lang); return (
            <div key={x.id} data-tie-row className="flex items-center gap-2 text-xs text-slate-700 min-h-[36px]"><TieIcon type={x.type} dark={dark} /><span className="flex-1 min-w-0"><b>{placeName(lay, o)}</b>{r && ` ${r}`} · {t[x.type]}{x.type === 'abuse' ? ` ${t.by} ${placeName(lay, x.a)}` : ''}</span>
              <button aria-label={`${t.tieDel}: ${placeName(lay, o)}`} title={t.tieDel} onClick={() => act((d) => { setTie(d, x.a, x.b, ''); })} className="w-8 h-9 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"><Icon d={I.x} className="w-3.5 h-3.5" /></button></div>
          ); })}
          {!wide && <div className="grid grid-cols-2 gap-1.5">{TIES.map((k) => <button key={k} data-tie-type={k} onClick={() => startTie(k)} className="flex items-center gap-1.5 min-h-[38px] px-2 rounded-lg border text-left text-[11px] font-semibold leading-tight bg-white border-slate-200 text-slate-700 hover:bg-slate-50"><TieIcon type={k} dark={dark} /><span className="min-w-0">{k === 'abuse' ? t.abuseBy : t[k]}</span></button>)}</div>}
        </div>}
        <div role="group" aria-label={t.homes} className="border-t border-slate-200 pt-3">
          <Label>{t.homes}</Label>
          <div className="flex flex-wrap gap-1.5">
            {doc.homes.map((m, i) => { const inn = m.members.includes(id), nm = m.name || t.homeN(i + 1); return (
              <span key={m.id} className="inline-flex max-w-full"><button aria-pressed={inn} onClick={() => act((d) => { saveHome(d, m.id, m.name, inn ? m.members.filter((x) => x !== id) : [...m.members, id]); })} className={`min-h-[34px] px-2.5 rounded-l-lg border text-xs font-semibold break-words min-w-0 ${inn ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{nm}</button><button onClick={() => editHome(m.id)} aria-label={`${t.homeName}: ${nm}`} title={t.homeName} className="w-9 rounded-r-lg border border-l-0 flex items-center justify-center shrink-0 bg-white border-slate-200 text-slate-700 hover:bg-slate-50"><Icon d={I.edit} className="w-3.5 h-3.5" /></button></span>
            ); })}
            <button data-new-home onClick={() => editHome(null)} className={`${BTN} min-h-[34px] px-2.5`}><Icon d={I.home} className="w-3.5 h-3.5" />{t.newHome}</button>
          </div>
        </div>

        </>}
        {tab === 'health' && <>
        <div className="grid grid-cols-2 gap-2">
          <Input label={p.status === 'dead' ? t.ageDead : born ? t.age : t.ageGest} placeholder={born ? t.agePh : t.gestPh} value={p.age} onChange={(v) => setField(id, 'age', v)} maxLength={40} data-age enterKeyHint="next" onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); step(1, true); } }} />
          <Input label={t.name} value={p.name} onChange={(v) => setField(id, 'name', v)} maxLength={80} autoComplete="off" />
        </div>
        {!wide && <Seg label={t.status} value={p.status} options={(us.length ? ['alive', 'dead'] : STATUSES).map((s) => [s, t[s]])} onChange={(v) => setField(id, 'status', v)} />}
        {!wide && <Seg label={t.sex} value={p.sex} options={['M', 'F', 'U'].map((s) => [s, t[s]])} onChange={(v) => setField(id, 'sex', v)} />}
        {wide && !born && loss}

        <div role="group" aria-label={t.conditions}>
          <Label>{t.conditions}</Label>
          <div className="space-y-1.5">
            {wide && !Object.keys(p.aff).length && !Object.keys(p.car).length && <p className="text-xs text-slate-600">{t.dxTip}</p>}
            {doc.conditions.map((c, i) => {
              const on = c.id in p.aff, car = c.id in p.car;
              if (wide) return (on || car) && (
                <div key={c.id} data-dx={c.code || c.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700"><Swatch i={i} n={doc.conditions.length} /><span className="flex-1 min-w-0 break-words">{c.name}</span>
                  {on ? <input aria-label={`${t.onset}: ${c.name}`} title={t.onset} placeholder={t.age} className={`${FIELD} !w-[4.5rem] shrink-0`} maxLength={20} value={p.aff[c.id]} onChange={(e) => { const v = e.target.value; act((d) => { d.people[id].aff[c.id] = v; }, `${id}.${c.id}`); }} /> : <span className="text-slate-600">{t.carrier}</span>}
                  <button aria-label={`${t.dxOff}: ${c.name}`} title={t.dxOff} onClick={() => mark(c.id, on ? 'aff' : 'car')} className="w-8 h-9 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"><Icon d={I.x} className="w-3.5 h-3.5" /></button></div>
              );
              return (
                <div key={c.id} data-dx={c.code || c.id} className="flex flex-wrap items-center gap-1.5">
                  <button aria-pressed={on} onClick={() => mark(c.id, 'aff')} className={`flex-1 min-w-[9rem] flex items-center gap-2 min-h-[36px] px-2.5 py-1 rounded-lg border text-xs font-semibold text-left ${on ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}><Swatch i={i} n={doc.conditions.length} /><span className="min-w-0 break-words">{c.name}</span></button>
                  {on ? <input aria-label={`${t.onset}: ${c.name}`} title={t.onset} placeholder={t.age} className={`${FIELD} !w-[4.5rem] shrink-0`} maxLength={20} value={p.aff[c.id]} onChange={(e) => { const v = e.target.value; act((d) => { d.people[id].aff[c.id] = v; }, `${id}.${c.id}`); }} />
                    : <Toggle data-carrier on={car} aria-label={`${t.carrier}: ${c.name}`} onClick={() => mark(c.id, 'car')}>{t.carrier}</Toggle>}
                  <button aria-label={`${t.removeCond}: ${c.name}`} title={t.removeCond} onClick={() => act((d) => { d.conditions = d.conditions.filter((x) => x.id !== c.id); Object.values(d.people).forEach((x) => { delete x.aff[c.id]; delete x.car[c.id]; }); })} className="w-8 h-9 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"><Icon d={I.x} className="w-3.5 h-3.5" /></button>
                </div>
              );
            })}
            {doc.conditions.length < MAX_CONDITIONS
              ? <form onSubmit={addCond} className="flex gap-1.5"><input data-cond aria-label={t.addCond} placeholder={t.addCondPh} className={FIELD} maxLength={80} value={cond} onChange={(e) => setCond(e.target.value)} /><button className={`${BTN} px-3 shrink-0`}>{t.add}</button></form>
              : <p className="text-[11px] text-slate-500">{t.maxCond}</p>}
            {!wide && doc.conditions.length < MAX_CONDITIONS && <MoreDx t={t} doc={doc}>{DX_CODES.filter((k) => !doc.conditions.some((c) => c.code === k)).map((k) => <button key={k} data-common={k} onClick={() => addDx('', k)} className="min-h-[34px] px-2.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold text-left">{t.dx[k]}</button>)}</MoreDx>}
          </div>
        </div>

        {born && !Object.keys(p.aff).length && <Seg label={t.health} value={p.health} options={[['', t.notRec], ['well', t.sWell], ['unknown', t.sUnk]]} onChange={(v) => setField(id, 'health', v)} />}
        {born && <details data-thal-box key={'th' + id} open={!!(p.thA || p.thB) || undefined}><summary className="text-xs font-bold text-slate-700 cursor-pointer py-1">{t.thType}</summary><div className="pt-1 space-y-2"><ThalPick t={t} p={p} id={id} act={act} />{us.length > 0 && <button data-to-thal onClick={onThal} className={`${BTN} min-h-[36px] px-3`}><Icon d={I.drop} className="w-3.5 h-3.5" />{t.thal}</button>}</div></details>}
        {born && <details data-neg key={'neg' + id} open={p.neg.length > 0 || undefined}><summary className="text-xs font-bold text-slate-700 cursor-pointer py-1">{t.negQ}{p.neg.length ? ` (${p.neg.length})` : ''}</summary><div className="flex flex-wrap gap-1.5 pt-1">{[...new Set([...DX_CODES, ...doc.conditions.filter((c) => !c.code).map((c) => c.name), ...p.neg])].filter((k) => !doc.conditions.some((c) => (c.code || c.name) === k && (c.id in p.aff || c.id in p.car))).map((k) => { const on = p.neg.includes(k); return <Toggle key={k} data-neg-dx={k} on={on} onClick={() => act((d) => { const q = d.people[id]; q.neg = on ? q.neg.filter((x) => x !== k) : [...q.neg, k]; })}>{negName(k, t)}</Toggle>; })}</div></details>}
        <Input label={t.notes} placeholder={t.notesPh} value={p.notes} onChange={(v) => setField(id, 'notes', v)} maxLength={200} />
        <button data-next-person onClick={() => step(1, true)} className={`${BTN} w-full h-10`}>{t.nextP}<Icon d={I.right} className="w-3.5 h-3.5" /></button>
        </>}
        {tab === 'more' && <>
        {!TRIANGLE[p.status] && <Input label={t.lived} placeholder={t.livedPh} value={p.lived} onChange={(v) => setField(id, 'lived', v)} maxLength={30} data-lived />}
        {born && <div data-social className="space-y-4">
            <Seg label={t.smoke} value={p.smoke} options={[['', t.notRec], ['never', t.never], ['ex', t.ex], ['now', t.now]]} onChange={(v) => setField(id, 'smoke', v)} />
            <Seg label={t.drink} value={p.drink} options={[['', t.notRec], ['no', t.no], ['yes', t.yes], ['harm', t.harm]]} onChange={(v) => setField(id, 'drink', v)} />
            <Input label={t.job} value={p.job} onChange={(v) => setField(id, 'job', v)} maxLength={40} />
            <Toggle on={p.carer} onClick={() => setField(id, 'carer', !p.carer)}>{t.carer}</Toggle>
          </div>}

        <div className="space-y-4" data-more>
        <Seg label={t.gene} value={p.gene} options={[['', t.none], ...(p.gene === 'carrier' ? [['carrier', t.carrier]] : []), ['presym', t.presym]]} onChange={(v) => setField(id, 'gene', v)} />
        {!pu && <Input label={t.eth} value={p.eth} onChange={(v) => setField(id, 'eth', v)} maxLength={16} />}
        <Toggle data-reviewed on={p.reviewed} onClick={() => setField(id, 'reviewed', !p.reviewed)}>{t.reviewed}</Toggle>
            {wide && born && loss}
            {pu && pu.children.length > 1 && <div role="group" aria-label={t.order}><Label>{t.order}</Label><div className="flex gap-1.5">{[[-1, I.left, t.earlier], [1, I.right, t.later]].map(([n, ic, l]) => <button key={n} onClick={() => act((d) => moveSibling(d, id, n))} className={`${BTN} h-9 px-3`}><Icon d={ic} className="w-3.5 h-3.5" />{l}</button>)}</div><p className="mt-1.5 text-[11px] text-slate-600">{t.orderQ}</p></div>}
            {p.twin && <Seg label={t.zyg} value={p.zyg} options={[['mz', t.mz], ['dz', t.dz], ['', t.U]]} onChange={(v) => act((d) => Object.values(d.people).forEach((x) => { if (x.twin === p.twin) x.zyg = v; }))} />}
            <div role="group" aria-label={t.role}><Label>{t.role}</Label><div className="flex flex-wrap gap-1.5">
              <button disabled={id === doc.proband} onClick={() => act((d) => { d.proband = id; })} className={`${BTN} h-9 px-3`}>{t.makeProband}</button>
              <button aria-pressed={p.consultand || arrowOnly} disabled={arrowOnly} onClick={() => setField(id, 'consultand', !p.consultand)} className={`h-9 px-3 rounded-lg border text-xs font-bold ${p.consultand || arrowOnly ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{t.consultand}</button>
            </div></div>
            <div role="group" aria-label={t.position}><Label>{t.position}</Label><p className="text-[11px] text-slate-600 mb-1.5">{t.posHint}</p><div className="flex gap-1.5">{[[-60, I.left, t.nudgeL], [60, I.right, t.nudgeR]].map(([n, ic, l]) => <button key={n} data-nudge={n} onClick={() => nudge(n)} className={`${BTN} h-9 px-3`}><Icon d={ic} className="w-3.5 h-3.5" />{l}</button>)}</div></div>
            <div role="group" aria-label={t.art}><Label>{t.art}</Label><div className="flex flex-wrap gap-1.5">{ART.map((k) => { const q = artOf(doc, id, k); return <Toggle key={k} data-art={k} on={!!q} onClick={() => (q ? act((d) => { dropArt(d, id, k); }) : startArt(k))}>{t[k]}{q ? ` ${placeName(lay, q)}` : ''}</Toggle>; })}</div></div>
            {born && <Seg label={t.birthSex} value={p.birth} options={[['', t.none], ...['AMAB', 'AFAB', 'UAAB'].map((k) => [k, t[k]])]} onChange={(v) => setField(id, 'birth', v)} />}
            <Input label={t.place} value={p.place} onChange={(v) => setField(id, 'place', v)} maxLength={60} />
            <Seg label={t.adopted} value={p.adopted} options={[['', t.none], ['in', t.in], ['out', t.out]]} onChange={(v) => setField(id, 'adopted', v)} />
            {id !== doc.proband && !us.length && <div className="space-y-1.5">{!p.many && <Stepper label={t.count} value={p.count} min={1} max={99} onChange={(v) => setField(id, 'count', v)} />}<Toggle data-many on={p.many} onClick={() => act((d) => { Object.assign(d.people[id], p.many ? { many: false, count: 1 } : { many: true, count: 2 }); })}>{t.many}</Toggle></div>}
          </div>

        <div className="border-t border-slate-200 pt-3 flex flex-wrap gap-1.5">
          <button onClick={() => act((d) => { clearPerson(d, id); })} className={`${BTN} h-9 px-3`}>{t.clear}</button>
          {gone > 0 && <button data-delete onClick={() => act((d) => { removePerson(d, id); return null; }, null, t.removed(gone))} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"><Icon d={I.trash} className="w-3.5 h-3.5" />{gone > 1 ? t.delMore(gone) : t.del}</button>}
        </div>
        </>}
      </div>
    </section>
  );
}

/* ---------- Menus and toolbar on a computer ---------- */
const DESK = '(min-width: 600px) and (min-height: 480px)', desk = () => window.matchMedia(DESK).matches;
// Inside another website (Google Sites, for example) the frame can be taller than the phone's screen, which hides whatever is at its bottom.
// The page cannot see its surroundings, but an IntersectionObserver without a root tells which part of the frame is on the screen, also across websites.
const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
function watchFrame() {
  if (!FRAMED || !window.IntersectionObserver) return undefined;
  const probe = document.createElement('i'), root = document.documentElement; let last = null, timer = 0;
  probe.style.cssText = 'position:fixed;inset:0;pointer-events:none;visibility:hidden'; probe.setAttribute('aria-hidden', 'true'); document.body.appendChild(probe);
  const fit = () => {
    const H = window.innerHeight, on = last && last.isIntersecting && (!desk() || last.intersectionRect.bottom > H * 0.6), view = on ? Math.max(Math.round(last.intersectionRect.bottom), Math.min(300, H)) : H, was = root.style.getPropertyValue('--view');
    root.classList.toggle('cut', view < H - 3);
    if (view < H - 3) root.style.setProperty('--view', `${view}px`); else root.style.removeProperty('--view');
    if (was !== root.style.getPropertyValue('--view')) window.dispatchEvent(new Event('resize'));
  };
  const io = new IntersectionObserver((list) => { last = list[list.length - 1]; clearTimeout(timer); timer = setTimeout(fit, 80); }, { threshold: Array.from({ length: 101 }, (_, i) => i / 100) });
  const again = () => { io.unobserve(probe); io.observe(probe); }, beat = setInterval(again, 1000); // between two thresholds nothing is reported, so look again now and then
  io.observe(probe);
  return () => { clearInterval(beat); clearTimeout(timer); io.disconnect(); probe.remove(); };
}
// One menu: the button and what drops from it. Arrow keys move inside, Escape closes, and an open menu follows the mouse along the bar.
function Drop({ k, menu, setMenu, button, wideBox, children, follow }) {
  const box = useRef(null), open = menu === k, [dx, setDx] = useState(0);
  // keeps the menu inside the window
  useLayoutEffect(() => { const m = open && box.current.querySelector('[data-menu]'); setDx(m ? Math.min(0, document.documentElement.clientWidth - 8 - box.current.getBoundingClientRect().left - m.offsetWidth) : 0); }, [open]);
  const keys = (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    if (!open) { setMenu(k); return; }
    const all = [...box.current.querySelectorAll('[data-menu] button:not(:disabled)')], i = all.indexOf(document.activeElement);
    if (all.length) all[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + all.length) % all.length].focus();
  };
  return (
    <span ref={box} data-menu-box={k} className="relative" onKeyDown={keys} onMouseEnter={follow && menu && !open ? () => setMenu(k) : undefined}>
      {button({ onClick: () => setMenu(open ? '' : k), 'aria-haspopup': 'true', 'aria-expanded': open })}
      {open && <div data-menu style={{ left: dx }} className={`menu absolute top-full mt-1 z-30 ${wideBox ? 'w-80 p-3 max-h-[calc(100vh-190px)] overflow-y-auto' : 'w-60 p-1.5'} rounded-xl border border-slate-200 bg-white shadow-sm`}>{children}</div>}
    </span>
  );
}
const DOT = 'absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-orange-500';
const MenuItem = ({ ic, icon, on, hint, children, ...rest }) => <button className="w-full min-h-[34px] px-2.5 py-1 rounded-md flex items-center gap-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100" aria-pressed={on} {...rest}>{icon || (on === undefined ? <Icon d={ic || ''} className="w-4 h-4 shrink-0" /> : <Icon d={on ? I.check : ''} className="w-4 h-4 shrink-0" />)}<span className="flex-1 min-w-0">{children}</span>{hint && <span className="text-[11px] text-slate-500">{hint}</span>}</button>;
// Buttons of the ribbon: large ones with the name underneath, and small ones stacked three high
const RIB_H = 'h-[72px]', DOWN = <Icon d={I.down} className="w-2.5 h-2.5 shrink-0" />;
const ribOn = (on) => (on ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100');
const Big = ({ icon, label, on, down, wide, ...rest }) => <button aria-label={label} title={label} aria-pressed={on} className={`${RIB_H} ${wide || 'min-w-[54px] max-w-[84px]'} px-1.5 pt-1.5 rounded-md flex flex-col items-center gap-1 text-[11px] font-semibold leading-[13px] text-center ${ribOn(on)}`} {...rest}><span className="h-7 shrink-0 flex items-center justify-center" style={{ transform: 'scale(1.3)' }}>{icon}</span><span>{label}</span>{down && <span className="-mt-0.5">{DOWN}</span>}</button>;
const Small = ({ icon, label, on, down, bare, ...rest }) => <button aria-label={label} title={label} aria-pressed={on} className={`h-6 rounded flex items-center gap-1.5 text-[11px] font-semibold leading-none whitespace-nowrap text-left ${bare ? 'min-w-[26px] px-1 justify-center' : 'w-full px-1.5'} ${ribOn(on)}`} {...rest}>{icon && <span className="w-4 h-4 shrink-0 flex items-center justify-center">{icon}</span>}{!bare && <span>{label}</span>}{down && DOWN}</button>;
const Stack = ({ children }) => <div className={`${RIB_H} flex flex-col justify-start`}>{children}</div>;
// A named group; launch opens the window with everything about it, from the corner
const Group = ({ label, name, launch, children, ...rest }) => (
  <div role="group" aria-label={label} className="px-1.5 flex flex-col border-r border-slate-200 last:border-r-0" {...rest}>
    <div className={`${RIB_H} flex items-start gap-0.5`}>{children}</div>
    <div className="relative h-[18px] mt-0.5 px-4 flex items-center justify-center text-[10px] leading-none text-slate-600 whitespace-nowrap"><span aria-hidden="true">{name || label}</span>{launch && <button {...launch} className="absolute right-0 top-0 w-[18px] h-[18px] rounded flex items-center justify-center text-slate-600 hover:bg-slate-100"><Icon d="M4 10V4h6|M9 9l10 10|M19 12v7h-7" className="w-2.5 h-2.5" /></button>}</div>
  </div>
);
// Eight colours that stay readable on white and on the dark screen
const Colors = ({ t, name, value, dark, onChange }) => (
  <div role="group" aria-label={name} className="grid grid-cols-4 gap-1">{COLORS.map((c) => <button key={c} type="button" data-color={c || 'black'} aria-pressed={value === c} onClick={() => onChange(c)} className={`min-h-[52px] px-1 rounded-lg border flex flex-col items-center justify-center gap-1 text-[10px] font-semibold leading-tight text-slate-700 ${value === c ? 'border-indigo-600 bg-indigo-50' : 'border-transparent hover:bg-slate-100'}`}><span className="w-5 h-5 rounded-full" style={{ background: tint(c, dark) }} />{t.colors[c]}</button>)}</div>
);
const setLook = (act, k, v) => act((d) => { d.look[k] = v; });
// Everyone whose number, name, age, relationship, condition or details hold all the words typed
function findPeople(doc, lay, lang, text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return lay.rows.flat().filter((id) => {
    const p = doc.people[id], hay = [placeName(lay, id), p.name, p.age, relationTo(doc, id, lang) || (id === doc.proband ? 'proband' : ''), p.notes, p.job, p.lived, p.place, p.eth, ...doc.conditions.filter((c) => c.id in p.aff || c.id in p.car).flatMap((c) => [c.name, c.abbr])].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}
function FindList({ t, lang, doc, lay, onPick }) {
  const [q, setQ] = useState(''), box = useRef(null), hits = useMemo(() => findPeople(doc, lay, lang, q), [q, doc, lay, lang]);
  useEffect(() => { const id = setTimeout(() => box.current && box.current.focus(), 30); return () => clearTimeout(id); }, []);
  return (
    <form data-find onSubmit={(e) => { e.preventDefault(); if (hits.length) onPick(hits[0]); }} className="space-y-2">
      <input ref={box} aria-label={t.find} placeholder={t.findPh} className={FIELD} value={q} maxLength={60} autoComplete="off" enterKeyHint="search" onChange={(e) => setQ(e.target.value)} />
      {q.trim() && <p role="status" className="text-[11px] text-slate-600">{hits.length ? t.findN(hits.length) : t.findNo}</p>}
      {hits.length > 0 && <div className="max-h-64 overflow-y-auto">{hits.map((id) => <button key={id} type="button" data-hit={id} onClick={() => onPick(id)} className="w-full min-h-[40px] px-2 py-1 rounded-md flex items-center gap-2.5 text-left text-xs text-slate-700 hover:bg-slate-100">{mini(doc.people[id].sex)}<b className="w-12 shrink-0">{placeName(lay, id)}</b><span className="flex-1 min-w-0 break-words">{[doc.people[id].name, relationTo(doc, id, lang) || (id === doc.proband ? t.proband : '')].filter(Boolean).join(' · ')}</span></button>)}</div>}
    </form>
  );
}
// hl = { k: 'dx', id: condition } or { k: 'blood', id: person }
const litBy = (doc, hl) => {
  if (!hl || !(hl.k === 'dx' ? doc.conditions.some((c) => c.id === hl.id) : doc.people[hl.id])) return null;
  return new Set(Object.keys(doc.people).filter((x) => (hl.k === 'dx' ? hl.id in doc.people[x].aff || hl.id in doc.people[x].car : !!kinship(doc, hl.id, x))));
};
const hlName = (doc, lay, hl, t) => (hl.k === 'dx' ? doc.conditions.find((c) => c.id === hl.id).name : t.hlBlood(placeName(lay, hl.id)));
function HighlightList({ t, doc, lay, id, hl, setHl }) {
  const row = (v, icon, label) => { const on = !!hl && hl.k === v.k && hl.id === v.id; return <MenuItem key={v.k + v.id} data-hl={v.k === 'dx' ? v.id : 'blood'} aria-pressed={on} icon={icon} hint={on ? '✓' : String(litBy(doc, v).size)} onClick={() => setHl(on ? null : v)}>{label}</MenuItem>; };
  return (
    <div data-hl-list className="space-y-1">
      {doc.conditions.length > 0 && <p className="text-[11px] text-slate-600">{t.hlDx}</p>}
      {doc.conditions.map((c, i) => row({ k: 'dx', id: c.id }, <Swatch i={i} n={doc.conditions.length} size={14} />, c.name))}
      {id && row({ k: 'blood', id }, <Icon d={I.link} className="w-4 h-4 shrink-0" />, t.hlBlood(placeName(lay, id)))}
      {!id && !doc.conditions.length && <p className="text-xs text-slate-700">{t.hlNone}</p>}
      {hl && <MenuItem ic={I.x} data-hl="off" onClick={() => setHl(null)}>{t.hlOff}</MenuItem>}
      <p className="pt-2 text-[11px] text-slate-600">{t.hlNote}</p>
    </div>
  );
}
// Changes for everyone chosen, from the panel or the toolbar; each is one undo step
const groupOf = (doc, ids, act) => {
  const born = ids.filter((x) => isBorn(doc.people[x])), setAll = (k, v, l = ids) => act((d) => { l.forEach((x) => { d.people[x][k] = v; }); });
  return {
    born, setAll, dead: born.length > 0 && born.every((x) => doc.people[x].status === 'dead'),
    color: ids.length && ids.every((x) => doc.people[x].color === doc.people[ids[0]].color) ? doc.people[ids[0]].color : null,
    has: (c) => ids.filter((x) => c in doc.people[x].aff).length,
    mark: (c, on) => act((d) => { markMany(d, ids, c, on); }),
    addDx: (k) => act((d) => { ids.forEach((x) => addDxTo(d, x, '', k)); }),
  };
};
function GroupPanel({ t, doc, lay, ids, act, dark, wide, onAll, onHome, onClose }) {
  const { born, setAll, dead, color, has: hasDx, mark, addDx } = groupOf(doc, ids, act), n = ids.length;
  const gone = useMemo(() => removeMany(cloneDoc(doc), ids), [doc, ids.join()]);
  const rest = DX_CODES.filter((k) => !doc.conditions.some((c) => c.code === k));
  return (
    <section data-group aria-label={t.selRow} className={SIDE}>
      <SideHead t={t} title={<span aria-live="polite">{t.chosen(n)}</span>} onClose={onClose} />
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div className="space-y-2"><p className="text-xs text-slate-600">{n ? ids.map((x) => placeName(lay, x)).join(', ') : t.selNoneYet}</p><p className="text-xs text-slate-600">{t.selHint}</p><button data-sel-all onClick={onAll} className={`${BTN} min-h-[34px] px-3`}>{t.selAll}</button></div>
        {n > 0 && <>
          {!wide && born.length > 0 && <Seg label={t.status} value={dead ? 'dead' : born.every((x) => doc.people[x].status === 'alive') ? 'alive' : ''} options={['alive', 'dead'].map((k) => [k, t[k]])} onChange={(v) => setAll('status', v, born)} />}
          {!wide && <div role="group" aria-label={t.conditions} className="space-y-1.5"><Label>{t.conditions}</Label><div className="flex flex-wrap gap-1.5">
            {doc.conditions.map((c) => { const has = hasDx(c.id), on = has === n; return <Toggle key={c.id} data-group-dx={c.code || c.id} on={on} onClick={() => mark(c.id, !on)}>{c.name}{has > 0 && !on ? ` ${has}/${n}` : ''}</Toggle>; })}
          </div>{doc.conditions.length < MAX_CONDITIONS && <MoreDx t={t} doc={doc}>{rest.map((k) => <Toggle key={k} data-group-dx={k} on={false} onClick={() => addDx(k)}>{t.dx[k]}</Toggle>)}</MoreDx>}</div>}
          {!wide && <div><Label>{t.symCol}</Label><Colors t={t} name={t.symCol} value={color} dark={dark} onChange={(v) => setAll('color', v)} /></div>}
          {born.some((x) => !Object.keys(doc.people[x].aff).length) && <Seg label={t.health} value={born.every((x) => doc.people[x].health === doc.people[born[0]].health) ? doc.people[born[0]].health : null} options={[['', t.notRec], ['well', t.sWell], ['unknown', t.sUnk]]} onChange={(v) => setAll('health', v, born)} />}
          <div className="flex flex-wrap gap-1.5 pt-1"><button data-group-home onClick={onHome} className={`${BTN} h-10 px-3`}><Icon d={I.home} className="w-3.5 h-3.5" />{t.household}</button>
            <button data-group-del disabled={!gone} onClick={() => { act((d) => { removeMany(d, ids); return null; }, null, t.removed(gone)); onClose(); }} className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"><Icon d={I.trash} className="w-3.5 h-3.5" />{gone > 1 ? t.delMore(gone) : t.del}</button></div>
          {ids.includes(doc.proband) && <p className="text-[11px] text-slate-600">{t.selDel}</p>}
          <p className="text-[11px] text-slate-600">{t.selNote}</p>
        </>}
      </div>
    </section>
  );
}
// The same choices for phones, and from the Home menu
function LookModal({ t, doc, lay, id, act, setField, dark, onClose }) {
  return (
    <Modal title={t.look} t={t} onClose={onClose} footer={<button className={PRIMARY} onClick={onClose}>{t.done}</button>}>
      <Seg label={t.font} value={doc.look.font} options={FONTS.map((f) => [f, <span style={{ fontFamily: FACE[f] }}>{t.fonts[f]}</span>])} onChange={(v) => setLook(act, 'font', v)} />
      <Seg label={t.sizeT} value={doc.look.size} options={Object.keys(SIZES).map((s) => [s, t.sizes[s]])} onChange={(v) => setLook(act, 'size', v)} />
      <div><Label>{t.textCol}</Label><Colors t={t} name={t.textCol} value={doc.look.color} dark={dark} onChange={(v) => setLook(act, 'color', v)} /></div>
      {id && <div><Label>{t.symCol}: {placeName(lay, id)}</Label><Colors t={t} name={t.symCol} value={doc.people[id].color} dark={dark} onChange={(v) => setField(id, 'color', v)} /></div>}
    </Modal>
  );
}
// One line of typing for one or more relatives. What was understood is shown before it is added.
function Entry({ t, lang, doc, lay, act, say, up, onClose }) {
  const [text, setText] = useState(''), box = useRef(null);
  useEffect(() => { box.current.focus({ preventScroll: true }); }, []);
  const nums = useMemo(() => personNumbers(lay), [lay]);
  const read = useMemo(() => {
    const d = cloneDoc(doc);
    return readEntries(text, doc, nums).map((e) => {
      if (e.err) return e;
      const old = cloneDoc(d), r = putEntry(d, e), o = r.id && old.people[r.id], q = r.id && d.people[r.id];
      if (r.err) { Object.assign(d, old); return { ...e, ...r }; }
      // what was already recorded and would now be different
      const over = o ? [[o.age, q.age], [o.name, q.name], ...Object.keys(o.aff).map((c) => [o.aff[c], q.aff[c] === undefined ? t.carrier : q.aff[c]])].filter(([a, b]) => a && a !== b) : [];
      const via = r.via && lay.pos[r.via] ? placeName(lay, r.via) : '';
      return r.full ? { ...e, err: 'full' } : { ...e, ...r, over, by: via && parentsOf(d, r.id) && [parentsOf(d, r.id).a, parentsOf(d, r.id).b].includes(r.via) ? t.entryOf(via) : '', who: r.id === d.proband ? t.proband : relationTo(d, r.id, lang) };
    });
  }, [text, doc, t, lang, nums]);
  const ready = read.length > 0 && read.every((e) => !e.err);
  const facts = (e) => [e.name, e.dead ? `${t.dead}${e.age ? ` ${withUnit(e.age, t)}` : ''}` : e.age ? withUnit(e.age, t) : '', ...e.dx.map((q) => `${q.car ? `${t.carrierOf} ` : ''}${q.code ? t.dx[q.code] : q.name}${q.onset ? ` ${withUnit(q.onset, t)}` : ''}${q.fresh ? ` (${t.entryOwn})` : ''}`), e.neg.length ? `${t.negQ}: ${e.neg.map((x) => negName(x, t)).join(', ')}` : '', e.health && !e.dx.some((q) => !q.car) ? (e.health === 'well' ? t.sWell : t.sUnk) : '', ...e.notes].filter(Boolean).join(', ');
  const add = (ev) => {
    ev.preventDefault();
    if (!ready) return;
    if (act((d) => { read.forEach((e) => putEntry(d, e)); })) { say(t.entryDone(read.map((e) => `${e.who} ${facts(e)}`.trim()).join('; '))); setText(''); }
    box.current.focus({ preventScroll: true });
  };
  // the side goes in front of the relative that needs it
  const side = (n) => { const parts = text.split(/([;\n]+)/), at = parts.findIndex((x) => x.trim() && !/^[;\n]+$/.test(x) && readEntry(x.trim(), doc, nums).err === 'side'), w = parts[at].trim(), word = readEntry(w, doc, nums).word; parts[at] = `${at ? ' ' : ''}${isThai(word) ? w.replace(word, `${word}${t.sideWord[n]} `) : `${['paternal', 'maternal'][n]} ${w}`}`; setText(parts.join('')); box.current.focus({ preventScroll: true }); };
  // rewrites the n-th person in the line
  const fix = (n, how) => { let k = -1; setText(text.split(/([;\n]+)/).map((x, i) => { if (i % 2 || !x.trim()) return x; k++; return k === n ? (i ? ' ' : '') + how(x.trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ')).trim() : x; }).join('')); box.current.focus({ preventScroll: true }); };
  const swap = (a, b) => (x) => { const at = x.toLowerCase().indexOf(a.toLowerCase()); return at < 0 ? x : x.slice(0, at) + b + x.slice(at + a.length); };
  const ask = read.find((e) => e.err === 'side');
  const pill = `${BTN} min-h-[36px] px-2.5`;
  const means = (e, i, from, list) => list.length > 0 && <span className="inline-flex flex-wrap items-center gap-1.5"><span className="font-semibold text-amber-800">{t.entryMean}</span>{list.map(([k, w]) => <button key={k} type="button" data-entry-mean={w} onClick={() => fix(i, swap(from, w))} className={pill}>{t.dx[k] || w}</button>)}</span>;
  // "nephew 10" with several brothers and sisters: one button for each possible parent
  const chooseWho = (e, i) => { const l = isThai(e.word) ? 'th' : 'en'; return [...e.ask.filter((x) => lay.pos[x]).map((x) => [placeName(lay, x), `${placeName(lay, x)} ${relationTo(doc, x, lang)}`, chainText(placeName(lay, x), e.links, l)]), ...e.make.map((x) => { const w = linkWord(x, lang); return [w, `${t.entryNew}: ${w}`, chainText(linkWord(x, l), e.links, l)]; })].map(([k, label, line]) => <button key={k} type="button" data-entry-who={k} onClick={() => fix(i, () => `${line} ${e.rest}`)} className={pill}>{label}</button>); };
  const wrong = (e) => (e.err === 'who' ? (e.rel.k === 'cousin' || e.rel.k === 'nibling' || e.rel.k === 'gchild' || e.rel.k === 'lan' ? t.entryWho(e.word) : t.entryWhich(e.word)) : e.err === 'born' ? t.entryBorn : typeof t.entryErr[e.err] === 'function' ? t.entryErr[e.err](e.word) : t.entryErr[e.err]);
  const warn = (x, k) => <span key={k} className="font-semibold text-amber-800">{x}</span>;
  const seen = text.trim() ? <ul data-entry-read aria-live="polite" className="space-y-1 text-xs text-slate-700 max-h-[30vh] overflow-y-auto">{read.map((e, i) => (
    <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-1">{e.err ? <span className="font-semibold text-rose-700">{wrong(e)}</span> : <>
      <b className={e.made ? 'text-indigo-700' : ''}>{e.made ? t.entryNew : `${t.entryFill} ${placeName(lay, e.id)}`}: {e.who}{e.by && ` (${e.by})`}</b><span>{facts(e)}</span>
      {e.left.length > 0 && warn(t.entryLeft(e.left.join('; ')))}{e.over.map(([a, b], j) => warn(t.entryWas(a, b), j))}{e.clash.length > 0 && warn(t.entryClash(e.clash.map((c) => doc.conditions.find((x) => x.id === c)).filter(Boolean).map((c) => c.name).join(', ')))}{e.late && warn(t.entryLate)}
      {e.dx.filter((q) => q.fresh).map((q) => <React.Fragment key={q.name}>{means(e, i, q.name, q.guess)}</React.Fragment>)}</>}
      {e.err === 'start' && e.guess && means(e, i, e.word, e.guess.map((x) => [x, x]))}
      {e.err === 'who' && chooseWho(e, i)}
      {e === ask && [1, 0].map((n) => <button key={n} type="button" data-entry-side={n} onClick={() => side(n)} className={`${BTN} h-9 px-3`}>{t[`side${n}`]}</button>)}</li>))}</ul> : <p className="text-[11px] text-slate-600">{t.entryHelp}</p>;
  return (
    <form data-entry onSubmit={add} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }} className={`shrink-0 flex gap-2 px-3 py-2 bg-white border-t border-slate-200 ${up ? 'flex-col-reverse' : 'flex-col'}`}>
      <div className="flex items-center gap-1.5"><input ref={box} aria-label={t.entry} placeholder={t.entryPh} className={`${FIELD} !h-10 flex-1 min-w-0`} value={text} maxLength={600} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="done" onChange={(e) => setText(e.target.value)} onPaste={(e) => { const v = e.clipboardData.getData('text'); if (/\n/.test(v)) { e.preventDefault(); setText((text + v.trim().split(/\s*\n+\s*/).join('; ')).slice(0, 600)); } }} />
        <button data-entry-add disabled={!ready} className={PRIMARY}>{t.entryAdd}</button><button type="button" onClick={onClose} aria-label={t.shut} title={t.shut} className={ROUND}><Icon d={I.x} /></button></div>
      {seen}
    </form>
  );
}
// The tabs and what each one holds. Buttons keep their places: what does not apply right now is greyed out.
const RIB_TABS = ['home', 'insert', 'layout', 'review', 'view', 'help'];
function Ribbon({ tab, items, floating, fold, folded, t, doc, lay, id, ids, wait, act, grow, onKin, startLink, keys, setField, startTie, onHealth, met, menu, setMenu, dark, hl, setHl, page, setPage, frames, pageCount, only, setOnly }) {
  const w = window.innerWidth, text = w >= 1130, spread = w >= 1280; // smaller windows: text settings and editing open from one button each, then groups move to Insert
  const fits = { copy: w >= 940, look: w >= 860, entry: w >= 800, person: w >= 720, rel: w >= 620 };
  const g = ids && ids.length ? groupOf(doc, ids, act) : null;
  const p = id && doc.people[id], born = p && isBorn(p), off = !p || wait, some = !!g || !!p, still = off && !g, why = off ? { title: t.pickFirst } : {};
  const dead = g ? g.dead : !!p && p.status === 'dead', color = g ? g.color : p ? p.color : '';
  const tip = (label, key) => (off && !g ? t.pickFirst : keys ? `${label} (${key.toUpperCase()})` : label);
  const add = (k) => <Big key={k} icon={addIcon(doc, off ? null : id, k)} label={t[k]} data-rib={k} disabled={off || !canAdd(doc, id, k)} title={tip(t[k], ADD[k][0])} onClick={() => grow(k, id)} />;
  // the commands of the menus, as large or small buttons
  const item = (key) => items.find((x) => x[0] === key), cmd = (Kind) => (key, label, extra) => { const [, ic, name, go, x = {}] = item(key), { hint, ...more } = x; return <Kind key={key} data-menu-item={key} icon={<Icon d={ic || (x.on === undefined ? '' : 'M4 4h16v16H4z' + (x.on ? '|M8 12l3 3 5-6' : ''))} className={Kind === Big ? undefined : 'w-3.5 h-3.5'} />} label={label || name} aria-label={name} title={hint ? `${name} (${hint})` : name} onClick={() => { setMenu(''); go(); }} {...more} {...extra} on={ic ? x.on : undefined} aria-pressed={x.on} />; };
  const big = cmd(Big), small = cmd(Small);
  // brother, sister, twin and son, daughter, pregnancy are one button each
  const several = (key, label, list) => (
    <Drop k={key} menu={off ? '' : menu} setMenu={setMenu} button={(b) => <Big down icon={<RelIcon k={key} sex="F" />} label={label} data-tool={key} disabled={off || !list.some((k) => canAdd(doc, id, k))} {...why} {...b} />}>
      {!off && list.map((k) => <MenuItem key={k} data-rib={k} icon={addIcon(doc, id, k, 'w-6 h-5 shrink-0')} hint={keys ? ADD[k][0].toUpperCase() : ''} onClick={() => { setMenu(''); grow(k, id); }}>{t[k]}</MenuItem>)}
    </Drop>
  );
  const rest = DX_CODES.filter((k) => !doc.conditions.some((c) => c.code === k)), full = doc.conditions.length >= MAX_CONDITIONS;
  const chip = 'min-h-[32px] px-2.5 rounded-lg border text-xs font-semibold text-left';
  const step = (n) => { const l = ['s', '', 'l', 'xl'], at = l.indexOf(doc.look.size) + n; return l[at] === undefined ? null : () => setLook(act, 'size', l[at]); };
  const pick = 'h-7 px-2 rounded border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-between gap-1 text-xs text-slate-800';
  const letter = (px) => <b className="leading-none" style={{ fontSize: px }}>A</b>;
  const highlight = <Drop k="hl" menu={menu} setMenu={setMenu} wideBox button={(b) => <Small down icon={<Icon d={I.hl} className="w-3.5 h-3.5" />} label={t.hl} on={hl ? true : undefined} data-tool="hl" {...b} />}><HighlightList t={t} doc={doc} lay={lay} id={id} hl={hl} setHl={(v) => { setMenu(''); setHl(v); }} /></Drop>;
  const write = <Group label={t.gWrite}>{big('entry', '', { 'data-tool': 'entry' })}</Group>;
  const home = () => <>
      {fits.copy && <Group label={t.gImage}>{big('copy', t.copyBtn, { 'data-tool': 'copy' })}</Group>}
      {fits.look && <Group label={t.gText} launch={text ? { 'data-menu-item': 'look', 'aria-label': t.look, title: t.look, onClick: () => { setMenu(''); item('look')[3](); } } : null}>
        {!text ? big('look', t.textBtn) : <div className="pt-1 space-y-1.5">
          <div className="flex gap-1">
            <Drop k="font" menu={menu} setMenu={setMenu} button={(b) => <button data-tool="font" aria-label={`${t.font}: ${t.fonts[doc.look.font]}`} title={t.font} className={`${pick} w-[108px]`} {...b}><span className="truncate" style={{ fontFamily: FACE[doc.look.font] }}>{t.fonts[doc.look.font]}</span>{DOWN}</button>}>
          {FONTS.map((f) => <MenuItem key={f} data-font={f || 'plain'} on={doc.look.font === f} onClick={() => { setMenu(''); setLook(act, 'font', f); }}><span className="text-sm font-normal" style={{ fontFamily: FACE[f] }}>{t.fonts[f]}</span></MenuItem>)}
            </Drop>
            <Drop k="size" menu={menu} setMenu={setMenu} button={(b) => <button data-tool="size" aria-label={`${t.sizeT}: ${t.sizes[doc.look.size]}`} title={t.sizeT} className={`${pick} w-[84px]`} {...b}><span className="truncate">{t.sizes[doc.look.size]}</span>{DOWN}</button>}>
              <div role="group" aria-label={t.sizeT} className="grid grid-cols-4 gap-1">{Object.keys(SIZES).map((s) => <button key={s} type="button" data-size={s || 'm'} aria-label={t.sizes[s]} title={t.sizes[s]} aria-pressed={doc.look.size === s} onClick={() => setLook(act, 'size', s)} className={`h-10 rounded-lg border font-semibold leading-none text-slate-700 ${doc.look.size === s ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:bg-slate-100'}`} style={{ fontSize: 13 * SIZES[s] }}>A</button>)}</div>
            </Drop>
          </div>
          <div className="flex items-center gap-0.5">
            <Small bare icon={letter(16)} label={t.bigger} data-tool="bigger" disabled={!step(1)} onClick={step(1)} />
            <Small bare icon={letter(11)} label={t.smaller} data-tool="smaller" disabled={!step(-1)} onClick={step(-1)} />
            <Drop k="textcol" menu={menu} setMenu={setMenu} button={(b) => <Small bare down icon={<span className="w-4 h-4 flex flex-col items-center justify-between"><b className="text-[12px] leading-none">A</b><i className="w-4 h-[3px]" style={{ background: tint(doc.look.color, dark) }} /></span>} label={t.textCol} data-tool="textcol" {...b} />}>
          <p className="px-1.5 pt-1 pb-1.5 text-[11px] text-slate-600">{t.textColQ}</p><Colors t={t} name={t.textCol} value={doc.look.color} dark={dark} onChange={(v) => { setMenu(''); setLook(act, 'color', v); }} />
            </Drop>
          </div>
        </div>}
      </Group>}
      <Group label={t.addRel}>
        {add('parents')}
        <div className={`${RIB_H} flex flex-col`}>
          <button data-rib="partner" aria-label={t.partner} title={tip(t.partner, ADD.partner[0])} disabled={off || !canAdd(doc, id, 'partner')} onClick={() => grow('partner', id)} className={`h-9 min-w-[54px] pt-1.5 rounded-t-md flex items-center justify-center ${ribOn()}`}><span style={{ transform: 'scale(1.3)' }}>{addIcon(doc, off ? null : id, 'partner')}</span></button>
          <Drop k="partner" menu={off ? '' : menu} setMenu={setMenu} wideBox button={(b) => <button data-tool="partner" aria-label={t.partnerMore} title={t.partnerMore} disabled={off || !born} {...why} className={`h-9 w-full min-w-[54px] px-1.5 pt-0.5 rounded-b-md flex flex-col items-center gap-1 text-[11px] font-semibold leading-[13px] ${ribOn()}`} {...b}>{t.partner}{DOWN}</button>}>
          {born && <div className="space-y-3">
            <MenuItem icon={addIcon(doc, id, 'partner', 'w-6 h-5 shrink-0')} hint={keys ? 'P' : ''} onClick={() => { setMenu(''); grow('partner', id); }}>{t.partnerNew}</MenuItem>
            <p className="pt-3 border-t border-slate-200 text-xs font-bold text-slate-800">{t.kinQ}</p>
            <KinPick t={t} id={id} onKin={(...a) => { setMenu(''); onKin(...a); }} onOther={() => { setMenu(''); grow(relPartner(id), id); }} />
            <MenuItem ic={I.link} data-rib="link" onClick={() => { setMenu(''); startLink(); }}>{t.linkP}</MenuItem>
          </div>}
          </Drop>
        </div>
        {several('sib', t.sibBtn, ['brother', 'sister', 'twin'])}
        {several('child', t.childBtn, ['son', 'daughter', 'pregnancy'])}
      </Group>
      {fits.person && <Group label={t.gPerson} name={<b data-who className={some ? 'text-indigo-700' : 'font-normal'}>{g ? t.chosen(ids.length) : some ? `${t.gPerson} ${placeName(lay, id)}` : t.gPerson}</b>}>
        <div className="pt-1.5 space-y-1.5">
          <div role="group" aria-label={t.sex} className="flex justify-center gap-0.5">{['M', 'F', 'U'].map((x) => <Small key={x} bare icon={mini(x)} label={`${t.sex}: ${t[x]}`} data-rib={'sex' + x} on={p ? p.sex === x : undefined} disabled={off} {...why} onClick={() => setField(id, 'sex', x)} />)}
            {w >= 1000 && <input data-rib-age aria-label={p && p.status === 'dead' ? t.ageDead : t.age} title={off ? t.pickFirst : p.status === 'dead' ? t.ageDead : t.age} placeholder={t.age} disabled={off || !born} value={born && !g ? p.age : ''} maxLength={40} onChange={(e) => setField(id, 'age', e.target.value)} className="w-14 h-6 ml-1 px-1.5 rounded border border-slate-300 bg-white text-slate-800 text-xs disabled:opacity-50" />}</div>
          <Small icon={<Icon d="M5 5h14v14H5z|M3 21L21 3" className="w-3.5 h-3.5" />} label={t.dead} data-rib="dead" on={dead} disabled={g ? !g.born.length : off || !born} title={tip(t.dead, 'x')} onClick={() => (g ? g.setAll('status', dead ? 'alive' : 'dead', g.born) : setField(id, 'status', dead ? 'alive' : 'dead'))} />
        </div>
      </Group>}
      <Group label={t.tabs.health}>
        <Drop k="dx" menu={still ? '' : menu} setMenu={setMenu} wideBox button={(b) => <Big down icon={<Swatch i={0} n={4} />} label={t.dxBtn} data-tool="dx" disabled={still} title={still ? t.pickFirst : t.dxBtn} {...b} />}>
          {!still && <div className="space-y-2.5">
            <p className="text-[11px] text-slate-600">{g ? t.forN(ids.length) : t.dxOf}</p>
            {doc.conditions.length > 0 && <div className={g ? 'flex flex-wrap gap-1.5' : 'space-y-1.5'}>{doc.conditions.map((c, i) => { const has = g ? g.has(c.id) : 0, on = g ? has === ids.length : c.id in p.aff; const used = Object.values(doc.people).some((x) => c.id in x.aff || c.id in x.car), one = <button key={c.id} data-rib-dx={c.code || c.id} aria-pressed={on} onClick={() => { if (g) { g.mark(c.id, !on); return; } act((d) => { markDx(d, id, c.id, 'aff'); }); if (!on) onHealth(id); }} className={`${chip} inline-flex items-center gap-2 max-w-full ${on ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}><Swatch i={i} n={doc.conditions.length} size={14} /><span className="min-w-0 break-words">{c.name}{has > 0 && !on ? ` ${has}/${ids.length}` : ''}</span></button>; return g ? one : <div key={c.id} className="flex items-center gap-1.5"><span className="flex-1 min-w-0">{one}</span>{on && <input data-rib-onset={c.code || c.id} aria-label={`${t.onset}: ${c.name}`} title={t.onset} placeholder={t.age} className={`${FIELD} !h-8 !w-14 !px-2 !text-xs shrink-0`} maxLength={20} value={p.aff[c.id]} onChange={(e) => { const v = e.target.value; act((d) => { d.people[id].aff[c.id] = v; }, `${id}.${c.id}`); }} />}<Toggle data-rib-car={c.code || c.id} on={c.id in p.car} aria-label={`${t.carrier}: ${c.name}`} onClick={() => act((d) => { markDx(d, id, c.id, 'car'); })}>{t.carrier}</Toggle>{!used && <button aria-label={`${t.removeCond}: ${c.name}`} title={t.removeCond} onClick={() => act((d) => { d.conditions = d.conditions.filter((x) => x.id !== c.id); })} className="w-7 h-8 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100"><Icon d={I.x} className="w-3.5 h-3.5" /></button>}</div>; })}</div>}
            {!full && <MoreDx t={t} doc={doc}>{rest.map((k) => <button key={k} data-rib-dx={k} onClick={() => { if (g) { g.addDx(k); return; } act((d) => { addDxTo(d, id, '', k); }); onHealth(id); }} className={`${chip} border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700`}>{t.dx[k]}</button>)}</MoreDx>}
            {full ? <p className="text-[11px] text-slate-500">{t.maxCond}</p> : !g && <MenuItem ic={I.plus} onClick={() => { setMenu(''); onHealth(id, true); }}>{t.otherDx}</MenuItem>}
          </div>}
        </Drop>
        <Drop k="symcol" menu={still ? '' : menu} setMenu={setMenu} button={(b) => <Big down icon={<span className="w-5 h-5 flex items-center justify-center"><i className="w-4 h-4 border-[3px] rounded-sm" style={{ borderColor: still || color === null ? 'currentColor' : tint(color, dark) }} /></span>} label={t.symBtn} aria-label={t.symCol} title={still ? t.pickFirst : t.symCol} data-tool="symcol" disabled={still} {...b} />}>
          {!still && <><p className="px-1.5 pt-1 pb-1.5 text-[11px] text-slate-600">{g ? t.forN(ids.length) : t.symColQ}</p><Colors t={t} name={t.symCol} value={color} dark={dark} onChange={(v) => { setMenu(''); if (g) g.setAll('color', v); else setField(id, 'color', v); }} /></>}
        </Drop>
      </Group>
      {fits.rel && <Group label={t.gRel}>
        <Drop k="tie" menu={off ? '' : menu} setMenu={setMenu} button={(b) => <Big down icon={<Icon d="M2 12l3-4 4 8 4-8 4 8 3-4" />} label={t.tieBtn} data-tool="tie" disabled={off} {...why} {...b} />}>
          <p className="px-2.5 py-1 text-[11px] text-slate-600">{t.lineTo}</p>
          {TIES.map((k) => <button key={k} data-rib-tie={k} onClick={() => { setMenu(''); startTie(k); }} className="w-full min-h-[34px] px-2.5 rounded-md flex items-center gap-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100"><TieIcon type={k} dark={dark} />{k === 'abuse' ? t.abuseBy : t[k]}</button>)}
        </Drop>
      </Group>}
      <Group label={t.gEditing}>
        {spread ? <><Stack>{highlight}{small('select', '', { 'data-tool': 'select' })}{small('selAll')}</Stack><Stack>{small('paint', t.paintBtn, { 'data-tool': 'paint' })}{small('clear')}{small('del', t.del)}</Stack></>
          : <Drop k="editing" menu={menu} setMenu={setMenu} button={(b) => <Big down icon={<Icon d={I.edit} />} label={t.gEditing} data-tool="editing" {...b} />}>{['hl', 'select', 'selAll', 'paint', 'clear', 'del'].map((k) => { const [, ic, name, go, x] = item(k); return <MenuItem key={k} data-menu-item={k} ic={ic} {...x} onClick={() => { setMenu(''); go(); }}>{name}</MenuItem>; })}</Drop>}
      </Group>
      {fits.entry && write}
  </>;
  const pages = {
    home,
    insert: () => <><Group label={t.gFamily}>{big('household', '', { 'data-tool': 'household' })}</Group><Group label={t.gText}>{big('sticky', '', { 'data-tool': 'sticky' })}{w < 720 ? <Stack>{small('note', '', { 'data-tool': 'note' })}{small('details')}{small('look', t.textBtn)}</Stack> : <>{big('note', '', { 'data-tool': 'note' })}{big('details')}{!fits.look && big('look', t.textBtn)}</>}</Group>{!fits.entry && write}{!fits.copy && <Group label={t.gImage}>{big('copy', t.copyBtn, { 'data-tool': 'copy' })}</Group>}<Group label={t.gStart}>{w < 860 ? <Stack>{small('newF')}{small('tpl', t.tplBtn)}{small('example')}</Stack> : <>{big('newF')}{big('tpl', t.tplBtn)}{big('example')}</>}</Group></>,
    layout: () => { const tight = w < 940, Kind = tight ? Small : Big, Pair = tight ? Stack : React.Fragment, fold = (k, icon, label, now, list, set, val) => <Drop k={k} menu={menu} setMenu={setMenu} button={(b) => <Big down icon={icon} label={now} aria-label={`${label}: ${now}`} title={label} data-tool={k} {...b} />}>{list.map(([v, text]) => <MenuItem key={v} data-page={v} on={val === v} onClick={() => { setMenu(''); setPage({ [set]: v }); }}>{text}</MenuItem>)}</Drop>; return <>
      <Group label={t.gPaper}>
        {fold('paper', <Icon d={I.file} />, t.paper, t.papers[page.size], Object.keys(PAPER).map((k) => [k, t.papers[k]]), 'size', page.size)}
        <Pair>{[[true, 'M3 6h18v12H3z', t.land], [false, 'M6 3h12v18H6z', t.port]].map(([v, ic, label]) => <Kind key={label} icon={<Icon d={ic} className={tight ? 'w-3.5 h-3.5' : undefined} />} label={label} data-tool={v ? 'land' : 'port'} on={page.land === v} onClick={() => setPage({ land: v })} />)}</Pair>
        {fold('margin', <Icon d="M4 3h16v18H4z|M8 7h8v10H8z" />, t.margin, t.margins[page.margin], Object.keys(MARGINS).map((k) => [k, `${t.margins[k]} (${MARGINS[k]} mm)`]), 'margin', page.margin)}
      </Group>
      <Group label={t.gPages}>
        <Pair><Kind icon={<Icon d="M6 3h12v18H6z" className={tight ? 'w-3.5 h-3.5' : undefined} />} label={t.onePage} data-tool="onePage" on={!page.many || pageCount < 2} onClick={() => setPage({ many: false })} />
        <Kind icon={<Icon d="M3 3h8v8H3z|M13 3h8v8h-8z|M3 13h8v8H3z|M13 13h8v8h-8z" className={tight ? 'w-3.5 h-3.5' : undefined} />} label={t.manyBtn} data-tool="manyPages" on={page.many && pageCount > 1} disabled={pageCount < 2} title={pageCount < 2 ? t.pageFits : t.manyPages(pageCount)} onClick={() => setPage({ many: true })} /></Pair>
        {w >= 860 && <p data-page-info aria-live="polite" className="w-44 pl-1.5 pt-1.5 text-[11px] leading-snug text-slate-600">{pageWord(t, frames)}{frames.pt < 5 && <b className="block text-amber-800">{t.pageSmall}</b>}</p>}
      </Group>
      <Group label={t.gOnPage}>
        <Drop k="legAt" menu={menu} setMenu={setMenu} button={(b) => <Big down icon={<Icon d="M3 3h18v18H3z|M7 14h3v3H7z|M13 15.500h4" />} label={t.legend} aria-label={`${t.legend}: ${t.legAt[page.legend]}`} title={`${t.legend}: ${t.legAt[page.legend]}`} data-tool="legAt" {...b} />}>
          {LEGEND_AT.map((k) => <MenuItem key={k} data-leg={k} on={page.legend === k} onClick={() => { setMenu(''); setPage({ legend: k }); }}>{t.legAt[k]}</MenuItem>)}
          <p className="px-2.5 pt-1.5 pb-1 text-[11px] text-slate-600">{t.legNone}</p>
        </Drop>
        <Big icon={<Icon d="M3 3h18v18H3z|M7 7h10M7 10h6" />} label={t.titleBtn} aria-label={t.headT} title={t.headT} data-tool="headOn" on={page.title} onClick={() => setPage({ title: !page.title })} />
      </Group>
      {w >= 720 && <Group label={t.print}>{big('export', t.printBtn)}</Group>}</>; },
    review: () => { const tight = w < 860, three = (list) => (tight ? <Stack>{list.map(([k, l, x]) => small(k, l, { 'data-tool': k, ...x }))}</Stack> : list.map(([k, l, x]) => big(k, l, { 'data-tool': k, ...x }))); return <><Group label={t.mHist}>{big('miss', t.miss, { 'data-tool': 'miss' })}{big('sum', t.sum, { 'data-tool': 'sum' })}</Group><Group label={t.gCheck}><span className="relative">{big('review', '', { 'data-tool': 'review', 'aria-label': `${t.rTitle}: ${met}` })}{met > 0 && <span data-met className="absolute top-0 right-1 min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center pointer-events-none">{met}</span>}</span></Group><Group label={t.gGene}>{three([['thal', ''], ['inh', t.inhBtn], ['risk', t.riskBtn]])}</Group><Group label={t.gFamMed}>{three([['fam', ''], ['eco', ''], ['time', t.timeBtn]])}</Group></>; },
    view: () => <><Group label={t.gZoom}>{w < 720 ? null : w < 860 ? <Stack>{small('zoomIn')}{small('zoomOut')}</Stack> : <>{big('zoomIn')}{big('zoomOut')}</>}{w < 720 ? <Stack>{small('fit')}{small('full2')}</Stack> : <>{big('fit')}{big('full2')}</>}</Group><Group label={t.gShow}><Drop k="only" menu={menu} setMenu={setMenu} wideBox button={(b) => <Big down icon={<Icon d={I.part} />} label={t.onlyBtn} title={t.only} data-tool="only" on={only ? true : undefined} {...b} />}><OnlyList t={t} doc={doc} only={only} setOnly={(k) => { setMenu(''); setOnly(k); }} /></Drop><Stack>{small('names')}{small('rel')}{small('short')}</Stack></Group></>,
    help: () => <Group label={t.mHelp}>{big('practice', '', { 'data-tool': 'practice' })}{big('tour', t.tourBtn)}{big('guide')}{big('keys')}{big('log', '', { 'data-tool': 'log' })}</Group>,
  };
  return (
    <div id="ribbon" data-ribbon className={`mx-3 mb-2 pl-0.5 pt-1.5 pb-0.5 flex items-end rounded-xl border border-slate-200 bg-white shadow-sm ${floating ? 'appear absolute left-0 right-0 top-0 z-20' : ''}`}>
      <div role="toolbar" aria-label={`${t.title}: ${t['m' + tab[0].toUpperCase() + tab.slice(1)]}`} key={tab} className="flex-1 min-w-0 flex flex-wrap gap-y-1">{pages[tab]()}</div>
      <button data-fold aria-expanded={!folded} aria-label={folded ? t.unfold : t.fold} title={folded ? t.unfold : t.fold} onClick={fold} className="w-7 h-7 mr-1 mb-0.5 shrink-0 rounded-md flex items-center justify-center text-slate-600 hover:bg-slate-100"><Icon d={folded ? I.down : 'M6 15l6-6 6 6'} className="w-4 h-4" /></button>
    </div>
  );
}

/* ---------- Editing text on the drawing ---------- */
// What the clicked text stands for: rows of [label, value, max length, how to save]; null when it is gone
function textRows(doc, t, field, id, spot) {
  if (field === 'memo') {
    const had = doc.memos.find((m) => m.id === id);
    if (!had && id !== 'new' && id !== 'sticky') return null;
    const cut = (d, x) => { d.memos = d.memos.filter((m) => m.id !== x); };
    return [[(had ? had.color : id === 'sticky') ? t.sticky : t.note, had ? had.text : '', MEMO_TEXT, (d, v) => {
      const x = had ? id : spot.made, m = d.memos.find((q) => q.id === x);
      if (!v) cut(d, x);
      else if (m) m.text = v;
      else { spot.made = 'm' + d.next++; d.memos.push({ id: spot.made, text: v, near: spot.near, dx: Math.round(spot.dx), dy: Math.round(spot.dy), color: '' }); }
    }, true, had && ((d) => cut(d, id)), { now: had ? had.color : id === 'sticky' ? 'yellow' : '', put: (d, hue) => { const m = d.memos.find((q) => q.id === (had ? id : spot.made)); if (m) m.color = hue; } }]];
  }
  const p = doc.people[id], u = doc.unions[id], own = (o) => (k, label, max) => [label, o[k], max, (d, v) => { (p ? d.people : d.unions)[id][k] = v; }];
  if (p) {
    const f = own(p), age = f('age', p.status === 'dead' ? t.ageDead : isBorn(p) ? t.age : t.ageGest, 40), name = f('name', t.name, 80);
    if (field === 'id') return [name, age];
    if (field === 'dx') return doc.conditions.filter((c) => c.id in p.aff).map((c) => [`${t.onset}: ${c.name}`, p.aff[c.id], 20, (d, v) => { d.people[id].aff[c.id] = v; }]);
    return { name: [name], age: [age], notes: [f('notes', t.notes, 200)], job: [f('job', t.job, 40)], lived: [f('lived', t.lived, 30)], place: [f('place', t.place, 60)], eth: [f('eth', t.eth, 16)], reason: [f('reason', t.reason, 26)] }[field];
  }
  if (u) {
    const f = own(u);
    return { degree: [f('degree', t.degree, 40)], reason: [f('reason', t.reason, 26)], years: [f('year', t.year, 8), ...(u.status === 'sep' || u.status === 'div' ? [f('endYear', t.endYear, 8)] : [])] }[field];
  }
  const m = doc.homes.find((x) => x.id === id), c = doc.conditions.find((x) => x.id === id);
  if (m) return [[t.homeName, m.name, 40, (d, v) => { d.homes.find((x) => x.id === id).name = v; }]];
  if (c) return [[t.condName, c.name, 80, (d, v) => { if (v) d.conditions.find((x) => x.id === id).name = v; }]];
  return null;
}
// A small box over the text. Enter or a click elsewhere saves, Escape leaves the text as it was.
function TextEdit({ t, rows, x, y, W, H, auto, act, onClose }) {
  const [v, setV] = useState(() => rows.map((q) => q[1])), form = useRef(null), over = useRef(false), last = useRef(v), was = useRef(rows);
  const tint = rows[0][6], [hue, setHue] = useState(tint ? tint.now : ''), paint = useRef([hue, hue]); paint.current[0] = hue; // the colour of a note: now, and as last saved
  last.current = v;
  useEffect(() => { const e = form.current.querySelector('input,textarea'); e.focus({ preventScroll: true }); e.select(); }, []);
  const save = () => {
    if (over.current) return;
    const now = last.current.map((q) => q.trim());
    if (now.some((q, i) => q !== was.current[i][1].trim()) || (tint && now[0] && paint.current[0] !== paint.current[1])) act((d) => { was.current.forEach((q, i) => { if (now[i] !== q[1].trim()) q[3](d, now[i]); }); if (tint && now[0]) tint.put(d, paint.current[0]); });
    paint.current[1] = paint.current[0];
    was.current = was.current.map((q, i) => [q[0], now[i], q[2], q[3]]);
  };
  const shut = (keep) => { if (keep) save(); over.current = true; onClose(); };
  const keys = (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'p' || e.code === 'KeyS' || e.code === 'KeyP')) save(); // before the file is written
    if (e.key === 'Escape') { e.stopPropagation(); shut(false); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && big) { e.preventDefault(); shut(true); }
  };
  const big = rows[0][4], cut = rows[0][5];
  const w = Math.min(big ? 260 : 220, W - 12), h = rows.length * (big ? 192 : 58) + 20 + (auto ? 32 : 0);
  return (
    <form ref={form} data-text-edit role="group" aria-label={t.editText} onKeyDown={keys} onSubmit={(e) => { e.preventDefault(); shut(true); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) shut(true); }}
      style={{ width: w, left: Math.max(6, Math.min(W - w - 6, x - w / 2)), top: Math.max(6, Math.min(H - h - 6, y - 38)) }} className="menu absolute z-10 p-2.5 space-y-2 rounded-xl border border-slate-300 bg-white shadow-sm">
      {rows.map((q, i) => <label key={i} className="block"><span className="block text-[11px] font-semibold text-slate-600 mb-1 truncate">{q[0]}</span>{big ? <textarea className={`${FIELD} !h-20 py-1.5 resize-none`} maxLength={q[2]} value={v[i] || ''} onChange={(e) => { const n = e.target.value; setV((o) => o.map((z, k) => (k === i ? n : z))); }} /> : <input className={FIELD} maxLength={q[2]} value={v[i] || ''} autoComplete="off" enterKeyHint="done" onChange={(e) => { const n = e.target.value; setV((o) => o.map((z, k) => (k === i ? n : z))); }} />}</label>)}
      {auto && <p className="text-[11px] text-slate-600">{t.autoText}</p>}
      {tint && <div role="group" aria-label={t.hue} className="flex gap-1.5">{['', ...Object.keys(STICKY)].map((k) => <button key={k} type="button" data-hue={k} aria-pressed={hue === k} aria-label={k ? t.colors[k] : t.huePlain} title={k ? t.colors[k] : t.huePlain} onPointerDown={(e) => e.preventDefault()} onClick={() => setHue(k)} style={k ? { background: STICKY[k][0], borderColor: STICKY[k][1] } : undefined} className={`w-9 h-9 rounded-lg border flex items-center justify-center ${k ? 'text-slate-900' : 'border-slate-300 bg-white text-slate-600'} ${hue === k ? 'ring-2 ring-indigo-500' : ''}`}><Icon d={hue === k ? I.check : k ? 'M0 0' : I.note} className="w-4 h-4" /></button>)}</div>}
      {big ? <div className="flex gap-1.5"><button data-note-done className={PRIMARY}>{t.done}</button>{cut && <button type="button" data-note-del onClick={() => { over.current = true; act(cut); onClose(); }} className="h-10 px-3 rounded-lg text-rose-700 hover:bg-rose-50 text-xs font-bold">{t.noteDel}</button>}</div> : <button className="sr-only">{t.done}</button>}
    </form>
  );
}

/* ---------- Canvas with pan and zoom ---------- */
const calm = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
// Moves from what is on screen now to the target. A new target takes over mid-way without a jump.
function useGlide(target, sig, ms, mix, instant) {
  const s = useRef(null), [, tick] = useState(0), now = performance.now();
  if (!s.current) s.current = { sig, from: null, t0: 0, shown: target };
  const m = s.current;
  if (m.sig !== sig) { m.sig = sig; m.from = instant || calm() ? null : m.shown; m.t0 = now; }
  const p = m.from ? Math.min(1, (now - m.t0) / ms) : 1;
  if (p >= 1) m.from = null;
  m.shown = p >= 1 ? target : mix(m.from, target, p);
  useEffect(() => { if (!s.current.from) return undefined; const id = requestAnimationFrame(() => tick((n) => n + 1)); return () => cancelAnimationFrame(id); });
  return m.shown;
}
const mixView = (a, b, p) => { const q = easeInOut(p); return { k: lerp(a.k, b.k, q), x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q) }; };

// The + buttons around the selected person
function Plus({ t, doc, id, x, y, k, low, W, mates, onAdd, pulling, onPull }) {
  // a side + can be pulled onto another person; a press without moving is an ordinary click
  const grip = useRef(null), skip = useRef(false);
  const pull = {
    onPointerDown: (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; skip.current = false; grip.current = { x: e.clientX, y: e.clientY, on: false }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} },
    onPointerMove: (e) => { const g = grip.current; if (!g) return; if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 6) { g.on = true; skip.current = true; setAsk(''); } if (g.on) onPull(e.clientX, e.clientY); },
    onPointerUp: (e) => { const g = grip.current; grip.current = null; if (g && g.on) onPull(e.clientX, e.clientY, true); },
    onPointerCancel: () => { const g = grip.current; grip.current = null; if (g && g.on) onPull(null); },
  };
  const [ask, setAsk] = useState(''), p = doc.people[id], us = unionsOf(doc, id), born = p.status === 'alive' || p.status === 'dead', r = SYM / 2, s = p.sex === 'F' ? -1 : 1;
  useEffect(() => { setAsk(''); }, [id]);
  const at = { parents: !parentsOf(doc, id) && [0, -(r * k + 24)], partner: born && !us.length && [s * (r * k + 25), 0], sib: [(mates.includes(-s) && !mates.includes(s) ? s : -s) * (r * k + 25), 0], child: born && [0, low * k + 17] };
  const pickOne = { sib: [['brother', 'M'], ['sister', 'F']], child: [['son', 'M'], ['daughter', 'F'], ['pregnancy', 'U']] };
  const w = ask === 'child' ? 262 : 184;
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${pulling ? 'opacity-0' : ''}`}>
      {Object.keys(at).filter((q) => at[q] && q !== ask).map((q) => <button key={q} data-plus={q} aria-label={t.plus[q]} title={born && (q === 'partner' || q === 'sib') ? `${t.plus[q]}, ${t.pullTo}` : t.plus[q]} {...(born && (q === 'partner' || q === 'sib') ? pull : {})} onClick={() => { if (skip.current) { skip.current = false; return; } if (pickOne[q]) setAsk(q); else onAdd(q); }} style={{ left: x + at[q][0] - 18, top: y + at[q][1] - 18 }} className="plus absolute touch-none w-9 h-9 flex items-center justify-center pointer-events-auto"><span className="w-6 h-6 rounded-full bg-indigo-600 text-white shadow-sm flex items-center justify-center"><Icon d={I.plus} className="w-3.5 h-3.5" /></span></button>)}
      {ask && at[ask] && <div data-ask-sex role="group" aria-label={t.plus[ask]} style={{ left: Math.max(6, Math.min(W - w - 6, x + at[ask][0] - w / 2)), top: ask === 'sib' ? y - r * k - 56 : y + at[ask][1] - 21, width: w }} className="menu absolute flex gap-1 p-1 rounded-lg border border-slate-300 bg-white shadow-sm pointer-events-auto">{pickOne[ask].map(([q, sex]) => <button key={q} data-plus-add={q} onClick={() => { setAsk(''); onAdd(q); }} className="flex-1 min-w-0 h-9 px-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold inline-flex items-center justify-center gap-1">{mini(sex)}{t[q]}</button>)}</div>}
    </div>
  );
}

// A small map of the whole family, shown while part of it is outside the window. The frame is what the window shows.
function Overview({ t, doc, lay, v, W, H, sel, dark, go }) {
  const { box } = lay, k = Math.min((W < 800 ? 120 : 190) / box.w, (W < 800 ? 70 : 110) / box.h), at = useRef(false);
  const dots = useMemo(() => {
    const P = lay.pos, lines = Object.values(doc.unions).map((u) => { const a = P[u.a], b = P[u.b]; if (!a || !b) return ''; const x = (a.x + b.x) / 2, y = Math.max(a.y, b.y); return `M${a.x} ${a.y}L${b.x} ${b.y}${u.children.filter((c) => P[c]).map((c) => `M${x} ${y}V${(y + P[c].y) / 2}H${P[c].x}V${P[c].y}`).join('')}`; }).join('');
    return <><path d={lines} fill="none" stroke={dark ? '#64748b' : '#94a3b8'} strokeWidth={1 / k} />{Object.keys(P).map((x) => { const p = doc.people[x]; if (!p) return null; const on = Object.keys(p.aff).length > 0, me = sel instanceof Set ? sel.has(x) : sel === x, r = 2.6 / k; return <rect key={x} x={P[x].x - r} y={P[x].y - r} width={r * 2} height={r * 2} rx={p.sex === 'F' ? r : 0} fill={me ? '#6366f1' : on ? (dark ? '#e2e8f0' : '#0f172a') : dark ? '#151f32' : '#ffffff'} stroke={me ? '#6366f1' : dark ? '#cbd5e1' : '#475569'} strokeWidth={1 / k} />; })}</>;
  }, [doc, lay, sel, dark, k]);
  const x0 = Math.max(box.x, -v.x / v.k), y0 = Math.max(box.y, -v.y / v.k), x1 = Math.min(box.x + box.w, (W - v.x) / v.k), y1 = Math.min(box.y + box.h, (H - v.y) / v.k);
  if (x1 - x0 > box.w * 0.985 && y1 - y0 > box.h * 0.985) return null;
  const move = (e, glide) => { const b = e.currentTarget.getBoundingClientRect(); go(box.x + (e.clientX - b.left) / k, box.y + (e.clientY - b.top) / k, glide); };
  return (
    <div data-map className="absolute right-3 top-3 p-1 rounded-lg border border-slate-200 bg-white shadow-sm" title={t.map}>
      <svg aria-hidden="true" width={box.w * k} height={box.h * k} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} style={{ touchAction: 'none', cursor: 'pointer', display: 'block' }}
        onPointerDown={(e) => { at.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e, true); }} onPointerMove={(e) => { if (at.current) move(e); }} onPointerUp={() => { at.current = false; }} onPointerCancel={() => { at.current = false; }}>
        {dots}<rect data-map-frame x={x0} y={y0} width={Math.max(0, x1 - x0)} height={Math.max(0, y1 - y0)} fill="#6366f1" fillOpacity=".12" stroke="#6366f1" strokeWidth={1.5 / k} />
      </svg>
    </div>
  );
}
function Canvas({ doc, lay: fullLay, labels: fullLabels, briefLay, briefLabels, t, dark, sel, fresh, onAdd, onPick, onClear, linking, onLasso, grab, onGrab, onDrop, onTidy, api, act, onJoin, lit, boxing, onBox, onShift, placing, onPlaced, pageRects, onMenu, bus, bar }) {
  const wrap = useRef(null), ptr = useRef(new Map()), drag = useRef(null);
  const [size, setSize] = useState([0, 0]);
  const [view, setView] = useState(null); // null = fitted; otherwise {k, x, y, brief} set by the user
  const [whole, setWhole] = useState(false); // the Fit button shows everyone, however small
  const [loop, setLoop] = useState(null);
  const [haul, setHaul] = useState(null); // a text note being dragged: {id, dx, dy}
  const [edit, setEdit] = useState(null); // the text being changed: { field, id, near: a person, dx, dy } in drawing units from that person
  const legend = useRef(null), [leg, setLeg] = useState([0, 0]), [legOpen, setLegOpen] = useState(false);
  const rows = doc.conditions.length + marks(doc, t).length + TIES.filter((k) => doc.ties.some((x) => x.type === k)).length + (doc.homes.length ? 1 : 0);
  useEffect(() => { const e = legend.current, n = e ? [e.offsetWidth, e.offsetHeight] : [0, 0]; if (n[0] !== leg[0] || n[1] !== leg[1]) setLeg(n); });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize([e.contentRect.width, e.contentRect.height]));
    ro.observe(wrap.current);
    return () => ro.disconnect();
  }, []);
  const [W, H] = size, pad = 12;
  // On a phone the selected person is brought close; the whole family is drawn with short, larger text
  const narrow = !!briefLay, near = narrow && !whole && fullLay.pos[sel] ? [sel, ...fresh].map((x) => fullLay.pos[x]).filter(Boolean) : null;
  const brief = narrow && (view ? !!view.brief : !near && W > 0 && Math.min((W - pad * 2) / fullLay.box.w, (H - pad * 2) / fullLay.box.h) < 0.8);
  const lay = brief ? briefLay : fullLay, labels = brief ? briefLabels : fullLabels;
  const box = useMemo(() => { if (!pageRects) return lay.box; const b = lay.box, [x, y, w, h] = unite([...pageRects, [b.x, b.y, b.w, b.h]]); return { x, y, w, h }; }, [lay, pageRects]); // the paper is fitted too while it shows
  const nearKey = near && near.map((q) => `${q.x},${q.y}`).join();
  const fitted = useMemo(() => {
    if (near) {
      const span = (a) => [Math.min(...near.map((q) => q[a])), Math.max(...near.map((q) => q[a]))], [x0, x1] = span('x'), [y0, y1] = span('y');
      const k = Math.max(0.6, Math.min(0.95, (W - 90) / (x1 - x0 || 1), (H - 130) / (y1 - y0 || 1)));
      return { k, x: W / 2 - ((x0 + x1) / 2) * k, y: H / 2 - ((y0 + y1) / 2) * k - 8 };
    }
    // on a wide screen the drawing makes room for the legend when they would meet
    const full = Math.min((W - pad * 2) / box.w, (H - pad * 2) / box.h, 1.4);
    const meets = (W - box.w * full) / 2 < leg[0] + 20 && (H + box.h * full) / 2 > H - leg[1] - 20;
    const side = W > 800 && leg[0] && meets ? leg[0] + 20 : 0, WW = W - side, k0 = Math.min((WW - pad * 2) / box.w, (H - pad * 2) / box.h, 1.4);
    // big families stay readable: stop shrinking and keep the selected person (or the proband) in view
    // someone chosen in a family too big to read comes close
    const all = whole || !!pageRects, k = !narrow && !all && k0 < 0.8 && lay.pos[sel] ? 1 : Math.max(k0, all ? 0.1 : brief ? 0.5 : 0.55), c = lay.pos[sel] || lay.pos[doc.proband];
    const axis = (len, b0, bl, at) => (bl * k <= len ? (len - bl * k) / 2 - b0 * k : Math.min(pad - b0 * k, Math.max(len - pad - (b0 + bl) * k, len / 2 - at * k)));
    return { k, x: side + axis(WW, box.x, box.w, c.x), y: axis(H, box.y, box.h, c.y) };
  }, [W, H, box.x, box.y, box.w, box.h, sel, lay, doc, leg, nearKey, whole, brief, !pageRects]);
  // buttons and fitting glide; fingers, mouse and wheel stay directly under the hand
  const goal = view || fitted, hand = useRef(false), seen = useRef(false);
  // when the short text gives way to the full text the rows move together with the view
  const swap = useRef({ sig: lay.sig, brief, ms: 900, now: false });
  if (swap.current.sig !== lay.sig) { const b = swap.current.brief !== brief; swap.current = { sig: lay.sig, brief, ms: b ? 840 : 900, now: b && (hand.current || !seen.current) }; }
  const v = useGlide(goal, `${goal.k},${goal.x},${goal.y}`, 420, mixView, hand.current || !seen.current);
  hand.current = false;
  seen.current = W > 0;
  const cur = useRef(v), aim = useRef(goal), now = useRef(null);
  useEffect(() => { if (bus && W) { bus.current.k = v.k; if (bus.current.set) bus.current.set(v.k); } }, [v.k, W]);
  cur.current = v; aim.current = goal; now.current = { brief, fullLay, briefLay, sel, W, H };
  const move1 = useGlide(lay, lay.sig, swap.current.ms, (a, b, p) => mixLayout(doc, a, b, p), !!grab || swap.current.now);
  // Zooming with the fingers changes between short and full text around whoever is nearest to them
  const settle = (c, px = now.current.W / 2, py = now.current.H / 2) => {
    const s = now.current, b = !!s.briefLay && (s.brief ? c.k < 0.95 : c.k < 0.7);
    if (b === s.brief) return { ...c, brief: b };
    const from = (s.brief ? s.briefLay : s.fullLay).pos, to = (b ? s.briefLay : s.fullLay).pos, far = (x) => Math.hypot(from[x].x * c.k + c.x - px, from[x].y * c.k + c.y - py);
    const x = Object.keys(from).reduce((m, q) => (far(q) < far(m) ? q : m));
    return { k: c.k, x: c.x + (from[x].x - to[x].x) * c.k, y: c.y + (from[x].y - to[x].y) * c.k, brief: b };
  };
  const byHand = (c) => { hand.current = true; setView(settle(c)); };
  const zoomAt = useCallback((f, px, py, glide) => { const c = glide ? aim.current : cur.current, k = Math.min(4, Math.max(0.1, c.k * f)), r = k / c.k; hand.current = !glide; setView(settle({ k, x: px - (px - c.x) * r, y: py - (py - c.y) * r }, px, py)); }, []);
  // choosing someone where the text is too small to read goes back to the automatic view, which comes close
  useEffect(() => { if (!narrow && lay.pos[sel]) { setWhole(false); setView((c) => (c && c.k < 0.8 ? null : c)); } }, [sel]);
  // keep a newly selected person on screen after the user has moved the view
  useEffect(() => {
    const p = lay.pos[sel];
    if (!p || !W || grab || narrow) return;
    setView((c) => {
      if (!c) return c;
      const sx = p.x * c.k + c.x, sy = p.y * c.k + c.y, m = 40;
      if (sx > m && sx < W - m && sy > m && sy < H - m) return c;
      return { ...c, x: W / 2 - p.x * c.k, y: H / 2 - p.y * c.k };
    });
  }, [sel, lay, W, H]);
  useEffect(() => { if (narrow && fullLay.pos[sel]) { setWhole(false); setView(null); } }, [sel, fresh[0]]);
  useEffect(() => { setView(null); setWhole(false); }, [doc.fitKey]);
  useEffect(() => {
    const el = wrap.current;
    const wheel = (e) => {
      e.preventDefault();
      const b = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) >= 50) zoomAt(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.004), e.clientX - b.left, e.clientY - b.top);
      else { const c = cur.current; byHand({ ...c, x: c.x - e.deltaX, y: c.y - e.deltaY }); }
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [zoomAt]);
  // The menu for what is under the pointer: from the right button, the menu key, or a finger held still
  const held = useRef(0), menuAt = useRef(0);
  const askMenu = (x, y, key) => {
    if (!onMenu || linking || Date.now() - menuAt.current < 900) return;
    const el = key || document.elementsFromPoint(x, y).find((q) => wrap.current.contains(q) && q.closest('[data-person],[data-line],[data-text^="memo|"]')), hit = el && (el.closest('[data-text^="memo|"]') || el.closest('[data-person],[data-line]'));
    const memo = hit && (hit.getAttribute('data-text') || '').startsWith('memo|') ? hit.getAttribute('data-text').split('|')[1] : '';
    menuAt.current = key ? 0 : Date.now();
    onMenu({ x, y, memo, id: memo || !hit ? '' : hit.getAttribute('data-person') || hit.getAttribute('data-line') });
  };
  const context = (e) => {
    e.preventDefault();
    clearTimeout(held.current);
    // the menu key gives no useful place: open beside what has the focus, or the selected person
    const el = e.clientX || e.clientY ? null : e.target.closest('[data-person],[data-line]') || wrap.current.querySelector('.person.sel');
    if (el) { const r = el.getBoundingClientRect(); askMenu(r.right, r.top + r.height / 2, el); } else { if (drag.current) drag.current.moved = true; askMenu(e.clientX, e.clientY); }
  };
  const down = (e) => {
    clearTimeout(held.current);
    if (e.pointerType !== 'mouse' && !ptr.current.size) { const x = e.clientX, y = e.clientY; held.current = setTimeout(() => { const dr = drag.current; if (dr && !dr.moved && ptr.current.size === 1) { dr.moved = true; askMenu(x, y); } }, 550); }
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ptr.current.set(e.pointerId, [e.clientX, e.clientY]);
    const g = e.target.closest('[data-person],[data-line]');
    // text under a line's wide touch area counts too
    const word = !linking && document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.hasAttribute('data-text') && wrap.current.contains(x));
    if (ptr.current.size === 1) drag.current = { x: e.clientX, y: e.clientY, moved: false, word: word && word.getAttribute('data-text'), mouse: e.pointerType === 'mouse', shift: e.shiftKey && !!onBox, hit: g && (g.getAttribute('data-person') || g.getAttribute('data-line')) };
    else if (drag.current) { setHaul(null); drag.current.haul = null; if (drag.current.grab) onDrop(null); drag.current.grab = false; drag.current.moved = true; drag.current.loop = null; setLoop(null); }
    wrap.current.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const old = ptr.current.get(e.pointerId), dr = drag.current;
    if (!old || !dr) return;
    const now = [e.clientX, e.clientY];
    if (Math.hypot(now[0] - dr.x, now[1] - dr.y) > 6) clearTimeout(held.current);
    const boxed = !onLasso && onBox && (boxing || dr.shift);
    if ((onLasso || boxed) && ptr.current.size === 1 && (dr.loop || !dr.moved)) {
      // household mode: one finger draws a circle, two fingers still zoom
      if (!dr.loop && Math.hypot(now[0] - dr.x, now[1] - dr.y) <= 6) return;
      const b = wrap.current.getBoundingClientRect();
      const p0 = [dr.x - b.left, dr.y - b.top], p1 = [now[0] - b.left, now[1] - b.top];
      dr.loop = boxed ? [p0, [p1[0], p0[1]], p1, [p0[0], p1[1]]] : [...(dr.loop || [p0]), p1];
      dr.moved = true;
      setLoop(dr.loop);
      ptr.current.set(e.pointerId, now);
      return;
    }
    if (ptr.current.size === 1 && (dr.haul || (!dr.moved && dr.word && dr.word.startsWith('memo|')))) {
      if (!dr.haul && Math.hypot(now[0] - dr.x, now[1] - dr.y) <= 6) return;
      if (!dr.haul) { dr.moved = true; byHand({ ...cur.current }); }
      dr.haul = { id: dr.word.split('|')[1], dx: (now[0] - dr.x) / cur.current.k, dy: (now[1] - dr.y) / cur.current.k };
      setHaul(dr.haul);
      ptr.current.set(e.pointerId, now);
      return;
    }
    if (ptr.current.size === 1 && onGrab && dr.hit && dr.hit === sel && doc.people[sel] && (dr.grab || !dr.moved)) {
      // the selected person follows the hand; the view holds still
      if (!dr.grab && Math.hypot(now[0] - dr.x, now[1] - dr.y) <= 6) return;
      if (!dr.grab) { dr.grab = true; dr.moved = true; byHand({ ...cur.current }); }
      onGrab({ id: sel, dx: (now[0] - dr.x) / cur.current.k });
      ptr.current.set(e.pointerId, now);
      return;
    }
    if (ptr.current.size === 2) {
      const other = [...ptr.current.entries()].find(([i]) => i !== e.pointerId)[1], b = wrap.current.getBoundingClientRect();
      const dist = (a) => Math.hypot(a[0] - other[0], a[1] - other[1]) || 1;
      zoomAt(dist(now) / dist(old), (now[0] + other[0]) / 2 - b.left, (now[1] + other[1]) / 2 - b.top);
    } else if (dr.moved || Math.hypot(now[0] - dr.x, now[1] - dr.y) > 6) {
      dr.moved = true;
      const c = cur.current;
      byHand({ ...c, x: c.x + now[0] - old[0], y: c.y + now[1] - old[1] });
    }
    ptr.current.set(e.pointerId, now);
  };
  const up = (e) => {
    clearTimeout(held.current);
    if (!ptr.current.delete(e.pointerId) || ptr.current.size) return;
    const dr = drag.current;
    drag.current = null;
    if (dr && dr.grab) { onDrop(e.type === 'pointerup' ? (e.clientX - dr.x) / cur.current.k : null); return; }
    setLoop(null); setHaul(null);
    if (dr && dr.haul) { if (e.type === 'pointerup') shiftMemo(dr.haul); return; }
    const b0 = wrap.current.getBoundingClientRect();
    if (placing) { if (e.type === 'pointerup' && dr && !dr.moved) placeMemo(e.clientX - b0.left, e.clientY - b0.top); return; }
    if (e.type === 'pointerup' && dr && dr.loop && !onLasso) { const c = cur.current, xs = dr.loop.map((q) => q[0]), ys = dr.loop.map((q) => q[1]); onBox(Object.keys(lay.pos).filter((p) => { const x = lay.pos[p].x * c.k + c.x, y = lay.pos[p].y * c.k + c.y; return x > Math.min(...xs) && x < Math.max(...xs) && y > Math.min(...ys) && y < Math.max(...ys); })); return; }
    if (e.type === 'pointerup' && dr && !dr.moved && dr.shift && doc.people[dr.hit]) { onShift(dr.hit); return; }
    if (e.type === 'pointerup' && dr && dr.loop && onLasso) { const c = cur.current; onLasso(Object.keys(lay.pos).filter((p) => inLoops([dr.loop], lay.pos[p].x * c.k + c.x, lay.pos[p].y * c.k + c.y))); return; }
    if (e.type === 'pointerup' && dr && !dr.moved && dr.word) {
      // a mouse edits at once; a finger first selects the person, so that a tap near someone does not open the keyboard
      const id = dr.word.split('|')[1], b = wrap.current.getBoundingClientRect(), who = !!doc.people[id];
      if (dr.mouse || !who || sel === id) { if (who && sel !== id) onPick(id); openText(dr.word, e.clientX - b.left, e.clientY - b.top); return; }
    }
    if (e.type === 'pointerup' && dr && !dr.moved) { if (dr.hit) onPick(dr.hit); else onClear(dr.mouse); }
  };
  // A note belongs to whoever is nearest to where it is put down
  const shiftMemo = ({ id, dx, dy }, tag) => act((d) => {
    const m = d.memos.find((q) => q.id === id), P = lay.pos;
    if (!m) return false;
    const x = P[m.near].x + m.dx + dx, y = P[m.near].y + m.dy + dy, far = (q) => Math.hypot(P[q].x - x, P[q].y - y), near = tag ? m.near : Object.keys(P).reduce((a, q) => (far(q) < far(a) ? q : a));
    Object.assign(m, { near, dx: Math.round(x - P[near].x), dy: Math.round(y - P[near].y) });
    return undefined;
  }, tag);
  const placeMemo = (px, py) => { openText(placing === 'sticky' ? 'memo|sticky' : 'memo|new', px, py); onPlaced(); };
  const memoKey = (e, id) => {
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key], m = move1.memos.find((q) => q.id === id), c = cur.current;
    if (step) { e.preventDefault(); shiftMemo({ id, dx: step[0], dy: step[1] }, `memo.${id}`); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openText(`memo|${id}`, m.x * c.k + c.x, m.y * c.k + c.y); }
  };
  // Pulling a line from the selected person: who is under the pointer, and could they be partners?
  const [pull, setPull] = useState(null), pullAt = useRef(null);
  pullAt.current = pull;
  const under = (px, py) => { const c = cur.current, q = move1.pos, d = (x) => Math.hypot(q[x].x * c.k + c.x - px, q[x].y * c.k + c.y - py), x = Object.keys(q).filter((y) => y !== sel && doc.people[y]).reduce((m, y) => (!m || d(y) < d(m) ? y : m), ''); return x && d(x) < Math.max(26, 32 * c.k) ? x : ''; };
  const onPull = (cx, cy, end) => {
    if (cx == null) { setPull(null); return; }
    const b = wrap.current.getBoundingClientRect(), px = cx - b.left, py = cy - b.top, to = under(px, py);
    if (!end) { setPull({ x: px, y: py }); return; }
    setPull(null);
    if (to) onJoin(sel, to);
  };
  // near an edge the drawing moves along, so that people outside the window can be reached
  useEffect(() => {
    if (!pull) return undefined;
    const id = setInterval(() => { const q = pullAt.current, m = 28, c = cur.current, go = (v, len) => (v < m ? 7 : v > len - m ? -7 : 0); if (!q) return; const dx = go(q.x, W), dy = go(q.y, H); if (dx || dy) byHand({ ...c, x: c.x + dx, y: c.y + dy }); }, 16);
    return () => clearInterval(id);
  }, [!pull, W, H, brief]);
  const pulled = () => {
    const a = move1.pos[sel];
    if (!pull || !a) return null;
    const to = under(pull.x, pull.y), can = to && canPair(doc, sel, to), kin = can && kinName(doc, { a: sel, b: to }, t), q = move1.pos[to];
    const [x0, y0] = [a.x * v.k + v.x, a.y * v.k + v.y], [x1, y1] = can ? [q.x * v.k + v.x, q.y * v.k + v.y] : [pull.x, pull.y], len = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / len, uy = (y1 - y0) / len, r0 = Math.min(len, (SYM / 2 + 4) * v.k), r1 = can ? r0 : 0;
    const line = (o) => `M${x0 + ux * r0 - uy * o} ${y0 + uy * r0 + ux * o}L${x1 - ux * r1 - uy * o} ${y1 - uy * r1 + ux * o}`;
    const word = !to ? '' : !can ? t.pullNo : kin ? `${t.consang}: ${kin}` : t.partner;
    return { svg: <g data-pull stroke="#6366f1" strokeWidth="2.5" fill="none" strokeLinecap="round"><path d={kin ? line(-3) + line(3) : line(0)} strokeDasharray={can ? undefined : '6 6'} />{can && <rect x={x1 - 30 * v.k} y={y1 - 30 * v.k} width={60 * v.k} height={60 * v.k} rx={14 * v.k} />}</g>, word, can, x: Math.max(90, Math.min(W - 90, (can ? (x0 + x1) / 2 : x1))), y: Math.max(8, Math.min(y0, y1) - 30 * v.k - 34) };
  };
  const tug = pulled();
  const openText = (key, px, py) => {
    const [field, id] = key.split('|'), c = cur.current, far = (q) => Math.hypot(move1.pos[q].x * c.k + c.x - px, move1.pos[q].y * c.k + c.y - py);
    const near = move1.pos[id] ? id : Object.keys(move1.pos).reduce((m, q) => (far(q) < far(m) ? q : m));
    setEdit({ field, id, near, dx: (px - c.x) / c.k - move1.pos[near].x, dy: (py - c.y) / c.k - move1.pos[near].y, n: Date.now() });
  };
  const rowsOf = edit && !linking && (!brief || edit.field === 'memo') ? textRows(doc, t, edit.field, edit.id, edit) : null, at = rowsOf && rowsOf.length ? move1.pos[edit.near] : null;
  const zoom = (f) => zoomAt(f, W / 2, H / 2, true), fitAll = () => { setWhole(true); setView(null); };
  if (api) api.current = { zoom, zoomTo: (k) => zoomAt(k / cur.current.k, W / 2, H / 2), fitAll, note: () => placeMemo(W / 2, H / 2), noteAt: (x, y, key = 'new') => { const b = wrap.current.getBoundingClientRect(); openText(`memo|${key}`, x - b.left, y - b.top); }, memo: (id) => { const c = cur.current, m = move1.memos.find((q) => q.id === id); if (m) openText(`memo|${id}`, m.x * c.k + c.x, m.y * c.k + c.y); }, edit: (id) => { const c = cur.current, q = move1.pos[id]; if (q && !brief) openText(`id|${id}`, q.x * c.k + c.x, (q.y + SYM) * c.k + c.y); } };
  const ctl = (ic, label, go) => <button onClick={go} aria-label={label} title={label} className={`${BTN} w-9 h-9`}><Icon d={ic} /></button>;
  return (
    <div className="relative flex-1 min-h-0 min-w-0">
      <div ref={wrap} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onContextMenu={context} className={`canvas absolute inset-0 overflow-hidden bg-white ${linking ? 'linking' : ''}`}>
        {W > 0 && <svg width={W} height={H} aria-label={t.canvas} role="group" className="block"><g transform={`translate(${v.x},${v.y}) scale(${v.k})`}>{pageRects && <PageLines rects={pageRects} t={t} dark={dark} />}<Drawing doc={doc} lay={haul ? { ...move1, memos: move1.memos.map((m) => (m.id === haul.id ? { ...m, x: m.x + haul.dx, y: m.y + haul.dy } : m)) } : move1} lit={lit} onMemo={linking ? null : memoKey} labels={labels} t={t} ink={dark ? '#e2e8f0' : '#0f172a'} paper={dark ? '#151f32' : '#ffffff'} uid="m" sel={sel} fresh={fresh} onPick={onPick} onLine={linking ? null : onPick} dark={dark} brief={brief} /></g>{loop && <path d={`M${loop.map((p) => p.join(' ')).join('L')}Z`} fill="#6366f1" fillOpacity=".1" stroke="#6366f1" strokeWidth="2" />}{tug && tug.svg}</svg>}
      </div>
      {tug && tug.word && <p role="status" data-pull-word style={{ left: tug.x, top: tug.y }} className={`absolute z-10 -translate-x-1/2 whitespace-nowrap pointer-events-none rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${tug.can ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-300 text-slate-700'}`}>{tug.word}</p>}
      {at && <TextEdit key={edit.n} t={t} rows={rowsOf} x={(at.x + edit.dx) * v.k + v.x} y={(at.y + edit.dy) * v.k + v.y} W={W} H={H} auto={edit.field === 'degree' && !!kinship(doc, doc.unions[edit.id].a, doc.unions[edit.id].b)} act={act} onClose={() => setEdit((c) => (c === edit ? null : c))} />}
      {doc.people[sel] && move1.pos[sel] && !at && !linking && !grab && !brief && v.k >= 0.6 && <Plus t={t} doc={doc} id={sel} x={move1.pos[sel].x * v.k + v.x} y={move1.pos[sel].y * v.k + v.y} k={v.k} low={SYM / 2 + 20 + roomLines(labels[sel].length, SIZES[doc.look.size]) * LINE_H} W={W} mates={unionsOf(doc, sel).map((u) => { const n = lay.geo[u.id] && lay.geo[u.id].line; return n ? (n.low === sel ? n.sd : n.s) : Math.sign(lay.pos[partnerIn(u, sel)].x - lay.pos[sel].x); })} onAdd={(q) => onAdd(q, sel)} pulling={!!pull} onPull={onPull} />}
      {W > 0 && H > 260 && !onLasso && Object.keys(lay.pos).length >= 10 && <Overview t={t} doc={doc} lay={lay} v={v} W={W} H={H} sel={sel} dark={dark} go={(x, y, glide) => { const c = glide ? aim.current : cur.current, to = { ...c, brief, x: W / 2 - x * c.k, y: H / 2 - y * c.k }; hand.current = !glide; setView(to); }} />}
      <div className="absolute right-3 bottom-3 flex flex-col gap-1.5"><div className={`${bar ? 'hidden' : sel ? 'hidden lg:flex' : 'flex'} flex-col gap-1.5`}>{ctl(I.plus, t.zoomIn, () => zoom(1.25))}{ctl(I.minus, t.zoomOut, () => zoom(0.8))}</div>{Object.values(doc.people).some((p) => p.nudge) && <div data-tidy>{ctl(I.tidy, t.tidy, onTidy)}</div>}{ctl(I.fit, t.fit, fitAll)}</div>
      {(doc.conditions.length > 0 || doc.ties.length > 0 || marks(doc, t).length > 0) && !onLasso && !(sel && !desk()) && (W < 800 && rows > 4 && !legOpen ? <button data-legend onClick={() => setLegOpen(true)} className={`${BTN} absolute left-3 bottom-3 h-9 px-3`}>{t.legend}</button> : <ul ref={legend} onClick={() => setLegOpen(false)} className={`${W < 800 && rows > 4 ? 'cursor-pointer' : 'pointer-events-none'} absolute left-3 bottom-3 max-w-[60%] space-y-1 bg-white rounded-lg border border-slate-200 px-2.5 py-2 text-slate-800`}>{doc.conditions.map((c, i) => <li key={c.id} className="flex items-center gap-2 text-[11px]"><Swatch i={i} n={doc.conditions.length} size={14} />{c.code ? <span className="min-w-0 break-words">{legendName(c)}</span> : <button type="button" data-legend-text title={t.editText} onClick={(e) => { e.stopPropagation(); const b = wrap.current.getBoundingClientRect(), q = e.currentTarget.getBoundingClientRect(); openText(`cond|${c.id}`, q.left - b.left + 110, q.top - b.top); }} className="min-w-0 break-words text-left pointer-events-auto cursor-text hover:underline">{legendName(c)}</button>}</li>)}{marks(doc, t).map(([pic, label, bare], i) => <li key={'m' + i} className="flex items-center gap-2 text-[11px]"><svg viewBox="-10 -10 20 20" className="w-3.5 h-3.5 shrink-0" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">{pic}{!bare && <rect x="-9" y="-9" width="18" height="18" />}</svg><span className="min-w-0 break-words">{label}</span></li>)}{TIES.filter((k) => doc.ties.some((x) => x.type === k)).map((k) => <li key={k} className="hidden lg:flex items-center gap-2 text-[11px]"><TieIcon type={k} dark={dark} /><span className="min-w-0 break-words">{t[k]}</span></li>)}</ul>)}
    </div>
  );
}

/* ---------- App ---------- */
const store = (area, k, v) => { try { if (v === undefined) return window[area].getItem(k); window[area].setItem(k, v); } catch (e) {} return null; };
const NONE = [], TIPS = 5;
const today = () => { const n = new Date(); return new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
let fitSeq = 0;
const refit = (d) => { d.fitKey = ++fitSeq; return d; };

function App() {
  const [lang, setLang] = useState(() => (store('localStorage', 'ped-lang') === 'th' ? 'th' : 'en'));
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [showNames, setShowNames] = useState(true);
  const [showRel, setShowRel] = useState(() => store('localStorage', 'ped-show-rel') === '1');
  const [keys, setKeys] = useState(() => store('localStorage', 'ped-keys') !== '0'); // letter keys on or off
  const [short, setShort] = useState(() => store('localStorage', 'ped-short') !== '0');
  const [tab, setTab] = useState('fam');
  const [added, setFresh] = useState([]); // people just added, waiting for an age
  const [ageAt, setAgeAt] = useState(0); // changes when the cursor should go to Age
  const [menu, setMenu] = useState(''); // the open menu, if any
  const [uid, setUid] = useState('');
  const [wide, setWide] = useState(desk), top = FRAMED && !wide; // in a frame the phone toolbar stands at the top, where it is always on the screen
  const view = useRef({}); // zoom and fit, given by the drawing
  const [rib, setRib] = useState('home'), [folded, setFolded] = useState(() => store('localStorage', 'ped-fold') === '1'), [peek, setPeek] = useState(false);
  useEffect(() => { if (!peek) return undefined; const f = (e) => { if (!e.target.closest || !e.target.closest('[data-ribbon-box],[data-tabs]')) { setPeek(false); setMenu(''); } }; document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f); }, [peek]);
  const room = () => [620, 720, 800, 860, 940, 1000, 1090, 1130, 1280].filter((x) => window.innerWidth >= x).length, [, setRoom] = useState(room); // the toolbar is drawn again when the window passes one of its sizes
  const [narrow, setNarrow] = useState(() => window.innerWidth < 800);
  const t = TEXT[lang];
  const saved = useMemo(() => { try { return parseDoc(store('sessionStorage', 'ped-doc')); } catch (e) { return null; } }, []);
  const [h, setH] = useState(() => { const d = saved || newDoc(); if (!saved) d.meta.date = today(); return { past: [], doc: refit(d), next: [], tag: null }; });
  const [sel, setSel] = useState(null);
  const [dlg, setDlg] = useState(saved ? null : 'new');
  const [link, setLink] = useState(null);
  const [group, setGroup] = useState(null); // several people chosen: a Set of ids
  const [hl, setHl] = useState(null); // what is highlighted on the screen
  const [placing, setPlacing] = useState(false); // the next tap puts a text note
  const [home, setHome] = useState(null); // household being drawn: {id, name, members}
  const [entering, setEntering] = useState(false); // the quick entry line is open
  const [tips, setTips] = useState(() => +store('localStorage', 'ped-tips') || 0); // the first hint goes away after a few uses
  const [toast, setToast] = useState(null);
  const [grab, setGrab] = useState(null); // {id, dx} while someone is dragged
  const [share, setShare] = useState(false);
  const [page, setPageAll] = useState(() => { try { return cleanPage(JSON.parse(store('localStorage', 'ped-page'))); } catch (e) { return cleanPage(); } }); // paper, direction, margins, one or several pages
  const setPage = (x) => setPageAll((c) => { const n = { ...c, ...x }; store('localStorage', 'ped-page', JSON.stringify(n)); return n; });
  const [only, setOnlyRaw] = useState(''), [brush, setBrush] = useState(null), [full, setFull] = useState(false), bus = useRef({ k: 1, set: null }); // part of the family shown; whose look is being copied; full screen; zoom for the slider
  const [timeView, setTimeView] = useState(() => ({ off: [], be: null })), wasShare = useRef(null); // the timeline: what is left out, Buddhist era; the version chosen before Send opened
  const [ctx, setCtx] = useState(null); // the right-click menu: { x, y, id, memo }
  const [keep, setKeep] = useState(() => store('localStorage', 'ped-keep') === '1'), [kept, setKept] = useState([]); // recover unsaved work
  const tabId = useMemo(() => { const x = store('sessionStorage', 'ped-tab') || Math.random().toString(36).slice(2); store('sessionStorage', 'ped-tab', x); return x; }, []);
  useEffect(() => {
    // the lock tells other tabs that this one is still open
    try { navigator.locks.request(KEEP + tabId, () => new Promise(() => {})).catch(() => {}); } catch (e) {}
    // a tab that has just been closed can still hold its lock for a moment, so look again a little later and on coming back
    const look = () => keptByOthers(tabId).then(setKept), later = [700, 3000].map((ms) => setTimeout(look, ms));
    look();
    window.addEventListener('focus', look);
    return () => { later.forEach(clearTimeout); window.removeEventListener('focus', look); };
  }, []);
  const file = useRef(null), live = useRef(h);
  const [base, setBase] = useState(() => (saved && store('sessionStorage', 'ped-dirty') === '1' ? null : h.doc)), [filed, setFiled] = useState(false), unsaved = h.doc !== base; // base: the drawing as last saved or opened; filed: it is in a file
  live.current = h;
  const doc = useMemo(() => named(h.doc, t, short), [h.doc, t, short]);
  const picked = doc.people[sel] ? sel : null, line = doc.unions[sel] || doc.ties.some((x) => x.id === sel) ? sel : null;

  const lit = useMemo(() => litBy(doc, hl), [doc, hl]), chosen = useMemo(() => (group ? [...group].filter((x) => doc.people[x]) : NONE), [group, doc]), painting = brush && doc.people[brush] ? brush : null, busy = !!link || !!home || !!group || placing || !!painting;
  useEffect(() => { if (link || home || group || placing) setBrush(null); }, [link, home, group, placing]);
  const startPaint = (x) => { setMenu(''); if (!canPaint(doc, x)) { say(t.paintNo); return; } setLink(null); setHome(null); setGroup(null); setPlacing(false); setSel(x); setBrush(x); };
  const setFullScreen = (on) => { setMenu(''); setFull(on); if (on) { setLink(null); setHome(null); setGroup(null); setPlacing(false); setBrush(null); setSel(null); setEntering(false); } try { const r = on ? document.documentElement.requestFullscreen() : document.fullscreenElement && document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (e) {} setTimeout(() => view.current.fitAll && view.current.fitAll(), 60); };
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setFull(false); }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const pickGroup = () => { setMenu(''); setLink(null); setHome(null); setPlacing(false); if (group) setGroup(null); else { setGroup(new Set(picked ? [picked] : [])); setSel(null); } };
  const pickAll = () => { setLink(null); setHome(null); setPlacing(false); setSel(null); setGroup(new Set(Object.keys(vdoc.people))); };
  const shiftPick = (ids) => { const g = new Set(group || (picked ? [picked] : [])); if (Array.isArray(ids)) ids.forEach((x) => g.add(x)); else if (!g.delete(ids)) g.add(ids); setSel(null); setGroup(group || g.size ? g : null); };
  const openEntry = () => { setMenu(''); setLink(null); setHome(null); setGroup(null); setPlacing(false); if (!wide) setSel(null); setEntering(!entering); };
  useEffect(() => { if (picked && tips < TIPS) { setTips(tips + 1); store('localStorage', 'ped-tips', String(tips + 1)); } }, [sel]);
  const putNote = () => { setMenu(''); setLink(null); setHome(null); setGroup(null); setPlacing(placing === 'note' ? false : 'note'); }, putSticky = () => { putNote(); setPlacing(placing === 'sticky' ? false : 'sticky'); };
  const fresh = useMemo(() => added.filter((x) => doc.people[x]), [added, doc]);
  useEffect(() => { setFresh([]); setUid(''); }, [sel]);
  useEffect(watchFrame, []);
  useEffect(() => { const f = () => { setDlg(null); say(t.printNo); }; window.addEventListener('ped-noprint', f); return () => window.removeEventListener('ped-noprint', f); }, [t]);
  useEffect(() => { const f = () => { setNarrow(window.innerWidth < 800); setWide(desk()); setRoom(room()); }; window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  useEffect(() => { if (!menu) return undefined; const f = (e) => { if (!e.target.closest || !e.target.closest('[data-menu-box]')) setMenu(''); }; document.addEventListener('pointerdown', f); return () => document.removeEventListener('pointerdown', f); }, [menu]);
  const say = (text) => setToast({ text, k: Date.now() });
  useEffect(() => { if (!toast) return undefined; const id = setTimeout(() => setToast(null), 5000); return () => clearTimeout(id); }, [toast]);
  // One change = one undo step; typing in the same box (same tag) counts as one change
  // Once an age is typed, brothers and sisters take their birth order, as part of the same undo step
  const aged = useRef(null);
  const settle = () => {
    const id = aged.current, d = cloneDoc(live.current.doc), u = id && d.people[id] && parentsOf(d, id);
    aged.current = null;
    if (u && orderByAge(d, u)) { live.current = { ...live.current, doc: d }; setH(live.current); }
  };
  useEffect(() => { if (!aged.current) return undefined; const w = setTimeout(settle, 900); return () => clearTimeout(w); }, [h]);
  const act = (fn, tag, msg) => {
    if (aged.current && !(tag && live.current.tag === tag)) settle();
    const cur = live.current, d = cloneDoc(cur.doc), r = fn(d);
    if (r === false) return false;
    tidyHealth(d);
    const join = tag && cur.tag === tag;
    live.current = { past: join ? cur.past : [...cur.past.slice(-99), cur.doc], doc: d, next: [], tag: tag || null };
    setH(live.current);
    aged.current = Object.keys(d.people).find((x) => cur.doc.people[x] && cur.doc.people[x].age !== d.people[x].age) || null;
    if (typeof r === 'string') setSel(r); else if (r === null) setSel(null);
    if (msg) say(msg);
    return true;
  };
  const mates = picked ? unionsOf(doc, picked) : NONE, pickU = mates.some((u) => u.id === uid) ? uid : mates.length ? mates[mates.length - 1].id : '';
  // Adds a relative (by name, or by a function of the document) and asks for the age. Only the person meant is asked about, not relatives drawn along with them.
  const grow = (how, id, more) => {
    const kids = { son: 'M', daughter: 'F', pregnancy: 'U' }, sibs = { brother: 'M', sister: 'F' }, was = live.current.doc.people;
    const done = act((d) => {
      if (typeof how === 'function') how(d);
      else if (how === 'parents') addParents(d, id);
      else if (how === 'partner') addPartner(d, id);
      else if (how === 'twin') addTwin(d, id);
      else if (sibs[how]) addSibling(d, id, sibs[how]);
      else { const us = unionsOf(d, id), c = addChild(d, id, kids[how], id === sel ? pickU : more || (us.length ? us[us.length - 1].id : '')); if (how === 'pregnancy') d.people[c].status = 'preg'; }
    });
    if (!done) return;
    const neu = Object.keys(live.current.doc.people).filter((x) => !was[x]);
    setFresh(how === 'parents' || more === true ? neu : neu.slice(-1));
  };
  // Draws the ancestors that two partners share; asks for the age of a partner added with them
  const onKin = (id, uid, kind, mine, theirs) => { let r; if (act((d) => { r = joinKin(d, id, uid, kind, mine, theirs); return r ? undefined : false; })) setFresh(r.added ? [r.added] : []); else say(t.kinBad); };
  const load = (d) => { act(() => {}); live.current = { ...live.current, doc: refit(d) }; setH(live.current); setLink(null); setHome(null); setGroup(null); setHl(null); setPlacing(false); setBrush(null); setOnlyRaw(''); };
  const undo = () => { aged.current = null; const c = live.current; if (c.past.length) { setToast(null); setLink(null); setHome(null); setH({ past: c.past.slice(0, -1), doc: c.past[c.past.length - 1], next: [c.doc, ...c.next], tag: null }); } };
  const redo = () => { aged.current = null; const c = live.current; if (c.next.length) { setLink(null); setHome(null); setH({ past: [...c.past, c.doc], doc: c.next[0], next: c.next.slice(1), tag: null }); } };
  const setField = (id, k, v) => act((d) => { d.people[id][k] = v; if (k === 'status' && TRIANGLE[v]) Object.assign(d.people[id], { count: 1, many: false }); }, ['age', 'name', 'notes', 'eth', 'place', 'reason', 'job', 'lived'].includes(k) ? `${id}.${k}` : null);
  const setUnion = (id, k, v) => act((d) => { d.unions[id][k] = v; });

  useEffect(() => { store('sessionStorage', 'ped-doc', JSON.stringify(h.doc)); }, [h.doc]);
  useEffect(() => { if (keep && unsaved) store('localStorage', KEEP + tabId, JSON.stringify({ at: Date.now(), doc: h.doc })); else forget(KEEP + tabId); }, [h.doc, keep, unsaved]);
  const switchKeep = (v) => { setKeep(v); store('localStorage', 'ped-keep', v ? '1' : '0'); if (!v) { keptKeys().forEach(forget); setKept([]); } };
  const openKept = (x) => { load(x.doc); setBase(null); setFiled(false); setSel(null); forget(x.k); setKept(kept.filter((y) => y !== x)); setDlg(null); say(t.keepGot); };
  const dropKept = (x) => { forget(x.k); setKept(kept.filter((y) => y !== x)); };
  useEffect(() => { document.documentElement.lang = lang; store('localStorage', 'ped-lang', lang); }, [lang]);
  useEffect(() => { store('sessionStorage', 'ped-dirty', unsaved ? '1' : '0'); if (!unsaved) return undefined; const f = (e) => { e.preventDefault(); e.returnValue = ''; }; window.addEventListener('beforeunload', f); return () => window.removeEventListener('beforeunload', f); }, [unsaved]);
  useEffect(() => {
    const key = (e) => {
      if (dlg) return;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (e.key === 'Escape') { if (full) setFullScreen(false); else if (painting) setBrush(null); else if (menu) setMenu(''); else if (peek) setPeek(false); else if (placing) setPlacing(false); else if (home) setHome(null); else if (link) setLink(null); else if (group) setGroup(null); else setSel(null); return; }
      // the letter itself, or its place on the keyboard when the layout is Thai
      const k = /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : /^Key[A-Z]$/.test(e.code || '') ? e.code[3].toLowerCase() : '';
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const go = { s: saveFile, o: () => file.current.click(), p: () => setDlg('export'), f: () => { if (document.querySelector('[data-tool=find]')) setMenu('find'); else setDlg('find'); }, ...(typing || String(window.getSelection()) ? {} : { c: copyImage }), ...(typing ? {} : { a: pickAll, z: e.shiftKey ? redo : undo, y: redo }) }[k];
        if (go) { e.preventDefault(); setMenu(''); if (!e.repeat || k === 'z' || k === 'y') go(); }
        return;
      }
      if (full) return;
      if (placing && e.key === 'Enter' && !/^(BUTTON|INPUT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); view.current.note(); return; }
      if (group && keys && k === 'x' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { const g = groupOf(doc, chosen, act); if (g.born.length) { e.preventDefault(); g.setAll('status', g.dead ? 'alive' : 'dead', g.born); } return; }
      if (typing || e.ctrlKey || e.metaKey || e.altKey || e.repeat || busy) return;
      if (e.key === 'F2') { e.preventDefault(); setMenu(''); if (picked) view.current.edit(picked); else say(t.pickFirst); return; }
      if (e.key === '/' || (e.code === 'Slash' && !e.shiftKey)) { e.preventDefault(); if (!entering) openEntry(); return; }
      if (e.key === '?') { e.preventDefault(); setMenu(''); setDlg('keys'); return; }
      const how = Object.keys(ADD).find((x) => ADD[x][0] === k);
      if (!keys || !(how || k === 'x')) return;
      e.preventDefault(); // so the letter is not typed into the age box that opens
      setMenu('');
      if (!picked) say(t.pickFirst);
      else if (how) { if (canAdd(doc, picked, how)) grow(how, picked); } else if (isBorn(doc.people[picked])) setField(picked, 'status', doc.people[picked].status === 'dead' ? 'alive' : 'dead');
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  // part of the family: a cut copy is drawn and printed, while every change is still made to the whole family
  const part = useMemo(() => {
    if (!only) return null;
    const d = onlyDoc(doc, only);
    d.homes.forEach((m) => { if (!m.name) m.name = t.homeN(doc.homes.findIndex((x) => x.id === m.id) + 1); });
    Object.values(d.unions).forEach((u) => { const w = doc.unions[u.id]; if (isConsang(doc, w)) { u.consang = 'yes'; u.degree = w.degree || kinName(doc, w, t) || ''; } }); // the ancestors they share may be hidden
    d.part = t.onlyNow(t.onlyBy[only], Object.keys(d.people).length, Object.keys(doc.people).length);
    return d;
  }, [only, doc, t]), vdoc = part || doc;
  const setOnly = (k) => { setLink(null); setHome(null); setGroup(null); setPlacing(false); setBrush(null); setOnlyRaw(k); if (k) { const d = onlyDoc(doc, k); if (sel && !d.people[sel] && !d.unions[sel] && !d.ties.some((x) => x.id === sel)) setSel(null); } };
  // someone chosen or just added who is not in that part brings everyone back
  useEffect(() => { if (part && [picked, ...fresh].some((x) => x && !part.people[x])) { setOnlyRaw(''); say(t.onlyEnd); } }, [sel, added, part]);
  const labels = useMemo(() => Object.fromEntries(Object.values(doc.people).map((p) => [p.id, labelLines(doc, p, t, showNames, showRel && lang)])), [doc, t, showNames, showRel, lang]);
  // Typing changes labels, not positions, but line counts move the rows
  const shown = useMemo(() => { if (!home) return doc; const d = { ...doc, homes: doc.homes.map((m) => ({ ...m })) }; saveHome(d, home.id, home.name, [...home.members]); return d; }, [doc, home]);
  const lay = useMemo(() => layout(shown, rooms(shown, labels), grab && shown.people[grab.id] ? grab : null), [shown, labels, grab]);
  const cut = (d, l) => { const m = Object.fromEntries(Object.keys(d.people).map((x) => [x, l[x]])); return { doc: d, labels: m, lay: keepNumbers(layout(d, rooms(d, m)), layout(doc, rooms(doc, labels))) }; };
  const seenPart = useMemo(() => (part ? cut(part, labels) : null), [part, labels]), vlay = seenPart ? seenPart.lay : lay, vlabels = seenPart ? seenPart.labels : labels;
  // what is printed or saved as an image: the drawing itself, or a copy without private details
  const paper = useMemo(() => { if (part) { if (!share) return seenPart; const d = { ...shareDoc(part), part: part.part, order: part.order }; return cut(d, Object.fromEntries(Object.values(d.people).map((p) => [p.id, labelLines(d, p, t, false, showRel && lang)]))); } if (!share) return { doc, labels, lay: home || grab ? layout(doc, rooms(doc, labels)) : lay }; const d = shareDoc(doc), l = Object.fromEntries(Object.values(d.people).map((p) => [p.id, labelLines(d, p, t, false, showRel && lang)])); return { doc: d, labels: l, lay: layout(d, rooms(d, l)) }; }, [share, doc, labels, lay, home, grab, t, showRel, lang, seenPart]);
  const small = useMemo(() => { if (!narrow) return null; const l = Object.fromEntries(Object.values(doc.people).map((p) => [p.id, briefLines(doc, p, t)])); if (part) { const m = Object.fromEntries(Object.keys(part.people).map((x) => [x, l[x]])); return { briefLabels: m, briefLay: keepNumbers(layout(part, Object.fromEntries(Object.keys(m).map((x) => [x, briefRoom(m[x])]))), lay) }; } return { briefLabels: l, briefLay: layout(shown, Object.fromEntries(Object.keys(l).map((x) => [x, briefRoom(l[x])])), grab && shown.people[grab.id] ? grab : null) }; }, [narrow, doc, shown, t, grab, part, lay]);
  // through the family in reading order: generation by generation, left to right
  const step = (n, age) => { const o = vlay.rows.flat(), i = o.indexOf(sel); setSel(o[(i + n + o.length) % o.length]); if (age) { setTab('health'); setAgeAt((x) => x + 1); } };
  const pages = useMemo(() => sheetPlan(paper.doc, paper.lay, t, page).pages, [paper, t, page]), many = page.many;
  // while the Layout tab is open the drawing shows where the paper ends
  const plan = useMemo(() => sheetPlan(vdoc, vlay, t, page), [vdoc, vlay, t, page]), frames = useMemo(() => pageFrames(plan, page), [plan, page]), showPages = wide && rib === 'layout' && (!folded || peek) && !home && !grab && !full;
  const pageRects = useMemo(() => (showPages ? frames.rects.map(([x, y, w, h]) => [x - plan.dx + vlay.box.x, y - plan.top + vlay.box.y, w, h]) : null), [showPages, frames, plan, vlay]);
  const found = useMemo(() => familyCriteria(doc), [doc]), met = new Set(found.hits.map((x) => x.rule)).size;
  const drop = (dx) => { const g = grab; setGrab(null); if (g && dx != null) { const n = Math.round(lay.pos[g.id].x - lay.auto[g.id]); act((d) => { d.people[g.id].nudge = Math.abs(n) < 10 ? 0 : n; }); } };
  const editHome = (id) => { const m = doc.homes.find((x) => x.id === id); setOnlyRaw(''); setLink(null); setHome({ id, name: m ? m.name : '', members: new Set(m ? m.members : []) }); };
  const endHome = (members) => { act((d) => { saveHome(d, home.id, home.name.trim(), members); }); setHome(null); };

  const pick = (id) => {
    if (full) return;
    if (painting) { if (doc.people[id] && id !== painting) act((d) => paintOn(d, painting, id)); return; }
    if (group) { if (doc.people[id]) shiftPick(id); return; }
    if (home) { const m = new Set(home.members); if (!m.delete(id)) m.add(id); setHome({ ...home, members: m }); return; }
    if (!link) { if (/^h/.test(id)) editHome(id); else setSel(id); return; }
    if (id === link.from) return;
    if (link.art) { if (!act((d) => (setArt(d, link.from, link.art, id) ? link.from : false))) say(t.artBad); setLink(null); return; }
    if (!act((d) => (link.type ? setTie(d, link.from, id, link.type) : linkPartners(d, link.from, id)) && link.from)) say(t.linkBad);
    setLink(null);
  };
  // what the right-click menu does; on a computer the person is selected too, as in Word
  const openCtx = (at) => { setMenu(''); if (at.id && doc.people[at.id] && wide) setSel(at.id); setCtx(at); };
  const toHealth = (id, other) => { setSel(id); setTab('health'); if (other) setTimeout(() => { const e = document.querySelector('[data-cond]'); if (e) e.focus(); }, 60); };
  const ctxRun = ctx && {
    grow: (k) => { setSel(ctx.id); grow(k, ctx.id); },
    dx: (c) => { const on = c in doc.people[ctx.id].aff; act((d) => { markDx(d, ctx.id, c, 'aff'); }); if (!on) toHealth(ctx.id); }, dxMore: () => toHealth(ctx.id, true),
    tie: (type) => setLink({ from: ctx.id, type }), dead: () => setField(ctx.id, 'status', doc.people[ctx.id].status === 'dead' ? 'alive' : 'dead'),
    edit: () => { setSel(ctx.id); setTimeout(() => view.current.edit(ctx.id), narrow ? 500 : 30); }, del: () => { const n = removalSet(doc, ctx.id).length; act((d) => { removePerson(d, ctx.id); return null; }, null, t.removed(n)); },
    line: () => pick(ctx.id), paint: () => startPaint(ctx.id), memoEdit: () => view.current.memo(ctx.memo), memoDel: () => act((d) => { d.memos = d.memos.filter((m) => m.id !== ctx.memo); }),
    note: () => view.current.noteAt(ctx.x, ctx.y), sticky: () => view.current.noteAt(ctx.x, ctx.y, 'sticky'), entry: () => { if (!entering) openEntry(); }, selAll: pickAll, fit: () => view.current.fitAll(), copy: () => copyImage(), export: () => setDlg('export'),
  };
  const example = (k) => { const d = nameDx(EXAMPLES[k](), t); d.meta.title = t.cases[k][0]; d.meta.date = today(); load(d); setBase(live.current.doc); setFiled(false); setSel(null); setDlg(null); };
  const template = (k) => { const d = TEMPLATES[k](); d.meta.date = today(); load(d); setSel(null); setDlg(null); };
  const toggleTheme = () => { const n = !dark, el = document.documentElement; el.classList.add('theme-fade'); setTimeout(() => el.classList.remove('theme-fade'), 400); setDark(n); document.documentElement.classList.toggle('dark', n); store('localStorage', 'bdg-theme', n ? 'dark' : 'light'); };
  const saveFile = () => { const { fitKey, ...d } = live.current.doc; download(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' }), `pedigree-${today()}.json`); setBase(live.current.doc); setFiled(true); say(t.saved); };
  const openFile = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { const d = parseDoc(await f.text()); load(d); setSel(null); setBase(live.current.doc); setFiled(true); say(t.opened); } catch (err) { say(t.bad); }
  };
  const svgBlob = (svg) => new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' });
  const makePng = async () => {
    const svg = document.querySelector('#sheet svg'), url = URL.createObjectURL(svgBlob(svg));
    try {
      const img = new Image();
      await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
      const w = +svg.getAttribute('width'), hh = +svg.getAttribute('height'), k = Math.min(3, 8000 / Math.max(w, hh));
      const c = document.createElement('canvas');
      c.width = Math.round(w * k); c.height = Math.round(hh * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const png = await new Promise((ok) => c.toBlob(ok, 'image/png'));
      if (!png) throw new Error('no image');
      return png;
    } finally { URL.revokeObjectURL(url); }
  };
  const makeFile = useCallback(async (what) => {
    const base = `pedigree-${share ? 'shareable-' : ''}${today()}`;
    if (what === 'png') return [new File([await makePng()], `${base}.png`, { type: 'image/png' })];
    const { fitKey, ...d } = share ? shareDoc(live.current.doc) : live.current.doc, text = JSON.stringify(d, null, 1);
    return [['json', 'application/json'], ['txt', 'text/plain']].map(([x, type]) => new File([text], `${base}.${x}`, { type })); // many phones only pass on plain text
  }, [share, lang]);
  const openSend = () => { wasShare.current = share; setShare(true); setDlg('send'); };
  const exportImage = async (kind) => {
    const name = `${dlg === 'eco' ? 'ecomap-' : dlg === 'time' ? 'timeline-' : `pedigree-${share ? 'shareable-' : ''}`}${today()}.${kind}`;
    if (kind === 'svg') { download(svgBlob(document.querySelector('#sheet svg')), name); return; }
    try { download(await makePng(), name); } catch (err) { say(t.imgFail); }
  };
  // The picture is handed over as a promise: some browsers only allow copying straight after the click
  const copyImage = async () => {
    setMenu('');
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': makePng() })]); say(share && dlg !== 'eco' && dlg !== 'time' ? t.copiedShare : t.copied); } catch (err) { say(t.copyFail); }
  };

  // Phone: the four most used buttons with a word under each, the rest in the menu. Wider screens show them all.
  const tool = (k, ic, go, { phone, wide, ...extra } = {}) => <button key={k} data-tool={k} onClick={go} aria-label={t[k]} title={t[k]} className={`${BTN} ${wide ? 'hidden md:inline-flex' : 'w-full md:w-auto'} h-11 md:h-9 min-w-0 flex-col md:flex-row !gap-0.5 md:!gap-1.5 px-0.5 md:px-2.5 lg:px-3`} {...extra}><Icon d={ic} /><span className="md:hidden text-[10px] leading-tight max-w-full truncate">{phone || t[k]}</span><span className="hidden md:inline">{t[k]}</span></button>;
  const startTour = () => { setMenu(''); setLink(null); setHome(null); setGroup(null); setPlacing(false); setBrush(null); setEntering(false); setOnlyRaw(''); setSel(null); setRib('home'); setDlg('tour'); };
  const tourStep = (i) => { setSel(i === 2 || i === 3 ? doc.proband : null); if (i === 2) setTab('fam'); if (i === 3) setTab('health'); };
  const events = useMemo(() => (dlg === 'time' ? familyEvents(doc, new Date().getFullYear()) : null), [dlg, doc]), timed = events && { ...timeView, be: timeView.be === null ? events.be || (lang === 'th' && events.list.every((e) => e.y > 0)) : timeView.be };
  const flag = (k, set, on) => (v = !on) => { set(v); store('localStorage', k, v ? '1' : '0'); }, goneN = picked && picked !== doc.proband ? removalSet(doc, picked).length : 0;
  const fileMenu = [['newF', I.file, t.newF, () => setDlg('new')], ['open', I.open, t.open, () => file.current.click(), { hint: 'Ctrl+O' }], ['save', I.disk, t.save, saveFile, { hint: 'Ctrl+S' }], [], ['details', I.edit, t.details, () => setDlg('details')], ['export', I.print, t.export, () => setDlg('export'), { hint: 'Ctrl+P' }], ['send', I.send, t.send, openSend], [], ['keep', I.disk, t.keep, () => setDlg('keep'), { on: keep }]];
  const commands = !wide ? NONE : [...fileMenu.filter((x) => x[0] && x[0] !== 'keep'),
    ['look', I.edit, t.look, () => setDlg('look')], ['note', I.note, t.note, putNote, placing === 'note' ? { on: true } : {}], ['sticky', I.sticky, t.sticky, putSticky, placing === 'sticky' ? { on: true } : {}], ['household', I.home, t.household, () => editHome(null)], ['example', I.image, t.example, () => setDlg('examples')],
    ['entry', I.entry, t.entry, openEntry, { hint: '/', ...(entering ? { on: true } : {}) }], ['copy', I.copy, t.copy, copyImage, { hint: 'Ctrl+C' }], ['hl', I.hl, t.hl, () => setDlg('hl')], ['select', I.select, t.select, pickGroup, group ? { on: true } : {}], ['selAll', I.fit, t.selAll, pickAll, { hint: 'Ctrl+A' }],
    ['paint', I.brush, t.paint, () => (painting ? setBrush(null) : startPaint(picked)), { disabled: !painting && (!picked || !canPaint(doc, picked)), ...(painting ? { on: true } : {}) }], ['tpl', I.family3, t.tpl, () => setDlg('tpl')], ['inh', I.dna, t.inh, () => setDlg('inh')], ['risk', I.risk, t.risk, () => setDlg('risk')], ['time', I.time, t.time, () => setDlg('time')], ['tour', I.tour, t.tourT, startTour], ['practice', I.quiz, t.prT, () => setDlg('practice')], ['full2', I.full, t.full2, () => setFullScreen(true)],
    ['clear', I.x, t.clear, () => act((d) => { clearPerson(d, picked); }), { disabled: !picked }], ['del', I.trash, goneN > 1 ? t.delMore(goneN) : t.del, () => act((d) => { removePerson(d, picked); return null; }, null, t.removed(goneN)), { disabled: !goneN }],
    ['zoomIn', I.plus, t.zoomIn, () => view.current.zoom(1.25)], ['zoomOut', I.minus, t.zoomOut, () => view.current.zoom(0.8)], ['fit', I.fit, t.fit, () => view.current.fitAll()], ['review', I.flag, t.review, () => setDlg('review')], ['miss', I.miss, t.missT, () => setDlg('miss')], ['sum', I.text, t.sumT, () => setDlg('sum')], ['thal', I.drop, t.thal, () => setDlg('thal')], ['fam', I.fam, t.fam, () => setDlg('fam')], ['eco', I.eco, t.ecoT, () => setDlg('eco')],
    ['names', '', t.showNames, () => setShowNames(!showNames), { on: showNames }], ['rel', '', t.showRel, flag('ped-show-rel', setShowRel, showRel), { on: showRel }], ['short', '', t.shortDx, flag('ped-short', setShort, short), { on: short }],
    ['guide', I.info, t.guide, () => setDlg('guide')], ['keys', I.edit, t.keysT, () => setDlg('keys'), { hint: '?' }], ['log', I.time, t.logV, () => setDlg('log'), { title: t.log }],
  ];
  // the ribbon can be folded away; a tab then shows it over the drawing until something else is clicked
  const setFold = () => { setMenu(''); setPeek(false); setFolded(!folded); store('localStorage', 'ped-fold', folded ? '0' : '1'); };
  const toTab = (k) => { setMenu(''); setPeek(folded && !(peek && rib === k)); setRib(k); };
  const quick = (k, ic, label, title, go, extra) => <button data-tool={k} aria-label={label} title={title} onClick={go} className={`relative w-8 h-8 rounded-md flex items-center justify-center text-slate-700 hover:bg-slate-50 ${k === 'undo' || k === 'redo' ? 'enabled:text-indigo-700' : ''}`} {...extra}><Icon d={ic} className={k === 'undo' || k === 'redo' ? 'w-[18px] h-[18px]' : 'w-4 h-4'} />{k === 'save' && unsaved && <span data-unsaved className="absolute top-1 right-1 w-2 h-2 rounded-full bg-orange-500" />}</button>;
  const files = [['newF', I.file, () => setDlg('new')], ['open', I.open, () => file.current.click()], ['save', I.save, saveFile], ['details', I.edit, () => setDlg('details')], ['look', I.image, () => setDlg('look')], ['find', I.find, () => setDlg('find')], ['hl', I.hl, () => setDlg('hl')], ['copy', I.copy, copyImage], ['note', I.note, putNote], ['sticky', I.sticky, putSticky], ['select', I.select, pickGroup], ['entry', I.entry, openEntry], ['miss', I.miss, () => setDlg('miss')], ['sum', I.text, () => setDlg('sum')], ['thal', I.drop, () => setDlg('thal')], ['fam', I.fam, () => setDlg('fam')], ['ecoT', I.eco, () => setDlg('eco')], ['inh', I.dna, () => setDlg('inh')], ['tpl', I.family3, () => setDlg('tpl')], ['only', I.part, () => setDlg('only')], ['exPick', I.image, () => setDlg('examples')], ['risk', I.risk, () => setDlg('risk')], ['time', I.time, () => setDlg('time')], ['send', I.send, openSend], ['guide', I.info, () => setDlg('guide')], ['tourT', I.tour, startTour], ['prT', I.quiz, () => setDlg('practice')], ['keep', I.disk, () => setDlg('keep')], ['logV', I.time, () => setDlg('log')]];
  const phone = [[t.mHist, ['entry', 'miss', 'sum']], [t.gGene, ['thal', 'inh', 'risk']], [t.gFamMed, ['fam', 'ecoT', 'time']], [t.mFile, ['newF', 'tpl', 'exPick', 'open', 'save', 'send', 'details', 'keep']], [t.menuDraw, ['sticky', 'note', 'look', 'copy']], [t.mFindHl, ['find', 'hl', 'only', 'select']], [t.mHelp, ['prT', 'tourT', 'guide', 'logV']]];
  return (
    <>
      <div className="app flex flex-col bg-slate-100">
        {!full && <header style={top ? { order: -2 } : undefined} className="flex items-center justify-between gap-2 px-3 pt-2">
          <div className={`flex items-center gap-2 min-w-0 ${wide ? 'flex-1' : ''}`}>
            <h1 className="shrink-0 text-lg md:text-xl font-extrabold text-slate-800 leading-tight">{t.title}</h1>
            {wide && <div role="group" aria-label={t.quickBar} className="flex items-center shrink-0">
              {quick('save', I.disk, unsaved ? t.saveNew : t.save, `${unsaved ? t.saveNew : t.save} (Ctrl+S)`, saveFile)}
              {quick('undo', I.undo, t.undo, `${t.undo} (Ctrl+Z)`, undo, { disabled: !h.past.length })}
              {quick('redo', I.redo, t.redo, `${t.redo} (Ctrl+Y)`, redo, { disabled: !h.next.length })}
              {quick('export', I.print, t.export, `${t.export} (Ctrl+P)`, () => setDlg('export'))}
            </div>}
            {wide && window.innerWidth >= 1000 && doc.meta.title && <button data-tool="details" title={t.details} onClick={() => setDlg('details')} className="min-w-0 h-8 px-2 rounded-md truncate text-xs font-semibold text-slate-600 hover:bg-slate-50">{doc.meta.title}</button>}
          </div>
          {wide && <Drop k="find" menu={menu} setMenu={setMenu} wideBox button={(b) => <button data-tool="find" aria-label={t.find} title={`${t.find} (Ctrl+F)`} className={`h-8 ${window.innerWidth >= 1090 ? 'w-72' : window.innerWidth >= 720 ? 'w-40' : 'w-8 justify-center'} px-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 flex items-center gap-2 text-xs text-slate-600`} {...b}><Icon d={I.find} className="w-3.5 h-3.5 shrink-0" />{window.innerWidth >= 720 && <span className="truncate">{t.find}</span>}</button>}><FindList t={t} lang={lang} doc={doc} lay={lay} onPick={(x) => { setMenu(''); if (busy && !placing) pick(x); else { setPlacing(false); setSel(x); } }} /></Drop>}
          <div className={`flex items-center justify-end gap-1.5 shrink-0 ${wide && window.innerWidth >= 1090 ? 'flex-1' : ''}`}>
            <button onClick={() => setDlg('donate')} data-donate aria-label={t.donateT} title={t.donateT} className={`${BTN} h-8 ${wide && window.innerWidth >= 1000 ? 'px-2.5' : 'w-8 !rounded-full'}`}><Icon d={I.heart} className="w-3.5 h-3.5 text-rose-600" />{wide && window.innerWidth >= 1000 && t.donate}</button>
            <button onClick={() => setDlg('key')} data-tool="key" aria-label={t.key} title={t.key} className={`${BTN} h-8 px-2 sm:px-2.5`}><Icon d={I.info} className="w-3.5 h-3.5" /><span className="hidden [@media(min-width:380px)]:inline">{t.key}</span></button>
            <button onClick={() => setLang(lang === 'en' ? 'th' : 'en')} aria-label={lang === 'en' ? 'ภาษาไทย' : 'English'} className={`${BTN} h-8 px-2.5`}>{lang === 'en' ? 'TH' : 'EN'}</button>
            <button onClick={toggleTheme} aria-label={dark ? t.toLight : t.toDark} title={dark ? t.toLight : t.toDark} className={`${BTN} h-8 w-8 !rounded-full`}><Icon d={dark ? I.sun : I.moon} className="w-3.5 h-3.5" /></button>
          </div>
        </header>}
        {wide && !full && <nav data-tabs aria-label={t.menu} className="flex items-center gap-0.5 px-2 pt-1">
          <Drop k="file" menu={menu} setMenu={setMenu} button={(b) => <button data-menu-bar="file" className={`h-8 px-3 rounded-md text-[13px] font-semibold text-slate-700 ${menu === 'file' ? 'bg-white' : 'hover:bg-slate-50'}`} {...b}>{t.mFile}</button>}>
            {fileMenu.map(([key, ic, text, go, x], i) => (key ? <MenuItem key={key} data-menu-item={key} ic={ic} {...x} onClick={() => { setMenu(''); go(); }}>{text}</MenuItem> : <div key={i} className="my-1 border-t border-slate-200" />))}
          </Drop>
          <div role="tablist" aria-label={t.title} className="flex items-center gap-0.5" onKeyDown={(e) => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!n) return; e.preventDefault(); e.stopPropagation(); const k = RIB_TABS[(RIB_TABS.indexOf(rib) + n + RIB_TABS.length) % RIB_TABS.length]; setMenu(''); setRib(k); e.currentTarget.querySelector(`[data-menu-bar=${k}]`).focus(); }}>
            {RIB_TABS.map((k) => { const on = rib === k && (!folded || peek); return <button key={k} role="tab" data-menu-bar={k} aria-selected={rib === k} aria-controls="ribbon" tabIndex={rib === k ? 0 : -1} onClick={() => toTab(k)} onDoubleClick={setFold} className={`relative h-8 px-3 rounded-md text-[13px] font-semibold ${on ? 'text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`}>{t['m' + k[0].toUpperCase() + k.slice(1)]}{k === 'review' && met > 0 && <span data-met-tab className="ml-1.5 inline-flex min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold items-center justify-center align-middle">{met}</span>}{on && <i className="absolute left-3 right-3 bottom-0 h-0.5 rounded bg-indigo-600" />}</button>; })}
          </div>
          {folded && !peek && <button data-fold aria-expanded={false} aria-label={t.unfold} title={t.unfold} onClick={setFold} className="ml-auto w-8 h-8 rounded-md flex items-center justify-center text-slate-600 hover:bg-slate-50"><Icon d={I.down} className="w-4 h-4" /></button>}
        </nav>}
        <input ref={file} type="file" accept=".json,.txt,application/json,text/plain" className="hidden" onChange={openFile} aria-hidden="true" tabIndex={-1} />
        {wide && !full && <div data-ribbon-box className={`relative ${folded ? 'pt-1' : 'pt-1.5'}`}>{(!folded || peek) && <Ribbon tab={rib} items={commands} floating={folded} folded={folded} fold={setFold} t={t} doc={doc} lay={lay} onKin={onKin} startLink={() => setLink({ from: picked })} keys={keys} hl={lit ? hl : null} setHl={setHl} id={group ? null : picked} ids={group ? chosen : null} wait={busy && !group} act={act} grow={grow} setField={setField} startTie={(type) => setLink({ from: picked, type })} onHealth={(x, other) => { setSel(x); setTab('health'); if (other) setTimeout(() => { const e = document.querySelector('[data-cond]'); if (e) e.focus(); }, 60); }} met={met} menu={menu} setMenu={setMenu} dark={dark} page={page} setPage={setPage} frames={frames} pageCount={plan.pages.length} only={only} setOnly={setOnly} />}</div>}
        {wide && entering && <Entry t={t} lang={lang} doc={doc} lay={lay} act={act} say={say} up={!wide} onClose={() => setEntering(false)} />}
        <main className="flex-1 min-h-0 overflow-hidden bg-white flex flex-col lg:flex-row border-t border-slate-200 relative">
          <Canvas api={view} act={act} pageRects={pageRects} onMenu={busy || full ? null : openCtx} bus={bus} bar={wide} onJoin={(a, b) => { if (!canPair(doc, a, b) || !act((d) => linkPartners(d, a, b) && unionsOf(d, a).slice(-1)[0].id)) say(t.linkBad); }} doc={vdoc} lay={vlay} labels={vlabels} t={t} dark={dark} grab={grab} lit={lit} boxing={!!group} onBox={link || home || placing || painting || full ? null : shiftPick} onShift={full || painting ? pick : shiftPick} placing={placing} onPlaced={() => setPlacing(false)} onGrab={busy || part || full ? null : setGrab} onDrop={drop} onTidy={() => act((d) => { Object.values(d.people).forEach((p) => { p.nudge = 0; }); })} sel={home ? home.members : group ? group : picked || line} onPick={pick} onClear={(mouse) => { if (group) { if (mouse) setGroup(null); } else if (!link && !home && !painting) setSel(null); }} linking={busy || full} {...small} fresh={picked && !busy ? fresh : NONE} onAdd={grow} onLasso={home ? (ids) => setHome({ ...home, members: new Set([...home.members, ...ids]) }) : null} />
          <Leaving>{home && (
            <form data-home-bar onSubmit={(e) => { e.preventDefault(); endHome([...home.members]); }} className="side shrink-0 lg:w-72 [@media(min-width:700px)]:!w-80 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 p-4 space-y-3">
              <div className="flex items-baseline justify-between"><h2 className="text-lg font-extrabold text-slate-800">{t.household}</h2><span className="text-xs text-slate-600" aria-live="polite">{t.chosen(home.members.size)}</span></div>
              <Input label={t.homeName} placeholder={t.homeN(home.id ? doc.homes.findIndex((m) => m.id === home.id) + 1 : doc.homes.length + 1)} value={home.name} maxLength={40} onChange={(v) => setHome({ ...home, name: v })} />
              <div className="flex flex-wrap gap-1.5"><button data-home-done disabled={!home.members.size} className={PRIMARY}>{t.done}</button><button type="button" onClick={() => setHome(null)} className={`${BTN} h-10 px-3`}>{t.cancel}</button>{home.id && <button type="button" onClick={() => endHome([])} className="inline-flex items-center gap-1.5 h-10 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold"><Icon d={I.trash} className="w-3.5 h-3.5" />{t.del}</button>}</div>
            </form>
          )}</Leaving>
          <Leaving>{group && <GroupPanel wide={wide} t={t} doc={doc} lay={lay} ids={chosen} act={act} dark={dark} onAll={pickAll} onHome={() => { setHome({ id: null, name: '', members: new Set(chosen) }); setGroup(null); }} onClose={() => setGroup(null)} />}</Leaving>
          <Leaving>{picked && !busy && <Panel onThal={() => setDlg('thal')} t={t} lang={lang} doc={doc} lay={lay} id={picked} act={act} grow={grow} fresh={fresh} setFresh={setFresh} tab={tab} setTab={setTab} step={step} ageAt={ageAt} onHealth={(x) => { setSel(x); setTab('health'); }} pickU={pickU} setUid={setUid} wide={wide} setField={setField} setUnion={setUnion} onKin={onKin} startLink={() => setLink({ from: picked })} startTie={(type) => setLink({ from: picked, type })} startArt={(art) => setLink({ from: picked, art })} editHome={editHome} dark={dark} onClose={() => setSel(null)} />}</Leaving>
          <Leaving>{line && !busy && <LinePanel key={line} t={t} doc={doc} lay={lay} id={line} act={act} setUnion={setUnion} onKin={onKin} dark={dark} onClose={() => setSel(null)} />}</Leaving>
        </main>
        {!wide && entering && <Entry t={t} lang={lang} doc={doc} lay={lay} act={act} say={say} up={!wide} onClose={() => setEntering(false)} />}
        {(wide || !(picked || line) || toast || busy) && <div data-bar className={`shrink-0 flex items-center gap-3 px-3 min-h-[36px] md:min-h-[30px] border-t text-xs ${toast ? 'bg-indigo-600 border-indigo-600 text-white' : busy ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
          <p role="status" className="flex-1 min-w-0 flex items-center gap-3 font-semibold">{toast ? <span>{toast.text}</span> : busy ? <span>{painting ? <>{t.paintHint(placeName(lay, painting))}<button data-paint-done className="min-h-[36px] md:min-h-[28px] ml-2 font-bold text-indigo-700 underline" onClick={() => setBrush(null)}>{t.done}</button></> : placing ? <>{t.noteHint}<button className="min-h-[36px] md:min-h-[28px] ml-2 font-bold text-indigo-700 underline" onClick={() => setPlacing(false)}>{t.cancel}</button></> : group ? t.selHint : home ? t.homeHint : link ? <>{link.art ? t.artHint[link.art] : link.type ? t.tieHint[link.type] || `${t[link.type]}: ${t.tieHint.any}` : t.linkHint} {!link.art && placeName(lay, link.from)}{link.art && <button data-new-donor className="min-h-[36px] md:min-h-[28px] ml-2 font-bold text-indigo-700 underline" onClick={() => { act((d) => { setArt(d, link.from, link.art, null); return link.from; }); setLink(null); }}>{t.newPerson}</button>}<button className="min-h-[36px] md:min-h-[28px] ml-2 font-bold text-indigo-700 underline" onClick={() => setLink(null)}>{t.cancel}</button></> : null}</span>
            : part ? <span data-only-pill className="flex items-center gap-1.5 text-indigo-700">{part.part}<button data-only-off onClick={() => setOnly('')} className="min-h-[36px] md:min-h-[28px] ml-1 font-bold underline">{t.onlyAll}</button></span>
            : lit ? <span data-hl-pill className="flex items-center gap-1.5 text-indigo-700">{t.hl}: {hlName(doc, lay, hl, t)} ({lit.size})<button data-hl-off onClick={() => setHl(null)} aria-label={t.hlOff} title={t.hlOff} className="w-9 h-9 md:w-7 md:h-7 rounded-full flex items-center justify-center hover:bg-indigo-100"><Icon d={I.x} className="w-3.5 h-3.5" /></button></span>
            : !(picked || line) && tips < TIPS ? t.hint : headCount(doc, t)}</p>
          <span data-save-state className="shrink-0 flex items-center gap-1.5">{unsaved && <i className={`w-2 h-2 rounded-full ${toast ? 'bg-white' : 'bg-orange-500'}`} />}{unsaved ? t.notSaved : filed ? t.allSaved : ''}</span>
          {wide && <ZoomBar t={t} bus={bus} api={view} light={!!toast} />}
          {full && <button data-full-off onClick={() => setFullScreen(false)} className={`${BTN} h-7 px-2.5 shrink-0`}><Icon d={I.x} className="w-3.5 h-3.5" />{t.fullOut}</button>}
        </div>}
        {!wide && <div data-phone-bar={top ? 'top' : ''} style={top ? { order: -1 } : undefined} className={`shrink-0 flex items-center gap-1 md:gap-1.5 px-3 py-2 border-slate-200 ${top ? 'border-b' : 'border-t'}`} role="toolbar" aria-label={t.title}>
          <span data-menu-box className="relative flex-1 min-w-0 md:hidden">
            {tool('menu', I.menu, () => setMenu(menu ? '' : 'phone'), { 'aria-expanded': !!menu, 'aria-haspopup': 'true' })}
            {unsaved && <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-orange-500 pointer-events-none" />}
            {menu && <div data-menu className={`menu absolute left-0 ${top ? 'top-full mt-2' : 'bottom-full mb-2'} z-30 w-[calc(100vw-24px)] max-w-md max-h-[calc(var(--view,100vh)-140px)] overflow-y-auto p-3 space-y-3 rounded-xl border border-slate-200 bg-white shadow-sm`}>{phone.map(([head, list]) => (
              <div key={head} role="group" aria-label={head}><p className="px-1 pb-1 text-[11px] font-bold text-slate-500">{head}</p><div className="grid grid-cols-2 gap-1.5">{list.map((k) => files.find((f) => f[0] === k)).map(([k, ic, go]) => <button key={k} data-menu-item={k} onClick={() => { setMenu(''); go(); }} className="min-h-[44px] px-3 rounded-lg border border-slate-200 flex items-center gap-2.5 text-left text-[13px] font-semibold leading-tight text-slate-700 hover:bg-slate-50"><Icon d={ic} className="w-4 h-4 shrink-0" />{t[k]}</button>)}</div></div>))}</div>}
          </span>
          {files.slice(0, 3).map(([k, ic, go]) => tool(k, ic, go, { wide: true }))}
          <span className="flex-1 md:flex-none min-w-0">{tool('household', I.home, () => editHome(null))}</span>
          <span className="relative flex-1 md:flex-none min-w-0">{tool('review', I.flag, () => setDlg('review'), { 'aria-label': `${t.rTitle}: ${met}` })}{met > 0 && <span data-met className="absolute -top-1.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center pointer-events-none">{met}</span>}</span>
          {tool('details', I.edit, files[3][2], { wide: true })}
          <span className="flex-1 md:flex-none min-w-0">{tool('export', I.print, () => setDlg('export'), { phone: t.print })}</span>
          <span className="hidden md:block flex-1" />
          <button onClick={undo} disabled={!h.past.length} aria-label={t.undo} title={`${t.undo} (Ctrl+Z)`} data-tool="undo" className={`${BTN} h-11 md:h-9 w-9 shrink-0 enabled:text-indigo-700`}><Icon d={I.undo} className="w-5 h-5" /></button>
          <button onClick={redo} disabled={!h.next.length} aria-label={t.redo} title={`${t.redo} (Ctrl+Y)`} data-tool="redo" className={`${BTN} h-11 md:h-9 w-9 shrink-0 enabled:text-indigo-700`}><Icon d={I.redo} className="w-5 h-5" /></button>
        </div>}
      </div>
      <div id="sheet" aria-hidden="true" className={many && pages.length > 1 && dlg !== 'eco' && dlg !== 'time' ? 'many' : ''}>
        <style>{pageCss(page)}</style>
        <div className="whole">{dlg === 'eco' ? <EcoSheet t={t} doc={doc} lay={lay} /> : timed ? <TimeSheet t={t} lang={lang} doc={doc} lay={lay} ev={events} view={timed} names={showNames} /> : <Sheet {...paper} t={t} page={page} />}</div>
        {many && pages.length > 1 && dlg !== 'eco' && dlg !== 'time' && pages.map((g, i) => <div key={i} className="tile"><p>{t.pageOf(i + 1, pages.length, g.r, g.c)}</p><Sheet {...paper} t={t} page={page} view={g.view} /></div>)}
      </div>
      {ctx && <CtxMenu key={`${ctx.x},${ctx.y},${ctx.id}`} t={t} lang={lang} at={ctx} doc={doc} lay={lay} run={ctxRun} onClose={() => setCtx(null)} />}
      <Leaving>{dlg === 'new' ? <QuickStart t={t} onTour={store('localStorage', 'ped-tour') ? null : startTour} keepOn={keep} kept={<KeptList t={t} lang={lang} kept={kept} onOpen={openKept} onDrop={dropKept} />} hasWork={Object.keys(doc.people).length > 1} onClose={() => setDlg(null)} onCreate={(q) => { const d = buildFamily(q); d.meta.date = today(); load(d); setSel(d.proband); setDlg(null); }} onGuide={() => setDlg('guide')} onExample={() => setDlg('examples')} />
        : dlg === 'look' ? <LookModal t={t} doc={doc} lay={lay} id={picked} act={act} setField={setField} dark={dark} onClose={() => setDlg(null)} />
        : dlg === 'find' ? <Modal title={t.find} t={t} onClose={() => setDlg(null)}><FindList t={t} lang={lang} doc={doc} lay={lay} onPick={(x) => { setDlg(null); if (busy && !placing) pick(x); else { setPlacing(false); setSel(x); } }} /></Modal>
        : dlg === 'hl' ? <Modal title={t.hl} t={t} onClose={() => setDlg(null)}><HighlightList t={t} doc={doc} lay={lay} id={picked} hl={lit ? hl : null} setHl={(v) => { setDlg(null); setHl(v); }} /></Modal>
        : dlg === 'donate' ? <DonateModal t={t} onClose={() => setDlg(null)} />
        : dlg === 'tpl' ? <TemplateModal t={t} onPick={template} onClose={() => setDlg(null)} />
        : dlg === 'practice' ? <PracticeModal t={t} lang={lang} onClose={() => setDlg(null)} />
        : dlg === 'inh' ? <PatternModal t={t} doc={doc} lay={lay} onPerson={(x) => { setSel(x); setTab('health'); setDlg(null); }} onClose={() => setDlg(null)} />
        : dlg === 'only' ? <Modal title={t.only} t={t} onClose={() => setDlg(null)}><OnlyList t={t} doc={doc} only={only} setOnly={(k) => { setDlg(null); setOnly(k); }} /></Modal>
        : dlg === 'examples' ? <ExamplesModal t={t} onPractice={() => setDlg('practice')} unsaved={unsaved} onSave={saveFile} onPick={example} onClose={() => setDlg(null)} />
        : dlg === 'keys' ? <KeysModal t={t} on={keys} setOn={(v) => { setKeys(v); store('localStorage', 'ped-keys', v ? '1' : '0'); }} onClose={() => setDlg(null)} />
        : dlg === 'guide' ? <GuideModal t={t} onClose={() => setDlg(null)} onTour={startTour} onExample={() => setDlg('examples')} />
        : dlg === 'log' ? <LogModal t={t} lang={lang} onClose={() => setDlg(null)} />
        : dlg === 'tour' ? <Tour t={t} wide={wide} me={doc.proband} show={tourStep} onClose={() => { store('localStorage', 'ped-tour', '1'); setSel(null); setDlg(null); }} />
        : dlg === 'send' ? <SendModal t={t} share={share} setShare={setShare} make={makeFile} say={say} onDownload={(f) => download(f, f.name)} onClose={() => { if (wasShare.current !== null) setShare(wasShare.current); wasShare.current = null; setDlg(null); }} />
        : dlg === 'risk' ? <RiskModal t={t} lang={lang} doc={doc} lay={lay} start={picked || doc.proband} onThal={() => setDlg('thal')} onPerson={(x) => { setSel(x); setTab('health'); setDlg(null); }} onClose={() => setDlg(null)} />
        : timed ? <TimeModal t={t} lang={lang} doc={doc} lay={lay} ev={events} view={timed} setView={setTimeView} names={showNames} onImage={exportImage} onCopy={copyImage} onEvent={(e) => { setSel(e.u || e.ids[0]); setTab('health'); setDlg(null); }} onPerson={(x) => { setSel(x); setTab('health'); setDlg(null); }} onClose={() => setDlg(null)} />
        : dlg === 'export' ? <ExportModal t={t} {...paper} share={share} setShare={setShare} page={page} setPage={setPage} onImage={exportImage} onCopy={copyImage} onPrint={printPage} onSend={() => setDlg('send')} onClose={() => setDlg(null)} />
        : dlg === 'review' ? <ReviewModal t={t} lay={lay} found={found} onPerson={(x) => { setSel(x); setTab('health'); setDlg(null); }} onMissing={() => setDlg('miss')} onClose={() => setDlg(null)} />
        : dlg === 'miss' ? <MissingModal t={t} lang={lang} doc={doc} lay={lay} act={act} onPerson={(x) => { setGroup(null); setSel(x); setTab('health'); setDlg(null); }} onClose={() => setDlg(null)} />
        : dlg === 'sum' ? <SummaryModal t={t} lang={lang} doc={h.doc} onClose={() => setDlg(null)} />
        : dlg === 'keep' ? <KeepModal t={t} on={keep} setOn={switchKeep} onClose={() => setDlg(null)} />
        : dlg === 'key' ? <KeyModal t={t} dark={dark} onClose={() => setDlg(null)} />
        : dlg === 'thal' ? <ThalModal t={t} lang={lang} doc={doc} lay={lay} start={picked || doc.proband} act={act} onClose={() => setDlg(null)} />
        : dlg === 'fam' ? <FamModal t={t} doc={doc} act={act} onClose={() => setDlg(null)} />
        : dlg === 'eco' ? <EcoModal t={t} lang={lang} doc={doc} lay={lay} act={act} onImage={exportImage} onCopy={copyImage} onHome={() => { setDlg(null); setGroup(null); editHome(null); }} onClose={() => setDlg(null)} />
        : dlg === 'details' ? <DetailsModal t={t} doc={doc} setMeta={(k, v) => act((d) => { d.meta[k] = v; }, 'meta.' + k)} showNames={showNames} setShowNames={setShowNames} showRel={showRel} setShowRel={(v) => { setShowRel(v); store('localStorage', 'ped-show-rel', v ? '1' : '0'); }} short={short} setShort={(v) => { setShort(v); store('localStorage', 'ped-short', v ? '1' : '0'); }} onClose={() => setDlg(null)} /> : null}</Leaving>
    </>
  );
}
// If something goes wrong, say so instead of leaving a blank page. The drawing is kept in this tab.
class Guard extends React.Component {
  constructor(props) { super(props); this.state = { bad: false }; }
  static getDerivedStateFromError() { return { bad: true }; }
  render() {
    if (!this.state.bad) return this.props.children;
    const t = TEXT[store('localStorage', 'ped-lang') === 'th' ? 'th' : 'en'];
    return <div role="alert" className="app flex flex-col items-center justify-center gap-3 p-6 bg-slate-100 text-center"><p className="text-base font-bold text-slate-800">{t.crash}</p><p className="text-sm text-slate-600">{t.crashDo}</p><button className={PRIMARY} onClick={() => window.location.reload()}>{t.reload}</button></div>;
  }
}
ReactDOM.createRoot(document.getElementById('root')).render(<Guard><App /></Guard>);
