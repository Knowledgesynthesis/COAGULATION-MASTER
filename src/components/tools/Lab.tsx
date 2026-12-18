/* eslint-disable react-refresh/only-export-components */
import { useMemo, useRef, useState, type ReactElement } from 'react';
import { Eye, Plus, RotateCcw } from 'lucide-react';
import { Frame, Stat } from './Frame';
import { Order } from './Kit';
import { Slider, Toggle, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Button } from '@/components/ui/Button';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as L from '@/lib/clinical/lab';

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

/* ───────────────────────── 1. Screening pattern interpreter */

type PatPreset = 'hemA' | 'laChild' | 'vka' | 'dic' | 'heparin' | 'vwd';
const PAT_PRESETS: Record<PatPreset, { l: string; p: L.PatternIn }> = {
  hemA: { l: 'Boy, hemarthrosis', p: { pt: 'n', aptt: 'up', tt: 'n', fib: 'n', plt: 'n', bleed: true } },
  laChild: { l: 'Child before tonsillectomy', p: { pt: 'n', aptt: 'up', tt: 'n', fib: 'n', plt: 'n', bleed: false } },
  vka: { l: 'Warfarin or vitamin K deficiency', p: { pt: 'up', aptt: 'up', tt: 'n', fib: 'n', plt: 'n', bleed: true } },
  dic: { l: 'Septic shock', p: { pt: 'up', aptt: 'up', tt: 'up', fib: 'low', plt: 'low', bleed: true } },
  heparin: { l: 'Line sample, long TT', p: { pt: 'n', aptt: 'up', tt: 'up', fib: 'n', plt: 'n', bleed: false } },
  vwd: { l: 'Heavy periods, normal screen', p: { pt: 'n', aptt: 'n', tt: 'n', fib: 'n', plt: 'n', bleed: true } },
};

function Cascade({ p }: { p: L.PatternIn }) {
  const ptL = p.pt === 'up';
  const apL = p.aptt === 'up';
  const ttL = p.tt === 'up' || p.fib === 'low';
  const box = (x: number, y: number, w: number, label: string, sub: string, lit: boolean) => (
    <g>
      <rect x={x} y={y} width={w} height={34} rx={8} fill={lit ? 'hsl(0 70% 50% / .18)' : 'hsl(205 60% 50% / .08)'} stroke={lit ? RED : 'currentColor'} strokeOpacity={lit ? 1 : 0.3} />
      <text x={x + w / 2} y={y + 14} textAnchor="middle" fontSize={11} fontWeight={600} fill="currentColor">{label}</text>
      <text x={x + w / 2} y={y + 27} textAnchor="middle" fontSize={9.5} fill="currentColor" opacity={0.75}>{sub}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 340 150" className="h-auto w-full" role="img" aria-label="Which part of the coagulation cascade each screen tests, with abnormal tests highlighted">
      {box(8, 8, 150, 'Intrinsic (aPTT)', 'XII, PK, HMWK, XI, IX, VIII', apL)}
      {box(182, 8, 150, 'Extrinsic (PT)', 'Tissue factor, VII', ptL)}
      {box(95, 60, 150, 'Common (PT + aPTT)', 'X, V, II', ptL && apL)}
      {box(95, 110, 150, 'Fibrinogen to fibrin (TT)', 'Fibrinogen; heparin, DTI', ttL)}
      <g stroke="currentColor" strokeOpacity={0.4}>
        <line x1={83} y1={42} x2={140} y2={60} />
        <line x1={257} y1={42} x2={200} y2={60} />
        <line x1={170} y1={94} x2={170} y2={110} />
      </g>
    </svg>
  );
}

function PatternInterpreter() {
  const [p, setP] = useState<L.PatternIn>(PAT_PRESETS.laChild.p);
  const [preset, setPreset] = useState<PatPreset | undefined>('laChild');
  const dx = useMemo(() => L.interpretPattern(p), [p]);
  const set = (k: Partial<L.PatternIn>) => { setP({ ...p, ...k }); setPreset(undefined); };
  const lvl = [{ v: 'n' as const, l: 'Normal' }, { v: 'up' as const, l: 'Long' }];
  return (
    <Frame id="pattern-interpreter" title="Screening pattern interpreter" sub="Set which tests are abnormal and whether the patient bleeds; get a ranked differential with the reason and the next test." src={['lb-winter-2017', 'lb-bcsh-fib-2003', 'lb-li-2016', 'lb-volod-2022']}>
      <Chips label="Preset" active={preset} items={Object.entries(PAT_PRESETS).map(([v, x]) => ({ v: v as PatPreset, l: x.l }))} onPick={(v) => { setP(PAT_PRESETS[v].p); setPreset(v); }} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Segmented label="PT" value={p.pt} onChange={(v) => set({ pt: v })} options={lvl} />
        <Segmented label="aPTT" value={p.aptt} onChange={(v) => set({ aptt: v })} options={lvl} />
        <Segmented label="Thrombin time" value={p.tt} onChange={(v) => set({ tt: v })} options={lvl} />
        <Segmented label="Fibrinogen (Clauss)" value={p.fib} onChange={(v) => set({ fib: v })} options={[{ v: 'n', l: 'Normal' }, { v: 'low', l: 'Low' }]} />
        <Segmented label="Platelets" value={p.plt} onChange={(v) => set({ plt: v })} options={[{ v: 'n', l: 'Normal' }, { v: 'low', l: 'Low' }]} />
        <Segmented label="Bleeding history" value={p.bleed ? 'y' : 'n'} onChange={(v) => set({ bleed: v === 'y' })} options={[{ v: 'n', l: 'No' }, { v: 'y', l: 'Yes' }]} />
      </div>
      <div className="mt-3 rounded-xl border p-2"><Cascade p={p} /></div>
      <ol className="mt-3 space-y-2" aria-live="polite">
        {dx.map((d, k) => (
          <li key={d.name} className={cn('rounded-xl border p-3', k === 0 && 'border-primary bg-primary/5')}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold">{k + 1}. {d.name}</span>
              <span className="h-1.5 w-24 overflow-hidden rounded-full bg-muted" aria-hidden><span className="block h-full bg-primary" style={{ width: `${d.score * 10}%` }} /></span>
            </div>
            <div className="mt-1 text-sm"><span className="text-muted-foreground">Why: </span>{d.why}</div>
            <div className="mt-0.5 text-sm"><span className="text-muted-foreground">Next: </span>{d.next}</div>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-muted-foreground">A normal PT or aPTT does not exclude a DOAC; only a normal TT excludes dabigatran. Reference ranges are reagent- and laboratory-specific.</p>
    </Frame>
  );
}

/* ───────────────────────── 2. INR calculator */

function InrCalc() {
  const [pt, setPt] = useState(26);
  const [mnpt, setMnpt] = useState(12.5);
  const [isi, setIsi] = useState(1.3);
  const [ctx, setCtx] = useState<'vka' | 'liver' | 'doac'>('vka');
  const r = L.ptRatio(pt, mnpt);
  const v = L.inr(pt, mnpt, isi);
  const isis = [0.9, 1.3, 1.7];
  const curves = isis.map((s) => ({ s, pts: Array.from({ length: 41 }, (_, i) => { const x = 10 + i; return [x, Math.min(8, L.inr(x, mnpt, s))] as [number, number]; }) }));
  const inRange = v >= 1.5 && v <= 4.5;
  const tone: Tone = ctx === 'vka' ? (inRange ? 'ok' : 'warn') : 'stop';
  return (
    <Frame id="inr-calc" title="INR calculator" sub="INR = (PT / MNPT)^ISI. See how the same PT gives different INRs with different thromboplastins." src={['lb-who-inr-2013', 'lb-tripodi-2007', 'lb-volod-2022']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="Patient PT" value={pt} min={9} max={50} step={0.1} unit=" s" onChange={setPt} />
        <Slider label="MNPT (local)" value={mnpt} min={9} max={16} step={0.1} unit=" s" onChange={setMnpt} hint="Geometric mean of >=20 healthy adults" />
        <Slider label="ISI of reagent" value={isi} min={0.9} max={2.0} step={0.05} onChange={setIsi} hint="WHO accepts manual ISI 0.9-1.7" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="PT ratio" value={f2(r)} />
        <Stat label="INR" value={f2(v)} tone={BLUE} />
        <Stat label="Ratio x ISI (wrong)" value={f2(r * isi)} />
      </div>
      {isi > 1.7 && <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">ISI above 1.7: outside the range WHO accepts for manual methods; the reagent is too insensitive.</p>}
      <div className="mt-3">
        <Segmented label="Who is the patient?" value={ctx} onChange={setCtx} options={[{ v: 'vka', l: 'On warfarin (VKA)' }, { v: 'liver', l: 'Cirrhosis' }, { v: 'doac', l: 'On a DOAC' }]} />
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={ctx === 'vka' ? (inRange ? 'Valid: inside the ISI calibration range (INR 1.5-4.5)' : 'Outside the calibrated INR range 1.5-4.5: less accurate') : ctx === 'liver' ? 'The INR is not standardised for liver disease' : 'The INR is not a measure of DOAC effect'}>
          {ctx === 'vka' && 'The ISI is assigned with plasmas from stable patients on vitamin K antagonists, so the INR makes results comparable across laboratories for VKA therapy.'}
          {ctx === 'liver' && 'In cirrhosis, INRs from different thromboplastins differ significantly; an ISI calibrated with cirrhotic plasmas (ISI-liver) removes the difference. The VKA-calibrated INR also says little about bleeding risk.'}
          {ctx === 'doac' && 'PT responsiveness to rivaroxaban and apixaban varies by reagent, and a normal PT does not exclude a DOAC. Measure the drug with a calibrated anti-Xa (or diluted TT/ecarin for dabigatran).'}
        </Verdict>
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <Plot x={[10, 50]} y={[0, 8]} xTicks={[10, 20, 30, 40, 50]} yTicks={[0, 2, 4, 6, 8]} xLabel="PT (s)" yLabel="INR" title="INR against PT for three ISI values">
          {(sx, sy) => (
            <g>
              <rect x={sx(10)} y={sy(4.5)} width={sx(50) - sx(10)} height={sy(1.5) - sy(4.5)} fill="hsl(150 60% 45% / .1)" />
              {curves.map((c, k) => <path key={c.s} d={pathOf(c.pts, sx, sy)} fill="none" stroke={[GREEN, BLUE, AMBER][k]} strokeWidth={2} />)}
              {curves.map((c, k) => <text key={`t${c.s}`} x={sx(47)} y={sy(Math.min(7.6, L.inr(47, mnpt, c.s))) - 4} fontSize={10} fill={[GREEN, BLUE, AMBER][k]} textAnchor="end">ISI {c.s}</text>)}
              {Number.isFinite(v) && v <= 8 && <circle cx={sx(pt)} cy={sy(v)} r={5} fill={RED} />}
            </g>
          )}
        </Plot>
        <p className="mt-1 text-xs text-muted-foreground">Shaded band: INR 1.5-4.5, the range the ISI calibration covers. A higher ISI makes the INR rise faster for the same PT; lower ISIs are preferred.</p>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 3. Clot waveform */

const WAVES: { v: L.Wave; l: string }[] = [
  { v: 'normal', l: 'Normal' }, { v: 'deficiency', l: 'Factor deficiency' }, { v: 'biphasic', l: 'Biphasic (sepsis/DIC)' }, { v: 'lipemic', l: 'Lipemic' }, { v: 'heparin', l: 'Heparin' },
];
function ClotWaveform() {
  const [w, setW] = useState<L.Wave>('biphasic');
  const [ref, setRef] = useState(true);
  const d = useMemo(() => L.clotWave(w), [w]);
  const n = useMemo(() => L.clotWave('normal'), []);
  const vmax = Math.max(1, ...d.vel.map((p) => p[1]), ...n.vel.map((p) => p[1]));
  return (
    <Frame id="clot-waveform" title="aPTT clot waveform" sub="Optical analysers record light transmittance while the clot forms. The shape, not only the clotting time, carries information." src={['lb-downey-1998', 'lb-toh-2002', 'lb-magnette-2016']}>
      <Chips label="Waveform" active={w} items={WAVES} onPick={setW} />
      <div className="mt-2 max-w-xs"><Toggle label="Show normal curve" on={ref} onChange={setRef} /></div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border p-2">
          <Plot x={[0, 120]} y={[0, 100]} xTicks={[0, 30, 60, 90, 120]} yTicks={[0, 25, 50, 75, 100]} xLabel="Time after calcium (s)" yLabel="Transmittance (%)" title="Transmittance against time">
            {(sx, sy) => (
              <g>
                {ref && w !== 'normal' && <path d={pathOf(n.pts, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" strokeWidth={1.5} />}
                <path d={pathOf(d.pts, sx, sy)} fill="none" stroke={w === 'biphasic' ? RED : BLUE} strokeWidth={2.2} />
                <line x1={sx(d.ct)} x2={sx(d.ct)} y1={sy(0)} y2={sy(100)} stroke={AMBER} strokeDasharray="3 3" />
                <text x={sx(d.ct) + 3} y={sy(6)} fontSize={10} fill={AMBER}>clot time</text>
                {w === 'biphasic' && <text x={sx(4)} y={sy(70)} fontSize={10} fill={RED}>early fall before the clot</text>}
              </g>
            )}
          </Plot>
        </div>
        <div className="min-w-0 rounded-xl border p-2">
          <Plot x={[0, 120]} y={[0, vmax * 1.1]} xTicks={[0, 30, 60, 90, 120]} yTicks={[0, Number((vmax / 2).toFixed(1)), Number(vmax.toFixed(1))]} xLabel="Time (s)" yLabel="Velocity (%/s)" title="First derivative of the transmittance curve">
            {(sx, sy) => (
              <g>
                {ref && w !== 'normal' && <path d={pathOf(n.vel, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" />}
                <path d={pathOf(d.vel, sx, sy)} fill="none" stroke={w === 'biphasic' ? RED : BLUE} strokeWidth={2} />
              </g>
            )}
          </Plot>
        </div>
      </div>
      <div className="mt-3">
        <Verdict tone={w === 'biphasic' ? 'stop' : w === 'lipemic' ? 'warn' : 'info'} title={WAVES.find((x) => x.v === w)?.l ?? ''}>
          {d.note}
          {w === 'biphasic' && ' In a prospective study of 747 patients, the biphasic waveform had 97.6% sensitivity and 98% specificity for DIC, and in ICU patients it preceded the DIC diagnosis by about 18 h in 56%.'}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Curves are a teaching model of the published shapes, not analyser output.</p>
    </Frame>
  );
}

/* ───────────────────────── 4. D-dimer units and age-adjusted cut-off */

function DdimerUnits() {
  const [val, setVal] = useState(0.62);
  const [mass, setMass] = useState<L.MassUnit>('mg/L');
  const [unit, setUnit] = useState<L.DdUnit>('FEU');
  const [age, setAge] = useState(81);
  const [prob, setProb] = useState<'non' | 'high'>('non');
  const ugl = Math.max(0, Number.isFinite(val) ? val : 0) * L.MASS_TO_UGL[mass];
  const feu = L.toFeu(ugl, unit);
  const ddu = L.toDdu(ugl, unit);
  const cut = L.ddimerCutoff(age);
  const below = feu < cut;
  const ages = Array.from({ length: 81 }, (_, i) => [20 + i, L.ddimerCutoff(20 + i)] as [number, number]);
  const yMax = Math.max(1200, Math.min(4000, feu * 1.2));
  return (
    <Frame id="ddimer-units" title="D-dimer units and the age-adjusted cut-off" sub="Convert the mass unit, then FEU and DDU (FEU is about 2 x DDU), then compare with age x 10 ug/L FEU from 50 years." src={['lb-favaloro-ddimer-2020', 'lb-adjust-pe']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Reported value</span>
          <input type="number" inputMode="decimal" min={0} step="any" value={val} onChange={(e) => { const x = Number(e.target.value); setVal(Number.isFinite(x) && x >= 0 ? Math.min(x, 100000) : 0); }}
            className="mt-1 w-full rounded-lg border bg-background px-2 py-1.5 tabular-nums" aria-label="Reported D-dimer value" />
        </label>
        <Segmented label="Mass unit" value={mass} onChange={setMass} options={(Object.keys(L.MASS_TO_UGL) as L.MassUnit[]).map((m) => ({ v: m, l: m }))} />
        <Segmented label="Unit system" value={unit} onChange={setUnit} options={[{ v: 'FEU', l: 'FEU' }, { v: 'DDU', l: 'DDU' }]} />
        <Segmented label="Clinical probability of PE" value={prob} onChange={setProb} options={[{ v: 'non', l: 'Non-high / unlikely' }, { v: 'high', l: 'High / likely' }]} />
        <Slider label="Age" value={age} min={18} max={100} unit=" y" onChange={setAge} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="ug/L FEU" value={f0(feu)} tone={BLUE} />
        <Stat label="ug/L DDU" value={f0(ddu)} />
        <Stat label="mg/L FEU" value={f2(feu / 1000)} />
        <Stat label="Cut-off (ug/L FEU)" value={f0(cut)} />
      </div>
      <div className="mt-3">
        {prob === 'high' ? (
          <Verdict tone="stop" title="High probability: go to imaging">D-dimer is not used to rule out PE at high clinical probability; the age-adjusted cut-off was validated only with non-high probability.</Verdict>
        ) : below ? (
          <Verdict tone="ok" title={`Below the ${age >= 50 ? 'age-adjusted' : 'standard'} cut-off: PE excluded without imaging`}>
            {f0(feu)} ug/L FEU is below {cut} ug/L FEU. {age >= 50 && feu >= 500 ? 'With the fixed 500 cut-off this patient would have needed imaging; in ADJUST-PE the 3-month failure rate in this band was 0.3% (1/331).' : ''}
          </Verdict>
        ) : (
          <Verdict tone="warn" title="At or above the cut-off: image">{f0(feu)} ug/L FEU is at or above {cut} ug/L FEU. Proceed to CT pulmonary angiography (or compression ultrasound for DVT).</Verdict>
        )}
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <Plot x={[20, 100]} y={[0, yMax]} xTicks={[20, 40, 50, 60, 80, 100]} yTicks={[0, 500, 1000, Math.round(yMax)]} xLabel="Age (years)" yLabel="ug/L FEU" title="Age-adjusted D-dimer cut-off with the patient's value">
          {(sx, sy) => (
            <g>
              <path d={pathOf(ages, sx, sy)} fill="none" stroke={GREEN} strokeWidth={2} />
              <line x1={sx(20)} x2={sx(100)} y1={sy(500)} y2={sy(500)} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="4 3" />
              <text x={sx(22)} y={sy(500) - 4} fontSize={10} fill="currentColor" opacity={0.7}>fixed 500</text>
              <circle cx={sx(Math.min(100, Math.max(20, age)))} cy={sy(Math.min(yMax, feu))} r={5} fill={below ? GREEN : RED} />
            </g>
          )}
        </Plot>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">FEU and DDU assays are not fully interchangeable; the 2-fold factor is approximate. Use your own assay's unit and validated cut-off.</p>
    </Frame>
  );
}

/* ───────────────────────── 5. Specimen lab */

type SpecPreset = 'good' | 'under' | 'neonate' | 'line' | 'fridge';
const SPEC_BASE: L.SpecIn = { fill: 100, hct: 42, winged: false, discard: true, line: 'vein', hemolysis: 'none', hours: 1, temp: 'room', clot: false, test: 'aptt' };
const SPEC_PRESETS: Record<SpecPreset, { l: string; s: L.SpecIn }> = {
  good: { l: 'Clean draw', s: SPEC_BASE },
  under: { l: 'Butterfly, no discard, 80% fill', s: { ...SPEC_BASE, fill: 92, winged: true, discard: false } },
  neonate: { l: 'Polycythemic newborn', s: { ...SPEC_BASE, hct: 68 } },
  line: { l: 'Heparin line, no discard', s: { ...SPEC_BASE, line: 'line-none' } },
  fridge: { l: 'Fridge overnight, FVIII', s: { ...SPEC_BASE, temp: 'fridge', hours: 16, test: 'fviii' } },
};

function SpecimenLab() {
  const [s, setS] = useState<L.SpecIn>(SPEC_PRESETS.under.s);
  const [preset, setPreset] = useState<SpecPreset | undefined>('under');
  const [vol, setVol] = useState(2.7);
  const set = (k: Partial<L.SpecIn>) => { setS({ ...s, ...k }); setPreset(undefined); };
  const o = L.specimenCheck(s);
  const fillW = Math.min(100, o.effFill);
  const ml = L.citrateVolume(s.hct, vol);
  return (
    <Frame id="specimen-lab" title="Specimen lab: accept or reject?" sub="Change how the tube was drawn and handled; see the effect on a normal patient's PT and aPTT and the laboratory's decision." src={['lb-magnette-2016', 'lb-labcorp', 'lb-clsi-h21']}>
      <Chips label="Preset" active={preset} items={Object.entries(SPEC_PRESETS).map(([v, x]) => ({ v: v as SpecPreset, l: x.l }))} onPick={(v) => { setS(SPEC_PRESETS[v].s); setPreset(v); }} />
      <div className="mt-3 grid gap-4 md:grid-cols-[1fr_120px]">
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <Slider label="Fill (% of nominal)" value={s.fill} min={50} max={110} unit="%" onChange={(v) => set({ fill: v })} hint="Minimum 90%" />
          <Slider label="Hematocrit" value={s.hct} min={20} max={75} unit="%" onChange={(v) => set({ hct: v })} hint="Adjust citrate above 55%" />
          <Toggle label="Winged (butterfly) set" on={s.winged} onChange={(v) => set({ winged: v })} />
          <Toggle label="Discard tube drawn first" on={s.discard} onChange={(v) => set({ discard: v })} />
          <Segmented label="Source" value={s.line} onChange={(v) => set({ line: v })} options={[{ v: 'vein', l: 'Venipuncture' }, { v: 'line-discard', l: 'Line + discard' }, { v: 'line-none', l: 'Heparin line, no discard' }]} />
          <Segmented label="Hemolysis" value={s.hemolysis} onChange={(v) => set({ hemolysis: v })} options={[{ v: 'none', l: 'None' }, { v: 'mild', l: 'Mild' }, { v: 'gross', l: 'Gross' }]} />
          <Segmented label="Test ordered" value={s.test} onChange={(v) => set({ test: v })} options={[{ v: 'pt', l: 'PT' }, { v: 'aptt', l: 'aPTT' }, { v: 'ufh', l: 'UFH aPTT' }, { v: 'fviii', l: 'FVIII' }]} />
          <Slider label="Time to processing" value={s.hours} min={0} max={30} step={0.5} unit=" h" onChange={(v) => set({ hours: v })} hint={`Limit for this test: ${L.STABILITY_H[s.test]} h`} />
          <Segmented label="Storage" value={s.temp} onChange={(v) => set({ temp: v })} options={[{ v: 'room', l: 'Room temperature' }, { v: 'fridge', l: 'Refrigerated' }]} />
          <Toggle label="Visible clot in tube" on={s.clot} onChange={(v) => set({ clot: v })} />
        </div>
        <svg viewBox="0 0 120 260" className="mx-auto h-auto w-28 md:w-full" role="img" aria-label={`Tube filled to ${Math.round(o.effFill)} percent`}>
          <rect x={35} y={20} width={50} height={210} rx={20} fill="none" stroke="currentColor" strokeOpacity={0.6} strokeWidth={2} />
          <rect x={30} y={8} width={60} height={18} rx={4} fill="hsl(200 80% 60%)" />
          <rect x={37} y={228 - 2 * fillW} width={46} height={2 * fillW} fill={s.hct > 55 ? 'hsl(0 70% 35% / .8)' : 'hsl(0 70% 45% / .65)'} />
          <line x1={30} x2={90} y1={228 - 180} y2={228 - 180} stroke={GREEN} strokeDasharray="4 3" />
          <text x={92} y={228 - 177} fontSize={9} fill={GREEN}>90%</text>
          <text x={60} y={250} fontSize={11} textAnchor="middle" fill="currentColor">{Math.round(o.effFill)}% full</text>
        </svg>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Citrate:plasma vs ideal" value={`${f2(o.ratio)}x`} tone={o.ratio > 1.1 ? RED : undefined} />
        <Stat label="PT (normal 12.5 s)" value={`${f1(o.pt)} s`} />
        <Stat label="aPTT (normal 30 s)" value={`${f1(o.aptt)} s`} tone={o.aptt > 36 ? RED : undefined} />
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={o.reject ? 'stop' : o.reasons.some((r) => r.tone === 'warn') ? 'warn' : 'ok'} title={o.reject ? 'Reject and redraw' : 'Accept'}>
          <ul className="list-disc space-y-1 pl-4">{o.reasons.map((r) => <li key={r.text}>{r.text}</li>)}</ul>
        </Verdict>
      </div>
      <div className="mt-4 rounded-xl border p-3">
        <div className="font-medium">Citrate for a high hematocrit (CLSI H21)</div>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <Slider label="Blood volume to draw" value={vol} min={1} max={4.5} step={0.1} unit=" mL" onChange={setVol} />
          <Stat label={`Citrate for Hct ${s.hct}%`} value={`${ml.toFixed(2)} mL`} tone={BLUE} />
        </div>
        <p className="mt-2 text-sm">C = 1.85 x 10^-3 x (100 - {s.hct}) x {vol.toFixed(1)} = <b>{ml.toFixed(2)} mL</b>. {s.hct > 55 ? 'Hct above 55%: ask the laboratory for a tube with this volume.' : 'Hct 55% or less: use the standard tube.'}</p>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">The PT and aPTT values are a teaching model of a normal patient's sample; directions follow the cited sources, sizes are illustrative.</p>
    </Frame>
  );
}

/* ───────────────────────── 6. Order of draw */

function OrderOfDraw() {
  return (
    <Order id="order-of-draw" title="Order of draw (CLSI)" sub="Tap the tubes in the order CLSI recommends." src={['lb-clsi-order', 'lb-clsi-pre02']}
      steps={[
        { label: 'Blood culture', detail: 'Sterile first. If no culture and a winged set is used, draw a discard tube before citrate.' },
        { label: 'Sodium citrate (light blue)', detail: 'Coagulation. Only culture, glass non-additive serum or plastic serum without activator may precede it.' },
        { label: 'Serum, with or without activator or gel', detail: 'Clot activator carried into citrate would shorten clotting times, so serum tubes follow citrate.' },
        { label: 'Heparin (green)', detail: 'Heparin carried into citrate would prolong the aPTT and TT.' },
        { label: 'EDTA (lavender)', detail: 'EDTA chelates calcium and contaminates any tube drawn after it.' },
        { label: 'Fluoride/oxalate (grey)', detail: 'Glycolytic inhibitor, last.' },
      ]} />
  );
}

/* ───────────────────────── 7. Westgard QC */

type ErrMode = 'none' | 'shift' | 'trend' | 'random';
function WestgardQc() {
  const rng = useRef(L.makeRng(7));
  const drift = useRef(0);
  const seed = () => Array.from({ length: 12 }, () => [rng.current() * 0.9, rng.current() * 0.9] as [number, number]);
  const [runs, setRuns] = useState<[number, number][]>(() => seed());
  const [mode, setMode] = useState<ErrMode>('none');
  const add = (n: number) => {
    const next = [...runs];
    for (let i = 0; i < n; i++) {
      let a = rng.current() * 0.9;
      let b = rng.current() * 0.9;
      if (mode === 'shift') { a += 1.8; b += 1.8; }
      if (mode === 'trend') { drift.current += 0.3; a += drift.current; b += drift.current; }
      if (mode === 'random') { a *= 2.8; b *= 2.8; }
      next.push([Math.max(-5, Math.min(5, a)), Math.max(-5, Math.min(5, b))]);
    }
    setRuns(next.slice(-30));
  };
  const reset = () => { rng.current = L.makeRng(7); drift.current = 0; setMode('none'); setRuns(seed()); };
  const flags = runs.map((_, i) => L.westgard(runs.slice(0, i + 1)));
  const last = flags[flags.length - 1] ?? [];
  const rejects = last.filter((r) => L.RULE_INFO[r].reject);
  const n = runs.length;
  return (
    <Frame id="westgard-qc" title="Levey-Jennings chart with Westgard rules" sub="Two control levels per run, plotted as SD from the target mean. Inject an error and add runs until a rule fires." src={['lb-westgard-multirule', 'lb-westgard-faq']}>
      <Segmented label="Error to inject in new runs" value={mode} onChange={(v) => { if (v !== 'trend') drift.current = 0; setMode(v); }} options={[{ v: 'none', l: 'None' }, { v: 'shift', l: 'Shift (+1.8 SD)' }, { v: 'trend', l: 'Trend' }, { v: 'random', l: 'Random (imprecision)' }]} />
      <div className="mt-2 flex flex-wrap gap-2">
        <Button onClick={() => add(1)}><Plus className="h-4 w-4" /> Add run</Button>
        <Button variant="outline" onClick={() => add(5)}><Plus className="h-4 w-4" /> Add 5 runs</Button>
        <Button variant="outline" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <Plot x={[0.5, Math.max(12, n) + 0.5]} y={[-4, 4]} yTicks={[-3, -2, -1, 0, 1, 2, 3]} xTicks={[1, Math.max(12, n)]} xLabel="Run" yLabel="SD from mean" title="Levey-Jennings chart of two control levels">
          {(sx, sy) => (
            <g>
              {[2, -2].map((z) => <line key={z} x1={sx(0.5)} x2={sx(Math.max(12, n) + 0.5)} y1={sy(z)} y2={sy(z)} stroke={AMBER} strokeDasharray="4 3" />)}
              {[3, -3].map((z) => <line key={z} x1={sx(0.5)} x2={sx(Math.max(12, n) + 0.5)} y1={sy(z)} y2={sy(z)} stroke={RED} strokeDasharray="4 3" />)}
              <path d={pathOf(runs.map((r, i) => [i + 1, Math.max(-4, Math.min(4, r[0]))]), sx, sy)} fill="none" stroke={BLUE} strokeWidth={1.5} />
              <path d={pathOf(runs.map((r, i) => [i + 1, Math.max(-4, Math.min(4, r[1]))]), sx, sy)} fill="none" stroke={GREEN} strokeWidth={1.5} />
              {runs.map((r, i) => {
                const rej = flags[i].some((f) => L.RULE_INFO[f].reject);
                return (
                  <g key={i}>
                    <circle cx={sx(i + 1)} cy={sy(Math.max(-4, Math.min(4, r[0])))} r={3} fill={BLUE} />
                    <rect x={sx(i + 1) - 3} y={sy(Math.max(-4, Math.min(4, r[1]))) - 3} width={6} height={6} fill={GREEN} />
                    {rej && <text x={sx(i + 1)} y={sy(3.7)} fontSize={11} textAnchor="middle" fill={RED} fontWeight={700}>!</text>}
                  </g>
                );
              })}
            </g>
          )}
        </Plot>
        <p className="mt-1 text-xs text-muted-foreground"><span style={{ color: BLUE }}>Circles: level 1</span> · <span style={{ color: GREEN }}>Squares: level 2</span> · amber 2 SD, red 3 SD · ! = rejection rule fired on that run</p>
      </div>
      <div className="mt-3" aria-live="polite">
        {last.length === 0 ? (
          <Verdict tone="ok" title="Latest run: in control">No rule violated. Release patient results.</Verdict>
        ) : (
          <Verdict tone={rejects.length ? 'stop' : 'warn'} title={rejects.length ? `Latest run: reject (${rejects.join(', ')})` : 'Latest run: 1-2s warning only'}>
            <ul className="list-disc space-y-1 pl-4">{last.map((r) => <li key={r}><b>{r}</b>: {L.RULE_INFO[r].text}</li>)}</ul>
            {rejects.length > 0 && <div className="mt-1">Hold patient results, find the cause ({rejects.some((r) => L.RULE_INFO[r].error === 'systematic') ? 'reagent lot, calibration, temperature' : 'bubble, clot, pipetting, sample mix-up'}), fix it, rerun controls and review results since the last good run.</div>}
          </Verdict>
        )}
      </div>
    </Frame>
  );
}

/* ───────────────────────── 8. Mixing study simulator */

const MIX_CAUSES: { v: L.MixCause; l: string }[] = [
  { v: 'viii', l: 'FVIII deficiency' }, { v: 'ix', l: 'FIX deficiency' }, { v: 'xii', l: 'FXII deficiency' }, { v: 'la', l: 'Lupus anticoagulant' },
  { v: 'inhibitor', l: 'Acquired FVIII inhibitor' }, { v: 'heparin', l: 'Heparin' }, { v: 'doac', l: 'DOAC' },
];
type Guess = 'both' | 'neither' | 'late';
const GUESS: { v: Guess; l: string }[] = [{ v: 'both', l: 'Corrects, stays corrected' }, { v: 'neither', l: 'Does not correct' }, { v: 'late', l: 'Corrects, then prolongs on incubation' }];

function MixingSim() {
  const [cause, setCause] = useState<L.MixCause>('inhibitor');
  const [str, setStr] = useState(0.5);
  const [cut, setCut] = useState(15);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [shown, setShown] = useState(false);
  const m = L.mixingModel(cause, str);
  const icaI = L.ica(m.immediate, m.npp, m.base);
  const icaN = L.ica(m.incubated, m.npp + 1, m.base);
  const pc = L.pctCorrection(m.base, m.immediate, m.npp);
  const corrI = icaI <= cut;
  const corrN = icaN <= cut;
  const truth: Guess = corrI && corrN ? 'both' : corrI && !corrN ? 'late' : 'neither';
  const bars = [
    { l: 'Patient', v: m.base, c: RED },
    { l: 'NPP', v: m.npp, c: 'currentColor' },
    { l: 'Mix, immediate', v: m.immediate, c: corrI ? GREEN : AMBER },
    { l: 'Mix, 2 h 37 C', v: m.incubated, c: corrN ? GREEN : AMBER },
  ];
  const yMax = Math.max(60, ...bars.map((b) => b.v)) * 1.1;
  const pick = (c: L.MixCause) => { setCause(c); setGuess(null); setShown(false); };
  return (
    <Frame id="mixing-sim" title="Mixing study simulator" sub="Choose a cause of a long aPTT, predict the 1:1 mix, then reveal the immediate and incubated results with the ICA." src={['lb-icsh-mix-2024', 'lb-kumano-2019', 'lb-rosner-1987', 'lb-kamali-2025']}>
      <Chips label="Cause" active={cause} items={MIX_CAUSES} onPick={pick} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Severity / strength" value={Math.round(str * 100)} min={0} max={100} unit="%" onChange={(v) => { setStr(v / 100); setShown(false); setGuess(null); }} />
        <Slider label="Local ICA cut-off" value={cut} min={8} max={20} onChange={setCut} hint="Validate locally; ICSH applies 15" />
      </div>
      {!shown ? (
        <div className="mt-3 rounded-xl border p-3">
          <div className="text-sm font-medium">Patient aPTT {f1(m.base)} s (NPP {m.npp} s). What will the mix do?</div>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {GUESS.map((g) => (
              <button key={g.v} type="button" onClick={() => setGuess(g.v)} aria-pressed={guess === g.v} className={cn('rounded-xl border p-2 text-left text-sm transition hover:border-primary', guess === g.v && 'border-primary bg-primary/10')}>{g.l}</button>
            ))}
          </div>
          <div className="mt-2"><Button onClick={() => setShown(true)}><Eye className="h-4 w-4" /> Reveal</Button></div>
        </div>
      ) : (
        <>
          <div className="mt-3 rounded-xl border p-2">
            <svg viewBox="0 0 340 200" className="h-auto w-full" role="img" aria-label="Bar chart of patient, normal plasma, immediate and incubated mix clotting times">
              {bars.map((b, i) => {
                const h = (b.v / yMax) * 150;
                return (
                  <g key={b.l}>
                    <rect x={20 + i * 80} y={170 - h} width={56} height={h} rx={6} fill={b.c} fillOpacity={b.c === 'currentColor' ? 0.25 : 0.75} />
                    <text x={48 + i * 80} y={165 - h} fontSize={11} textAnchor="middle" fill="currentColor">{f1(b.v)} s</text>
                    <text x={48 + i * 80} y={186} fontSize={10} textAnchor="middle" fill="currentColor">{b.l}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="ICA immediate" value={f1(icaI)} tone={corrI ? GREEN : AMBER} />
            <Stat label="ICA incubated" value={f1(icaN)} tone={corrN ? GREEN : AMBER} />
            <Stat label="% correction (imm.)" value={`${f0(pc)}%`} />
          </div>
          <div className="mt-3" aria-live="polite">
            <Verdict tone={guess === truth ? 'ok' : 'warn'} title={`${guess === truth ? 'Right' : guess ? 'Not quite' : 'Result'}: ${GUESS.find((g) => g.v === truth)?.l}`}>
              {m.note} ICA = (mix - NPP) / patient x 100; at or below {cut} counts as corrected here.
            </Verdict>
          </div>
          <div className="mt-2"><Button variant="outline" onClick={() => { setShown(false); setGuess(null); }}><RotateCcw className="h-4 w-4" /> Predict again</Button></div>
        </>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Times come from a teaching model. There is no "50% toward normal" standard; ISTH and ICSH use validated, reagent-specific cut-offs.</p>
    </Frame>
  );
}

/* ───────────────────────── 9. LA testing (ISTH 2020) */

type LaSys = { screen: number; mix: number; confirm: number; npp: number; nppConfirm: number };
type LaPreset = 'pos' | 'neg' | 'def' | 'xa';
const LA_PRESETS: Record<LaPreset, { l: string; d: LaSys; a: LaSys; drug: Drug }> = {
  pos: { l: 'LA positive (dRVVT)', d: { screen: 52, mix: 45, confirm: 36, npp: 36, nppConfirm: 34 }, a: { screen: 38, mix: 35, confirm: 33, npp: 34, nppConfirm: 32 }, drug: 'none' },
  neg: { l: 'Negative', d: { screen: 37, mix: 36, confirm: 34, npp: 36, nppConfirm: 34 }, a: { screen: 35, mix: 34, confirm: 32, npp: 34, nppConfirm: 32 }, drug: 'none' },
  def: { l: 'Factor deficiency', d: { screen: 46, mix: 37, confirm: 43, npp: 36, nppConfirm: 34 }, a: { screen: 52, mix: 36, confirm: 49, npp: 34, nppConfirm: 32 }, drug: 'none' },
  xa: { l: 'On rivaroxaban', d: { screen: 58, mix: 49, confirm: 44, npp: 36, nppConfirm: 34 }, a: { screen: 40, mix: 37, confirm: 36, npp: 34, nppConfirm: 32 }, drug: 'xa' },
};
type Drug = 'none' | 'vka' | 'xa' | 'dabi' | 'ufh';
const DRUG_NOTE: Record<Drug, string> = {
  none: '',
  vka: 'VKA: diluting into NPP is not reliable; Taipan/ecarin venom tests are less affected. Prefer testing off VKA.',
  xa: 'Anti-FXa DOAC: falsely prolongs FXa-based tests (dRVVT). Test at least 48 h after the last dose (longer in renal impairment) or after DOAC adsorption.',
  dabi: 'Dabigatran: affects FIIa-based steps of both systems. Test at least 48 h after the last dose or after DOAC adsorption.',
  ufh: 'UFH: false-positive screen and mix, especially in aPTT-based tests. Test before heparin is started or after it is stopped where possible.',
};

function LaRow({ title, v, set, cut }: { title: string; v: LaSys; set: (x: LaSys) => void; cut: { screen: number; mix: number; confirm: number } }) {
  const r = L.laRatios(v);
  const s = L.laSystem(r, cut);
  const field = (k: keyof LaSys, label: string) => (
    <label className="block text-xs">
      <span className="text-muted-foreground">{label}</span>
      <input type="number" min={5} max={300} step={0.5} value={v[k]} onChange={(e) => { const x = Number(e.target.value); set({ ...v, [k]: Number.isFinite(x) ? Math.min(300, Math.max(5, x)) : 5 }); }}
        className="mt-0.5 w-full rounded-lg border bg-background px-2 py-1 tabular-nums" aria-label={`${title} ${label}`} />
    </label>
  );
  const step = (name: string, val: number, c: number, pos: boolean) => (
    <div className={cn('rounded-lg border p-2 text-center', pos ? 'border-rose-500/50 bg-rose-500/10' : 'border-emerald-500/40 bg-emerald-500/10')}>
      <div className="text-[11px] text-muted-foreground">{name}</div>
      <div className="font-semibold tabular-nums">{f2(val)}</div>
      <div className="text-[11px]">cut-off {c.toFixed(2)}: {pos ? 'positive' : 'negative'}</div>
    </div>
  );
  return (
    <div className="rounded-xl border p-3">
      <div className="font-medium">{title}</div>
      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {field('screen', 'Screen (s)')}{field('mix', 'Mix 1:1 (s)')}{field('confirm', 'Confirm (s)')}{field('npp', 'NPP screen (s)')}{field('nppConfirm', 'NPP confirm (s)')}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {step('Screen ratio', r.screenR, cut.screen, s.screen)}
        {step('Mix ratio', r.mixR, cut.mix, s.mix)}
        {step('Screen/confirm', r.laRatio, cut.confirm, s.confirm)}
      </div>
      <div className="mt-1 text-xs text-muted-foreground">% correction (screen - confirm)/screen = {f1(r.pctCorr)}%</div>
      <div className={cn('mt-2 text-sm font-semibold', s.verdict === 'pos' ? 'text-rose-600 dark:text-rose-300' : s.verdict === 'disc' ? 'text-amber-600 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300')}>
        {s.verdict === 'pos' ? 'This system: LA positive (screen, mix and confirm positive)' : s.verdict === 'disc' ? 'This system: discordant mix and confirm' : !s.screen ? 'This system: negative (screen within cut-off)' : 'This system: negative for LA (mix corrects and no phospholipid dependence: think factor deficiency)'}
      </div>
    </div>
  );
}

function LaTesting() {
  const [d, setD] = useState<LaSys>(LA_PRESETS.pos.d);
  const [a, setA] = useState<LaSys>(LA_PRESETS.pos.a);
  const [drug, setDrug] = useState<Drug>('none');
  const [preset, setPreset] = useState<LaPreset | undefined>('pos');
  const cutD = { screen: 1.2, mix: 1.15, confirm: 1.13 };
  const cutA = { screen: 1.18, mix: 1.12, confirm: 1.1 };
  const sd = L.laSystem(L.laRatios(d), cutD);
  const sa = L.laSystem(L.laRatios(a), cutA);
  const pos = sd.verdict === 'pos' || sa.verdict === 'pos';
  const disc = !pos && (sd.verdict === 'disc' || sa.verdict === 'disc');
  return (
    <Frame id="la-testing" title="Lupus anticoagulant: ISTH 2020 three-step calculator" sub="Two systems (dRVVT and LA-sensitive aPTT), each screen, mix and confirm, as normalised ratios against local 99th-percentile cut-offs." src={['lb-isth-la-2020', 'lb-devreese-2021', 'lb-la-anticoag-2022']}>
      <Chips label="Preset" active={preset} items={Object.entries(LA_PRESETS).map(([v, x]) => ({ v: v as LaPreset, l: x.l }))} onPick={(v) => { setD(LA_PRESETS[v].d); setA(LA_PRESETS[v].a); setDrug(LA_PRESETS[v].drug); setPreset(v); }} />
      <div className="mt-3">
        <Segmented label="Anticoagulant at sampling" value={drug} onChange={(v) => { setDrug(v); setPreset(undefined); }} options={[{ v: 'none', l: 'None' }, { v: 'vka', l: 'VKA' }, { v: 'xa', l: 'Anti-Xa DOAC' }, { v: 'dabi', l: 'Dabigatran' }, { v: 'ufh', l: 'UFH' }]} />
      </div>
      <div className="mt-3 space-y-3">
        <LaRow title="dRVVT" v={d} set={(x) => { setD(x); setPreset(undefined); }} cut={cutD} />
        <LaRow title="LA-sensitive aPTT (silica)" v={a} set={(x) => { setA(x); setPreset(undefined); }} cut={cutA} />
      </div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <Verdict tone={pos ? (drug === 'none' ? 'stop' : 'warn') : disc ? 'warn' : 'ok'} title={pos ? (drug === 'none' ? 'LA positive' : 'LA positive, but possibly drug-induced') : disc ? 'Indeterminate' : 'LA negative'}>
          {pos && 'One positive test system is enough. Repeat after at least 12 weeks to show persistence, and test aCL and anti-beta2GPI. A high CRP can give a false positive.'}
          {disc && 'Mix and confirm disagree. A weak LA can be diluted out in the mix; a factor deficiency or inhibitor can keep the mix long without phospholipid dependence. Repeat, and interpret by local policy (ISTH 2020 discusses discordant results).'}
          {!pos && !disc && 'Neither system shows screen, mix and confirm positivity. A negative result on anticoagulation or in an acute illness may need repeating later.'}
        </Verdict>
        {drug !== 'none' && <Verdict tone="warn" title="Anticoagulant interference">{DRUG_NOTE[drug]}</Verdict>}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Cut-offs shown are illustrative; each laboratory sets its own as the 99th percentile of at least 120 normals, or transfers the manufacturer's.</p>
    </Frame>
  );
}

/* ───────────────────────── 10. Bethesda calculator */

const DILS = [1, 2, 4, 8, 16, 32, 64, 128];
function BethesdaCalc() {
  const [ra, setRa] = useState(30);
  const [dil, setDil] = useState(16);
  const [titre, setTitre] = useState(12);
  const bu = L.bethesdaUnits(ra, dil);
  const valid = ra >= 25 && ra <= 75;
  const curve = Array.from({ length: 101 }, (_, i) => { const b = (i / 100) * 3; return [b, L.residualFromBu(b, 1)] as [number, number]; });
  const neat = L.bethesdaUnits(ra, 1);
  return (
    <Frame id="bethesda-calc" title="Bethesda / Nijmegen-Bethesda calculator" sub="1 BU leaves 50% residual FVIII after 2 h at 37 C. BU = log(residual) / log(0.5) x dilution; read only 25-75% residual." src={['lb-duncan-2013', 'lb-miller-2013', 'lb-miller-2017', 'lb-wfh-inhib']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Residual FVIII vs control mix" value={ra} min={1} max={100} unit="%" onChange={setRa} />
        <Segmented label="Dilution of patient plasma" value={String(dil)} onChange={(v) => setDil(Number(v))} options={DILS.map((x) => ({ v: String(x), l: x === 1 ? 'neat' : `1:${x}` }))} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="BU at this dilution" value={f2(neat)} />
        <Stat label="Titre (x dilution)" value={`${f1(bu)} BU`} tone={valid ? BLUE : AMBER} />
        <Stat label="Category" value={!valid ? '–' : bu >= 5 ? 'High (>=5)' : bu > 0.6 ? 'Low (<5)' : 'Negative'} />
      </div>
      <div className="mt-3" aria-live="polite">
        {valid ? (
          <Verdict tone={bu >= 5 ? 'stop' : bu > 0.6 ? 'warn' : 'ok'} title={`${f1(bu)} BU: valid dilution`}>
            Residual {ra}% is within 25-75%. {bu >= 5 ? 'High-responding titre (>=5 BU).' : bu > 0.6 ? 'Positive (WFH: >0.6 BU for FVIII), low-responding (<5 BU).' : 'Below the WFH positive threshold for FVIII (>0.6 BU); method-specific thresholds apply (CDC-NBA >=0.5 NBU).'}
          </Verdict>
        ) : (
          <Verdict tone="warn" title="Outside 25-75%: not valid for calculation">
            {ra < 25 ? 'Too much inhibitor at this dilution: test a higher dilution.' : 'Too little inhibition at this dilution: use a lower dilution (or neat plasma); residual close to 100% is below the reliable range.'}
          </Verdict>
        )}
      </div>
      <div className="mt-3 rounded-xl border p-2">
        <Plot x={[0, 3]} y={[0, 100]} xTicks={[0, 0.4, 1, 2, 3]} yTicks={[0, 25, 50, 75, 100]} xLabel="BU in the tested mix (before dilution factor)" yLabel="Residual FVIII (%)" title="Residual FVIII against Bethesda units">
          {(sx, sy) => (
            <g>
              <rect x={sx(0.415)} y={sy(75)} width={sx(2) - sx(0.415)} height={sy(25) - sy(75)} fill="hsl(150 60% 45% / .12)" />
              <path d={pathOf(curve, sx, sy)} fill="none" stroke={BLUE} strokeWidth={2} />
              <line x1={sx(0)} x2={sx(1)} y1={sy(50)} y2={sy(50)} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="3 3" />
              <line x1={sx(1)} x2={sx(1)} y1={sy(50)} y2={sy(0)} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="3 3" />
              {neat <= 3 && <circle cx={sx(Math.max(0, neat))} cy={sy(ra)} r={5} fill={valid ? GREEN : AMBER} />}
            </g>
          )}
        </Plot>
        <p className="mt-1 text-xs text-muted-foreground">Green band: 25-75% residual (0.4-2.0 BU in the tested mix). 50% residual = 1 BU.</p>
      </div>
      <div className="mt-4 rounded-xl border p-3">
        <div className="font-medium">Which dilutions can you read?</div>
        <Slider label="True titre of the patient" value={titre} min={0.5} max={200} step={0.5} unit=" BU" onChange={setTitre} />
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[320px] text-sm">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Dilution</th><th>Residual FVIII</th><th>Readable?</th></tr></thead>
            <tbody>
              {DILS.map((x) => {
                const r = L.residualFromBu(titre, x);
                const ok = r >= 25 && r <= 75;
                return (
                  <tr key={x} className={cn('border-t', ok && 'bg-emerald-500/10 font-medium')}>
                    <td className="py-1">{x === 1 ? 'neat' : `1:${x}`}</td>
                    <td className="tabular-nums">{f0(r)}%</td>
                    <td>{ok ? `Yes: ${f1(L.bethesdaUnits(r, x))} BU` : r < 25 ? 'No: dilute more' : 'No: too little inhibition'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Nijmegen: imidazole-buffered NPP (pH 7.4) and FVIII-deficient plasma in the control. On emicizumab, use a bovine chromogenic FVIII assay.</p>
    </Frame>
  );
}


export const TOOLS_LAB: Record<string, () => ReactElement> = {
  'pattern-interpreter': () => <PatternInterpreter />,
  'inr-calc': () => <InrCalc />,
  'clot-waveform': () => <ClotWaveform />,
  'ddimer-units': () => <DdimerUnits />,
  'specimen-lab': () => <SpecimenLab />,
  'order-of-draw': () => <OrderOfDraw />,
  'westgard-qc': () => <WestgardQc />,
  'mixing-sim': () => <MixingSim />,
  'la-testing': () => <LaTesting />,
  'bethesda-calc': () => <BethesdaCalc />,
};
