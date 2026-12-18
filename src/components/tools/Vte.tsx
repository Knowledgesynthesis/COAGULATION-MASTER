/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement } from 'react';
import { Frame, Stat } from './Frame';
import { Slider, Toggle, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { cn } from '@/lib/utils';
import * as V from '@/lib/clinical/vte';

/* ───────────────────────── shared bits */

const fmt = (v: number) => (Number.isFinite(v) ? (Number.isInteger(v) ? String(v) : v.toFixed(1)) : '–');
const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

function Chips<K extends string>({ items, onPick, label, active }: { items: { v: K; l: string }[]; onPick: (v: K) => void; label: string; active?: K | null }) {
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

/** A checklist of scored items with the points shown beside each. */
function ItemList({ items, on, set, label }: { items: V.Item[]; on: Record<string, boolean>; set: (id: string, v: boolean) => void; label: string }) {
  return (
    <div className="grid gap-1.5 sm:grid-cols-2" role="group" aria-label={label}>
      {items.map((it) => (
        <button key={it.id} type="button" role="checkbox" aria-checked={!!on[it.id]} onClick={() => set(it.id, !on[it.id])}
          className={cn('flex items-start justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-sm transition', on[it.id] ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
          <span className="min-w-0">{it.label}</span>
          <span className={cn('shrink-0 rounded-md px-1.5 text-xs font-bold tabular-nums', on[it.id] ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{it.pts > 0 ? '+' : ''}{fmt(it.pts)}</span>
        </button>
      ))}
    </div>
  );
}

/** Flowchart node for the pathway figures. */
function Node({ x, y, w, h, label, sub, lit, tone }: { x: number; y: number; w: number; h: number; label: string; sub?: string; lit: boolean; tone?: number }) {
  const hue = tone ?? 210;
  return (
    <g opacity={lit ? 1 : 0.35}>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={lit ? `hsl(${hue} 70% 50% / .18)` : 'transparent'} stroke={lit ? `hsl(${hue} 70% 45%)` : 'currentColor'} strokeWidth={lit ? 2 : 1} className={lit ? '' : 'text-muted-foreground'} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 2 : h / 2 + 4)} textAnchor="middle" fontSize={11} fontWeight={600} fill="currentColor">{label}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 11} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">{sub}</text>}
    </g>
  );
}
function Edge({ d, lit, label, lx, ly }: { d: string; lit: boolean; label?: string; lx?: number; ly?: number }) {
  return (
    <g className={lit ? 'text-primary' : 'text-muted-foreground'} opacity={lit ? 1 : 0.35}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={lit ? 2 : 1} markerEnd="url(#vte-arrow)" />
      {label && <text x={lx} y={ly} fontSize={9} textAnchor="middle" fill="currentColor">{label}</text>}
    </g>
  );
}
function ArrowDef() {
  return (
    <defs>
      <marker id="vte-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
      </marker>
    </defs>
  );
}

/* ═════════════════════════ 1. DVT pathway: Wells → D-dimer → ultrasound */

type Res = 'nd' | 'neg' | 'pos';
const RES_OPTS: { v: Res; l: string }[] = [{ v: 'nd', l: 'Not done' }, { v: 'neg', l: 'Negative' }, { v: 'pos', l: 'Positive' }];

const DVT_PRESETS: Record<string, { l: string; on: Record<string, boolean>; dd: Res; cus: Res; dd2: Res; rep: Res }> = {
  flight: { l: 'Flight, Baker cyst as likely', on: { calf: true, pitting: true, alt: true }, dd: 'neg', cus: 'nd', dd2: 'nd', rep: 'nd' },
  cancer: { l: 'Cancer, whole leg swollen', on: { cancer: true, leg: true, pitting: true, tender: true }, dd: 'nd', cus: 'neg', dd2: 'pos', rep: 'nd' },
  postop: { l: 'Post-op knee, calf tender', on: { bed: true, tender: true }, dd: 'nd', cus: 'pos', dd2: 'nd', rep: 'nd' },
};

function DvtPathway() {
  const [on, setOn] = useState<Record<string, boolean>>(DVT_PRESETS.cancer.on);
  const [dd, setDd] = useState<Res>(DVT_PRESETS.cancer.dd);
  const [cus, setCus] = useState<Res>(DVT_PRESETS.cancer.cus);
  const [dd2, setDd2] = useState<Res>(DVT_PRESETS.cancer.dd2);
  const [rep, setRep] = useState<Res>('nd');
  const [preset, setPreset] = useState<string | null>('cancer');
  const score = V.wellsDvt(on);
  const likely = V.dvtLikely(score);

  // Walk the NICE NG158 / Wells 2003 pathway and record which boxes are lit.
  const r = useMemo(() => {
    const lit = new Set<string>(['wells', likely ? 'likely' : 'unlikely']);
    let tone: Tone = 'info'; let title = ''; let body = '';
    if (!likely) {
      lit.add('dd1');
      if (dd === 'nd') { title = 'Next: D-dimer'; body = `Wells ${fmt(score)} is DVT unlikely (≤1). A negative D-dimer now excludes DVT without ultrasound.`; }
      else if (dd === 'neg') { lit.add('stop'); tone = 'ok'; title = 'DVT excluded'; body = 'Unlikely + negative D-dimer. In Wells 2003 only 0.4% of such patients had VTE at 3 months, and 39% avoided ultrasound. Look for the alternative diagnosis.'; }
      else {
        lit.add('cus');
        if (cus === 'nd') { title = 'Next: proximal compression ultrasound'; body = 'Unlikely but D-dimer positive: D-dimer is not specific (age, infection, surgery, pregnancy raise it), so image.'; }
        else if (cus === 'pos') { lit.add('treat'); tone = 'stop'; title = 'Proximal DVT: treat'; body = 'Start anticoagulation (DOAC preferred; see the treatment topic).'; }
        else { lit.add('stop'); tone = 'ok'; title = 'DVT excluded (unlikely, D-dimer positive, CUS negative)'; body = 'In the unlikely arm a negative proximal ultrasound ends the work-up; consider the alternative diagnosis.'; }
      }
    } else {
      lit.add('cus');
      if (cus === 'nd') { title = 'Next: proximal compression ultrasound'; body = `Wells ${fmt(score)} is DVT likely (≥2): image first. If ultrasound cannot be done within hours, NICE gives interim anticoagulation and a D-dimer.`; }
      else if (cus === 'pos') { lit.add('treat'); tone = 'stop'; title = 'Proximal DVT: treat'; body = 'Ultrasound confirms DVT. Start anticoagulation.'; }
      else {
        lit.add('dd2');
        if (dd2 === 'nd') { title = 'Next: D-dimer'; body = 'Likely with a negative proximal ultrasound: a D-dimer decides whether a repeat scan is needed.'; }
        else if (dd2 === 'neg') { lit.add('stop'); tone = 'ok'; title = 'DVT excluded'; body = 'Likely, negative proximal ultrasound and negative D-dimer: stop and consider other diagnoses.'; }
        else {
          lit.add('rep');
          if (rep === 'nd') { tone = 'warn'; title = 'Repeat proximal ultrasound in about 1 week'; body = 'A calf DVT can extend into the popliteal vein; serial ultrasound (one more scan in about a week) catches it. ASH 2018 accepts serial proximal or single whole-leg ultrasound.'; }
          else if (rep === 'pos') { lit.add('treat'); tone = 'stop'; title = 'DVT on repeat scan: treat'; body = 'The thrombus extended into the proximal veins.'; }
          else { lit.add('stop'); tone = 'ok'; title = 'DVT excluded after serial ultrasound'; body = 'Two negative proximal scans a week apart exclude clinically important DVT.'; }
        }
      }
    }
    return { lit, tone, title, body };
  }, [likely, score, dd, cus, dd2, rep]);

  const L = (k: string) => r.lit.has(k);
  const loadPreset = (k: string) => { const p = DVT_PRESETS[k]; setOn(p.on); setDd(p.dd); setCus(p.cus); setDd2(p.dd2); setRep(p.rep); setPreset(k); };
  return (
    <Frame id="dvt-pathway" title="Suspected DVT: Wells → D-dimer → ultrasound" sub="Score the leg, then follow the lit path. Change any result to see where it leads." src={['vt-nice-ng158', 'vt-wells-dvt-2003', 'vt-ash-dx-2018']}>
      <Chips label="Patients" items={Object.entries(DVT_PRESETS).map(([v, p]) => ({ v, l: p.l }))} onPick={loadPreset} active={preset} />
      <div className="mt-3"><ItemList items={V.WELLS_DVT} on={on} set={(id, v) => { setOn({ ...on, [id]: v }); setPreset(null); }} label="Wells DVT items" /></div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Wells DVT" value={fmt(score)} />
        <Stat label="Category" value={likely ? 'Likely (≥2)' : 'Unlikely (≤1)'} tone={likely ? 'hsl(20 80% 50%)' : 'hsl(150 60% 40%)'} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {!likely && <Segmented label="D-dimer" value={dd} options={RES_OPTS} onChange={(v) => { setDd(v); setPreset(null); }} />}
        {(likely || dd === 'pos') && <Segmented label="Proximal ultrasound" value={cus} options={RES_OPTS} onChange={(v) => { setCus(v); setPreset(null); }} />}
        {likely && cus === 'neg' && <Segmented label="D-dimer after negative scan" value={dd2} options={RES_OPTS} onChange={(v) => { setDd2(v); setPreset(null); }} />}
        {likely && cus === 'neg' && dd2 === 'pos' && <Segmented label="Repeat ultrasound (~1 week)" value={rep} options={RES_OPTS} onChange={(v) => { setRep(v); setPreset(null); }} />}
      </div>
      <svg viewBox="0 0 360 236" className="mt-3 h-auto w-full" role="img" aria-label="DVT diagnostic pathway with the current route highlighted">
        <ArrowDef />
        <Node x={130} y={4} w={100} h={30} label="Wells DVT" sub={`score ${fmt(score)}`} lit={L('wells')} />
        <Edge d="M150,34 L80,58" lit={L('unlikely')} label="≤1" lx={104} ly={42} />
        <Edge d="M210,34 L280,58" lit={L('likely')} label="≥2" lx={258} ly={42} />
        <Node x={20} y={60} w={110} h={30} label="D-dimer" sub="unlikely arm" lit={L('dd1')} />
        <Node x={230} y={60} w={110} h={30} label="Proximal CUS" sub="likely arm: image first" lit={likely && L('cus')} />
        <Edge d="M45,90 L45,188" lit={L('dd1') && dd === 'neg'} label="neg" lx={32} ly={140} />
        <Edge d="M100,90 L140,118" lit={L('dd1') && dd === 'pos'} label="pos" lx={132} ly={100} />
        <Node x={110} y={120} w={100} h={30} label="Proximal CUS" sub="after + D-dimer" lit={!likely && L('cus')} />
        <Edge d="M190,150 L240,188" lit={!likely && L('cus') && cus === 'pos'} />
        <Edge d="M130,150 L110,188" lit={!likely && L('cus') && cus === 'neg'} />
        <Edge d="M335,90 L335,188" lit={likely && cus === 'pos'} label="pos" lx={346} ly={110} />
        <Edge d="M255,90 L255,118" lit={likely && cus === 'neg'} label="neg" lx={243} ly={106} />
        <Node x={226} y={120} w={56} h={30} label="D-dimer" lit={L('dd2')} />
        <Edge d="M240,150 L150,188" lit={L('dd2') && dd2 === 'neg'} />
        <Edge d="M282,135 L288,135" lit={L('rep')} />
        <Node x={290} y={120} w={66} h={30} label="Repeat" sub="CUS ~1 wk" lit={L('rep')} />
        <Edge d="M320,150 L310,188" lit={L('rep') && rep === 'pos'} />
        <Node x={10} y={190} w={170} h={36} label="DVT excluded" sub="seek the alternative diagnosis" lit={L('stop')} tone={150} />
        <Node x={200} y={190} w={150} h={36} label="DVT: anticoagulate" sub="DOAC preferred" lit={L('treat')} tone={0} />
      </svg>
      <div className="mt-2"><Verdict tone={r.tone} title={r.title}>{r.body}</Verdict></div>
    </Frame>
  );
}

/* ═════════════════════════ 2. PE pathway: Wells / YEARS / PEGeD / PERC → D-dimer → CTPA */

type Strat = 'wells' | 'years' | 'peged' | 'perc';
const PE_PRESETS: Record<string, { l: string; on: Record<string, boolean>; age: number; dd: number; strat: Strat; perc: Record<string, boolean>; gestalt: boolean }> = {
  old: { l: '78 y, HR 104, DD 690', on: { hr: true }, age: 78, dd: 690, strat: 'wells', perc: { hr: true }, gestalt: false },
  years: { l: '52 y, PE most likely, DD 820', on: { alt: true }, age: 52, dd: 820, strat: 'years', perc: {}, gestalt: false },
  young: { l: '29 y, low gestalt', on: {}, age: 29, dd: 300, strat: 'perc', perc: {}, gestalt: true },
  peged: { l: 'Haemoptysis, DD 760', on: { hemopt: true }, age: 40, dd: 760, strat: 'peged', perc: { hemopt: true }, gestalt: false },
};

function PePathway() {
  const [strat, setStrat] = useState<Strat>('wells');
  const [on, setOn] = useState<Record<string, boolean>>(PE_PRESETS.old.on);
  const [age, setAge] = useState(78);
  const [dd, setDd] = useState(690);
  const [perc, setPerc] = useState<Record<string, boolean>>(PE_PRESETS.old.perc);
  const [gestalt, setGestalt] = useState(false);
  const [preset, setPreset] = useState<string | null>('old');
  const wells = V.wellsPe(on);
  const nYears = ['dvt', 'hemopt', 'alt'].filter((k) => on[k]).length;
  const percOn = useMemo(() => ({ ...perc, age: age >= 50 }), [perc, age]);
  const nPerc = V.percPositives(percOn);
  const DMAX = 3000;

  const r = useMemo(() => {
    let thr: number | null = null; let tone: Tone = 'info'; let title = ''; let why = ''; let step = '';
    if (strat === 'perc') {
      if (!gestalt) { tone = 'warn'; title = 'PERC does not apply'; why = 'PERC was validated only when the clinician’s gestalt probability is already low. Use Wells, YEARS or PEGeD instead.'; }
      else if (nPerc === 0) { tone = 'ok'; title = 'PERC negative: no D-dimer, PE work-up stops'; why = 'All 8 criteria absent with low gestalt: PE in 1.4%, below the 1.8% threshold at which testing does more good than harm.'; }
      else { thr = V.ageAdjustedCutoff(age); step = 'D-dimer'; why = `${nPerc} PERC criterion${nPerc > 1 ? 'a' : ''} present, so PERC cannot rule out. Go to D-dimer: cut-off ${thr} ng/mL.`; }
    } else if (strat === 'wells') {
      if (V.peLikely(wells)) { tone = 'stop'; title = 'PE likely (Wells >4): CTPA'; why = `Wells ${fmt(wells)} is >4. A negative D-dimer is not reliable at this probability; image directly.`; }
      else { thr = V.ageAdjustedCutoff(age); step = 'D-dimer'; why = `Wells ${fmt(wells)} is unlikely (≤4). Cut-off ${age >= 50 ? `age × 10 = ${thr} ng/mL (ADJUST-PE)` : '500 ng/mL'}.`; }
    } else if (strat === 'years') {
      thr = V.yearsThreshold(nYears); step = 'D-dimer';
      why = `${nYears} YEARS item${nYears === 1 ? '' : 's'}: threshold ${thr} ng/mL. YEARS uses no age adjustment and no Wells total.`;
    } else {
      const ptp = V.peThreeLevel(wells);
      if (ptp === 'high') { tone = 'stop'; title = 'High clinical pretest probability (Wells >6): image'; why = 'PEGeD sends high C-PTP straight to CTPA.'; }
      else { thr = V.pegedThreshold(ptp); step = 'D-dimer'; why = `Wells ${fmt(wells)} = ${ptp} C-PTP: PE excluded if D-dimer <${thr} ng/mL.`; }
    }
    if (thr !== null) {
      if (dd < thr) { tone = 'ok'; title = `${step} ${dd} < ${thr}: PE excluded`; }
      else { tone = 'stop'; title = `${step} ${dd} ≥ ${thr}: image (CTPA, or V/Q if likely diagnostic)`; }
    }
    return { thr, tone, title, why };
  }, [strat, gestalt, nPerc, age, wells, nYears, dd]);

  const load = (k: string) => { const p = PE_PRESETS[k]; setStrat(p.strat); setOn(p.on); setAge(p.age); setDd(p.dd); setPerc(p.perc); setGestalt(p.gestalt); setPreset(k); };
  const W = 340; const x = (v: number) => 10 + (clamp(v, 0, DMAX) / DMAX) * (W - 20);
  const percItems = V.PERC.map((it) => (it.id === 'age' ? { ...it, label: `${it.label} (set by the age slider)` } : it));
  return (
    <Frame id="pe-pathway" title="Suspected PE: pick a rule, set the D-dimer, see the threshold" sub="Four validated ways to use D-dimer. The bar shows where this patient’s D-dimer sits against the rule’s threshold." src={['vt-years-2017', 'vt-peged-2019', 'vt-adjust-pe-2014', 'vt-perc-2004', 'vt-wells-pe-2001']}>
      <Chips label="Patients" items={Object.entries(PE_PRESETS).map(([v, p]) => ({ v, l: p.l }))} onPick={load} active={preset} />
      <div className="mt-3"><Segmented label="Rule" value={strat} onChange={(v) => { setStrat(v); setPreset(null); }} options={[{ v: 'wells', l: 'Wells + age-adjusted' }, { v: 'years', l: 'YEARS' }, { v: 'peged', l: 'PEGeD' }, { v: 'perc', l: 'PERC' }]} /></div>
      {strat === 'perc' ? (
        <div className="mt-3 space-y-2">
          <Toggle label="Clinician gestalt: low probability" on={gestalt} onChange={(v) => { setGestalt(v); setPreset(null); }} hint="PERC applies only after this judgement." />
          <ItemList items={percItems} on={percOn} set={(id, v) => { if (id !== 'age') { setPerc({ ...perc, [id]: v }); setPreset(null); } }} label="PERC criteria" />
        </div>
      ) : (
        <div className="mt-3"><ItemList items={V.WELLS_PE} on={on} set={(id, v) => { setOn({ ...on, [id]: v }); setPreset(null); }} label="Wells PE items (YEARS uses the DVT-signs, haemoptysis and PE-most-likely items)" /></div>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Age" value={age} min={18} max={95} unit=" y" onChange={(v) => { setAge(clamp(v, 18, 95)); setPreset(null); }} />
        <Slider label="D-dimer" value={dd} min={100} max={DMAX} step={10} unit=" ng/mL" onChange={(v) => { setDd(clamp(v, 100, DMAX)); setPreset(null); }} hint="FEU; ng/mL = µg/L" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Wells PE" value={fmt(wells)} />
        <Stat label="YEARS items" value={nYears} />
        <Stat label="Threshold" value={r.thr === null ? '—' : r.thr} />
      </div>
      <svg viewBox={`0 0 ${W} 64`} className="mt-3 h-auto w-full" role="img" aria-label={`D-dimer ${dd} ng/mL against threshold ${r.thr ?? 'none'}`}>
        <rect x={10} y={22} width={W - 20} height={14} rx={7} className="text-muted-foreground" fill="currentColor" fillOpacity={0.15} />
        {r.thr !== null && <rect x={10} y={22} width={Math.max(0, x(r.thr) - 10)} height={14} rx={7} fill="hsl(150 60% 45% / .45)" />}
        {r.thr !== null && <rect x={x(r.thr)} y={22} width={Math.max(0, W - 10 - x(r.thr))} height={14} rx={7} fill="hsl(0 70% 55% / .35)" />}
        {[500, 1000, 2000, 3000].map((t) => (
          <g key={t} className="text-muted-foreground"><line x1={x(t)} x2={x(t)} y1={38} y2={44} stroke="currentColor" /><text x={Math.min(x(t), W - 14)} y={56} fontSize={9} textAnchor="middle" fill="currentColor">{t}</text></g>
        ))}
        {r.thr !== null && <g><line x1={x(r.thr)} x2={x(r.thr)} y1={14} y2={40} stroke="hsl(210 80% 50%)" strokeWidth={2} strokeDasharray="3 2" /><text x={x(r.thr)} y={11} fontSize={9} textAnchor="middle" fill="hsl(210 80% 50%)">cut-off {r.thr}</text></g>}
        <circle cx={x(dd)} cy={29} r={6} fill="currentColor" />
      </svg>
      <div className="mt-2"><Verdict tone={r.tone} title={r.title}>{r.why}</Verdict></div>
      <p className="mt-2 text-xs text-muted-foreground">Thresholds assume an FEU assay with a 500 ng/mL cut-off. DDU-reporting assays give about half the number; use the laboratory’s own cut-off.</p>
    </Frame>
  );
}

/* ═════════════════════════ 3. PE severity: sPESI + RV + troponin → ESC 2019 class and AHA/ACC 2026 category */

type Haemo = 'stable' | 'transient' | 'normoShock' | 'persistent' | 'arrest';
const ESC_ORDER: V.EscClass[] = ['low', 'intermediate-low', 'intermediate-high', 'high'];
const ESC_TEXT: Record<V.EscClass, { label: string; hue: number; plan: string }> = {
  low: { label: 'Low', hue: 150, plan: 'Home treatment or early discharge with a DOAC (ASH 2020 suggests home treatment for low-risk PE).' },
  'intermediate-low': { label: 'Intermediate-low', hue: 45, plan: 'Admit and anticoagulate (LMWH or DOAC); no thrombolysis.' },
  'intermediate-high': { label: 'Intermediate-high', hue: 25, plan: 'Admit with monitoring; anticoagulation alone over routine thrombolysis (ASH 2020); reperfusion only if haemodynamics deteriorate.' },
  high: { label: 'High', hue: 0, plan: 'Systemic thrombolysis (alteplase 100 mg IV over 2 h) unless contraindicated; heparin started when aPTT or TT is ≤2× normal.' },
};
const AHA_TEXT: Record<V.AhaCat, string> = {
  A: 'Asymptomatic: can be discharged home on anticoagulation.',
  B: 'Symptomatic, low severity score: early discharge.',
  C1: 'Elevated severity score, normal RV and biomarkers: admit; PERT involvement is class 1 for categories C-E.',
  'C2–C3': 'Elevated score with RV and/or biomarker abnormality: PERT; advanced therapy may be considered in C3 (2b). The C2/C3 split needs the full guideline.',
  D1: 'Incipient failure with transient hypotension: PERT; advanced therapy may be considered (2b).',
  D2: 'Normotensive shock (hypoperfusion with preserved BP): PERT; advanced therapy may be considered (2b).',
  E1: 'Persistent hypotension or cardiogenic shock: advanced therapy is reasonable (2a).',
  E2: 'Refractory shock or arrest: advanced therapy is reasonable (2a).',
};
const RISK_PRESETS: Record<string, { l: string; on: Record<string, boolean>; rv: boolean; trop: boolean; haemo: Haemo; sympt: boolean }> = {
  incidental: { l: 'Incidental PE on staging CT', on: { cancer: true }, rv: false, trop: false, haemo: 'stable', sympt: false },
  hip: { l: '72 y after hip surgery', on: {}, rv: true, trop: true, haemo: 'stable', sympt: true },
  tachy: { l: 'HR 118, RV + troponin', on: { hr: true }, rv: true, trop: true, haemo: 'stable', sympt: true },
  shock: { l: 'SBP 82 for 30 min', on: { sbp: true, hr: true, sat: true }, rv: true, trop: true, haemo: 'persistent', sympt: true },
};

function PeRisk() {
  const [on, setOn] = useState<Record<string, boolean>>(RISK_PRESETS.tachy.on);
  const [rv, setRv] = useState(true);
  const [trop, setTrop] = useState(true);
  const [haemo, setHaemo] = useState<Haemo>('stable');
  const [sympt, setSympt] = useState(true);
  const [preset, setPreset] = useState<string | null>('tachy');
  const s = V.spesi(on);
  const unstable = haemo === 'persistent' || haemo === 'arrest';
  const esc = V.escClass({ unstable, spesi: s, rv, trop });
  const aha = V.ahaCategory({ symptomatic: sympt, spesi: s, rv, trop, transientHypo: haemo === 'transient', normoShock: haemo === 'normoShock', persistentHypo: haemo === 'persistent', refractory: haemo === 'arrest' });
  const load = (k: string) => { const p = RISK_PRESETS[k]; setOn(p.on); setRv(p.rv); setTrop(p.trop); setHaemo(p.haemo); setSympt(p.sympt); setPreset(k); };
  const why = unstable ? 'haemodynamic instability defines high risk regardless of the score.'
    : s === 0 ? (rv || trop ? 'sPESI 0, but an abnormal RV or troponin moves the patient to intermediate-low.' : 'sPESI 0 with normal RV and troponin.')
      : rv && trop ? 'sPESI ≥1 with BOTH RV dysfunction and raised troponin.' : 'sPESI ≥1 with one or neither marker abnormal.';
  return (
    <Frame id="pe-risk" title="Confirmed PE: how sick? ESC 2019 class and AHA/ACC 2026 category" sub="Set haemodynamics, score sPESI, add RV imaging and troponin." src={['vt-esc-pe-2019', 'vt-spesi-2010', 'vt-aha-pe-2026', 'vt-ash-tx-2020']}>
      <Chips label="Patients" items={Object.entries(RISK_PRESETS).map(([v, p]) => ({ v, l: p.l }))} onPick={load} active={preset} />
      <div className="mt-3"><Segmented label="Haemodynamics" value={haemo} onChange={(v) => { setHaemo(v); setPreset(null); }} options={[{ v: 'stable', l: 'Stable' }, { v: 'transient', l: 'Transient hypotension' }, { v: 'normoShock', l: 'Normotensive shock' }, { v: 'persistent', l: 'Persistent hypotension' }, { v: 'arrest', l: 'Refractory / arrest' }]} /></div>
      <div className="mt-3"><ItemList items={V.SPESI} on={on} set={(id, v) => { setOn({ ...on, [id]: v }); setPreset(null); }} label="sPESI items" /></div>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        <Toggle label="RV dysfunction" hint="Echo or CT (e.g. RV/LV ≥1.0)" on={rv} onChange={(v) => { setRv(v); setPreset(null); }} />
        <Toggle label="Troponin raised" on={trop} onChange={(v) => { setTrop(v); setPreset(null); }} />
        <Toggle label="Symptomatic" hint="Off = incidental PE" on={sympt} onChange={(v) => { setSympt(v); setPreset(null); }} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="sPESI" value={s} />
        <Stat label="ESC 2019" value={ESC_TEXT[esc].label} tone={`hsl(${ESC_TEXT[esc].hue} 70% 45%)`} />
        <Stat label="AHA/ACC 2026" value={aha} />
      </div>
      <svg viewBox="0 0 340 132" className="mt-3 h-auto w-full" role="img" aria-label={`ESC risk ladder, current class ${ESC_TEXT[esc].label}`}>
        {ESC_ORDER.map((c, i) => {
          const y = 102 - i * 32; const cur = c === esc; const w = 140 + i * 50;
          return (
            <g key={c} opacity={cur ? 1 : 0.45}>
              <rect x={(340 - w) / 2} y={y} width={w} height={28} rx={6} fill={`hsl(${ESC_TEXT[c].hue} 70% 50% / ${cur ? 0.35 : 0.12})`} stroke={`hsl(${ESC_TEXT[c].hue} 70% 45%)`} strokeWidth={cur ? 2.5 : 1} />
              <text x={170} y={y + 18} textAnchor="middle" fontSize={11} fontWeight={cur ? 700 : 500} fill="currentColor">{ESC_TEXT[c].label}{cur ? '  ◀ this patient' : ''}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2 space-y-2" aria-live="polite">
        <Verdict tone={esc === 'high' ? 'stop' : esc === 'low' ? 'ok' : 'warn'} title={`ESC ${ESC_TEXT[esc].label}: ${why}`}>{ESC_TEXT[esc].plan}</Verdict>
        <Verdict tone="info" title={`AHA/ACC 2026 category ${aha}`}>{AHA_TEXT[aha]} AHA/ACC 2026 favours LMWH over UFH and DOACs over VKA.</Verdict>
      </div>
    </Frame>
  );
}

/* ═════════════════════════ 4. Treatment duration engine with a dosing timeline */

const PLAN_BASE: V.PlanIn = { site: 'pe', severeDistal: false, provoke: 'transient', bleedHigh: false, cancer: false, aps3: false, mechValve: false, pregnant: false, crcl: 90, weight: 75, reduced: false };
const PLAN_PRESETS: Record<string, { l: string; p: Partial<V.PlanIn>; drug: V.Drug }> = {
  postop: { l: 'PE after surgery', p: { site: 'pe', provoke: 'transient' }, drug: 'apixaban' },
  unprov: { l: 'Unprovoked DVT', p: { site: 'proximal', provoke: 'unprovoked', reduced: true }, drug: 'apixaban' },
  cancer: { l: 'PE with pancreatic cancer', p: { site: 'pe', provoke: 'persistent', cancer: true }, drug: 'edoxaban' },
  aps: { l: 'Triple-positive APS', p: { site: 'proximal', provoke: 'unprovoked', aps3: true }, drug: 'warfarin' },
  preg: { l: 'DVT at 20 weeks', p: { site: 'proximal', provoke: 'transient', pregnant: true }, drug: 'lmwh' },
  calf: { l: 'Calf DVT, mild', p: { site: 'distal', provoke: 'transient' }, drug: 'apixaban' },
};
const KIND_HUE: Record<V.Phase['kind'], number> = { parenteral: 280, lead: 20, primary: 210, extended: 150 };

function VteDuration() {
  const [p, setP] = useState<V.PlanIn>({ ...PLAN_BASE, ...PLAN_PRESETS.unprov.p });
  const [drug, setDrug] = useState<V.Drug>('apixaban');
  const [preset, setPreset] = useState<string | null>('unprov');
  const up = (k: Partial<V.PlanIn>) => { setP({ ...p, ...k }); setPreset(null); };
  const allowed = V.allowedDrugs(p);
  const use: V.Drug = allowed.ok.includes(drug) ? drug : allowed.ok[0];
  const dur = V.duration(p);
  const ph = V.phases(p, use);
  const W = 340; const L = 12; const R = 12; const X = (d: number) => L + V.dayPos(d) * (W - L - R);
  const ticks: [number, string][] = [[0, '0'], [7, '1 wk'], [21, '3 wk'], [90, '3 mo'], [180, '6 mo'], [365, '1 y'], [V.INDEF, '∞']];
  const tone: Tone = p.site === 'distal' && !p.severeDistal ? 'info' : dur.extend ? 'warn' : 'ok';
  return (
    <Frame id="vte-duration" title="Which drug, what dose, how long?" sub="Describe the clot and the patient; the timeline shows each phase with its labelled dose." src={['vt-ash-tx-2020', 'vt-apixaban-label', 'vt-rivaroxaban-label', 'vt-edoxaban-label', 'vt-dabigatran-label', 'vt-enoxaparin-label', 'vt-chest-2021', 'vt-ash-cancer-2021']}>
      <Chips label="Patients" items={Object.entries(PLAN_PRESETS).map(([v, x]) => ({ v, l: x.l }))} onPick={(k) => { setP({ ...PLAN_BASE, ...PLAN_PRESETS[k].p }); setDrug(PLAN_PRESETS[k].drug); setPreset(k); }} active={preset} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Segmented label="Clot" value={p.site} onChange={(v) => up({ site: v })} options={[{ v: 'proximal', l: 'Proximal DVT' }, { v: 'pe', l: 'PE' }, { v: 'distal', l: 'Distal DVT' }, { v: 'svt', l: 'Superficial ≥5 cm' }]} />
        <Segmented label="Provoked by" value={p.provoke} onChange={(v) => up({ provoke: v })} options={[{ v: 'transient', l: 'Transient factor' }, { v: 'persistent', l: 'Persistent factor' }, { v: 'unprovoked', l: 'Nothing (unprovoked)' }]} />
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {p.site === 'distal' && <Toggle label="Severe symptoms or extension risk" on={p.severeDistal} onChange={(v) => up({ severeDistal: v })} />}
        <Toggle label="High bleeding risk" on={p.bleedHigh} onChange={(v) => up({ bleedHigh: v })} />
        <Toggle label="Active cancer" on={p.cancer} onChange={(v) => up({ cancer: v })} />
        <Toggle label="Triple-positive APS" on={p.aps3} onChange={(v) => up({ aps3: v })} />
        <Toggle label="Mechanical heart valve" on={p.mechValve} onChange={(v) => up({ mechValve: v })} />
        <Toggle label="Pregnant" on={p.pregnant} onChange={(v) => up({ pregnant: v })} />
        <Toggle label="Reduced-dose extended phase" hint="Apixaban 2.5 bid / rivaroxaban 10 after 6 mo" on={p.reduced} onChange={(v) => up({ reduced: v })} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Creatinine clearance" value={p.crcl} min={10} max={130} unit=" mL/min" onChange={(v) => up({ crcl: clamp(v, 10, 130) })} />
        <Slider label="Weight" value={p.weight} min={40} max={150} unit=" kg" onChange={(v) => up({ weight: clamp(v, 40, 150) })} />
      </div>
      {p.site !== 'svt' && !(p.site === 'distal' && !p.severeDistal) && (
        <div className="mt-3"><Segmented label="Anticoagulant" value={use} onChange={(v) => { setDrug(v); setPreset(null); }} options={allowed.ok.map((d) => ({ v: d, l: V.DRUG_NAME[d] }))} /></div>
      )}
      <div className="mt-3 overflow-x-auto">
        <svg viewBox={`0 0 ${W} 120`} className="h-auto w-full min-w-[320px]" role="img" aria-label={`Treatment timeline: ${ph.map((x) => x.dose).join(', then ') || 'no anticoagulation'}`}>
          {ticks.map(([d, l]) => (
            <g key={l} className="text-muted-foreground"><line x1={X(d)} x2={X(d)} y1={18} y2={92} stroke="currentColor" strokeOpacity={0.2} /><text x={X(d)} y={106} fontSize={9} textAnchor="middle" fill="currentColor">{l}</text></g>
          ))}
          {ph.length === 0 && <text x={W / 2} y={56} fontSize={11} textAnchor="middle" fill="currentColor">Serial ultrasound days 0-14; no anticoagulant unless the clot extends</text>}
          {ph.map((x, i) => {
            const x0 = X(x.from); const x1 = X(x.to); const y = 24 + (i % 2) * 34; const hue = KIND_HUE[x.kind];
            return (
              <g key={i}>
                <rect x={x0} y={y} width={Math.max(2, x1 - x0)} height={26} rx={5} fill={`hsl(${hue} 70% 50% / .25)`} stroke={`hsl(${hue} 70% 45%)`} strokeDasharray={x.kind === 'extended' ? '4 3' : undefined} />
                <text x={Math.min(x0 + 4, W - 120)} y={y + 17} fontSize={9.5} fontWeight={600} fill="currentColor">{x.dose}</text>
              </g>
            );
          })}
          <text x={L} y={12} fontSize={9} fill="currentColor" className="text-muted-foreground">purple parenteral · orange lead-in · blue primary · green dashed extended</text>
        </svg>
      </div>
      <div className="mt-2 space-y-2" aria-live="polite">
        <Verdict tone={tone} title={dur.text}>{p.site !== 'svt' && !(p.site === 'distal' && !p.severeDistal) ? `${V.DRUG_NAME[use]}: ${ph.map((x) => x.dose).join(' → ')}.` : null}</Verdict>
        {allowed.why.length > 0 && <Verdict tone="stop" title="Why some drugs are not offered">{allowed.why.map((w) => <span key={w} className="block">{w}</span>)}</Verdict>}
      </div>
    </Frame>
  );
}

/* ═════════════════════════ 5. Khorana score */

const KH_PRESETS: Record<string, { l: string; site: V.KhoranaSite; plt: number; hb: number; esa: boolean; wbc: number; bmi: number }> = {
  panc: { l: 'Pancreas, plt 390', site: 'very-high', plt: 390, hb: 112, esa: false, wbc: 8, bmi: 23 },
  lung: { l: 'Lung, Hb 95, WBC 12', site: 'high', plt: 280, hb: 95, esa: false, wbc: 12, bmi: 27 },
  breast: { l: 'Breast, normal counts', site: 'other', plt: 250, hb: 130, esa: false, wbc: 7, bmi: 26 },
};

function Khorana() {
  const [k, setK] = useState(KH_PRESETS.panc);
  const [preset, setPreset] = useState<string | null>('panc');
  const up = (x: Partial<typeof k>) => { setK({ ...k, ...x }); setPreset(null); };
  const r = V.khorana(k);
  const bands = [{ b: 'low', l: 'Low (0)', rate: 0.3 }, { b: 'intermediate', l: 'Intermediate (1-2)', rate: 2 }, { b: 'high', l: 'High (≥3)', rate: 6.7 }] as const;
  return (
    <Frame id="khorana" title="Khorana score: VTE risk on chemotherapy" sub="Pre-chemotherapy values. Each line shows its points; ASCO 2023 offers prophylaxis from a score of 2." src={['vt-khorana-2008', 'vt-asco-2023']}>
      <Chips label="Patients" items={Object.entries(KH_PRESETS).map(([v, x]) => ({ v, l: x.l }))} onPick={(v) => { setK(KH_PRESETS[v]); setPreset(v); }} active={preset} />
      <div className="mt-3"><Segmented label="Cancer site" value={k.site} onChange={(v) => up({ site: v })} options={[{ v: 'very-high', l: 'Stomach, pancreas (2)' }, { v: 'high', l: 'Lung, lymphoma, gyn, bladder, testis (1)' }, { v: 'other', l: 'Other (0)' }]} /></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Platelets" value={k.plt} min={50} max={800} step={10} unit=" ×10⁹/L" onChange={(v) => up({ plt: clamp(v, 50, 800) })} />
        <Slider label="Haemoglobin" value={k.hb} min={60} max={170} unit=" g/L" hint={`${(k.hb / 10).toFixed(1)} g/dL`} onChange={(v) => up({ hb: clamp(v, 60, 170) })} />
        <Slider label="Leucocytes" value={k.wbc} min={1} max={40} step={0.5} unit=" ×10⁹/L" onChange={(v) => up({ wbc: clamp(v, 1, 40) })} />
        <Slider label="BMI" value={k.bmi} min={15} max={55} unit=" kg/m²" onChange={(v) => up({ bmi: clamp(v, 15, 55) })} />
      </div>
      <div className="mt-2"><Toggle label="Erythropoiesis-stimulating agent in use" on={k.esa} onChange={(v) => up({ esa: v })} /></div>
      <table className="mt-3 w-full text-sm">
        <tbody>
          {r.parts.map((x) => (
            <tr key={x.label} className="border-b last:border-0"><td className="py-1">{x.label}</td><td className={cn('py-1 text-right font-bold tabular-nums', x.pts ? 'text-primary' : 'text-muted-foreground')}>+{x.pts}</td></tr>
          ))}
          <tr><td className="py-1 font-semibold">Total</td><td className="py-1 text-right text-lg font-bold tabular-nums">{r.total}</td></tr>
        </tbody>
      </table>
      <svg viewBox="0 0 340 120" className="mt-3 h-auto w-full" role="img" aria-label={`VTE rate by Khorana band; this patient is ${r.band}`}>
        {bands.map((b, i) => {
          const h = (b.rate / 8) * 80; const x = 30 + i * 105; const cur = b.b === r.band;
          return (
            <g key={b.b} opacity={cur ? 1 : 0.45}>
              <rect x={x} y={96 - h} width={70} height={h} rx={4} fill={`hsl(${[150, 40, 0][i]} 70% 50% / ${cur ? 0.6 : 0.3})`} stroke={cur ? 'currentColor' : 'none'} />
              <text x={x + 35} y={92 - h} fontSize={10} textAnchor="middle" fontWeight={600} fill="currentColor">{b.rate}%</text>
              <text x={x + 35} y={112} fontSize={9.5} textAnchor="middle" fill="currentColor">{b.l}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2"><Verdict tone={r.total >= 2 ? 'warn' : 'ok'} title={`Khorana ${r.total}: ${r.band} risk (validation cohort about ${r.rate}% VTE over 2.5 months)`}>
        {r.total >= 2 ? 'ASCO 2023: with a score ≥2 at the start of systemic therapy, offer apixaban, rivaroxaban or LMWH if bleeding risk allows. ASH 2021 also suggests prophylaxis for high-risk ambulatory patients.' : 'Below the ASCO threshold of 2: routine pharmacological prophylaxis is not offered. Myeloma on thalidomide or lenalidomide is assessed separately (aspirin or LMWH).'}
      </Verdict></div>
    </Frame>
  );
}

/* ═════════════════════════ 6. Padua and Caprini prophylaxis scores */

const PADUA_PRESETS: Record<string, { l: string; on: Record<string, boolean> }> = {
  pneum: { l: '79 y, pneumonia, HF, bed-bound', on: { mobility: true, age: true, hf: true, infect: true } },
  copd: { l: '55 y, COPD flare, walking', on: { hf: true } },
  ca: { l: 'Metastatic cancer, prior VTE', on: { cancer: true, prior: true } },
};
const CAPRINI_PRESETS: Record<string, { l: string; on: Record<string, boolean> }> = {
  colect: { l: '66 y, colectomy for cancer', on: { age61: true, major: true, malig: true } },
  hernia: { l: '35 y, hernia repair', on: { minor: true } },
  tkr: { l: '72 y, knee replacement', on: { age61: true, arthro: true, bmi: true } },
};

function ProphylaxisScore() {
  const [model, setModel] = useState<'padua' | 'caprini'>('padua');
  const [pon, setPon] = useState<Record<string, boolean>>(PADUA_PRESETS.pneum.on);
  const [con, setCon] = useState<Record<string, boolean>>(CAPRINI_PRESETS.colect.on);
  const [bleed, setBleed] = useState(false);
  const [preset, setPreset] = useState<string | null>('pneum');
  const padua = V.padua(pon);
  const cap = V.caprini(con);
  const band = V.capriniBand(cap);
  const max = 20;
  const score = model === 'padua' ? padua : cap;
  const X = (v: number) => 14 + (clamp(v, 0, max) / max) * 312;
  const zones = model === 'padua'
    ? [{ a: 0, b: 4, hue: 150, l: 'Low <4' }, { a: 4, b: max, hue: 0, l: 'High ≥4' }]
    : [{ a: 0, b: 1, hue: 150, l: '0' }, { a: 1, b: 3, hue: 90, l: '1-2' }, { a: 3, b: 5, hue: 40, l: '3-4' }, { a: 5, b: max, hue: 0, l: '≥5' }];
  const presets = model === 'padua' ? PADUA_PRESETS : CAPRINI_PRESETS;
  const paduaPlan = padua >= V.PADUA_HIGH
    ? (bleed ? 'High VTE risk but high bleeding risk: mechanical prophylaxis (IPC) until bleeding risk falls.' : 'High risk (VTE 11.0% without prophylaxis in Barbar 2010): LMWH (preferred over UFH and over DOACs), in hospital only; no extended prophylaxis after discharge.')
    : 'Low risk (VTE 0.3% in Barbar 2010): no pharmacological prophylaxis.';
  const capPlan = bleed && cap >= 3 ? 'High bleeding risk: mechanical prophylaxis (IPC) until bleeding risk falls, then add pharmacological prophylaxis.' : band.plan;
  return (
    <Frame id="prophylaxis-score" title="VTE prophylaxis: Padua (medical) and Caprini (surgical)" sub="Tick the risk factors; the bar shows the score against the action thresholds." src={['vt-padua-2010', 'vt-ash-proph-2018', 'vt-accp-surg-2012', 'vt-zhou-2018']}>
      <Segmented label="Model" value={model} onChange={(v) => { setModel(v); setPreset(null); }} options={[{ v: 'padua', l: 'Padua: medical inpatient' }, { v: 'caprini', l: 'Caprini: surgical patient' }]} />
      <div className="mt-3"><Chips label="Patients" items={Object.entries(presets).map(([v, x]) => ({ v, l: x.l }))} onPick={(v) => { if (model === 'padua') setPon(PADUA_PRESETS[v].on); else setCon(CAPRINI_PRESETS[v].on); setPreset(v); }} active={preset} /></div>
      <div className="mt-3 max-h-80 overflow-y-auto pr-1">
        {model === 'padua'
          ? <ItemList items={V.PADUA} on={pon} set={(id, v) => { setPon({ ...pon, [id]: v }); setPreset(null); }} label="Padua items" />
          : <ItemList items={V.CAPRINI} on={con} set={(id, v) => { setCon({ ...con, [id]: v }); setPreset(null); }} label="Caprini items (only the highest age band counts)" />}
      </div>
      <div className="mt-2"><Toggle label="High bleeding risk" on={bleed} onChange={setBleed} /></div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat label={model === 'padua' ? 'Padua score' : 'Caprini score'} value={score} />
        <Stat label="Category" value={model === 'padua' ? (padua >= V.PADUA_HIGH ? 'High' : 'Low') : `${band.band} (${band.risk})`} />
      </div>
      <svg viewBox="0 0 340 54" className="mt-3 h-auto w-full" role="img" aria-label={`Score ${score} on the ${model} scale`}>
        {zones.map((z) => (
          <g key={z.l}>
            <rect x={X(z.a)} y={14} width={Math.max(0, X(z.b) - X(z.a))} height={14} fill={`hsl(${z.hue} 70% 50% / .35)`} />
            <text x={(X(z.a) + X(Math.min(z.b, z.a + 4))) / 2} y={42} fontSize={9} textAnchor="middle" fill="currentColor">{z.l}</text>
          </g>
        ))}
        <circle cx={X(score)} cy={21} r={7} fill="currentColor" />
        <text x={X(score)} y={10} fontSize={9} textAnchor="middle" fill="currentColor">{score}</text>
      </svg>
      <div className="mt-2"><Verdict tone={(model === 'padua' ? padua >= V.PADUA_HIGH : cap >= 3) ? 'warn' : 'ok'} title={model === 'padua' ? `Padua ${padua}` : `Caprini ${cap}: ${band.band.toLowerCase()} risk, about ${band.risk} VTE without prophylaxis`}>
        {model === 'padua' ? paduaPlan : capPlan}
      </Verdict></div>
    </Frame>
  );
}

/* ═════════════════════════ 7. Inherited and hormonal risk in numbers */

type RiskView = 'first' | 'annual' | 'pill' | 'preg';
function BarsLog({ bars, unit, max, log }: { bars: V.RiskBar[]; unit: string; max: number; log?: boolean }) {
  const W = 340; const L = 10; const R = 44; const rowH = 34;
  const pos = (v: number) => {
    const val = clamp(v, log ? 1 : 0, max);
    return L + (log ? Math.log(val) / Math.log(max) : val / max) * (W - L - R);
  };
  const ticks = log ? [1, 2, 5, 10, 20, 50, 100, 200].filter((t) => t <= max) : [0, max / 4, max / 2, (3 * max) / 4, max];
  const H = bars.length * rowH + 26;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={bars.map((b) => `${b.label} ${b.value}${unit}`).join('; ')}>
      {ticks.map((t) => (
        <g key={t} className="text-muted-foreground"><line x1={pos(t)} x2={pos(t)} y1={4} y2={H - 18} stroke="currentColor" strokeOpacity={0.15} /><text x={Math.max(6, Math.min(pos(t), W - 8))} y={H - 6} fontSize={9} textAnchor="middle" fill="currentColor">{Number.isInteger(t) ? t : t.toFixed(1)}{log ? '×' : ''}</text></g>
      ))}
      {bars.map((b, i) => {
        const y = 4 + i * rowH; const x0 = log ? pos(1) : pos(0); const hue = 15 + i * 12; const end = pos(b.hi ?? b.value);
        return (
          <g key={b.label}>
            <text x={L} y={y + 10} fontSize={10} fill="currentColor">{b.label}</text>
            <rect x={x0} y={y + 14} width={Math.max(1, pos(b.value) - x0)} height={14} rx={3} fill={`hsl(${hue} 75% 50% / .55)`} />
            {b.lo !== undefined && b.hi !== undefined && <line x1={pos(b.lo)} x2={pos(b.hi)} y1={y + 21} y2={y + 21} stroke="currentColor" strokeWidth={1.5} />}
            <text x={Math.min(end + 4, W - 2)} y={y + 25} fontSize={10} fontWeight={600} textAnchor={end + 4 > W - 40 ? 'end' : 'start'} fill="currentColor">{b.value}{unit}</text>
          </g>
        );
      })}
    </svg>
  );
}

function IconArray({ filled, n = 100, hue }: { filled: number; n?: number; hue: number }) {
  const cols = 20;
  return (
    <svg viewBox={`0 0 ${cols * 12} ${Math.ceil(n / cols) * 12}`} className="h-auto w-full max-w-xs" role="img" aria-label={`${filled} of ${n} women`}>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={(i % cols) * 12 + 6} cy={Math.floor(i / cols) * 12 + 6} r={4.5} fill={i < filled ? `hsl(${hue} 75% 50%)` : 'currentColor'} fillOpacity={i < filled ? 1 : 0.15} />
      ))}
    </svg>
  );
}

function InheritedRisk() {
  const [view, setView] = useState<RiskView>('first');
  const [pi, setPi] = useState(0);
  const [phase, setPhase] = useState<'ante' | 'post'>('post');
  const row = V.PREG_ABS[clamp(pi, 0, V.PREG_ABS.length - 1)];
  const pct = phase === 'ante' ? row.ante : row.post;
  const n = V.iconsFor(pct);
  const srcFor: Record<RiskView, string[]> = { first: ['vt-simone-2013'], annual: ['vt-lijfering-2009'], pill: ['vt-ema-chc-2014', 'vt-vandenbroucke-1994', 'vt-mega-coc-2009'], preg: ['vt-croles-2017', 'vt-ash-preg-2018'] };
  return (
    <Frame id="inherited-risk" title="Thrombophilia risk in numbers" sub="Relative risk tells you how much a defect multiplies risk; absolute risk tells the patient what to expect. Every number below comes from the cited study." src={['vt-simone-2013', 'vt-lijfering-2009', 'vt-ema-chc-2014', 'vt-vandenbroucke-1994', 'vt-croles-2017']}>
      <Segmented label="View" value={view} onChange={setView} options={[{ v: 'first', l: 'First VTE (OR)' }, { v: 'annual', l: 'Per year in relatives' }, { v: 'pill', l: 'Contraception' }, { v: 'preg', l: 'Pregnancy' }]} />
      <div className="mt-3" aria-live="polite">
        {view === 'first' && (<>
          <BarsLog bars={V.RR_FIRST} unit="×" max={20} log />
          <Verdict tone="info" title="Odds ratio for a first VTE vs non-carriers (log scale)">Homozygous FVL is about 11-fold (CI 6.8-19.3), not the 50-100-fold quoted in older teaching. Heterozygous FVL about 4-fold, prothrombin variant about 3-fold.</Verdict>
        </>)}
        {view === 'annual' && (<>
          <BarsLog bars={V.ANNUAL_REL} unit="%/y" max={2} />
          <Verdict tone="info" title="First VTE per year in thrombophilic relatives">AT, PC and PS deficiency carry about 1.5-1.9% per year; FVL and the prothrombin variant under 0.5% per year. That gap is why ASH 2023 supports family testing only for known AT, PC or PS deficiency.</Verdict>
        </>)}
        {view === 'pill' && (<>
          <div className="text-sm font-medium">VTE per 10,000 women per year (EMA 2014; bars show the range)</div>
          <BarsLog bars={V.CHC_ABS} unit="" max={12} />
          <div className="mt-2 text-sm font-medium">Relative risk vs women with neither (Vandenbroucke 1994, women 15-49, log scale)</div>
          <BarsLog bars={V.FVL_OC} unit="×" max={200} log />
          <Verdict tone="warn" title="FVL and the pill multiply each other">The pill alone about 4-fold, FVL alone about 8-fold, both together about 35-fold. A woman with prior VTE or a known high-risk thrombophilia needs oestrogen-free contraception; ASH 2023 still advises against screening all women before the pill.</Verdict>
        </>)}
        {view === 'preg' && (<>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm"><span className="font-medium">Thrombophilia</span>
              <select className="mt-1 w-full rounded-lg border bg-background p-2 text-sm" value={pi} onChange={(e) => setPi(clamp(Number(e.target.value), 0, V.PREG_ABS.length - 1))} aria-label="Thrombophilia">
                {V.PREG_ABS.map((r, i) => <option key={r.label} value={i}>{r.label}</option>)}
              </select>
            </label>
            <Segmented label="Period" value={phase} onChange={setPhase} options={[{ v: 'ante', l: 'Antepartum' }, { v: 'post', l: 'Postpartum' }]} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <IconArray filled={n} hue={phase === 'ante' ? 280 : 0} />
            <div className="min-w-0 flex-1">
              <Stat label={`${phase === 'ante' ? 'Antepartum' : 'Postpartum'} VTE risk`} value={`${pct}%`} />
              <div className="mt-2 text-sm text-muted-foreground">{n} of 100 women; pregnancy OR {row.or} vs pregnant women without the defect.</div>
            </div>
          </div>
          <Verdict tone={pct >= 3 ? 'warn' : 'info'} title={`${row.label}, no prior VTE`}>{row.ashProph}</Verdict>
        </>)}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Sources for this view: {srcFor[view].join(', ')}.</p>
    </Frame>
  );
}

/* ═════════════════════════ 8. Thrombophilia testing: test × state matrix */

const TV: Record<V.TVerdict, { l: string; hue: number; short: string }> = {
  valid: { l: 'Valid', hue: 150, short: '✓' },
  falseLow: { l: 'False low', hue: 0, short: '↓' },
  falseHigh: { l: 'False normal / high', hue: 35, short: '↑' },
  unreliable: { l: 'Unreliable', hue: 330, short: '✗' },
  defer: { l: 'Defer or confirm later', hue: 210, short: '⏱' },
  nolisted: { l: 'No interference listed', hue: 0, short: '·' },
};

function ThrombophiliaTiming() {
  const [sel, setSel] = useState<{ t: string; s: V.TState }>({ t: 'ps', s: 'vka' });
  const test = V.T_TESTS.find((x) => x.id === sel.t) ?? V.T_TESTS[0];
  const cell = test.cells[sel.s];
  const stateLabel = V.T_STATES.find((x) => x.id === sel.s)?.label ?? '';
  const tone: Tone = cell.v === 'valid' ? 'ok' : cell.v === 'falseLow' || cell.v === 'unreliable' ? 'stop' : cell.v === 'nolisted' ? 'info' : 'warn';
  return (
    <Frame id="thrombophilia-timing" title="Can I send this test now?" sub="Tap a cell: rows are tests, columns are what the patient has or takes. Each answer says which way the result is pushed and when to retest." src={['vt-bsh-2022', 'vt-khider-2022', 'vt-favaloro-2022']}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr><th className="text-left font-medium text-muted-foreground">Test</th>{V.T_STATES.map((s) => <th key={s.id} className="px-1 text-center font-medium text-muted-foreground">{s.label}</th>)}</tr>
          </thead>
          <tbody>
            {V.T_TESTS.map((t) => (
              <tr key={t.id}>
                <th scope="row" className="pr-2 text-left font-medium">{t.label}</th>
                {V.T_STATES.map((s) => {
                  const c = t.cells[s.id]; const on = sel.t === t.id && sel.s === s.id; const k = TV[c.v];
                  return (
                    <td key={s.id} className="p-0">
                      <button type="button" onClick={() => setSel({ t: t.id, s: s.id })} aria-pressed={on} aria-label={`${t.label} during ${s.label}: ${k.l}`}
                        className={cn('h-9 w-full rounded-md text-base font-bold transition', on && 'ring-2 ring-primary')}
                        style={{ background: c.v === 'nolisted' ? 'hsl(var(--muted))' : `hsl(${k.hue} 70% 50% / .25)` }}>
                        {k.short}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-xs">
        {(Object.keys(TV) as V.TVerdict[]).map((k) => <span key={k} className="rounded-md px-1.5 py-0.5" style={{ background: k === 'nolisted' ? 'hsl(var(--muted))' : `hsl(${TV[k].hue} 70% 50% / .25)` }}>{TV[k].short} {TV[k].l}</span>)}
      </div>
      <div className="mt-3"><Verdict tone={tone} title={`${test.label} during ${stateLabel.toLowerCase()}: ${TV[cell.v].l}`}>{cell.note}</Verdict></div>
      <p className="mt-2 text-xs text-muted-foreground">Rule of thumb (BSH 2022): DNA tests any time; AT, PC and PS after 3 months of anticoagulation and off interfering drugs; aPL confirmed after 12 weeks and not in pregnancy.</p>
    </Frame>
  );
}

/* ═════════════════════════ 9. APS 2023 ACR/EULAR classifier */

const APS_PRESETS: Record<string, { l: string; entry: boolean; picks: Record<string, number> }> = {
  dvt: { l: 'DVT + persistent LA', entry: true, picks: { d1: 2, d7: 2 } },
  stroke: { l: 'Stroke, LA + aCL 85', entry: true, picks: { d2: 2, d6: 1, d7: 2, d8: 3 } },
  ocp: { l: 'VTE on risk factors, IgM only', entry: true, picks: { d1: 1, d8: 1 } },
  ob: { l: 'Preeclampsia <34 wk, triple+', entry: true, picks: { d4: 2, d7: 2, d8: 4 } },
};

function ApsClassifier() {
  const [entry, setEntry] = useState(true);
  const [picks, setPicks] = useState<Record<string, number>>(APS_PRESETS.stroke.picks);
  const [preset, setPreset] = useState<string | null>('stroke');
  const r = V.apsScore(picks, entry);
  const set = (id: string, i: number) => { setPicks({ ...picks, [id]: i }); setPreset(null); };
  const MAX = 20; const W = 340; const X = (v: number) => 70 + (clamp(v, 0, MAX) / MAX) * (W - 90);
  return (
    <Frame id="aps-classifier" title="2023 ACR/EULAR APS classification" sub="Choose the highest-weighted item in each domain. Classified when the entry criterion is met and both clinical and laboratory points reach 3." src={['vt-aps-2023', 'vt-sydney-2006']}>
      <Chips label="Patients" items={Object.entries(APS_PRESETS).map(([v, x]) => ({ v, l: x.l }))} onPick={(v) => { setPicks(APS_PRESETS[v].picks); setEntry(APS_PRESETS[v].entry); setPreset(v); }} active={preset} />
      <div className="mt-3"><Toggle label="Entry criterion" hint="≥1 positive aPL test within 3 years of an aPL-associated clinical criterion" on={entry} onChange={(v) => { setEntry(v); setPreset(null); }} /></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {V.APS_DOMAINS.map((d) => {
          const i = clamp(picks[d.id] ?? 0, 0, d.options.length - 1); const w = d.options[i].w;
          return (
            <label key={d.id} className={cn('block rounded-xl border p-2 text-sm', w > 0 && (d.kind === 'clinical' ? 'border-orange-500/50 bg-orange-500/5' : 'border-sky-500/50 bg-sky-500/5'))}>
              <span className="flex items-baseline justify-between gap-2"><span className="font-medium">{d.name}</span><span className="shrink-0 rounded-md bg-muted px-1.5 text-xs font-bold tabular-nums">{w}</span></span>
              <select className="mt-1 w-full rounded-lg border bg-background p-1.5 text-sm" value={i} onChange={(e) => set(d.id, Number(e.target.value))} aria-label={d.name}>
                {d.options.map((o, k) => <option key={o.label} value={k}>{o.label} ({o.w})</option>)}
              </select>
            </label>
          );
        })}
      </div>
      <svg viewBox={`0 0 ${W} 78`} className="mt-3 h-auto w-full" role="img" aria-label={`Clinical ${r.clinical} points, laboratory ${r.lab} points, threshold 3 each`}>
        {[{ l: 'Clinical', v: r.clinical, hue: 25, y: 8 }, { l: 'Laboratory', v: r.lab, hue: 205, y: 36 }].map((b) => (
          <g key={b.l}>
            <text x={64} y={b.y + 15} fontSize={10} textAnchor="end" fill="currentColor">{b.l}</text>
            <rect x={X(0)} y={b.y + 3} width={X(MAX) - X(0)} height={16} rx={4} fill="currentColor" fillOpacity={0.08} />
            <rect x={X(0)} y={b.y + 3} width={Math.max(0, X(b.v) - X(0))} height={16} rx={4} fill={`hsl(${b.hue} 75% 50% / ${b.v >= 3 ? 0.7 : 0.35})`} />
            <text x={Math.min(X(b.v) + 4, W - 16)} y={b.y + 15} fontSize={10} fontWeight={700} fill="currentColor">{b.v}</text>
          </g>
        ))}
        <line x1={X(3)} x2={X(3)} y1={4} y2={62} stroke="hsl(0 70% 50%)" strokeWidth={2} strokeDasharray="3 2" />
        <text x={X(3)} y={74} fontSize={9} textAnchor="middle" fill="hsl(0 70% 50%)">threshold 3</text>
      </svg>
      <div className="mt-2" aria-live="polite">
        <Verdict tone={r.classified ? 'stop' : 'info'} title={r.classified ? `Classified as APS: clinical ${r.clinical}, laboratory ${r.lab}` : `Not classified: clinical ${r.clinical}, laboratory ${r.lab}${entry ? '' : ', entry criterion not met'}`}>
          {r.classified
            ? 'Both scores reach 3. These are classification criteria for research; treatment decisions follow the clinical picture (warfarin for thrombotic APS, aspirin plus heparin in obstetric APS).'
            : !entry ? 'Without a positive aPL test within 3 years of a clinical criterion the patient cannot be classified, whatever the points.'
              : r.clinical < 3 && r.lab < 3 ? 'Both domains are below 3.' : r.clinical < 3 ? 'Clinical points are below 3: an event explained by strong other risk factors earns fewer points.' : 'Laboratory points are below 3: a single LA or IgM-only antibodies are not enough.'}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ═════════════════════════ registry */
export const TOOLS_VTE: Record<string, () => ReactElement> = {
  'dvt-pathway': () => <DvtPathway />,
  'pe-pathway': () => <PePathway />,
  'pe-risk': () => <PeRisk />,
  'vte-duration': () => <VteDuration />,
  'khorana': () => <Khorana />,
  'prophylaxis-score': () => <ProphylaxisScore />,
  'inherited-risk': () => <InheritedRisk />,
  'thrombophilia-timing': () => <ThrombophiliaTiming />,
  'aps-classifier': () => <ApsClassifier />,
};
