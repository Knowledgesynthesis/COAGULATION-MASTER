/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Frame, Stat } from './Frame';
import { Slider, Toggle, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Button } from '@/components/ui/Button';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as P from '@/lib/clinical/physio';

/* ───────────────────────── shared bits */

const f0 = (v: number) => (Number.isFinite(v) ? Math.round(v).toLocaleString() : '–');
const f1 = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '–');
const f2 = (v: number) => (Number.isFinite(v) ? v.toFixed(2) : '–');

const RED = 'hsl(0 70% 50%)';
const BLUE = 'hsl(205 70% 50%)';
const GREEN = 'hsl(150 60% 40%)';
const AMBER = 'hsl(38 90% 50%)';
const PURPLE = 'hsl(275 60% 55%)';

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

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex gap-2 py-1 text-sm">
      <span className="w-28 shrink-0 text-muted-foreground">{k}</span>
      <span className="min-w-0">{v}</span>
    </div>
  );
}

/* ───────────────────────── 1. Cascade and drug simulator */

const NODES: { sym: string; x: number; y: number; w: number; label: string }[] = [
  { sym: 'XII', x: 6, y: 8, w: 62, label: 'XII' },
  { sym: 'XI', x: 6, y: 42, w: 62, label: 'XI' },
  { sym: 'IX', x: 6, y: 76, w: 62, label: 'IX' },
  { sym: 'VIII', x: 76, y: 76, w: 62, label: 'VIIIa' },
  { sym: 'VII', x: 250, y: 8, w: 84, label: 'TF-VIIa' },
  { sym: 'X', x: 146, y: 118, w: 62, label: 'X' },
  { sym: 'V', x: 216, y: 118, w: 62, label: 'Va' },
  { sym: 'II', x: 146, y: 158, w: 132, label: 'Prothrombin (II) to thrombin' },
  { sym: 'I', x: 146, y: 198, w: 132, label: 'Fibrinogen to fibrin' },
  { sym: 'XIII', x: 6, y: 198, w: 62, label: 'XIIIa' },
];

function CascadeFigure({ dark, drug }: { dark: string[]; drug: P.DrugId }) {
  const isDark = (s: string) => dark.includes(s);
  return (
    <svg viewBox="0 0 344 240" className="h-auto w-full" role="img" aria-label="Coagulation cascade with deficient factors and drug targets marked">
      <text x={6} y={-2} />
      <g>
        <text x={37} y={6} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.7}>aPTT arm</text>
        <text x={292} y={6} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.7}>PT arm</text>
      </g>
      <g stroke="currentColor" strokeOpacity={0.35} fill="none">
        <path d="M37 32 L37 42" /><path d="M37 66 L37 76" />
        <path d="M68 92 L76 92" /><path d="M107 108 L160 118" />
        <path d="M292 32 L292 118 L278 126" /><path d="M292 32 L240 60 L210 118" strokeDasharray="3 3" />
        <path d="M208 134 L216 134" /><path d="M212 148 L212 158" />
        <path d="M212 182 L212 198" /><path d="M68 214 L146 214" />
      </g>
      {NODES.map((n) => {
        const d = isDark(n.sym);
        return (
          <g key={n.sym}>
            <rect x={n.x} y={n.y} width={n.w} height={24} rx={7}
              fill={d ? 'hsl(0 70% 50% / .16)' : 'hsl(205 60% 50% / .10)'}
              stroke={d ? RED : 'currentColor'} strokeOpacity={d ? 1 : 0.3} strokeDasharray={d ? '4 2' : undefined} />
            <text x={n.x + n.w / 2} y={n.y + 16} textAnchor="middle" fontSize={10.5} fontWeight={600} fill="currentColor" opacity={d ? 0.55 : 1}>{n.label}</text>
          </g>
        );
      })}
      {drug === 'dabigatran' && <text x={284} y={170} fontSize={9.5} fill={AMBER} textAnchor="end">DTI blocks thrombin</text>}
      {(drug === 'apixaban' || drug === 'lmwh') && <text x={140} y={112} fontSize={9.5} fill={AMBER} textAnchor="end">anti-Xa</text>}
      {drug === 'ufh' && <text x={284} y={152} fontSize={9.5} fill={AMBER} textAnchor="end">AT: IIa and Xa</text>}
      {drug === 'emicizumab' && <text x={107} y={70} fontSize={9.5} fill={GREEN}>emicizumab bridges IXa-X</text>}
      <text x={6} y={236} fontSize={9} fill="currentColor" opacity={0.65}>Dashed red: factor low or drug-depleted. Dotted arrow: TF-VIIa also activates IX.</text>
    </svg>
  );
}

const SEVERE_CASES: { v: string; l: string; def: string[]; drug: P.DrugId; sev: number }[] = [
  { v: 'hemA', l: 'Severe hemophilia A', def: ['VIII'], drug: 'none', sev: 1 },
  { v: 'xii', l: 'FXII deficiency', def: ['XII'], drug: 'none', sev: 3 },
  { v: 'xiii', l: 'FXIII deficiency', def: ['XIII'], drug: 'none', sev: 2 },
  { v: 'warf', l: 'Warfarin, INR 3', def: [], drug: 'warfarin', sev: 100 },
  { v: 'dabi', l: 'Dabigatran', def: [], drug: 'dabigatran', sev: 100 },
  { v: 'emi', l: 'Emicizumab on hemophilia A', def: ['VIII'], drug: 'emicizumab', sev: 1 },
];

function CascadeSim() {
  const [def, setDef] = useState<string[]>(['VIII']);
  const [drug, setDrug] = useState<P.DrugId>('none');
  const [sev, setSev] = useState(1);
  const [preset, setPreset] = useState<string | undefined>('hemA');
  const out = useMemo(() => P.simulateCascade({ deficient: def, drug, severity: sev }), [def, drug, sev]);
  const pick = (v: string) => {
    const c = SEVERE_CASES.find((x) => x.v === v);
    if (!c) return;
    setDef(c.def); setDrug(c.drug); setSev(c.sev); setPreset(v);
  };
  const toggleF = (sym: string) => {
    setPreset(undefined);
    setDef((d) => (d.includes(sym) ? d.filter((x) => x !== sym) : [...d, sym]));
  };
  const tone: Tone = out.bleeds === 'yes' ? 'stop' : out.bleeds === 'maybe' ? 'warn' : 'ok';
  const statusLabel: Record<string, string> = { normal: 'Normal', long: 'Prolonged', low: 'Low', short: 'Short' };
  return (
    <Frame id="cascade-sim" title="Cascade and drug simulator" sub="Knock a factor down or add a drug: see which nodes go dark, which screening tests move and why." src={['ph-palta-2014', 'ph-peyvandi-2016', 'ph-hemlibra-2025', 'ph-douxfils-2018']}>
      <Chips label="Preset" active={preset} items={SEVERE_CASES.map((c) => ({ v: c.v, l: c.l }))} onPick={pick} />
      <div className="mt-3 rounded-xl border p-2"><CascadeFigure dark={out.dark} drug={drug} /></div>
      <div className="mt-3">
        <div className="mb-1 text-sm font-medium">Factor levels: tap to make one deficient</div>
        <div className="flex flex-wrap gap-1.5">
          {P.FACTORS.map((f) => (
            <button key={f.sym} type="button" onClick={() => toggleF(f.sym)} aria-pressed={def.includes(f.sym)}
              className={cn('rounded-lg border px-2 py-1 text-xs font-semibold transition hover:border-primary', def.includes(f.sym) && 'border-rose-500 bg-rose-500/10')}>
              {f.sym}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Level of the chosen factor" value={sev} min={0} max={100} step={1} unit="%" onChange={(v) => { setSev(v); setPreset(undefined); }} hint="Clotting times only move once a factor falls below roughly 40%" accent={RED} />
        <Segmented label="Drug" value={drug} onChange={(v) => { setDrug(v); setPreset(undefined); }} options={P.DRUGS.map((d) => ({ v: d.id, l: d.label }))} />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2" aria-live="polite">
        {out.results.map((r) => (
          <div key={r.test} className={cn('rounded-xl border p-2.5 text-sm', r.status === 'normal' ? 'bg-muted/40' : r.status === 'short' ? 'border-sky-500/50 bg-sky-500/10' : 'border-rose-500/50 bg-rose-500/10')}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-semibold">{r.test === 'FIB' ? 'Fibrinogen (Clauss)' : r.test}</span>
              <span className="text-xs font-semibold uppercase tracking-wide">{statusLabel[r.status]}</span>
            </div>
            <div className="mt-0.5 text-muted-foreground">{r.why}</div>
          </div>
        ))}
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={out.bleeds === 'yes' ? 'Expect a bleeding phenotype' : out.bleeds === 'maybe' ? 'Anticoagulated: bleeding risk is dose- and patient-dependent' : 'No bleeding tendency from this combination'}>
          {out.lesson}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">The classic cascade is a map of the tests, not of the patient: in vivo there is one pathway, started by tissue factor, in which FIXa-FVIIIa makes most of the FXa.</p>
    </Frame>
  );
}

/* ───────────────────────── 2. Cell-based model */

interface Phase { id: string; name: string; where: string; what: string[]; key: string }
const PHASES: Phase[] = [
  {
    id: 'init', name: 'Initiation', where: 'On the tissue factor-bearing cell outside the vessel (fibroblast, smooth muscle, monocyte)',
    what: [
      'Injury exposes tissue factor, which binds plasma FVIIa.',
      'TF-FVIIa activates FX to FXa and FIX to FIXa.',
      'FXa on that cell makes a few nanomoles of thrombin with FVa.',
      'TFPI and antithrombin quench any FXa that leaves the surface, so initiation stays local and small.',
    ],
    key: 'A trace of thrombin, not a clot. Hemophiliacs complete this step normally.',
  },
  {
    id: 'ampl', name: 'Amplification', where: 'On the platelet surface',
    what: [
      'That trace thrombin activates platelets through PAR-1 and PAR-4.',
      'It cleaves VWF-bound FVIII, releasing and activating FVIIIa.',
      'It activates FV (platelet alpha-granule FV included) and FXI on the platelet surface.',
      'Activated platelets expose phosphatidylserine and bind the cofactors.',
    ],
    key: 'The stage is set: a platelet carrying FVIIIa, FVa and FXIa, with FIXa arriving from the TF cell.',
  },
  {
    id: 'prop', name: 'Propagation', where: 'On the activated platelet',
    what: [
      'FIXa with FVIIIa (intrinsic tenase) makes FXa directly on the platelet.',
      'FXa with FVa (prothrombinase) produces the thrombin burst.',
      'FXIa makes more FIXa, sustaining the burst.',
      'Thrombin cleaves fibrinogen and activates FXIII, which crosslinks fibrin and ties in alpha2-antiplasmin.',
    ],
    key: 'Over 95% of all thrombin is made here, after the clot has already started to form: that is why hemophilia gives a clot that forms and then falls apart.',
  },
];

function CellFigure({ phase }: { phase: number }) {
  const on = (p: number) => phase >= p;
  const dim = (p: number) => (on(p) ? 1 : 0.18);
  return (
    <svg viewBox="0 0 344 220" className="h-auto w-full" role="img" aria-label="Cell-based model: initiation on the tissue factor cell, amplification and propagation on the platelet">
      {/* TF-bearing cell */}
      <ellipse cx={62} cy={150} rx={56} ry={40} fill="hsl(28 70% 50% / .15)" stroke={AMBER} strokeOpacity={0.6} />
      <text x={62} y={196} textAnchor="middle" fontSize={9.5} fill="currentColor" opacity={0.8}>TF-bearing cell</text>
      <g opacity={dim(0)}>
        <text x={62} y={140} textAnchor="middle" fontSize={10} fontWeight={700} fill={AMBER}>TF-VIIa</text>
        <text x={62} y={154} textAnchor="middle" fontSize={9.5} fill="currentColor">X to Xa, IX to IXa</text>
        <text x={62} y={168} textAnchor="middle" fontSize={9.5} fill="currentColor">trace IIa</text>
      </g>
      {/* Platelet */}
      <ellipse cx={252} cy={130} rx={76} ry={52} fill="hsl(205 70% 50% / .13)" stroke={BLUE} strokeOpacity={0.6} />
      <text x={252} y={192} textAnchor="middle" fontSize={9.5} fill="currentColor" opacity={0.8}>Activated platelet (phosphatidylserine)</text>
      <g opacity={dim(1)}>
        <text x={252} y={108} textAnchor="middle" fontSize={9.5} fill="currentColor">VIII released from VWF, V and XI activated</text>
      </g>
      <g opacity={dim(2)}>
        <text x={252} y={128} textAnchor="middle" fontSize={10} fontWeight={700} fill={BLUE}>IXa-VIIIa to Xa-Va</text>
        <text x={252} y={144} textAnchor="middle" fontSize={11} fontWeight={700} fill={RED}>thrombin burst</text>
        <text x={252} y={158} textAnchor="middle" fontSize={9.5} fill="currentColor">fibrin + XIIIa crosslinks</text>
      </g>
      {/* arrows */}
      <g stroke="currentColor" fill="none">
        <path d="M118 140 C 150 120, 160 118, 176 120" strokeOpacity={dim(0) * 0.7} markerEnd="url(#ph-arrow)" />
      </g>
      <defs>
        <marker id="ph-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
        </marker>
      </defs>
      <g opacity={dim(0)}>
        <text x={150} y={110} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.8}>IXa and trace IIa</text>
      </g>
      {/* thrombin output bar */}
      <text x={6} y={22} fontSize={9.5} fill="currentColor" opacity={0.75}>Thrombin made so far</text>
      <rect x={6} y={28} width={332} height={12} rx={6} fill="currentColor" fillOpacity={0.08} />
      <rect x={6} y={28} width={phase === 0 ? 14 : phase === 1 ? 30 : 332} height={12} rx={6} fill={RED} fillOpacity={0.75} />
      <text x={338} y={56} textAnchor="end" fontSize={9.5} fill="currentColor" opacity={0.8}>{phase === 0 ? 'a few nmol/L' : phase === 1 ? 'still a trace' : 'the burst: >95% of the total'}</text>
    </svg>
  );
}

function CellModel() {
  const [i, setI] = useState(0);
  const p = PHASES[i];
  return (
    <Frame id="cell-model" title="Cell-based model of hemostasis" sub="Hoffman and Monroe's three overlapping stages, stepped through on the two surfaces that run them." src={['ph-hoffman-2001', 'ph-palta-2014']}>
      <div className="rounded-xl border p-2"><CellFigure phase={i} /></div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Button variant="outline" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous stage"><ChevronLeft className="h-4 w-4" /> Back</Button>
        <div className="flex gap-1.5" role="group" aria-label="Stage">
          {PHASES.map((x, k) => (
            <button key={x.id} type="button" onClick={() => setI(k)} aria-pressed={k === i}
              className={cn('rounded-full border px-3 py-1 text-xs font-semibold transition', k === i ? 'border-primary bg-primary/10' : 'hover:border-primary')}>{x.name}</button>
          ))}
        </div>
        <Button onClick={() => setI(Math.min(PHASES.length - 1, i + 1))} disabled={i === PHASES.length - 1} aria-label="Next stage">Next <ChevronRight className="h-4 w-4" /></Button>
      </div>
      <div className="mt-3 rounded-xl bg-muted/50 p-3" aria-live="polite">
        <div className="text-sm font-semibold">{i + 1}. {p.name}</div>
        <div className="text-xs text-muted-foreground">{p.where}</div>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {p.what.map((w) => <li key={w}>{w}</li>)}
        </ul>
        <div className="mt-2 rounded-lg bg-background/70 p-2 text-sm"><span className="font-semibold">Why it matters: </span>{p.key}</div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 3. Factor atlas */

function FactorAtlas() {
  const [sym, setSym] = useState('VIII');
  const f = P.FACTORS.find((x) => x.sym === sym) ?? P.FACTORS[0];
  const maxH = Math.max(...P.FACTORS.map((x) => x.halfH));
  return (
    <Frame id="factor-atlas" title="Factor atlas" sub="Tap a factor for its job, half-life, synthesis site, deficiency phenotype and the test that catches it." src={['ph-peyvandi-2016', 'ph-ar-2019', 'ph-shahani-2014', 'ph-nickel-2017']}>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Factor">
        {P.FACTORS.map((x) => (
          <button key={x.sym} type="button" onClick={() => setSym(x.sym)} aria-pressed={sym === x.sym}
            className={cn('rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:border-primary', sym === x.sym && 'border-primary bg-primary/10')}>{x.sym}</button>
        ))}
      </div>
      <div className="mt-3 rounded-xl border p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-base font-semibold">{f.name}</h4>
          <span className="flex flex-wrap gap-1 text-xs">
            {f.vitK && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-800 dark:text-amber-200">Vitamin K-dependent</span>}
            {f.flags.length === 0 && <span className="rounded-full bg-rose-500/15 px-2 py-0.5 font-semibold text-rose-800 dark:text-rose-200">Screens miss it</span>}
          </span>
        </div>
        <p className="mt-1 text-sm">{f.role}</p>
        <div className="mt-2 divide-y">
          <Row k="Half-life" v={f.half} />
          <Row k="Plasma level" v={f.plasma} />
          <Row k="Made by" v={f.site} />
          <Row k="Deficiency" v={f.deficiency} />
          <Row k="Inheritance" v={f.inherit} />
          <Row k="Screens affected" v={f.flags.length ? f.flags.map((t) => (t === 'FIB' ? 'fibrinogen' : t)).join(', ') : 'None: PT, aPTT, TT and fibrinogen are all normal'} />
          <Row k="Confirm with" v={f.confirm} />
          {f.trough && <Row k="Hemostatic trough" v={f.trough} />}
        </div>
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <div className="mb-1 text-sm font-medium">Half-life, hours (log scale): why FVII falls first on warfarin and FXIII needs dosing only every few weeks</div>
        <svg viewBox="0 0 344 190" className="h-auto w-full" role="img" aria-label="Plasma half-life of each coagulation factor">
          {P.FACTORS.map((x, k) => {
            const w = (Math.log10(x.halfH) / Math.log10(maxH)) * 236;
            const sel = x.sym === sym;
            return (
              <g key={x.sym}>
                <text x={44} y={14 + k * 13.5} textAnchor="end" fontSize={9.5} fontWeight={sel ? 700 : 400} fill="currentColor">{x.sym}</text>
                <rect x={50} y={5.5 + k * 13.5} width={Math.max(3, w)} height={10} rx={3} fill={sel ? RED : BLUE} fillOpacity={sel ? 0.85 : 0.35} />
                <text x={54 + Math.max(3, w)} y={14 + k * 13.5} fontSize={9} fill="currentColor" opacity={0.8}>{x.half}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">FVIII is made by liver sinusoidal endothelial cells, not hepatocytes, so FVIII stays normal or high in liver disease while FV falls: a low FV with a normal FVIII points to the liver, both low points to consumption.</p>
    </Frame>
  );
}

/* ───────────────────────── 4. Thrombin generation */

function ThrombinGen() {
  const [id, setId] = useState('normal');
  const [showNormal, setShowNormal] = useState(true);
  const preset = P.TG_PRESETS.find((x) => x.id === id) ?? P.TG_PRESETS[0];
  const m = P.tgMetrics(preset);
  const norm = P.tgMetrics(P.TG_PRESETS[0]);
  const curve = useMemo(() => P.tgCurve(preset, 40, 180), [preset]);
  const nCurve = useMemo(() => P.tgCurve(P.TG_PRESETS[0], 40, 180), []);
  const etpPct = (m.etp / norm.etp) * 100;
  return (
    <Frame id="thrombin-gen" title="Thrombin generation curve" sub="The thrombogram: lag time, peak, time to peak and area (ETP). Semi-quantitative teaching model, not measured data." src={['ph-hemker-2003', 'ph-hoffman-2001']}>
      <Chips label="Plasma" active={id} items={P.TG_PRESETS.map((x) => ({ v: x.id, l: x.label }))} onPick={setId} />
      <div className="mt-2 max-w-xs"><Toggle label="Overlay normal plasma" on={showNormal} onChange={setShowNormal} /></div>
      <div className="mt-3 rounded-xl border p-2">
        <Plot x={[0, 40]} y={[0, 380]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 100, 200, 300]} xLabel="Time (min)" yLabel="Thrombin (nmol/L)" title="Thrombin concentration against time">
          {(sx, sy) => (
            <g>
              {showNormal && id !== 'normal' && <path d={pathOf(nCurve, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" strokeWidth={1.5} />}
              <path d={`${pathOf(curve, sx, sy)} L${sx(40).toFixed(1)},${sy(0).toFixed(1)} L${sx(0).toFixed(1)},${sy(0).toFixed(1)} Z`} fill={BLUE} fillOpacity={0.12} stroke="none" />
              <path d={pathOf(curve, sx, sy)} fill="none" stroke={BLUE} strokeWidth={2.2} />
              <line x1={sx(m.lag)} x2={sx(m.lag)} y1={sy(0)} y2={sy(380)} stroke={AMBER} strokeDasharray="3 3" />
              <text x={sx(m.lag) + 3} y={sy(355)} fontSize={10} fill={AMBER}>lag {f1(m.lag)} min</text>
              <line x1={sx(m.ttPeak)} x2={sx(m.ttPeak)} y1={sy(0)} y2={sy(m.peak)} stroke={RED} strokeDasharray="2 2" />
              <circle cx={sx(m.ttPeak)} cy={sy(m.peak)} r={4.5} fill={RED} />
              <text x={sx(m.ttPeak) + 5} y={sy(m.peak) - 5} fontSize={10} fill={RED}>peak {f0(m.peak)}</text>
            </g>
          )}
        </Plot>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Lag time" value={`${f1(m.lag)} min`} />
        <Stat label="Time to peak" value={`${f1(m.ttPeak)} min`} />
        <Stat label="Peak thrombin" value={`${f0(m.peak)} nmol/L`} tone={RED} />
        <Stat label="ETP (area)" value={`${f0(m.etp)} nmol/L·min`} tone={BLUE} />
      </div>
      <div className="mt-3">
        <Verdict tone={etpPct < 60 ? 'stop' : etpPct > 140 ? 'warn' : 'ok'} title={`ETP is ${f0(etpPct)}% of normal plasma`}>{preset.note}</Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">In platelet-poor plasma the thrombogram picks up every factor deficiency except FXIII and the effect of every anticoagulant; adding thrombomodulin or APC exposes protein C pathway defects. There is still no standardised reference interval, so it stays a research and specialist tool.</p>
    </Frame>
  );
}

/* ───────────────────────── 5. Brakes simulator */

function BrakesSim() {
  const [off, setOff] = useState<P.BrakeId[]>([]);
  const [tm, setTm] = useState(true);
  const shape = P.brakesShape(off, tm);
  const base = P.brakesShape([], tm);
  const m = P.tgMetrics(shape);
  const b = P.tgMetrics(base);
  const curve = useMemo(() => P.tgCurve(P.brakesShape(off, tm), 40, 180), [off, tm]);
  const bCurve = useMemo(() => P.tgCurve(P.brakesShape([], tm), 40, 180), [tm]);
  const ratio = b.etp === 0 ? 1 : m.etp / b.etp;
  const toggle = (id: P.BrakeId) => setOff((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const apcOnly = off.some((x) => x === 'pc' || x === 'ps' || x === 'fvl') && !tm;
  return (
    <Frame id="brakes-sim" title="Take the brakes off" sub="Switch off a natural anticoagulant and watch the thrombin burst grow and run on. Thrombomodulin in the assay is what makes protein C defects visible." src={['ph-muszbek-2010', 'ph-griffin-2012', 'ph-mast-2016', 'ph-hemker-2003']}>
      <div className="grid gap-2 sm:grid-cols-2">
        {P.BRAKES.map((x) => (
          <Toggle key={x.id} label={x.id === 'fvl' ? 'Factor V Leiden (APC resistance)' : `${x.label} deficient`} on={off.includes(x.id)} onChange={() => toggle(x.id)} />
        ))}
        <Toggle label="Thrombomodulin in the assay" on={tm} onChange={setTm} hint="Normal plasma is damped by about half when it is added" />
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <Plot x={[0, 40]} y={[0, 380]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 100, 200, 300]} xLabel="Time (min)" yLabel="Thrombin (nmol/L)" title="Thrombin generation with and without the brakes">
          {(sx, sy) => (
            <g>
              <path d={pathOf(bCurve, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" strokeWidth={1.5} />
              <path d={pathOf(curve, sx, sy)} fill="none" stroke={off.length ? RED : GREEN} strokeWidth={2.2} />
              <text x={sx(26)} y={sy(330)} fontSize={10} fill="currentColor" opacity={0.6}>dashed: all brakes intact{tm ? ' (with thrombomodulin)' : ''}</text>
            </g>
          )}
        </Plot>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Peak" value={`${f0(m.peak)} nmol/L`} tone={RED} />
        <Stat label="ETP" value={f0(m.etp)} tone={BLUE} />
        <Stat label="ETP vs intact" value={`${f1(ratio)}x`} />
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        {off.length === 0 ? (
          <Verdict tone="ok" title="All brakes intact">Antithrombin, the protein C system and TFPI together keep thrombin generation local and self-limited. Switch one off to see what a thrombophilia does to the curve.</Verdict>
        ) : (
          P.BRAKES.filter((x) => off.includes(x.id)).map((x) => (
            <div key={x.id} className="rounded-xl border p-2.5 text-sm">
              <div className="font-semibold">{x.label}</div>
              <div className="mt-0.5 text-muted-foreground">{x.acts}</div>
              <div className="mt-1">{x.effect}</div>
            </div>
          ))
        )}
        {apcOnly && <Verdict tone="warn" title="Nothing changed: that is the point">Protein C, protein S and factor V Leiden only show up when thrombomodulin or APC is in the system. Without it the curve is identical to normal, which is why APC resistance is reported as a ratio with and without APC, not as a factor level.</Verdict>}
      </div>
    </Frame>
  );
}

/* ───────────────────────── 6. Fibrinolysis walker */

const FIB_STEPS: { id: string; label: string; detail: string }[] = [
  { id: 'tpa', label: 'tPA released', detail: 'Endothelium releases tPA; on fibrin its catalytic efficiency rises several hundredfold, so lysis happens on the clot and not in the plasma. Half-life in blood 4-8 minutes.' },
  { id: 'plg', label: 'Plasminogen bound', detail: 'Plasminogen docks on fibrin through its lysine-binding sites, next to tPA. Tranexamic acid occupies those sites and blocks the docking.' },
  { id: 'plasmin', label: 'Plasmin generated', detail: 'tPA cleaves plasminogen to plasmin on the fibrin surface. Fibrin-bound plasmin is protected from alpha2-antiplasmin; free plasmin is neutralised 1:1 within moments.' },
  { id: 'lysis', label: 'Fibrin degraded', detail: 'Plasmin cuts crosslinked fibrin. New C-terminal lysines are exposed, which recruit more plasminogen: lysis accelerates itself unless TAFI clips those lysines off.' },
  { id: 'dd', label: 'D-dimer and FDPs released', detail: 'D-dimer is two D domains held together by a FXIIIa crosslink, so it only comes from fibrin that was formed by thrombin and crosslinked, then lysed. FDPs also come from fibrinogen itself.' },
];

function FibrinolysisWalker() {
  const [mod, setMod] = useState<P.FibMod>('none');
  const [step, setStep] = useState(4);
  const info = P.FIB_MODS.find((x) => x.id === mod) ?? P.FIB_MODS[0];
  const blockedAt: Record<P.FibMod, number | null> = { none: null, pai1: 0, a2ap: null, txa: 1, tpa: null };
  const block = blockedAt[mod];
  const boosted = mod === 'a2ap' || mod === 'tpa';
  return (
    <Frame id="fibrinolysis-walker" title="Fibrinolysis, step by step" sub="Walk tPA to D-dimer, then switch a regulator on and see where the chain breaks." src={['ph-chapin-2015', 'ph-txa-label']}>
      <Chips label="Modifier" active={mod} items={P.FIB_MODS.map((x) => ({ v: x.id, l: x.label }))} onPick={(v) => { setMod(v); setStep(4); }} />
      <div className="mt-3 rounded-xl border p-2">
        <svg viewBox="0 0 344 150" className="h-auto w-full" role="img" aria-label="Fibrinolysis pathway from tPA to D-dimer, with the blocked step marked">
          {FIB_STEPS.map((s, k) => {
            const x = 6 + k * 67;
            const reached = k <= step && (block === null || k <= block);
            const isBlock = block === k;
            return (
              <g key={s.id}>
                <rect x={x} y={44} width={60} height={40} rx={8}
                  fill={isBlock ? 'hsl(0 70% 50% / .18)' : reached ? (boosted ? 'hsl(0 70% 50% / .14)' : 'hsl(150 60% 45% / .16)') : 'hsl(205 20% 50% / .08)'}
                  stroke={isBlock ? RED : reached ? (boosted ? RED : GREEN) : 'currentColor'} strokeOpacity={reached || isBlock ? 1 : 0.3} />
                <text x={x + 30} y={60} textAnchor="middle" fontSize={9} fontWeight={600} fill="currentColor">{s.label.split(' ')[0]}</text>
                <text x={x + 30} y={72} textAnchor="middle" fontSize={8.5} fill="currentColor" opacity={0.75}>{s.label.split(' ').slice(1).join(' ')}</text>
                {k < FIB_STEPS.length - 1 && <path d={`M${x + 60} 64 L${x + 67} 64`} stroke="currentColor" strokeOpacity={0.5} />}
                {isBlock && <text x={x + 30} y={104} textAnchor="middle" fontSize={9} fontWeight={700} fill={RED}>blocked</text>}
              </g>
            );
          })}
          <text x={6} y={22} fontSize={10} fill="currentColor" opacity={0.8}>{mod === 'none' ? 'Normal: the chain runs to completion and releases D-dimer' : info.label}</text>
          <text x={6} y={138} fontSize={9} fill="currentColor" opacity={0.65}>TAFI (thrombin-thrombomodulin activated) trims C-terminal lysines off fibrin and slows the whole chain.</text>
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Step">
        {FIB_STEPS.map((s, k) => (
          <button key={s.id} type="button" onClick={() => setStep(k)} aria-pressed={step === k}
            className={cn('rounded-full border px-2.5 py-1 text-xs font-medium transition hover:border-primary', step === k && 'border-primary bg-primary/10')}>{k + 1}. {s.label}</button>
        ))}
      </div>
      <div className="mt-3 rounded-xl bg-muted/50 p-3 text-sm" aria-live="polite">
        <div className="font-semibold">{FIB_STEPS[step].label}</div>
        <div className="mt-0.5">{FIB_STEPS[step].detail}</div>
      </div>
      <div className="mt-2">
        <Verdict tone={mod === 'none' ? 'ok' : mod === 'a2ap' ? 'stop' : mod === 'tpa' ? 'warn' : 'info'} title={info.label}>{info.effect}</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 7. Clot lysis curve */

function ClotLysisCurve() {
  const [mod, setMod] = useState<P.FibMod>('none');
  const d = useMemo(() => P.lysisCurve(mod), [mod]);
  const n = useMemo(() => P.lysisCurve('none'), []);
  const info = P.FIB_MODS.find((x) => x.id === mod) ?? P.FIB_MODS[0];
  return (
    <Frame id="clot-lysis-curve" title="Clot formation and lysis curve" sub="Turbidity rises as fibrin forms and falls as plasmin takes it apart; the 50% lysis time is the readout. Teaching model." src={['ph-chapin-2015', 'ph-txa-label']}>
      <Chips label="Plasma" active={mod} items={P.FIB_MODS.map((x) => ({ v: x.id, l: x.label }))} onPick={setMod} />
      <div className="mt-3 rounded-xl border p-2">
        <Plot x={[0, 120]} y={[0, 1.15]} xTicks={[0, 30, 60, 90, 120]} yTicks={[0, 0.5, 1.0]} xLabel="Time (min)" yLabel="Turbidity (OD, relative)" title="Clot formation and lysis turbidity curve">
          {(sx, sy) => (
            <g>
              {mod !== 'none' && <path d={pathOf(n.pts, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.3} strokeDasharray="4 3" strokeWidth={1.5} />}
              <path d={pathOf(d.pts, sx, sy)} fill="none" stroke={mod === 'a2ap' || mod === 'tpa' ? RED : mod === 'none' ? BLUE : GREEN} strokeWidth={2.2} />
              <line x1={sx(0)} x2={sx(120)} y1={sy(d.maxOD / 2)} y2={sy(d.maxOD / 2)} stroke={AMBER} strokeOpacity={0.6} strokeDasharray="2 3" />
              <text x={sx(119)} y={sy(d.maxOD / 2) - 4} textAnchor="end" fontSize={9.5} fill={AMBER}>50% of maximum</text>
              {d.lysis50 !== null && (
                <g>
                  <circle cx={sx(d.lysis50)} cy={sy(d.maxOD / 2)} r={4.5} fill={AMBER} />
                  <text x={sx(d.lysis50) + 5} y={sy(d.maxOD / 2) + 14} fontSize={10} fill={AMBER}>{f0(d.lysis50)} min</text>
                </g>
              )}
            </g>
          )}
        </Plot>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Clot time (50% rise)" value={`${f1(d.clotTime)} min`} />
        <Stat label="Maximum turbidity" value={f2(d.maxOD)} />
        <Stat label="50% lysis time" value={d.lysis50 === null ? '>120 min' : `${f0(d.lysis50)} min`} tone={AMBER} />
      </div>
      <div className="mt-3">
        <Verdict tone={mod === 'a2ap' ? 'stop' : mod === 'pai1' || mod === 'txa' ? 'info' : mod === 'tpa' ? 'warn' : 'ok'} title={info.label}>
          {info.effect} {mod === 'txa' && 'Clot formation is unchanged, so the curve rises identically and simply never comes down: that is the shape of an antifibrinolytic.'}
          {mod === 'a2ap' && ' The clot forms normally and then disappears: normal screening tests with delayed bleeding, which is the same clinical trap as FXIII deficiency.'}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Formation and lysis are read from one curve: a flat curve is a formation problem (fibrinogen, factors), a curve that rises normally and falls early is a lysis problem.</p>
    </Frame>
  );
}

/* ───────────────────────── 8. Neonatal and childhood reference ranges */

function NeonatalRanges() {
  const [age, setAge] = useState(0);
  const [preterm, setPreterm] = useState(false);
  const rows = P.NEO_ROWS;
  return (
    <Frame id="neonatal-ranges" title="Developmental hemostasis" sub="Mean values from day 1 to 6 months against the adult band: term and preterm (30-36 weeks)." src={['ph-andrew-1987', 'ph-andrew-1988', 'ph-bcsh-neonatal-2002', 'ph-monagle-2006']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Postnatal age" value={age} min={0} max={4} step={1} onChange={setAge} hint={P.NEO_AGES[age]} accent={BLUE} />
        <Segmented label="Gestation" value={preterm ? 'pre' : 'term'} onChange={(v) => setPreterm(v === 'pre')} options={[{ v: 'term', l: 'Term (37-42 wk)' }, { v: 'pre', l: 'Preterm (30-36 wk)' }]} />
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <div className="mb-1 text-sm font-medium">{P.NEO_AGES[age]}, {preterm ? 'preterm' : 'term'}: value as a share of the adult mean</div>
        <svg viewBox="0 0 344 262" className="h-auto w-full" role="img" aria-label="Each factor's level at the chosen age as a proportion of the adult mean">
          <line x1={118} x2={118} y1={4} y2={248} stroke="currentColor" strokeOpacity={0.5} />
          <text x={118} y={258} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.7}>adult mean</text>
          <text x={300} y={258} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.7}>2x adult</text>
          {rows.map((r, k) => {
            const v = P.neoValue(r.key, age, preterm);
            if (!v) return null;
            const ratio = Math.min(2, v.ratio);
            const w = ((ratio - 0) / 2) * 182;
            const low = v.value < r.adultLo;
            const high = v.value > r.adultHi;
            return (
              <g key={r.key}>
                <text x={114} y={13 + k * 14.5} textAnchor="end" fontSize={9} fill="currentColor">{r.label}</text>
                <rect x={118} y={5 + k * 14.5} width={Math.max(2, w)} height={10} rx={3}
                  fill={low ? RED : high ? PURPLE : GREEN} fillOpacity={0.65} />
                <text x={122 + Math.max(2, w)} y={13 + k * 14.5} fontSize={8.5} fill="currentColor" opacity={0.85}>{r.key === 'fib' || r.key === 'pt' || r.key === 'aptt' || r.key === 'tt' ? `${v.value} ${r.unit}` : `${v.value}`}</text>
              </g>
            );
          })}
        </svg>
        <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: RED }} />below the adult range</span>
          <span><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: GREEN }} />inside it</span>
          <span><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: PURPLE }} />above it</span>
        </div>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[460px] text-sm">
          <thead><tr className="border-b text-left"><th className="py-1 pr-2 font-semibold">Test</th>{P.NEO_AGES.map((a) => <th key={a} className="py-1 pr-2 font-semibold">{a}</th>)}<th className="py-1 font-semibold">Adult</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b last:border-0">
                <td className="py-1 pr-2">{r.label} <span className="text-xs text-muted-foreground">{r.unit}</span></td>
                {(preterm ? r.preterm : r.term).map((v, i) => (
                  <td key={i} className={cn('py-1 pr-2 tabular-nums', i === age && 'font-semibold text-primary')}>{v}</td>
                ))}
                <td className="py-1 tabular-nums text-muted-foreground">{r.adult} ({r.adultLo}-{r.adultHi})</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3">
        <Verdict tone="info" title="How to read a neonatal coagulation screen">
          Vitamin K-dependent factors (II, VII, IX, X) and contact factors sit at roughly half the adult level at birth, so the aPTT is physiologically long: a term day 1 aPTT around 43 s and a preterm one around 54 s are normal. FVIII and VWF are normal or high from birth, so hemophilia A and type 3 VWD can be diagnosed on cord blood, while FIX, FXI and FXII deficiency can only be called against age-matched ranges. Antithrombin, protein C and protein S are low too, which is why neonatal thrombosis behaves differently and why a protein C of 0.35 U/mL at day 1 is not a deficiency.
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">These are the Andrew cohorts as tabulated by the BCSH guideline, measured on 1980s reagents. Absolute values differ by analyser and reagent, so each laboratory needs its own age-related ranges; mild FIX or FXI deficiency should be retested after 6 months.</p>
    </Frame>
  );
}

/* ───────────────────────── 9. VKDB and vitamin K prophylaxis */

function VkdbSim() {
  const [reg, setReg] = useState<P.VkRegimen>('im');
  const [wt, setWt] = useState(3200);
  const [chol, setChol] = useState(false);
  const [breast, setBreast] = useState(true);
  const opt = P.VK_OPTIONS.find((x) => x.id === reg) ?? P.VK_OPTIONS[0];
  const dose = P.vitKDose(wt);
  const maxRisk = Math.max(...P.VK_OPTIONS.map((x) => x.per100k));
  const extra = (chol ? 1 : 0) + (breast && reg !== 'im' ? 1 : 0);
  const tone: Tone = reg === 'none' ? 'stop' : reg === 'oralSingle' ? 'warn' : extra && reg !== 'im' ? 'warn' : 'ok';
  return (
    <Frame id="vkdb-sim" title="Vitamin K prophylaxis and VKDB risk" sub="Pick a regimen and a weight: get the AAP dose, the surveillance risk of late VKDB and the window each type presents in." src={['ph-aap-vitk-2022', 'ph-aap-news-2022', 'ph-cdc-vkdb', 'ph-araki-2020']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Birth weight" value={wt} min={500} max={4500} step={50} unit=" g" onChange={setWt} accent={AMBER} />
        <div className="grid gap-2">
          <Toggle label="Exclusively breastfed" on={breast} onChange={setBreast} hint="Human milk carries far less vitamin K than formula" />
          <Toggle label="Cholestasis or malabsorption" on={chol} onChange={setChol} hint="Blocks absorption of any oral dose" />
        </div>
      </div>
      <div className="mt-3 rounded-xl border bg-muted/40 p-3">
        <div className="text-sm font-semibold">{dose.label}</div>
        <div className="mt-1 text-lg font-bold">{dose.dose}</div>
        <div className="text-sm text-muted-foreground">{dose.route}</div>
      </div>
      <div className="mt-3">
        <Segmented label="Prophylaxis given" value={reg} onChange={setReg} options={P.VK_OPTIONS.map((x) => ({ v: x.id, l: x.label }))} />
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <div className="mb-1 text-sm font-medium">Late VKDB per 100,000 births, by regimen (national surveillance)</div>
        <svg viewBox="0 0 344 130" className="h-auto w-full" role="img" aria-label="Late vitamin K deficiency bleeding rate by prophylaxis regimen">
          {P.VK_OPTIONS.map((o, k) => {
            const w = (o.per100k / maxRisk) * 180;
            const sel = o.id === reg;
            return (
              <g key={o.id}>
                <text x={136} y={16 + k * 24} textAnchor="end" fontSize={9} fontWeight={sel ? 700 : 400} fill="currentColor">{o.label.length > 26 ? `${o.label.slice(0, 25)}…` : o.label}</text>
                <rect x={140} y={7 + k * 24} width={Math.max(2, w)} height={12} rx={3} fill={o.id === 'none' ? RED : o.id === 'im' ? GREEN : AMBER} fillOpacity={sel ? 0.9 : 0.4} />
                <text x={146 + Math.max(2, w)} y={17 + k * 24} fontSize={9} fill="currentColor" opacity={0.85}>{o.per100k === 0 ? '0 cases' : o.per100k}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={reg === 'none' ? 'No prophylaxis: 81 times the risk of VKDB' : `${opt.label}: about ${opt.per100k === 0 ? 'no' : opt.per100k + ' per 100,000'} late cases`}>
          {opt.detail}
          {chol && reg !== 'im' && ' Cholestasis blocks absorption, so an oral regimen cannot be relied on here at all: give the intramuscular dose.'}
          {chol && reg === 'im' && ' Cholestasis also depletes stores later, so watch for late VKDB even after an intramuscular dose.'}
          {breast && reg !== 'im' && ' Nearly every reported late case is an exclusively breastfed infant with no or oral-only prophylaxis.'}
        </Verdict>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[430px] text-sm">
          <thead><tr className="border-b text-left"><th className="py-1 pr-2 font-semibold">Type</th><th className="py-1 pr-2 font-semibold">When</th><th className="py-1 pr-2 font-semibold">Risk untreated</th><th className="py-1 font-semibold">Pattern</th></tr></thead>
          <tbody>
            {P.VKDB_TYPES.map((t) => (
              <tr key={t.id} className="border-b last:border-0 align-top">
                <td className="py-1 pr-2 font-medium">{t.label}</td>
                <td className="py-1 pr-2">{t.window}</td>
                <td className="py-1 pr-2">{t.risk}</td>
                <td className="py-1 text-muted-foreground">{t.bleed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Laboratory picture: long PT first (FVII is shortest-lived), then a long aPTT, with normal platelets and fibrinogen, correcting within hours of vitamin K. An INR at or above 4 with normal platelets and fibrinogen in a well infant is VKDB until proven otherwise.</p>
    </Frame>
  );
}

/* ───────────────────────── 10. Pregnancy changes */

function PregnancyChanges() {
  const [stage, setStage] = useState(3);
  const vte = P.PREG_VTE;
  const [vIdx, setVIdx] = useState(2);
  const maxOr = Math.max(...vte.map((v) => v.or));
  return (
    <Frame id="pregnancy-changes" title="Hemostasis in pregnancy" sub="What rises, what falls and what does not move, trimester by trimester, with the VTE risk window." src={['ph-szecsi-2010', 'ph-cui-2017', 'ph-kline-2005', 'ph-gutierrez-2018', 'ph-drury-2014', 'ph-pomp-2008', 'ph-heit-2005', 'ph-morton-2021']}>
      <Slider label="Stage" value={stage} min={0} max={3} step={1} onChange={setStage} hint={P.PREG_STAGES[stage]} accent={PURPLE} />
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead><tr className="border-b text-left"><th className="py-1 pr-2 font-semibold">Analyte</th>{P.PREG_STAGES.map((s) => <th key={s} className="py-1 pr-2 font-semibold">{s.replace(' trimester', '')}</th>)}</tr></thead>
          <tbody>
            {P.PREG_ROWS.map((r) => (
              <tr key={r.key} className="border-b last:border-0">
                <td className="py-1 pr-2">
                  <span className="font-medium">{r.label}</span> <span className="text-xs text-muted-foreground">{r.unit}</span>
                  <span className={cn('ml-1 text-xs font-bold', r.dir === 'up' ? 'text-rose-600 dark:text-rose-300' : r.dir === 'down' ? 'text-sky-600 dark:text-sky-300' : 'text-muted-foreground')}>{r.dir === 'up' ? '▲' : r.dir === 'down' ? '▼' : '='}</span>
                </td>
                {r.vals.map((v, i) => (
                  <td key={i} className={cn('py-1 pr-2 tabular-nums', i === stage && 'font-semibold text-primary')}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 rounded-xl bg-muted/50 p-3 text-sm" aria-live="polite">
        <span className="font-semibold">{P.PREG_STAGES[stage]}: </span>
        {stage === 0 && 'Baseline intervals. Everything below is measured against these, which is why a result read against non-pregnant ranges misleads in both directions.'}
        {stage === 1 && 'Fibrinogen and FVIII are already climbing and free protein S is already falling; VTE risk is raised from the first weeks (odds ratio 4.6).'}
        {stage === 2 && 'D-dimer has left the usual cut-off behind in most women; a negative D-dimer still helps, a positive one does not.'}
        {stage === 3 && 'Peak procoagulant state: fibrinogen up to about 6 g/L, FVIII and VWF up to twice baseline, D-dimer above the cut-off in 99-100% of healthy women, and the highest antepartum VTE risk (odds ratio 8.8).'}
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <div className="mb-1 text-sm font-medium">Odds ratio for VTE against non-pregnant women (MEGA case-control)</div>
        <svg viewBox="0 0 344 130" className="h-auto w-full" role="img" aria-label="Venous thromboembolism odds ratio by stage of pregnancy and postpartum">
          {vte.map((v, k) => {
            const w = (Math.log10(v.or) / Math.log10(maxOr)) * 180;
            const sel = k === vIdx;
            return (
              <g key={v.stage} onClick={() => setVIdx(k)}>
                <text x={140} y={17 + k * 24} textAnchor="end" fontSize={9} fontWeight={sel ? 700 : 400} fill="currentColor">{v.stage}</text>
                <rect x={144} y={8 + k * 24} width={Math.max(3, w)} height={12} rx={3} fill={v.or > 20 ? RED : v.or > 6 ? AMBER : BLUE} fillOpacity={sel ? 0.9 : 0.45} />
                <text x={150 + Math.max(3, w)} y={18 + k * 24} fontSize={9} fill="currentColor" opacity={0.85}>{v.or}x</text>
              </g>
            );
          })}
          <text x={6} y={126} fontSize={9} fill="currentColor" opacity={0.65}>Log scale. Tap a bar for the detail.</text>
        </svg>
        <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Stage of pregnancy">
          {vte.map((v, k) => (
            <button key={v.stage} type="button" onClick={() => setVIdx(k)} aria-pressed={k === vIdx}
              className={cn('rounded-full border px-2.5 py-1 text-xs font-medium transition hover:border-primary', k === vIdx && 'border-primary bg-primary/10')}>{v.stage}</button>
          ))}
        </div>
      </div>
      <div className="mt-2">
        <Verdict tone={vte[vIdx].or > 20 ? 'stop' : vte[vIdx].or > 6 ? 'warn' : 'info'} title={`${vte[vIdx].stage}: odds ratio ${vte[vIdx].or}`}>{vte[vIdx].detail}</Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Testing traps: free protein S falls physiologically, so protein S deficiency cannot be diagnosed in pregnancy or on estrogen; APC resistance by clotting assay is unreliable; antithrombin and protein C stay interpretable. Thrombophilia testing belongs after delivery and off anticoagulation.</p>
    </Frame>
  );
}

/* ───────────────────────── registry */

export const TOOLS_PHYSIO: Record<string, () => ReactElement> = {
  'cell-model': () => <CellModel />,
  'cascade-sim': () => <CascadeSim />,
  'factor-atlas': () => <FactorAtlas />,
  'thrombin-gen': () => <ThrombinGen />,
  'brakes-sim': () => <BrakesSim />,
  'fibrinolysis-walker': () => <FibrinolysisWalker />,
  'clot-lysis-curve': () => <ClotLysisCurve />,
  'neonatal-ranges': () => <NeonatalRanges />,
  'vkdb-sim': () => <VkdbSim />,
  'pregnancy-changes': () => <PregnancyChanges />,
};
