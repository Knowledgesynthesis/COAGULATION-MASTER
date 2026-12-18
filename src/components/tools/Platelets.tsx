/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement } from 'react';
import { Frame, Stat } from './Frame';
import { Sorter, Tree, type TreeNode } from './Kit';
import { Slider, Toggle, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Cite } from '@/components/ui/Cite';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as L from '@/lib/clinical/platelets';

/* ───────────────────────── shared bits */

const f0 = (v: number) => (Number.isFinite(v) ? Math.round(v).toLocaleString() : '–');
const f1 = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '–');
const f2 = (v: number) => (Number.isFinite(v) ? v.toFixed(2) : '–');

function Chips<V extends string>({ items, onPick, label, active }: { items: { v: V; l: string }[]; onPick: (v: V) => void; label: string; active?: V }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="text-xs text-muted-foreground">{label}:</span>
      {items.map((p) => (
        <button key={p.v} type="button" onClick={() => onPick(p.v)} aria-pressed={active === p.v}
          className={cn('rounded-full border px-2.5 py-1 text-xs font-medium transition hover:border-primary hover:bg-primary/5', active === p.v && 'border-primary bg-primary/10')}>
          {p.l}
        </button>
      ))}
    </div>
  );
}

const RED = 'hsl(0 70% 50%)';
const BLUE = 'hsl(205 70% 50%)';
const GREEN = 'hsl(150 60% 40%)';
const AMBER = 'hsl(38 90% 50%)';
const PURPLE = 'hsl(290 60% 55%)';

/** A short "- " list rendered as bullets. */
function Lines({ items }: { items: string[] }) {
  return <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

/* ───────────────────────── 1. Thrombocytopenia differential (Tree) */

const DIFF: Record<string, TreeNode> = {
  start: {
    q: 'Does the smear confirm a low count?',
    help: 'Scan the feathered edge and the body of the film for platelet clumps (≥5 platelets) and for platelets ringing neutrophils (satellitism).',
    options: [
      { label: 'Clumps or satellitism; no bleeding', result: { tone: 'ok', title: 'EDTA-dependent pseudothrombocytopenia', body: 'Cold-reacting antibodies to GPIIb/IIIa clump platelets in EDTA (0.03-0.27% of people). Recount in citrate (about × 1.1) and analyse fast. No treatment, no transfusion; note it in the record so it is not repeated.', src: ['pl-lardinois-2021'] } },
      { label: 'Real: platelets are few and well spread', next: 'setting' },
    ],
  },
  setting: {
    q: 'Who is the patient?',
    options: [
      { label: 'A newborn', next: 'neonate' },
      { label: 'A pregnant woman', next: 'preg' },
      { label: 'In hospital and on heparin now or in the past 100 days', result: { tone: 'warn', title: 'Think HIT: score the 4Ts', body: 'Use the 4Ts tool. A low score (0-3) needs no test; an intermediate or high score means stop heparin, start a non-heparin anticoagulant and send an immunoassay.', src: ['pl-ash-hit-2018', 'pl-may-cuker-2024'] } },
      { label: 'Any other child or adult', next: 'cells' },
    ],
  },
  cells: {
    q: 'What else do the blood count and smear show?',
    options: [
      { label: 'Schistocytes with haemolysis (high LDH, low haptoglobin)', result: { tone: 'stop', title: 'Thrombotic microangiopathy: an emergency', body: 'Calculate PLASMIC, draw ADAMTS13 before any plasma, check creatinine, coagulation and DAT. High PLASMIC (6-7): start plasma exchange and corticosteroids now. Prolonged PT/aPTT with low fibrinogen points to DIC.', src: ['pl-isth-ttp-dx', 'pl-icsh-2021'] } },
      { label: 'Anaemia or neutropenia too, blasts or abnormal cells', result: { tone: 'stop', title: 'Marrow failure or infiltration until proven otherwise', body: 'Isolated thrombocytopenia is the rule in ITP. Other cytopenias, blasts, bone pain, lymph nodes or a large spleen need a marrow examination before corticosteroids.', src: ['pl-icr-2019'] } },
      { label: 'Isolated low count, large platelets, otherwise normal', next: 'drugs' },
    ],
  },
  drugs: {
    q: 'Any new drug in the last 1-2 weeks, quinine (tonic water), or a GPIIb/IIIa antagonist?',
    options: [
      { label: 'Yes', result: { tone: 'warn', title: 'Drug-induced immune thrombocytopenia likely', body: 'Typical: nadir <20, onset 5-10 days after first exposure (hours after re-exposure or a first fiban dose). Common culprits: quinine, quinidine, trimethoprim-sulfamethoxazole, vancomycin. Stop the drug; the count usually recovers within days. A drug-dependent antibody test confirms.', src: ['pl-arnold-ditp-2013'] } },
      { label: 'No', result: { tone: 'info', title: 'Probable ITP (a diagnosis of exclusion)', body: 'Count <100 × 10⁹/L with no other cause. Adults: test for H. pylori and look for secondary causes. Children after a viral illness with skin bleeding only: observe. Use the ITP pathway tool for treatment and doses.', src: ['pl-iwg-2009', 'pl-icr-2019', 'pl-ash-2019'] } },
    ],
  },
  neonate: {
    q: 'What is the mother’s count and the baby’s state?',
    options: [
      { label: 'Well term baby, mother’s count normal', result: { tone: 'stop', title: 'Fetal and neonatal alloimmune thrombocytopenia (FNAIT)', body: 'Maternal anti-HPA antibodies (most often HPA-1a). Image the head for haemorrhage. Give HPA-selected platelets, or unselected platelets if selected ones are not available at once. In the next pregnancy: fetal HPA typing and maternal IVIG.', src: ['pl-ictmg-fnait-2019'] } },
      { label: 'Mother has ITP', result: { tone: 'info', title: 'Neonatal thrombocytopenia from maternal ITP', body: 'Maternal IgG antiplatelet antibodies can cross the placenta. Check the baby’s count after birth and over the next days; FNAIT is more often severe.', src: ['pl-icr-2019', 'pl-ictmg-fnait-2019'] } },
      { label: 'Sick or preterm baby, sepsis, abnormal clotting', result: { tone: 'warn', title: 'Consumption: sepsis, DIC or necrotising enterocolitis', body: 'Check PT, aPTT, fibrinogen and the smear, and treat the cause. Remember preterm neonates normally have up to 5% schistocytes.', src: ['pl-icsh-2021'] } },
    ],
  },
  preg: {
    q: 'Which picture fits?',
    options: [
      { label: 'Mild fall (≥80) late in pregnancy, otherwise well', result: { tone: 'ok', title: 'Gestational thrombocytopenia', body: 'About 10% of pregnancies; <100 in about 1% and <80 in about 0.1%. No risk to the baby; it resolves after delivery. A count below 80 makes another cause more likely.', src: ['pl-icr-2019'] } },
      { label: 'Hypertension, raised liver enzymes, haemolysis', result: { tone: 'stop', title: 'Preeclampsia / HELLP', body: 'Obstetric emergency; delivery treats it. TTP and complement HUS overlap with HELLP: if haemolysis and low platelets persist after delivery, or kidneys fail, send ADAMTS13 and look for complement HUS.', src: ['pl-preg-tma-2021', 'pl-isth-ttp-dx'] } },
      { label: 'Schistocytes and a very low count', result: { tone: 'stop', title: 'TTP until proven otherwise', body: 'Draw ADAMTS13, start plasma exchange. Congenital TTP makes up 25-50% of TTP in pregnancy.', src: ['pl-isth-ttp-dx'] } },
      { label: 'Count <80, early or before pregnancy', result: { tone: 'info', title: 'ITP is likely', body: 'Counts of 20-30 × 10⁹/L are safe for most of pregnancy; aim for ≥50 for delivery. MMF is contraindicated in pregnancy; azathioprine can be used.', src: ['pl-icr-2019', 'pl-ash-2026'] } },
    ],
  },
};

function PltDifferential() {
  return <Tree id="plt-differential" title="Low platelets: where to start" sub="Confirm the count, then sort by setting and smear to a working diagnosis and the next step." src={['pl-lardinois-2021', 'pl-icr-2019']} start="start" nodes={DIFF} />;
}

/* ───────────────────────── 2. Platelet timeline scenarios */

type TrendKey = 'dex' | 'ivig' | 'ditp' | 'fnait' | 'gest';
interface Trend {
  l: string; xLabel: string; xMax: number; xTicks: number[]; knots: L.Pt[]; baseline: number;
  events: { x: number; label: string }[]; lines: { y: number; label: string; color: string }[]; story: string; read: (x: number, y: number) => string; src: string[];
}
const TRENDS: Record<TrendKey, Trend> = {
  dex: {
    l: 'Adult ITP: dexamethasone', xLabel: 'Days from starting treatment', xMax: 42, xTicks: [0, 7, 14, 21, 28, 35, 42], baseline: 8,
    knots: [[0, 8], [2, 12], [4, 40], [7, 110], [14, 160], [21, 130], [28, 90], [35, 60], [42, 45]],
    events: [{ x: 0, label: 'Dex 40 mg × 4 d' }],
    lines: [{ y: 30, label: 'Treat if <30 (adult)', color: RED }, { y: 100, label: 'ITP threshold 100', color: AMBER }],
    story: 'A fast response to corticosteroids is common, but many adults relapse once they stop; that is why ASH 2026 adds rituximab or a thrombopoietic agent up front.',
    read: (_x, y) => `IWG: ${L.itpResponse(8, y) === 'CR' ? 'complete response (≥100)' : L.itpResponse(8, y) === 'R' ? 'response (≥30 and >2 × baseline 8)' : 'no response'}.`,
    src: ['pl-ash-2026', 'pl-iwg-2009'],
  },
  ivig: {
    l: 'Child ITP: IVIG', xLabel: 'Days from IVIG', xMax: 35, xTicks: [0, 7, 14, 21, 28, 35], baseline: 6,
    knots: [[0, 6], [1, 18], [2, 55], [4, 140], [10, 150], [17, 110], [24, 60], [30, 40], [35, 45]],
    events: [{ x: 0, label: 'IVIG 1 g/kg' }],
    lines: [{ y: 20, label: '20', color: RED }, { y: 100, label: 'ITP threshold 100', color: AMBER }],
    story: 'IVIG raises the count quickly but briefly. In a child with skin bleeding only, ASH 2019 prefers observation; IVIG is for bleeding that needs treatment.',
    read: (_x, y) => `IWG: ${L.itpResponse(6, y) === 'CR' ? 'complete response' : L.itpResponse(6, y) === 'R' ? 'response' : 'no response'} (baseline 6).`,
    src: ['pl-ash-2019', 'pl-icr-2019', 'pl-iwg-2009'],
  },
  ditp: {
    l: 'Drug-induced (vancomycin)', xLabel: 'Days from starting the drug', xMax: 21, xTicks: [0, 3, 6, 9, 12, 15, 18, 21], baseline: 220,
    knots: [[0, 220], [5, 215], [6, 150], [7, 40], [8, 6], [9, 10], [10, 30], [12, 90], [15, 180], [21, 225]],
    events: [{ x: 0, label: 'Drug started' }, { x: 8, label: 'Drug stopped' }],
    lines: [{ y: 20, label: 'Nadir often <20', color: RED }, { y: 150, label: '150', color: GREEN }],
    story: 'A sudden, deep fall 5-10 days after a new drug, with recovery within days of stopping it, is the drug-induced pattern.',
    read: (x, y) => (x < 5 ? 'Before day 5: drug-dependent antibodies are still forming.' : y < 20 ? 'Nadir <20: typical of drug-induced immune thrombocytopenia, unlike HIT.' : x > 8 ? 'Recovering after the drug was stopped.' : 'Falling in the day 5-10 window.'),
    src: ['pl-arnold-ditp-2013'],
  },
  fnait: {
    l: 'Newborn: FNAIT', xLabel: 'Days after birth', xMax: 14, xTicks: [0, 2, 4, 6, 8, 10, 12, 14], baseline: 30,
    knots: [[0, 30], [1, 16], [2, 12], [2.1, 70], [3, 55], [5, 60], [7, 95], [10, 150], [14, 210]],
    events: [{ x: 0, label: 'Birth' }, { x: 2, label: 'HPA-selected platelets' }],
    lines: [{ y: 30, label: '30', color: RED }, { y: 150, label: '150', color: GREEN }],
    story: 'Maternal antibody clears over days to weeks, so the count recovers. The danger is intracranial haemorrhage before and around birth.',
    read: (x) => (x < 2 ? 'Lowest in the first days: image the head.' : 'Rising as maternal antibody clears; transfused HPA-selected platelets survive.'),
    src: ['pl-ictmg-fnait-2019'],
  },
  gest: {
    l: 'Gestational', xLabel: 'Weeks of pregnancy (then post partum)', xMax: 46, xTicks: [12, 20, 28, 36, 40, 46], baseline: 210,
    knots: [[12, 210], [20, 195], [28, 170], [34, 135], [38, 115], [40, 112], [41, 140], [43, 190], [46, 215]],
    events: [{ x: 40, label: 'Delivery' }],
    lines: [{ y: 80, label: '<80: look for another cause', color: RED }, { y: 100, label: '100', color: AMBER }, { y: 150, label: '150', color: GREEN }],
    story: 'A slow fall through the third trimester that stays above about 80 and recovers after delivery: gestational thrombocytopenia (about 10% of pregnancies).',
    read: (_x, y) => (y < 80 ? 'Below 80: think ITP, HELLP or TMA.' : 'Above 80 and well: consistent with gestational thrombocytopenia.'),
    src: ['pl-icr-2019'],
  },
};

function PltTrend() {
  const [k, setK] = useState<TrendKey>('dex');
  const t = TRENDS[k];
  const x0 = t.knots[0][0];
  const [x, setX] = useState(7);
  const xs = Math.min(t.xMax, Math.max(x0, x));
  const pts = useMemo(() => L.curve(t.knots, 0.25), [t]);
  const y = L.interp(t.knots, xs);
  const yMax = Math.max(250, ...t.knots.map((p) => p[1]));
  const pick = (v: TrendKey) => { setK(v); const tt = TRENDS[v]; setX(Math.round((tt.knots[0][0] + tt.xMax) / 3)); };
  return (
    <Frame id="plt-trend" title="Platelet timelines" sub="Typical courses of five causes. Move the cursor to read the count and what it means. Shapes are teaching models, not patient data." src={t.src}>
      <Chips label="Scenario" active={k} items={Object.entries(TRENDS).map(([v, s]) => ({ v: v as TrendKey, l: s.l }))} onPick={pick} />
      <div className="mt-3 rounded-xl border p-2">
        <Plot w={360} h={230} x={[x0, t.xMax]} y={[0, yMax]} xTicks={t.xTicks} yTicks={[0, 50, 100, 150, 200, 250].filter((v) => v <= yMax)} xLabel={t.xLabel} yLabel="Platelets × 10⁹/L" title={`Platelet count over time: ${t.l}`}>
          {(sx, sy) => (
            <g>
              {t.lines.map((r) => (
                <g key={r.label}>
                  <line x1={sx(x0)} x2={sx(t.xMax)} y1={sy(r.y)} y2={sy(r.y)} stroke={r.color} strokeDasharray="4 3" strokeOpacity={0.8} />
                  <text x={sx(t.xMax) - 2} y={sy(r.y) - 3} textAnchor="end" fontSize={9} fill={r.color}>{r.label}</text>
                </g>
              ))}
              {t.events.filter((e) => e.label).map((e) => (
                <g key={e.label}>
                  <line x1={sx(e.x)} x2={sx(e.x)} y1={sy(0)} y2={sy(yMax)} stroke={PURPLE} strokeOpacity={0.6} />
                  <text x={sx(e.x) + 3} y={sy(yMax) + 10} fontSize={9} fill={PURPLE}>{e.label}</text>
                </g>
              ))}
              <path d={pathOf(pts, sx, sy)} fill="none" stroke={BLUE} strokeWidth={2.2} />
              <line x1={sx(xs)} x2={sx(xs)} y1={sy(0)} y2={sy(yMax)} stroke="currentColor" strokeOpacity={0.35} />
              <circle cx={sx(xs)} cy={sy(y)} r={5} fill={BLUE} />
            </g>
          )}
        </Plot>
      </div>
      <div className="mt-2">
        <Slider label="Cursor" value={xs} min={x0} max={t.xMax} step={k === 'fnait' ? 0.5 : 1} unit={k === 'gest' ? ' wk' : ' d'} onChange={setX} />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Stat label="Platelets" value={`${f0(y)} × 10⁹/L`} tone={y < 30 ? RED : y < 100 ? AMBER : GREEN} />
        <Stat label="Change from start" value={`${y >= t.baseline ? '+' : ''}${f0(y - t.baseline)}`} />
      </div>
      <div className="mt-2" aria-live="polite">
        <Verdict tone="info" title={t.read(xs, y)}>{t.story}</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 3. ITP pathway (adult vs child, with doses) */

type Age = 'adult' | 'child';
type Bleed = 'none' | 'minor' | 'mucosal' | 'life';
type Stage = 'new' | 'failed' | 'chronic';

function ItpPathway() {
  const [age, setAge] = useState<Age>('adult');
  const [kg, setKg] = useState(70);
  const [cm, setCm] = useState(170);
  const [yrs, setYrs] = useState(6);
  const [plt, setPlt] = useState(14);
  const [bleed, setBleed] = useState<Bleed>('minor');
  const [stage, setStage] = useState<Stage>('new');
  const preset = (a: Age, w: number, h: number, y: number, p: number, b: Bleed, s: Stage) => { setAge(a); setKg(w); setCm(h); setYrs(y); setPlt(p); setBleed(b); setStage(s); };

  const m2 = L.bsa(cm, kg);
  const [pLo, pHi] = age === 'adult' ? L.adultPred(kg) : L.childPred(kg);
  const ivig = L.ivigGrams(1, kg);
  const romi = kg * 1;
  const eltro = age === 'child' && yrs < 6 ? 25 : 50;
  const avat = age === 'child' && yrs < 6 ? 10 : 20;

  let tone: Tone = 'info';
  let title = '';
  let why = '';
  let steps: string[] = [];
  let src: string[] = [];
  if (bleed === 'life') {
    tone = 'stop';
    title = 'Emergency: treat now, do not wait for counts';
    why = 'Life-threatening bleeding (for example intracranial). ICR 2019: combine treatments.';
    steps = [
      `IV corticosteroids plus IVIG 1 g/kg = ${f0(ivig)} g (repeat on day 2 if needed).`,
      'Platelet transfusion now; do not postpone it because platelets are destroyed.',
      `Tranexamic acid 15-20 mg/kg (${f0(15 * kg)}-${f0(20 * kg)} mg) every 8 hours by mouth for ongoing bleeding or procedures.`,
      'Add a TPO-RA if there is no response.',
    ];
    src = ['pl-icr-2019'];
  } else if (stage === 'new') {
    if (age === 'adult') {
      const treat = plt < 30 || bleed === 'mucosal';
      if (!treat) {
        tone = 'ok';
        title = 'Observe';
        why = `Count ${plt} ≥30 with ${bleed === 'none' ? 'no' : 'minor'} bleeding: ASH 2019 recommends observation (strong).`;
        steps = ['Outpatient follow-up; test for H. pylori; review drugs.', 'Treat if the count falls below 30 or bleeding increases.'];
        src = ['pl-ash-2019', 'pl-icr-2019'];
      } else {
        tone = 'warn';
        title = plt < 20 ? 'Treat; admit (newly diagnosed, count <20)' : 'Treat as an outpatient';
        why = plt < 30 ? `Count ${plt} <30: corticosteroids rather than observation (ASH 2019). ASH 2026: add rituximab or a thrombopoietic agent.` : 'Bleeding needs treatment despite a count ≥30.';
        steps = [
          `Dexamethasone 40 mg/day × 4 days (1-3 cycles 2-4 weeks apart), or prednis(ol)one 0.5-2 mg/kg = ${f0(pLo)}-${f0(pHi)} mg/day; corticosteroids ≤6 weeks in total.`,
          `PLUS rituximab 375 mg/m² × ${f2(m2)} m² = ${f0(L.rituximabDose(m2))} mg weekly × 4,`,
          `OR PLUS a thrombopoietic agent: eltrombopag 50 mg daily (25 mg in East/Southeast Asian ancestry or liver disease), romiplostim 1 µg/kg = ${f0(romi)} µg SC weekly, or avatrombopag 20 mg daily; taper steroids once it works.`,
          `IVIG 1 g/kg = ${f0(ivig)} g if a faster rise is needed. Neither add-on available: corticosteroids alone rather than MMF.`,
        ];
        src = ['pl-ash-2026', 'pl-ash-2019', 'pl-icr-2019', 'pl-romiplostim-label', 'pl-eltrombopag-label', 'pl-avatrombopag-label'];
      }
    } else if (bleed === 'none') {
      tone = 'ok';
      title = 'Observe at home';
      why = 'Child with no or skin-only bleeding: observation over corticosteroids, IVIG (strong) or anti-D (strong), whatever the count.';
      const rem = yrs < 1 ? '74% under age 1' : yrs <= 6 ? '67% at age 1-6' : yrs >= 10 ? '62% at age 10-20' : '';
      steps = ['Outpatient care with clear advice to return for mucosal or other bleeding.', rem ? `Remission by 1 year: ${rem} (ASH 2019).` : 'Most children remit within a year (ASH 2019: 62-74% by age group).'];
      src = ['pl-ash-2019'];
    } else {
      tone = 'warn';
      title = 'Short course of corticosteroids';
      why = 'Mucosal bleeding in a child: treat, with corticosteroids for no more than 7 days (strong).';
      steps = [
        `Prednisone 2-4 mg/kg/day (max 120) = ${f0(pLo)}-${f0(pHi)} mg/day for 5-7 days (preferred over dexamethasone 0.6 mg/kg/day = ${f0(L.childDex(kg))} mg × 4 days).`,
        `Alternatives: IVIG 1 g/kg = ${f0(ivig)} g, or anti-D 50-75 µg/kg = ${f0(50 * kg)}-${f0(75 * kg)} µg. ASH prefers corticosteroids over IVIG or anti-D.`,
      ];
      src = ['pl-ash-2019', 'pl-icr-2019'];
    }
  } else if (age === 'adult') {
    tone = 'info';
    title = stage === 'failed' ? 'Second line after corticosteroid failure' : 'Chronic ITP (>12 months)';
    why = 'ASH 2026: a thrombopoietic agent (strong) or rituximab (conditional).';
    steps = [
      `Thrombopoietic agent: eltrombopag 50 mg daily (max 75), romiplostim ${f0(romi)} µg weekly (max 10 µg/kg = ${f0(10 * kg)} µg), or avatrombopag 20 mg daily (max 40). Switching between them is acceptable.`,
      `Rituximab ${f0(L.rituximabDose(m2))} mg weekly × 4.`,
      'If neither: rilzabrutinib 400 mg twice daily (BTK), fostamatinib 100 → 150 mg twice daily (SYK), or MMF; azathioprine in pregnancy or low-cost settings.',
      stage === 'chronic' ? 'Splenectomy is now an option (≥1 year from diagnosis); vaccinate ≥2 weeks before.' : 'Splenectomy: wait at least 1 year from diagnosis.',
    ];
    src = ['pl-ash-2026', 'pl-rilza-fda-2025', 'pl-fostamatinib-label', 'pl-eltrombopag-label', 'pl-romiplostim-label', 'pl-avatrombopag-label'];
  } else {
    tone = 'info';
    title = 'Second line in a child';
    why = 'ASH 2019: a TPO-RA over rituximab and over splenectomy; rituximab over splenectomy.';
    steps = [
      yrs < 1 ? 'TPO-RAs are labelled from age 1 year.' : `Eltrombopag ${eltro} mg daily${yrs < 6 ? ' (age 1-5 start)' : ''}; avatrombopag ${avat} mg daily${yrs < 6 ? ' (sprinkle)' : ''}; or romiplostim 1 µg/kg = ${f0(romi)} µg weekly (ITP ≥6 months).`,
      `Then rituximab 375 mg/m² weekly × 4; splenectomy last.`,
    ];
    src = ['pl-ash-2019', 'pl-eltrombopag-label', 'pl-avatrombopag-label', 'pl-romiplostim-label'];
  }

  return (
    <Frame id="itp-pathway" title="ITP treatment pathway" sub="Set age, count, bleeding and stage; get the guideline step with doses worked out for the weight." src={['pl-ash-2026', 'pl-ash-2019', 'pl-icr-2019']}>
      <Chips label="Preset" items={[
        { v: 'a1', l: 'Adult, new, 14, gum bleeding' },
        { v: 'a2', l: 'Adult, relapse after steroids' },
        { v: 'c1', l: 'Child 4 y, bruises only' },
        { v: 'c2', l: 'Child 9 y, epistaxis' },
        { v: 'e', l: 'Intracranial bleed' },
      ]} onPick={(v) => {
        if (v === 'a1') preset('adult', 65, 165, 30, 14, 'mucosal', 'new');
        if (v === 'a2') preset('adult', 80, 178, 58, 12, 'minor', 'failed');
        if (v === 'c1') preset('child', 16, 102, 4, 9, 'none', 'new');
        if (v === 'c2') preset('child', 30, 135, 9, 6, 'mucosal', 'new');
        if (v === 'e') preset('adult', 70, 170, 22, 4, 'life', 'new');
      }} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Segmented label="Patient" value={age} onChange={(v) => { setAge(v); if (v === 'child') { setKg(20); setCm(115); setYrs(6); } else { setKg(70); setCm(170); } }} options={[{ v: 'adult', l: 'Adult' }, { v: 'child', l: 'Child' }]} />
        <Segmented label="Stage" value={stage} onChange={setStage} options={[{ v: 'new', l: 'New diagnosis' }, { v: 'failed', l: 'Steroids failed' }, { v: 'chronic', l: '>12 months' }]} />
        <Slider label="Platelets" value={plt} min={1} max={150} unit=" × 10⁹/L" onChange={setPlt} accent={plt < 30 ? RED : BLUE} />
        <Slider label="Weight" value={kg} min={age === 'child' ? 5 : 35} max={age === 'child' ? 80 : 150} unit=" kg" onChange={setKg} />
        {age === 'adult'
          ? <Slider label="Height" value={cm} min={140} max={205} unit=" cm" onChange={setCm} hint={`BSA ${f2(m2)} m² (Mosteller)`} />
          : <Slider label="Age" value={yrs} min={0} max={17} unit=" y" onChange={setYrs} />}
      </div>
      <div className="mt-3">
        <Segmented label="Bleeding" value={bleed} onChange={setBleed} options={[{ v: 'none', l: 'None or skin only' }, { v: 'minor', l: 'Minor mucosal' }, { v: 'mucosal', l: 'More than minor' }, { v: 'life', l: 'Life-threatening' }]} />
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={title}>
          <p>{why}</p>
          <Lines items={steps} />
        </Verdict>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>Sources for this step:</span><Cite ids={src} /></div>
      <p className="mt-1 text-xs text-muted-foreground">Treat the patient, not the count: bleeding and quality of life drive treatment, especially in children.</p>
    </Frame>
  );
}

/* ───────────────────────── 4. PLASMIC score */

type PlPreset = 'ittp' | 'cancer' | 'kidney' | 'dic';
const PL_PRESETS: Record<PlPreset, { l: string; p: L.PlasmicIn }> = {
  ittp: { l: 'Confused, purpura, 9 platelets', p: { plt: 9, hemolysis: true, cancer: false, transplant: false, mcv: 88, inr: 1.1, creat: 1.1 } },
  cancer: { l: 'Metastatic cancer on chemo', p: { plt: 40, hemolysis: true, cancer: true, transplant: false, mcv: 96, inr: 1.3, creat: 2.6 } },
  kidney: { l: 'Kidney failure, platelets 60', p: { plt: 60, hemolysis: true, cancer: false, transplant: false, mcv: 86, inr: 1.1, creat: 5.2 } },
  dic: { l: 'Septic shock', p: { plt: 25, hemolysis: true, cancer: false, transplant: false, mcv: 92, inr: 2.1, creat: 2.3 } },
};

function Plasmic() {
  const [p, setP] = useState<L.PlasmicIn>(PL_PRESETS.ittp.p);
  const [preset, setPreset] = useState<PlPreset | undefined>('ittp');
  const [unit, setUnit] = useState<'mg' | 'umol'>('mg');
  const set = (k: Partial<L.PlasmicIn>) => { setP({ ...p, ...k }); setPreset(undefined); };
  const r = L.plasmic(p);
  const b = L.plasmicBand(r.total);
  const fr = L.frenchScore(p.plt, p.creat);
  const rows: { k: keyof typeof r.items; label: string; detail: string }[] = [
    { k: 'plt', label: 'Platelets <30 × 10⁹/L', detail: `${f0(p.plt)}` },
    { k: 'hemolysis', label: 'Haemolysis', detail: 'retic >2.5%, undetectable haptoglobin or indirect bilirubin >2 mg/dL (34 µmol/L)' },
    { k: 'noCancer', label: 'No active cancer in the past year', detail: p.cancer ? 'active cancer' : 'none' },
    { k: 'noTransplant', label: 'No solid-organ or stem-cell transplant', detail: p.transplant ? 'transplant' : 'none' },
    { k: 'mcv', label: 'MCV <90 fL', detail: `${f0(p.mcv)} fL` },
    { k: 'inr', label: 'INR <1.5', detail: f2(p.inr) },
    { k: 'creat', label: 'Creatinine <2.0 mg/dL (177 µmol/L)', detail: `${f1(p.creat)} mg/dL = ${f0(L.creatUmol(p.creat))} µmol/L` },
  ];
  const tone: Tone = b.band === 'high' ? 'stop' : b.band === 'intermediate' ? 'warn' : 'info';
  const action = b.band === 'high'
    ? 'Draw ADAMTS13, then start plasma exchange and corticosteroids without waiting; consider caplacizumab early; add rituximab.'
    : b.band === 'intermediate'
      ? 'Draw ADAMTS13; consider plasma exchange and corticosteroids while you wait; no caplacizumab until the result.'
      : 'TTP is unlikely: look for DIC, HUS, drugs, cancer, transplant, hypertension or pregnancy causes. Still send ADAMTS13 if TTP remains possible.';
  return (
    <Frame id="plasmic" title="PLASMIC score" sub="Seven items, one point each: the probability of severe ADAMTS13 deficiency (<10 IU/dL) in adults with MAHA and low platelets." src={['pl-isth-ttp-dx', 'pl-bendapudi-2017']}>
      <Chips label="Preset" active={preset} items={Object.entries(PL_PRESETS).map(([v, x]) => ({ v: v as PlPreset, l: x.l }))} onPick={(v) => { setP(PL_PRESETS[v].p); setPreset(v); }} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Platelets" value={p.plt} min={1} max={150} unit=" × 10⁹/L" onChange={(v) => set({ plt: v })} />
        <Slider label="MCV" value={p.mcv} min={70} max={120} unit=" fL" onChange={(v) => set({ mcv: v })} />
        <Slider label="INR" value={p.inr} min={0.8} max={3} step={0.05} onChange={(v) => set({ inr: v })} />
        <div>
          <Segmented label="Creatinine unit" value={unit} onChange={setUnit} options={[{ v: 'mg', l: 'mg/dL' }, { v: 'umol', l: 'µmol/L' }]} />
          {unit === 'mg'
            ? <Slider label="Creatinine" value={p.creat} min={0.3} max={8} step={0.1} unit=" mg/dL" onChange={(v) => set({ creat: v })} />
            : <Slider label="Creatinine" value={Math.round(L.creatUmol(p.creat))} min={27} max={707} step={1} unit=" µmol/L" onChange={(v) => set({ creat: L.creatMgdl(v) })} />}
        </div>
        <Toggle label="Haemolysis present" hint="Any of: retic >2.5%, undetectable haptoglobin, indirect bilirubin >2 mg/dL" on={p.hemolysis} onChange={(v) => set({ hemolysis: v })} />
        <Toggle label="Active cancer (treated in the past year)" on={p.cancer} onChange={(v) => set({ cancer: v })} />
        <Toggle label="Solid-organ or stem-cell transplant" on={p.transplant} onChange={(v) => set({ transplant: v })} />
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Item</th><th>Patient</th><th className="text-right">Point</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.k} className={cn('border-t', r.items[row.k] && 'bg-primary/5')}>
                <td className="py-1 pr-2">{row.label}</td>
                <td className="pr-2 text-xs text-muted-foreground">{row.detail}</td>
                <td className="text-right font-semibold tabular-nums">{r.items[row.k] ? 1 : 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3" aria-hidden>
        <div className="flex h-3 overflow-hidden rounded-full">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex-1 border-r border-background last:border-0" style={{ background: i <= 4 ? 'hsl(205 60% 50% / .35)' : i === 5 ? 'hsl(38 90% 50% / .5)' : 'hsl(0 70% 50% / .55)', outline: i === r.total ? '2px solid currentColor' : undefined }} />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>0</span><span>4 | 5 | 6</span><span>7</span></div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="PLASMIC" value={`${r.total} / 7`} tone={b.band === 'high' ? RED : b.band === 'intermediate' ? AMBER : BLUE} />
        <Stat label="Severe deficiency" value={b.risk} />
        <Stat label="French score" value={`${fr.total} / 2 (${fr.risk})`} />
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={`${b.band === 'high' ? 'High' : b.band === 'intermediate' ? 'Intermediate' : 'Low'} probability (${r.total} points)`}>{action}</Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Derived in adults with platelets &lt;100 and MAHA (C statistic 0.96; external 0.91). Not validated in children or in patients with major comorbidity. French score: platelets &lt;30 and creatinine &lt;2.26 mg/dL (200 µmol/L).</p>
    </Frame>
  );
}

/* ───────────────────────── 5. TMA sorter */

function TmaSorter() {
  return (
    <Sorter id="tma-sorter" title="Sort the TMA" sub="Place each patient in the TMA it most likely is, then read why." src={['pl-isth-ttp-dx', 'pl-isth-ttp-2025', 'pl-idsa-2017', 'pl-eculizumab-label', 'pl-preg-tma-2021']}
      buckets={[
        { id: 'ittp', label: 'Immune TTP', hue: 300, hint: 'ADAMTS13 <10, inhibitor' },
        { id: 'cttp', label: 'Congenital TTP', hue: 330, hint: 'ADAMTS13 <10, no inhibitor' },
        { id: 'stec', label: 'STEC-HUS', hue: 30, hint: 'Shiga toxin' },
        { id: 'chus', label: 'Complement HUS', hue: 200, hint: 'Kidney TMA, ADAMTS13 >20' },
        { id: 'other', label: 'Other TMA or mimic', hue: 140, hint: 'DIC, HELLP, BP, drugs' },
      ]}
      items={[
        { text: 'Woman, 41: confusion, platelets 9, schistocytes 7%, creatinine 1.1 mg/dL; ADAMTS13 <5 IU/dL with an inhibitor.', bucket: 'ittp', why: 'Severe deficiency with an autoantibody is immune TTP: plasma exchange, steroids, rituximab, caplacizumab.' },
        { text: 'Boy, 3: bloody diarrhoea after a farm visit, then anuria; stool Shiga toxin 2 positive.', bucket: 'stec', why: 'Classic STEC-HUS: supportive care, no antibiotics, no antimotility drugs.' },
        { text: 'Woman, 24, first pregnancy, 30 weeks: platelets 15, schistocytes; ADAMTS13 <5 IU/dL, no inhibitor.', bucket: 'cttp', why: 'Without an inhibitor, think congenital TTP, which is 25-50% of TTP in pregnancy.' },
        { text: 'Man, 29: TMA with creatinine 4.8 mg/dL (424 µmol/L), ADAMTS13 42 IU/dL, stool STEC negative.', bucket: 'chus', why: 'ADAMTS13 >20 with severe kidney injury and no STEC: complement-mediated HUS; consider a C5 inhibitor.' },
        { text: 'Septic shock: PT and aPTT prolonged, fibrinogen 0.8 g/L (80 mg/dL), a few schistocytes.', bucket: 'other', why: 'Consumption of clotting factors points to DIC; coagulation is normal in TTP.' },
        { text: '34 weeks pregnant: BP 168/110 mmHg, AST 420 U/L, platelets 60, haemolysis.', bucket: 'other', why: 'Preeclampsia with HELLP; delivery treats it. Recheck if TMA persists after delivery.' },
        { text: 'Girl, 6: episodes of haemolysis and low platelets with each infection since infancy; ADAMTS13 <5 IU/dL, no inhibitor.', bucket: 'cttp', why: 'Recurrent episodes from early life with no inhibitor: congenital TTP; prophylaxis with recombinant ADAMTS13.' },
        { text: 'Woman, 3 days post partum: haemolysis and rising creatinine persist after delivery; ADAMTS13 55 IU/dL.', bucket: 'chus', why: 'A TMA that worsens after delivery with preserved ADAMTS13 suggests complement-mediated HUS.' },
        { text: 'Man, 50: BP 230/140 mmHg, retinal haemorrhages, schistocytes, ADAMTS13 48 IU/dL.', bucket: 'other', why: 'Malignant hypertension causes TMA; control the pressure first.' },
        { text: 'Man, 52, with known immune TTP in remission: ADAMTS13 drops to 6 IU/dL, anti-ADAMTS13 IgG positive.', bucket: 'ittp', why: 'Immune TTP relapse risk; ISTH recommends pre-emptive rituximab when ADAMTS13 is low in remission.' },
      ]}
    />
  );
}

/* ───────────────────────── 6. TMA work-up (Tree) */

const WORKUP: Record<string, TreeNode> = {
  start: {
    q: 'Anaemia and low platelets: is this MAHA?',
    help: 'Schistocytes >1% (ICSH), raised LDH, low haptoglobin, raised reticulocytes, negative DAT.',
    options: [
      { label: 'Yes: schistocytes, haemolysis, DAT negative', next: 'who' },
      { label: 'DAT positive, spherocytes, no schistocytes', result: { tone: 'info', title: 'Immune haemolysis: think Evans syndrome', body: 'Autoimmune haemolytic anaemia with immune thrombocytopenia. Not a TMA; treat with immunosuppression.', src: ['pl-icsh-2021'] } },
      { label: 'No schistocytes on a careful count', result: { tone: 'ok', title: 'TMA unlikely', body: 'The absence of fragmented red cells helps exclude TMA (ICSH 2021). Look for another cause of cytopenias.', src: ['pl-icsh-2021'] } },
    ],
  },
  who: {
    q: 'Adult or child?',
    options: [
      { label: 'Adult', next: 'plasmic' },
      { label: 'Child', next: 'child' },
    ],
  },
  child: {
    q: 'Bloody diarrhoea in the previous 2 weeks?',
    options: [
      { label: 'Yes', result: { tone: 'warn', title: 'Probable STEC-HUS', body: 'Stool Shiga toxin test and culture. Isotonic IV fluids; monitor haemoglobin, platelets, electrolytes, urea and creatinine. No antibiotics for STEC O157 or Stx2 producers; no antimotility drugs. Eculizumab is not for STEC-HUS.', src: ['pl-idsa-2017', 'pl-eculizumab-label'] } },
      { label: 'No', next: 'adamtsLow', },
    ],
  },
  plasmic: {
    q: 'PLASMIC score?',
    help: 'Use the PLASMIC tool. ISTH frames this as pretest probability.',
    options: [
      { label: '6-7: high', next: 'high' },
      { label: '0-5: low or intermediate', next: 'adamtsLow' },
    ],
  },
  high: {
    q: 'Act now: ADAMTS13 drawn, plasma exchange and steroids started, caplacizumab considered. What does ADAMTS13 show?',
    help: 'Only a sample drawn before plasma exchange or any blood product can be read.',
    options: [
      { label: '<10 IU/dL', next: 'inhibitor' },
      { label: '10-20 IU/dL', result: { tone: 'warn', title: 'Equivocal', body: 'Interpret with the clinical picture; continue treatment if TTP still fits and repeat testing. Severe deficiency defines TTP; 10-20 does not exclude it.', src: ['pl-isth-ttp-dx'] } },
      { label: '>20 IU/dL', next: 'hus' },
    ],
  },
  adamtsLow: {
    q: 'Draw ADAMTS13. Consider plasma exchange and steroids meanwhile; no caplacizumab yet. Result?',
    options: [
      { label: '<10 IU/dL', next: 'inhibitor' },
      { label: '>20 IU/dL', next: 'hus' },
    ],
  },
  inhibitor: {
    q: 'Inhibitor or anti-ADAMTS13 IgG?',
    options: [
      { label: 'Present', result: { tone: 'stop', title: 'Immune TTP', body: <>Plasma exchange + corticosteroids (strong), rituximab, caplacizumab 11 mg daily until 30 days after the last exchange. No prophylactic platelets; mechanical VTE prophylaxis until platelets &gt;50, then LMWH. Follow ADAMTS13: monthly × 3, then every 3 months to 1 year; rituximab if it falls in remission.</>, src: ['pl-isth-ttp-2025', 'pl-caplacizumab-label'] } },
      { label: 'Absent', result: { tone: 'warn', title: 'Congenital TTP likely', body: 'Confirm with ADAMTS13 genetic testing. Recombinant ADAMTS13 (40 IU/kg day 1, 20 IU/kg day 2, then 15 IU/kg daily for acute events; 40 IU/kg every other week as prophylaxis) over plasma (ISTH 2025, strong). Plasma if recombinant is unavailable.', src: ['pl-isth-ttp-2025', 'pl-adzynma-label'] } },
    ],
  },
  hus: {
    q: 'ADAMTS13 >20: TTP unlikely. What else is present?',
    options: [
      { label: 'Stool Shiga toxin positive', result: { tone: 'warn', title: 'STEC-HUS', body: 'Supportive care; no antibiotics or antimotility drugs.', src: ['pl-idsa-2017'] } },
      { label: 'Prolonged PT/aPTT, low fibrinogen', result: { tone: 'warn', title: 'DIC', body: 'Treat the trigger (sepsis, cancer, obstetric event).', src: ['pl-isth-ttp-dx'] } },
      { label: 'Pregnancy with hypertension and raised liver enzymes', result: { tone: 'warn', title: 'Preeclampsia / HELLP', body: 'Delivery; if TMA persists after delivery, consider complement HUS.', src: ['pl-preg-tma-2021'] } },
      { label: 'Very high BP, a new drug, transplant or cancer', result: { tone: 'info', title: 'Secondary TMA', body: 'Control the blood pressure, stop the drug or treat the underlying disease.', src: ['pl-isth-ttp-dx'] } },
      { label: 'None of these; kidney injury prominent', result: { tone: 'stop', title: 'Complement-mediated (atypical) HUS', body: 'C5 inhibitor: eculizumab or ravulizumab, after meningococcal vaccination (≥2 weeks before, or antibiotic cover). Use the eculizumab weight bands for children.', src: ['pl-eculizumab-label', 'pl-ravulizumab-label'] } },
    ],
  },
};

function TmaWorkup() {
  return <Tree id="tma-workup" title="TMA work-up walker" sub="From MAHA and low platelets to ADAMTS13 and treatment. With a high PLASMIC score, plasma exchange starts before the result." src={['pl-isth-ttp-dx', 'pl-isth-ttp-2025']} start="start" nodes={WORKUP} />;
}

/* ───────────────────────── 7. 4Ts calculator */

type Ts = 0 | 1 | 2;
type FtPreset = 'postop' | 'medical' | 'rapid' | 'icu';
const FT_PRESETS: Record<FtPreset, { l: string; peak: number; nadir: number; day: number; prior: L.Exposure; clear: boolean; thrombosis: Ts; other: Ts }> = {
  postop: { l: 'Day 8 after hip surgery, new DVT', peak: 240, nadir: 95, day: 7, prior: 'none', clear: true, thrombosis: 2, other: 2 },
  medical: { l: 'Day 2 of enoxaparin, sepsis', peak: 190, nadir: 150, day: 2, prior: 'none', clear: true, thrombosis: 0, other: 0 },
  rapid: { l: 'Heparin 12 days ago, fall in 18 h', peak: 230, nadir: 100, day: 1, prior: 'within30', clear: true, thrombosis: 0, other: 2 },
  icu: { l: 'ICU, day 6, unclear dates', peak: 160, nadir: 60, day: 6, prior: 'none', clear: false, thrombosis: 1, other: 1 },
};

function FourTs() {
  const [s, setS] = useState(FT_PRESETS.postop);
  const [preset, setPreset] = useState<FtPreset | undefined>('postop');
  const set = (k: Partial<typeof s>) => { setS({ ...s, ...k }); setPreset(undefined); };
  const nadir = Math.min(s.nadir, s.peak);
  const t1 = L.fourTsThrombo(s.peak, nadir) as Ts;
  const t2 = L.fourTsTiming(s.day, s.prior, s.clear) as Ts;
  const total = L.fourTsTotal({ thrombo: t1, timing: t2, thrombosis: s.thrombosis, other: s.other });
  const band = L.fourTsBand(total);
  const fall = L.pctFall(s.peak, nadir);
  const why1 = t1 === 2 ? `Fall ${f0(fall)}% (>50%) with nadir ${f0(nadir)} (≥20)` : nadir < 10 ? `Nadir ${f0(nadir)} <10` : fall < 30 ? `Fall ${f0(fall)}% (<30%)` : `Fall ${f0(fall)}%${nadir < 20 ? `, nadir ${f0(nadir)} (10-19)` : ' (30-50%)'}`;
  const why2 = s.day <= 1 && s.prior === 'within30' ? 'Fall within 1 day, heparin in the prior 30 days' : s.day <= 1 && s.prior === 'd30to100' ? 'Fall within 1 day, heparin 30-100 days ago' : s.day >= 5 && s.day <= 10 ? (s.clear ? 'Clear onset on day 5-10' : 'Consistent with day 5-10 but dates unclear') : s.day > 10 ? 'Onset after day 10' : s.day >= 4 ? 'Day 4: consistent with day 5-10 but early' : 'Fall before day 4 without recent heparin';
  const items: { k: string; label: string; pts: Ts; why: string }[] = [
    { k: 't1', label: 'Thrombocytopenia', pts: t1, why: why1 },
    { k: 't2', label: 'Timing', pts: t2, why: why2 },
    { k: 't3', label: 'Thrombosis or sequelae', pts: s.thrombosis, why: ['None', 'Progressive or recurrent thrombosis, non-necrotising skin lesions, suspected thrombosis', 'New thrombosis, skin necrosis, or acute systemic reaction after IV bolus'][s.thrombosis] },
    { k: 't4', label: 'Other causes', pts: s.other, why: ['Definite other cause', 'Possible other cause', 'None apparent'][s.other] },
  ];
  const tone: Tone = band === 'high' ? 'stop' : band === 'intermediate' ? 'warn' : 'ok';
  const next = band === 'low'
    ? ['No HIT test and no empirical treatment (ASH 2018, strong): negative predictive value 0.998.', 'Keep heparin if indicated; find the other cause.']
    : ['Stop all heparin, including flushes and heparin-coated lines.', band === 'high' ? 'Start a non-heparin anticoagulant at therapeutic intensity.' : 'Start a non-heparin anticoagulant (therapeutic; prophylactic intensity if bleeding risk is high).', 'Send a PF4/heparin immunoassay; confirm a positive result with a functional assay (SRA or HIPA).', 'No routine platelet transfusion; no warfarin until platelets recover; leg ultrasound.'];
  const opt = (a: string, b: string, c: string) => [{ v: '0', l: `0: ${a}` }, { v: '1', l: `1: ${b}` }, { v: '2', l: `2: ${c}` }];
  return (
    <Frame id="four-ts" title="4Ts score" sub="Pretest probability of HIT. Counts and days fill the first two items; choose the last two. Each item explains its points." src={['pl-may-cuker-2024', 'pl-lo-2006', 'pl-ash-hit-2018']}>
      <Chips label="Preset" active={preset} items={Object.entries(FT_PRESETS).map(([v, x]) => ({ v: v as FtPreset, l: x.l }))} onPick={(v) => { setS(FT_PRESETS[v]); setPreset(v); }} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Highest count after heparin started" value={s.peak} min={20} max={500} step={5} unit=" × 10⁹/L" onChange={(v) => set({ peak: v })} />
        <Slider label="Nadir" value={nadir} min={1} max={s.peak} unit=" × 10⁹/L" onChange={(v) => set({ nadir: v })} accent={RED} />
        <Slider label="Day the fall began" value={s.day} min={0} max={16} unit="" onChange={(v) => set({ day: v })} hint="Day 0 = first heparin dose" />
        <Segmented label="Previous heparin" value={s.prior} onChange={(v) => set({ prior: v })} options={[{ v: 'none', l: 'None' }, { v: 'within30', l: '≤30 days ago' }, { v: 'd30to100', l: '30-100 days ago' }]} />
        <Toggle label="Dates clearly documented" on={s.clear} onChange={(v) => set({ clear: v })} hint="Missing counts make onset 'consistent but unclear'" />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Segmented label="Thrombosis" value={String(s.thrombosis) as '0' | '1' | '2'} onChange={(v) => set({ thrombosis: Number(v) as Ts })} options={opt('none', 'suspected', 'proven')} />
        <Segmented label="Other cause for the fall" value={String(s.other) as '0' | '1' | '2'} onChange={(v) => set({ other: Number(v) as Ts })} options={opt('definite', 'possible', 'none')} />
      </div>
      <ul className="mt-3 space-y-1.5">
        {items.map((it) => (
          <li key={it.k} className="flex items-start gap-2 rounded-xl border p-2 text-sm">
            <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold', it.pts === 2 ? 'bg-rose-500/20' : it.pts === 1 ? 'bg-amber-500/20' : 'bg-muted')}>{it.pts}</span>
            <span><span className="font-medium">{it.label}: </span><span className="text-muted-foreground">{it.why}</span></span>
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-xl border p-2">
        <svg viewBox="0 0 340 46" className="h-auto w-full" role="img" aria-label={`4Ts total ${total} of 8, ${band} probability`}>
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i}>
              <rect x={6 + i * 36.5} y={6} width={34} height={20} rx={5} fill={i <= 3 ? 'hsl(150 60% 40% / .25)' : i <= 5 ? 'hsl(38 90% 50% / .35)' : 'hsl(0 70% 50% / .35)'} stroke={i === total ? 'currentColor' : 'none'} strokeWidth={2} />
              <text x={23 + i * 36.5} y={20} textAnchor="middle" fontSize={11} fontWeight={i === total ? 700 : 400} fill="currentColor">{i}</text>
            </g>
          ))}
          <text x={78} y={40} textAnchor="middle" fontSize={10} fill="currentColor">Low 0-3</text>
          <text x={188} y={40} textAnchor="middle" fontSize={10} fill="currentColor">Intermediate 4-5</text>
          <text x={280} y={40} textAnchor="middle" fontSize={10} fill="currentColor">High 6-8</text>
        </svg>
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={`${total} points: ${band} probability`}>
          <Lines items={next} />
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Lo 2006: antibodies in 1/64 and 0/55 with low scores; 28.6% and 7.9% intermediate; 100% and 21.4% high. Measure the fall from the highest count after heparin started.</p>
    </Frame>
  );
}

/* ───────────────────────── 8. HIT timeline */

type HitView = L.HitPattern | 'biphasic';
const HIT_VIEWS: Record<HitView, { l: string; prior: L.Exposure; heparin: [number, number]; note: string }> = {
  typical: { l: 'Typical onset', prior: 'none', heparin: [0, 14], note: 'The fall begins on day 5-10 of heparin: the time needed to make IgG against PF4-heparin.' },
  rapid: { l: 'Rapid onset', prior: 'within30', heparin: [0, 14], note: 'Heparin within the last 30 days left circulating antibodies, so the count falls within 24 hours of re-exposure. Timing still scores 2.' },
  delayed: { l: 'Delayed onset', prior: 'none', heparin: [0, 6], note: 'The fall begins or deepens after heparin is stopped: antibodies activate platelets without heparin. Check counts in anyone readmitted with thrombosis after recent heparin.' },
  postop: { l: 'After bypass, not HIT', prior: 'none', heparin: [0, 14], note: 'Every patient’s count falls in the first 2-3 days after cardiopulmonary bypass and then recovers. A fall before day 4 without recent heparin scores 0 for timing.' },
  biphasic: { l: 'After bypass, HIT', prior: 'none', heparin: [0, 14], note: 'Biphasic: the expected early fall recovers, then a second fall from day 5. This is HIT until proven otherwise; measure the fall from the post-operative peak.' },
};

function HitTimeline() {
  const [v, setV] = useState<HitView>('typical');
  const [base, setBase] = useState(250);
  const cfg = HIT_VIEWS[v];
  const knots: L.Pt[] = v === 'biphasic'
    ? [[0, base], [1, base * 0.6], [2, base * 0.5], [3, base * 0.55], [5, base * 0.8], [6, base * 0.75], [8, base * 0.42], [10, base * 0.3], [14, base * 0.3]]
    : L.hitKnots(v, base);
  const pts = L.curve(knots, 0.25);
  const win = v === 'biphasic' ? pts.filter((p) => p[0] >= 4) : pts;
  const peak = Math.max(...win.map((p) => p[1]));
  const nadir = Math.min(...win.map((p) => p[1]));
  const onset = L.dayBelow(win, 10);
  const half = L.dayBelow(win, 50);
  const timing = Number.isFinite(onset) ? L.fourTsTiming(Math.floor(onset), cfg.prior) : 0;
  const thrombo = L.fourTsThrombo(peak, nadir);
  const yMax = Math.max(300, base * 1.35);
  return (
    <Frame id="hit-timeline" title="HIT timeline" sub="Platelets against days since heparin started. The shaded band is the day 5-10 window; the dashed line is a 50% fall from the peak." src={['pl-may-cuker-2024', 'pl-ash-hit-2018']}>
      <Segmented label="Pattern" value={v} onChange={setV} options={Object.entries(HIT_VIEWS).map(([k, x]) => ({ v: k as HitView, l: x.l }))} />
      <div className="mt-3"><Slider label="Count before heparin" value={base} min={100} max={450} step={10} unit=" × 10⁹/L" onChange={setBase} /></div>
      <div className="mt-3 rounded-xl border p-2">
        <Plot w={360} h={230} x={[0, 14]} y={[0, yMax]} xTicks={[0, 2, 4, 6, 8, 10, 12, 14]} yTicks={[0, 100, 200, 300, 400].filter((t) => t <= yMax)} xLabel="Days since heparin started (day 0)" yLabel="Platelets × 10⁹/L" title={`Platelet course: ${cfg.l}`}>
          {(sx, sy) => (
            <g>
              <rect x={sx(5)} y={sy(yMax)} width={sx(10) - sx(5)} height={sy(0) - sy(yMax)} fill="hsl(320 70% 50% / .1)" />
              <text x={sx(7.5)} y={sy(yMax) + 11} textAnchor="middle" fontSize={9} fill="currentColor">day 5-10</text>
              <rect x={sx(cfg.heparin[0])} y={sy(0) - 6} width={sx(cfg.heparin[1]) - sx(cfg.heparin[0])} height={6} fill={PURPLE} opacity={0.7} />
              <text x={sx(cfg.heparin[1]) - 2} y={sy(0) - 9} textAnchor="end" fontSize={9} fill={PURPLE}>heparin</text>
              <line x1={sx(0)} x2={sx(14)} y1={sy(peak / 2)} y2={sy(peak / 2)} stroke={RED} strokeDasharray="4 3" />
              <text x={sx(14) - 2} y={sy(peak / 2) - 3} textAnchor="end" fontSize={9} fill={RED}>50% of peak</text>
              <path d={pathOf(pts, sx, sy)} fill="none" stroke={BLUE} strokeWidth={2.2} />
              {Number.isFinite(half) && <circle cx={sx(half)} cy={sy(L.interp(knots, half))} r={5} fill={RED} />}
              {Number.isFinite(onset) && <line x1={sx(onset)} x2={sx(onset)} y1={sy(0)} y2={sy(yMax)} stroke={AMBER} strokeDasharray="2 3" />}
            </g>
          )}
        </Plot>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Fall begins" value={Number.isFinite(onset) ? `day ${f1(onset)}` : '–'} tone={AMBER} />
        <Stat label="50% fall reached" value={Number.isFinite(half) ? `day ${f1(half)}` : 'never'} tone={RED} />
        <Stat label="4Ts timing" value={`${timing} / 2`} />
        <Stat label="4Ts thrombocytopenia" value={`${thrombo} / 2`} />
      </div>
      <div className="mt-2">
        <Verdict tone={v === 'postop' ? 'ok' : 'warn'} title={cfg.l}>{cfg.note} Nadir {f0(nadir)} × 10⁹/L, fall {f0(L.pctFall(peak, nadir))}% from {f0(peak)}.</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 9. HIT pathway + argatroban */

type Band = 'low' | 'intermediate' | 'high';
type Ia = 'pending' | 'neg' | 'pos';
type Fa = 'notdone' | 'pos' | 'neg';

function HitPathway() {
  const [band, setBand] = useState<Band>('high');
  const [bleedHigh, setBleedHigh] = useState(false);
  const [ia, setIa] = useState<Ia>('pos');
  const [od, setOd] = useState(1.2);
  const [fa, setFa] = useState<Fa>('notdone');
  const [pt, setPt] = useState<L.ArgaPt>('adult');
  const [kg, setKg] = useState(80);
  const [conc, setConc] = useState<'1' | '0.5'>('1');
  const [dose, setDose] = useState(2);
  const [aptt0, setAptt0] = useState(30);

  let tone: Tone = 'info';
  let title = '';
  let lines: string[] = [];
  if (band === 'low') {
    tone = 'ok'; title = 'Low 4Ts: stop here';
    lines = ['No immunoassay, no empirical treatment (strong).', 'Continue heparin if indicated and look for the other cause.'];
  } else if (ia === 'pending') {
    tone = 'warn'; title = 'Treat while you wait';
    lines = ['Stop all heparin.', band === 'intermediate' && bleedHigh ? 'Non-heparin anticoagulant at prophylactic intensity (high bleeding risk, intermediate score).' : 'Non-heparin anticoagulant at therapeutic intensity.', 'Send the immunoassay.'];
  } else if (ia === 'neg') {
    tone = 'ok'; title = 'Immunoassay negative: HIT excluded';
    lines = ['Stop the alternative anticoagulant.', 'Resume heparin if indicated.'];
  } else if (band === 'high' && od > 2 && fa === 'notdone') {
    tone = 'stop'; title = 'HIT: high 4Ts and OD >2.0';
    lines = ['The functional assay may be unnecessary (ASH 2018).', 'Continue the non-heparin anticoagulant; bilateral leg ultrasound; no platelet transfusion; no VKA until platelets ≥150.'];
  } else if (fa === 'notdone') {
    tone = 'warn'; title = `Immunoassay positive (OD ${f2(od)}): confirm`;
    lines = ['Send a functional assay (SRA or HIPA, about 95% sensitive and specific).', od < 1 ? 'A low-positive OD carries a lower probability of HIT; many are false positives.' : 'The higher the OD, the more likely HIT.', 'Keep the non-heparin anticoagulant until the result.'];
  } else if (fa === 'pos') {
    tone = 'stop'; title = 'HIT confirmed';
    lines = ['Continue the non-heparin anticoagulant; bilateral leg ultrasound (arm too with a central line).', 'Once platelets recover: a DOAC (e.g. rivaroxaban 15 mg twice daily × 3 weeks then 20 mg daily for HITT) or a VKA started ≤5 mg with ≥5 days of overlap.', 'Isolated HIT: anticoagulate at least until platelet recovery.'];
  } else {
    tone = 'ok'; title = 'Functional assay negative';
    lines = ['HIT is unlikely despite the positive immunoassay; antibodies without platelet activation are common, especially after cardiac surgery.', 'Stop the alternative and resume heparin if indicated, unless the clinical picture is compelling.'];
  }

  const start = L.argatrobanStart(pt);
  const rate = L.argatrobanRate(dose, kg, Number(conc));
  const tgt = L.apttTarget(aptt0);
  const ptOpts: { v: L.ArgaPt; l: string }[] = [
    { v: 'adult', l: 'Adult' }, { v: 'hepatic', l: 'Hepatic impairment' }, { v: 'critical', l: 'Heart failure / ICU' }, { v: 'child', l: 'Child' }, { v: 'childHepatic', l: 'Child, hepatic' },
  ];
  return (
    <Frame id="hit-pathway" title="HIT pathway and argatroban dosing" sub="ASH 2018 steps from the 4Ts band through the immunoassay and functional assay, with an argatroban infusion calculator." src={['pl-ash-hit-2018', 'pl-argatroban-label', 'pl-chest-hit-2012']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="4Ts band" value={band} onChange={setBand} options={[{ v: 'low', l: 'Low 0-3' }, { v: 'intermediate', l: 'Intermediate 4-5' }, { v: 'high', l: 'High 6-8' }]} />
        {band !== 'low' && <Segmented label="Immunoassay" value={ia} onChange={setIa} options={[{ v: 'pending', l: 'Pending' }, { v: 'neg', l: 'Negative' }, { v: 'pos', l: 'Positive' }]} />}
        {band === 'intermediate' && ia === 'pending' && <Toggle label="High bleeding risk" on={bleedHigh} onChange={setBleedHigh} />}
        {band !== 'low' && ia === 'pos' && <Slider label="Immunoassay OD" value={od} min={0.4} max={3.5} step={0.05} onChange={setOd} hint="Positive cut-off typically 0.4; higher OD = more likely HIT" accent={od > 2 ? RED : AMBER} />}
        {band !== 'low' && ia === 'pos' && <Segmented label="Functional assay (SRA/HIPA)" value={fa} onChange={setFa} options={[{ v: 'notdone', l: 'Not done' }, { v: 'pos', l: 'Positive' }, { v: 'neg', l: 'Negative' }]} />}
      </div>
      <div className="mt-3"><Verdict tone={tone} title={title}><Lines items={lines} /></Verdict></div>

      <div className="mt-4 rounded-xl border p-3">
        <div className="font-medium">Argatroban infusion</div>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <Segmented label="Patient" value={pt} onChange={(v) => { setPt(v); setDose(L.argatrobanStart(v)); if (v.startsWith('child') && kg > 60) setKg(20); }} options={ptOpts} />
          <Segmented label="Concentration" value={conc} onChange={setConc} options={[{ v: '1', l: '1 mg/mL (250 mg/250 mL)' }, { v: '0.5', l: '0.5 mg/mL' }]} />
          <Slider label="Weight" value={kg} min={3} max={200} unit=" kg" onChange={setKg} />
          <Slider label="Dose" value={dose} min={0.05} max={10} step={0.05} unit=" µg/kg/min" onChange={setDose} hint={`Start ${start} µg/kg/min; max 10`} accent={dose > 10 ? RED : BLUE} />
          <Slider label="Baseline aPTT" value={aptt0} min={20} max={45} unit=" s" onChange={setAptt0} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-live="polite">
          <Stat label="Rate" value={`${f1(rate)} mL/h`} tone={BLUE} />
          <Stat label="Drug per hour" value={`${f2((dose * kg * 60) / 1000)} mg/h`} />
          <Stat label="aPTT target" value={`${f0(tgt.lo)}-${f0(tgt.hi)} s`} tone={GREEN} />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Rate = {f2(dose)} µg/kg/min × {f0(kg)} kg × 60 ÷ {f0(Number(conc) * 1000)} µg/mL. No bolus. aPTT 2 hours after each change; target 1.5-3 × baseline, never above 100 s.
          {pt === 'critical' && ' CHEST 2012: 0.5-1.2 µg/kg/min in heart failure, multiorgan failure, severe anasarca or after cardiac surgery.'}
          {pt.startsWith('child') && ' Children: safety and efficacy not established; label suggests 0.75 µg/kg/min (0.2 with hepatic impairment), adjusting in 0.1-0.25 steps (0.05 with hepatic impairment).'}
          {pt === 'hepatic' && ' Half-life rises from 39-51 min to about 181 min with hepatic impairment; changes take longer to reach steady state.'}
          {' '}Switching to warfarin: stop argatroban when the combined INR is &gt;4 and recheck in 4-6 hours.
        </p>
      </div>
    </Frame>
  );
}

export const TOOLS_PLATELETS: Record<string, () => ReactElement> = {
  'plt-differential': () => <PltDifferential />,
  'plt-trend': () => <PltTrend />,
  'itp-pathway': () => <ItpPathway />,
  'plasmic': () => <Plasmic />,
  'tma-sorter': () => <TmaSorter />,
  'tma-workup': () => <TmaWorkup />,
  'four-ts': () => <FourTs />,
  'hit-timeline': () => <HitTimeline />,
  'hit-pathway': () => <HitPathway />,
};
