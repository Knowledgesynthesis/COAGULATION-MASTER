/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement } from 'react';
import { Frame, Stat } from './Frame';
import { Sorter } from './Kit';
import { Button } from '@/components/ui/Button';
import { Slider, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as A from '@/lib/clinical/advlab';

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
const BLUE = 'hsl(230 70% 50%)';
const GREEN = 'hsl(150 60% 40%)';
const AMBER = 'hsl(38 90% 50%)';
const VIOLET = 'hsl(270 65% 55%)';

/* ───────────────────────── 1. Parallelism plot */

const PAR_CASES: { v: A.ParallelCase; l: string }[] = [
  { v: 'deficiency', l: 'True deficiency' },
  { v: 'inhibitor', l: 'Inhibitor' },
  { v: 'heparin', l: 'Heparin in the tube' },
];

function ParallelismPlot(): ReactElement {
  const [kind, setKind] = useState<A.ParallelCase>('deficiency');
  const [act, setAct] = useState(12);
  const [strength, setStrength] = useState(70);
  const out = useMemo(() => A.parallelism(act, kind, strength), [act, kind, strength]);

  const tone: Tone = out.parallel ? 'ok' : 'warn';
  const yMax = Math.max(30, Math.ceil((Math.max(...out.rows.map((r) => r.activity)) + 5) / 10) * 10);
  const pts = out.rows.map((r) => [r.dilution, r.activity] as [number, number]);
  const flat = out.rows.map((r) => [r.dilution, out.rows[0].activity] as [number, number]);

  return (
    <Frame id="parallelism-plot" title="Parallelism: is it a deficiency or an interference?"
      sub="Assay the sample at several dilutions. A deficiency reads the same activity each time; anything that is diluted out reads higher."
      src={['ax-wfh-lab', 'ax-guy-2023']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <Segmented label="Sample" value={kind} options={PAR_CASES} onChange={setKind} />
          <Slider label="True factor activity" value={act} min={1} max={60} step={1} unit=" IU/dL" onChange={setAct} accent={BLUE}
            hint="The activity the factor really has in undiluted plasma." />
          {kind === 'inhibitor' && (
            <Slider label="Inhibitor strength" value={strength} min={20} max={95} step={5} unit="%" onChange={setStrength} accent={RED}
              hint="How much activity the inhibitor removes in the least dilute cuvette." />
          )}
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Mean activity" value={`${f1(out.mean)} IU/dL`} />
            <Stat label="CV between dilutions" value={`${f1(out.cv)}%`} tone={out.parallel ? GREEN : RED} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-0 text-sm tabular-nums">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="py-1 pr-2 font-medium">Dilution</th>
                  <th className="py-1 pr-2 font-medium">Clot time</th>
                  <th className="py-1 font-medium">Activity</th>
                </tr>
              </thead>
              <tbody>
                {out.rows.map((r) => (
                  <tr key={r.dilution} className="border-t">
                    <td className="py-1 pr-2">1:{r.dilution}</td>
                    <td className="py-1 pr-2">{f1(r.seconds)} s</td>
                    <td className="py-1">{f1(r.activity)} IU/dL</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="min-w-0">
          <Plot w={360} h={250} x={[5, 85]} y={[0, yMax]} xTicks={[10, 20, 40, 80]} yTicks={[0, yMax / 3, (2 * yMax) / 3, yMax]}
            xLabel="Dilution of patient plasma (1:n)" yLabel="Apparent activity (IU/dL)"
            title="Apparent factor activity at each dilution">
            {(sx, sy) => (
              <g>
                <path d={pathOf(flat, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" />
                <path d={pathOf(pts, sx, sy)} fill="none" stroke={out.parallel ? GREEN : RED} strokeWidth={2.5} />
                {pts.map(([d, a]) => (
                  <circle key={d} cx={sx(d)} cy={sy(a)} r={4} fill={out.parallel ? GREEN : RED} />
                ))}
                <text x={sx(80)} y={sy(out.rows[0].activity) - 6} textAnchor="end" fontSize={10} fill="currentColor" opacity={0.6}>
                  parallel to calibrator
                </text>
              </g>
            )}
          </Plot>
          <p aria-live="polite" className="mt-2 text-sm">
            <span className="font-medium">{out.parallel ? 'Parallel' : 'Not parallel'}:</span>{' '}
            activity at 1:80 is {f2(out.trend)} times the activity at 1:10.
          </p>
        </div>
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={out.parallel ? 'Report the activity' : 'Do not report this as a factor level'}>
          {out.parallel ? (
            <p>Every dilution gives the same activity, so the patient line is parallel to the calibration line. The mean of the dilutions, {f1(out.mean)} IU/dL, is the result. The acceptance limit is a CV of 15% between dilutions, widened to about 20% where activities sit around 10-15 IU/dL.</p>
          ) : (
            <p>Apparent activity rises as the sample is diluted, which means something in the plasma is being diluted away rather than a factor being absent: an inhibitor, heparin, a DOAC or a lupus anticoagulant. Investigate the interference first; a mean of these dilutions would report a level that does not exist.</p>
          )}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 2. Assay discrepancy */

const DISC_CASES: { v: A.DiscrepancyCase; l: string }[] = [
  { v: 'normal', l: 'No interference' },
  { v: 'mildDiscrepant', l: 'Mild HA, one-stage high' },
  { v: 'mildInverse', l: 'Mild HA, inverse' },
  { v: 'emicizumab', l: 'Emicizumab' },
  { v: 'valoctocogene', l: 'Valoctocogene' },
  { v: 'etranacogene', l: 'Etranacogene (FIX-Padua)' },
  { v: 'pegFviii', l: 'PEGylated FVIII' },
  { v: 'doacXa', l: 'Anti-Xa DOAC' },
];

function AssayDiscrepancy(): ReactElement {
  const [kind, setKind] = useState<A.DiscrepancyCase>('mildDiscrepant');
  const [truth, setTruth] = useState(20);
  const d = useMemo(() => A.discrepancy(truth, kind), [truth, kind]);
  const discrepant = A.isDiscrepant(d.oneStage, d.chromoHuman);

  const bars: { label: string; value: number | null; color: string }[] = [
    { label: 'One-stage (aPTT-based)', value: d.oneStage, color: BLUE },
    { label: 'Chromogenic, human FX', value: d.chromoHuman, color: VIOLET },
    { label: 'Chromogenic, bovine FX', value: d.chromoBovine, color: GREEN },
  ];
  const max = Math.max(30, ...bars.map((b) => b.value ?? 0)) * 1.15;

  return (
    <Frame id="assay-discrepancy" title="One-stage against chromogenic: which number is the patient?"
      sub="Pick the interference and watch the two methods separate. A result is usually called discrepant when the ratio is above 2.0 or below 0.5."
      src={['ax-wfh-lab', 'ax-hemlibra-label', 'ax-hemgenix-label', 'ax-roctavian-label']}>
      <div className="space-y-3">
        <Chips label="Situation" items={DISC_CASES} active={kind} onPick={setKind} />
        <Slider label="Underlying factor activity" value={truth} min={0} max={100} step={1} unit=" IU/dL" onChange={setTruth} accent={BLUE}
          hint="What the patient's own or infused factor is really doing." />
        <div className="space-y-2" role="img" aria-label="Reported activity by assay method">
          {bars.map((b) => (
            <div key={b.label} className="min-w-0">
              <div className="flex items-baseline justify-between text-sm">
                <span className="truncate pr-2">{b.label}</span>
                <span className="tabular-nums font-semibold">{b.value === null ? 'not applicable' : `${f1(b.value)} IU/dL`}</span>
              </div>
              <div className="mt-0.5 h-3 w-full rounded-full bg-muted">
                {b.value !== null && (
                  <div className="h-3 rounded-full" style={{ width: `${Math.min(100, (b.value / max) * 100)}%`, background: b.color }} />
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="One-stage / chromogenic" value={f2(d.ratio)} tone={discrepant ? RED : undefined} />
          <Stat label="Method to trust" value={d.trust} tone={d.trust === 'neither' ? AMBER : GREEN} />
        </div>
        <Verdict tone={d.trust === 'neither' ? 'warn' : 'info'} title={discrepant ? 'Discrepant: ratio outside 0.5 to 2.0' : 'Within assay agreement'}>
          <p aria-live="polite">{d.why}</p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 3. ROTEM trace generator */

const VET_PRESET_CHIPS: { v: A.VetPreset; l: string }[] = [
  { v: 'normal', l: 'Normal' },
  { v: 'lowFib', l: 'Low fibrinogen' },
  { v: 'lowPlt', l: 'Thrombocytopenia' },
  { v: 'factor', l: 'Factor deficiency' },
  { v: 'heparin', l: 'Heparin' },
  { v: 'lysis', l: 'Hyperfibrinolysis' },
];

const ASSAY_COLORS: Record<A.VetAssay, string> = {
  EXTEM: BLUE,
  INTEM: VIOLET,
  FIBTEM: GREEN,
  APTEM: AMBER,
};

function RotemGen(): ReactElement {
  const [preset, setPreset] = useState<A.VetPreset>('lowFib');
  const [assay, setAssay] = useState<A.VetAssay>('EXTEM');
  const [minutes, setMinutes] = useState(40);
  const set = A.VET_PRESETS[preset];
  const p = set.a[assay];

  const trace = useMemo(() => {
    const pts: [number, number][] = [];
    const end = minutes * 60;
    for (let t = 0; t <= end; t += 5) pts.push([t / 60, A.vetAmplitude(t, p)]);
    return pts;
  }, [p, minutes]);
  const mirrored = useMemo(() => trace.map(([t, a]) => [t, -a] as [number, number]), [trace]);

  const a5 = A.amplitudeAfterCt(5, p);
  const a10 = A.amplitudeAfterCt(10, p);
  const lysis = A.li30(p);
  const hep = assay === 'INTEM' ? A.heparinRatio(p.ct, A.heptemFrom(p).ct) : NaN;

  return (
    <Frame id="rotem-gen" title="Trace generator: what each pattern looks like"
      sub="Pick a clinical picture and an assay channel. The trace is drawn from the clotting time, clot formation time, maximum firmness and lysis of that pattern."
      src={['ax-lang-2005', 'ax-gorlinger-2019']}>
      <div className="space-y-3">
        <Chips label="Pattern" items={VET_PRESET_CHIPS} active={preset} onPick={setPreset} />
        <Segmented label="Assay channel" value={assay}
          options={[{ v: 'EXTEM' as const, l: 'EXTEM' }, { v: 'INTEM' as const, l: 'INTEM' }, { v: 'FIBTEM' as const, l: 'FIBTEM' }, { v: 'APTEM' as const, l: 'APTEM' }]}
          onChange={setAssay} />
        <Slider label="Run length" value={minutes} min={20} max={60} step={5} unit=" min" onChange={setMinutes} accent={ASSAY_COLORS[assay]}
          hint="Lysis shows in the half hour after the peak, so a short run can hide it." />
        <div className="min-w-0 overflow-x-auto">
          <Plot w={360} h={230} x={[0, minutes]} y={[-80, 80]} xTicks={[0, 10, 20, 30, 40, 50, 60].filter((t) => t <= minutes)} yTicks={[-60, -20, 0, 20, 60]}
            xLabel="Time (min)" yLabel="Amplitude (mm)" title={`${assay} trace: ${set.label}`}>
            {(sx, sy) => (
              <g>
                <line x1={sx(0)} x2={sx(minutes)} y1={sy(0)} y2={sy(0)} stroke="currentColor" strokeOpacity={0.4} />
                <path d={pathOf(trace, sx, sy)} fill="none" stroke={ASSAY_COLORS[assay]} strokeWidth={2} />
                <path d={pathOf(mirrored, sx, sy)} fill="none" stroke={ASSAY_COLORS[assay]} strokeWidth={2} />
                <line x1={sx(p.ct / 60)} x2={sx(p.ct / 60)} y1={sy(-70)} y2={sy(70)} stroke={RED} strokeOpacity={0.6} strokeDasharray="4 3" />
                <text x={sx(p.ct / 60) + 4} y={sy(66)} fontSize={10} fill="currentColor" opacity={0.8}>CT {f0(p.ct)} s</text>
                <line x1={sx((p.ct + 300) / 60)} x2={sx((p.ct + 300) / 60)} y1={sy(-a5)} y2={sy(a5)} stroke="currentColor" strokeOpacity={0.55} />
                <text x={sx((p.ct + 300) / 60) + 4} y={sy(-58)} fontSize={10} fill="currentColor" opacity={0.8}>A5 {f0(a5)} mm</text>
              </g>
            )}
          </Plot>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="CT" value={`${f0(p.ct)} s`} />
          <Stat label="CFT" value={`${f0(p.cft)} s`} />
          <Stat label="A5 / A10" value={`${f0(a5)} / ${f0(a10)} mm`} />
          <Stat label="MCF" value={`${f0(p.mcf)} mm`} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Maximum lysis" value={`${f0(p.ml)}%`} tone={p.ml >= 15 ? RED : undefined} />
          <Stat label="Lysis index at 30 min" value={`${f0(lysis)}%`} tone={lysis < 85 ? RED : undefined} />
        </div>
        <Verdict tone={preset === 'normal' ? 'ok' : 'info'} title={`${set.label}: ${assay}`}>
          <p aria-live="polite">
            {set.note}
            {assay === 'FIBTEM' && ' FIBTEM contains cytochalasin D, so this channel shows fibrin with the platelet contribution removed.'}
            {assay === 'APTEM' && ' APTEM contains an antifibrinolytic: if it is firm while EXTEM narrows, the problem is lysis.'}
            {assay === 'INTEM' && Number.isFinite(hep) && hep >= 1.25 && ` INTEM has no heparin inhibitor: against a heparinase HEPTEM clotting time the ratio here is about ${f2(hep)}, ${hep >= 2 ? 'a severe' : 'a mild'} heparin effect.`}
          </p>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 4. Viscoelastic algorithm */

function VetAlgorithm(): ReactElement {
  const [exA5, setExA5] = useState(28);
  const [fibA5, setFibA5] = useState(5);
  const [exCt, setExCt] = useState(76);
  const [inCt, setInCt] = useState(190);
  const [hepCt, setHepCt] = useState(182);
  const [ml, setMl] = useState(8);
  const [kg, setKg] = useState(80);
  const [target, setTarget] = useState(12);

  const actions = useMemo(
    () => A.vetAlgorithm({ exA5, fibA5, exCt, inCt, hepCt, ml, weightKg: kg }, target),
    [exA5, fibA5, exCt, inCt, hepCt, ml, kg, target],
  );
  const nothing = actions.length === 1 && actions[0].fired === 'No threshold crossed';

  return (
    <Frame id="vet-algorithm" title="From trace to product, in order"
      sub="Lysis first, then fibrin, then platelets, then thrombin generation, then heparin. Thresholds here are the trauma and cardiac values; obstetric and liver algorithms differ."
      src={['ax-gorlinger-2019', 'ax-rossaint-2023', 'ax-baksaas-2019']}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <Slider label="EXTEM maximum lysis" value={ml} min={0} max={80} step={1} unit="%" onChange={setMl} accent={RED} hint="15% or more triggers an antifibrinolytic in this algorithm." />
          <Slider label="FIBTEM A5" value={fibA5} min={0} max={25} step={1} unit=" mm" onChange={setFibA5} accent={GREEN} hint="Below 9 mm: fibrin deficit (trauma and cardiac)." />
          <Slider label="EXTEM A5" value={exA5} min={10} max={60} step={1} unit=" mm" onChange={setExA5} accent={BLUE} hint="Below 35 mm with adequate fibrin: platelets." />
          <Slider label="EXTEM CT" value={exCt} min={40} max={200} step={2} unit=" s" onChange={setExCt} accent={VIOLET} hint="Above 80 s with adequate fibrin: thrombin generation." />
          <Slider label="INTEM CT" value={inCt} min={120} max={600} step={5} unit=" s" onChange={setInCt} accent={AMBER} />
          <Slider label="HEPTEM CT" value={hepCt} min={120} max={400} step={5} unit=" s" onChange={setHepCt} accent={AMBER} hint="INTEM / HEPTEM 1.25 or more: heparin." />
          <Slider label="Weight" value={kg} min={3} max={140} step={1} unit=" kg" onChange={setKg} accent={BLUE} />
          <Slider label="FIBTEM A5 target" value={target} min={9} max={18} step={1} unit=" mm" onChange={setTarget} accent={GREEN} hint="9-12 mm in trauma and cardiac surgery, 16 mm or more in postpartum haemorrhage." />
        </div>
        <div className="min-w-0 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="EXTEM minus FIBTEM A5" value={`${f0(Math.max(0, exA5 - fibA5))} mm`} />
            <Stat label="INTEM / HEPTEM CT" value={f2(A.heparinRatio(inCt, hepCt))} tone={A.heparinRatio(inCt, hepCt) >= 1.25 ? RED : undefined} />
          </div>
          <ol className="space-y-2" aria-live="polite" aria-label="Actions in order">
            {actions.map((a) => (
              <li key={a.order} className="rounded-xl border p-3">
                <div className="flex items-baseline gap-2">
                  <span className="rounded-full bg-primary/10 px-2 text-xs font-semibold tabular-nums">{a.order}</span>
                  <span className="font-medium">{a.title}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{a.detail}</p>
                <p className="mt-1 text-xs font-medium">Triggered by: {a.fired}</p>
              </li>
            ))}
          </ol>
          <Verdict tone={nothing ? 'ok' : 'warn'} title={nothing ? 'No product indicated' : `${actions.length} step${actions.length > 1 ? 's' : ''} in order`}>
            <p>
              {nothing
                ? 'Every parameter is above its trigger. Bleeding that continues is surgical until proved otherwise, and the trace is blind to antiplatelet drugs, von Willebrand disease and FXIII.'
                : 'Work down the list and repeat the trace after each step: correcting fibrin changes the platelet gap, and correcting lysis changes everything below it.'}
            </p>
          </Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 5. Aggregometry trace reader */

const AGONISTS: { v: A.Agonist; l: string }[] = [
  { v: 'adp-low', l: 'ADP 2 \u00b5mol/L' },
  { v: 'adp-high', l: 'ADP 5 \u00b5mol/L' },
  { v: 'epi', l: 'Epinephrine 5 \u00b5mol/L' },
  { v: 'collagen', l: 'Collagen 2 \u00b5g/mL' },
  { v: 'aa', l: 'Arachidonic acid 1 mmol/L' },
  { v: 'trap', l: 'TRAP 10 \u00b5mol/L' },
  { v: 'risto-high', l: 'Ristocetin 1.2 mg/mL' },
  { v: 'risto-low', l: 'Ristocetin 0.5 mg/mL' },
];

const DISORDERS: { v: A.PltDisorder; l: string; why: string }[] = [
  { v: 'normal', l: 'Normal panel', why: 'Full aggregation to every agonist, no response to low-dose ristocetin, and a second wave to the weak agonists.' },
  { v: 'glanzmann', l: 'Glanzmann thrombasthenia', why: 'Aggregation is absent to every agonist because GPIIb/IIIa is missing, but ristocetin still agglutinates platelets through GPIb and VWF.' },
  { v: 'bss', l: 'Bernard-Soulier syndrome', why: 'Ristocetin agglutination is absent at both doses because GPIb-IX is missing, while every other agonist works normally. The count is low and the platelets are giant.' },
  { v: 'aspirin', l: 'Aspirin or a COX-1 defect', why: 'The arachidonic acid response is abolished while U46619, which acts downstream at the thromboxane receptor, is preserved; low-dose collagen falls and the epinephrine second wave is lost.' },
  { v: 'p2y12', l: 'P2Y12 inhibitor or P2Y12 defect', why: 'ADP responses are reduced at both doses with disaggregation, collagen is partly reduced and arachidonic acid is intact.' },
  { v: 'deltaSpd', l: 'Dense granule (delta storage pool) deficiency', why: 'The second wave to weak agonists is blunted with disaggregation and collagen is reduced; about a third of these patients have an entirely normal panel, so a normal trace does not exclude it.' },
  { v: 'vwd2b', l: 'Type 2B or platelet-type VWD', why: 'Agglutination to low-dose ristocetin, which normal platelets ignore, with otherwise normal responses. Mixing studies and genetics separate the two.' },
];

function LtaGen(): ReactElement {
  const [idx, setIdx] = useState(1);
  const [agonist, setAgonist] = useState<A.Agonist>('risto-low');
  const [guess, setGuess] = useState<A.PltDisorder | null>(null);
  const answer = DISORDERS[idx];
  const trace = useMemo(() => A.ltaTrace(agonist, answer.v), [agonist, answer.v]);
  const normalTrace = useMemo(() => A.ltaTrace(agonist, 'normal'), [agonist]);
  const shape = A.ltaShape(agonist, answer.v);

  const next = () => {
    setGuess(null);
    setIdx((i) => (i + 1) % DISORDERS.length);
  };

  return (
    <Frame id="lta-gen" title="Read the aggregation panel"
      sub="A patient trace is drawn against a normal one. Step through the agonists, then name the disorder."
      src={['ax-koltai-2017', 'ax-leblanc-2020', 'ax-ukhcdo-2006']}>
      <div className="space-y-3">
        <Chips label="Agonist" items={AGONISTS} active={agonist} onPick={setAgonist} />
        <div className="min-w-0">
          <Plot w={360} h={220} x={[0, 300]} y={[-10, 100]} xTicks={[0, 60, 120, 180, 240, 300]} yTicks={[0, 25, 50, 75, 100]}
            xLabel="Time (s)" yLabel="Aggregation (%)" title={`Aggregation trace with ${AGONISTS.find((a) => a.v === agonist)?.l}`}>
            {(sx, sy) => (
              <g>
                <path d={pathOf(normalTrace, sx, sy)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="5 4" />
                <path d={pathOf(trace, sx, sy)} fill="none" stroke={VIOLET} strokeWidth={2.5} />
                <text x={sx(290)} y={sy(96)} textAnchor="end" fontSize={10} fill="currentColor" opacity={0.6}>dashed: normal donor</text>
              </g>
            )}
          </Plot>
          <p className="mt-1 text-sm" aria-live="polite">
            Maximum aggregation {f0(shape.max)}% (normal donor {f0(A.ltaShape(agonist, 'normal').max)}%)
            {shape.disaggregates ? ', with disaggregation after the primary wave.' : '.'}
          </p>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium">Which disorder fits the whole panel?</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Your answer">
            {DISORDERS.map((d) => (
              <button key={d.v} type="button" onClick={() => setGuess(d.v)} disabled={guess !== null} aria-pressed={guess === d.v}
                className={cn('rounded-full border px-2.5 py-1 text-xs font-medium transition hover:border-primary hover:bg-primary/5 disabled:opacity-70',
                  guess !== null && d.v === answer.v && 'border-green-600 bg-green-600/10',
                  guess === d.v && d.v !== answer.v && 'border-red-600 bg-red-600/10')}>
                {d.l}
              </button>
            ))}
          </div>
        </div>
        {guess !== null && (
          <Verdict tone={guess === answer.v ? 'ok' : 'stop'} title={guess === answer.v ? `Correct: ${answer.l}` : `Not quite: this is ${answer.l}`}>
            <p aria-live="polite">{answer.why}</p>
          </Verdict>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={next}>Next panel</Button>
          {guess === null && <Button variant="outline" onClick={() => setGuess(answer.v)}>Show the answer</Button>}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 6. PFA closure time interpreter */

const PFA_PRESETS: { v: string; l: string; p: A.PfaIn }[] = [
  { v: 'normal', l: 'Both normal', p: { colEpi: 120, colAdp: 86, hct: 42, plt: 250 } },
  { v: 'aspirin', l: 'On aspirin', p: { colEpi: 245, colAdp: 98, hct: 41, plt: 232 } },
  { v: 'vwd', l: 'Severe VWD', p: { colEpi: 300, colAdp: 300, hct: 40, plt: 210 } },
  { v: 'anaemia', l: 'Anaemic, low count', p: { colEpi: 268, colAdp: 214, hct: 23, plt: 76 } },
];

function PfaInterp(): ReactElement {
  const [v, setV] = useState<A.PfaIn>(PFA_PRESETS[1].p);
  const out = useMemo(() => A.pfaInterpret(v), [v]);
  const bar = (value: number, cut: number, color: string, label: string) => (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between text-sm">
        <span className="truncate pr-2">{label}</span>
        <span className="tabular-nums font-semibold" style={{ color: value > cut ? RED : undefined }}>
          {value >= 300 ? '300 s (no closure)' : `${f0(value)} s`}
        </span>
      </div>
      <div className="relative mt-0.5 h-3 w-full rounded-full bg-muted">
        <div className="h-3 rounded-full" style={{ width: `${(Math.min(value, 300) / 300) * 100}%`, background: value > cut ? RED : color }} />
        <span className="absolute top-[-2px] h-4 w-px bg-foreground/60" style={{ left: `${(cut / 300) * 100}%` }} aria-hidden="true" />
      </div>
      <p className="text-xs text-muted-foreground">cut-off {cut} s</p>
    </div>
  );

  return (
    <Frame id="pfa-interp" title="Closure times: pattern, causes and the two things that invalidate them"
      sub="Collagen/epinephrine against collagen/ADP, with the haematocrit and platelet count that decide whether either can be read."
      src={['ax-vcu-pfa', 'ax-isth-pfa-2006', 'ax-favaloro-2023']}>
      <div className="space-y-3">
        <Chips label="Preset" items={PFA_PRESETS.map((p) => ({ v: p.v, l: p.l }))}
          onPick={(id) => setV(PFA_PRESETS.find((p) => p.v === id)?.p ?? v)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0 space-y-2">
            <Slider label="Collagen/epinephrine" value={v.colEpi} min={60} max={300} step={2} unit=" s" onChange={(x) => setV({ ...v, colEpi: x })} accent={VIOLET} />
            <Slider label="Collagen/ADP" value={v.colAdp} min={50} max={300} step={2} unit=" s" onChange={(x) => setV({ ...v, colAdp: x })} accent={BLUE} />
            <Slider label="Haematocrit" value={v.hct} min={15} max={55} step={1} unit="%" onChange={(x) => setV({ ...v, hct: x })} accent={RED} hint="Below 28% the closure time is not a platelet test." />
            <Slider label="Platelet count" value={v.plt} min={10} max={450} step={5} unit=" ×10⁹/L" onChange={(x) => setV({ ...v, plt: x })} accent={GREEN} hint="Below 100 ×10⁹/L the closure time is not a platelet test." />
          </div>
          <div className="min-w-0 space-y-3">
            {bar(v.colEpi, A.PFA_CUTOFF.colEpi, VIOLET, 'Collagen/epinephrine')}
            {bar(v.colAdp, A.PFA_CUTOFF.colAdp, BLUE, 'Collagen/ADP')}
            <Stat label="Pattern" value={out.pattern} tone={out.valid ? undefined : AMBER} />
          </div>
        </div>
        <Verdict tone={out.valid ? (out.epiLong || out.adpLong ? 'warn' : 'ok') : 'stop'} title={out.valid ? out.pattern : 'Not interpretable'}>
          <div aria-live="polite" className="space-y-1">
            <p>{out.caveat}</p>
            {out.valid && (
              <>
                <p className="font-medium">Consider:</p>
                <ul className="list-disc pl-5">
                  {out.causes.map((c) => <li key={c}>{c}</li>)}
                </ul>
                <p>{out.next}</p>
              </>
            )}
          </div>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 7. Kit sorter: which disorder */

function PlateletDisorderSorter(): ReactElement {
  return (
    <Sorter
      id="platelet-disorder-sorter"
      title="Sort the finding to the disorder"
      sub="One laboratory finding at a time. Decide which inherited platelet disorder it belongs to."
      src={['ax-ukhcdo-2006', 'ax-kaya-2025', 'ax-othman-2011', 'ax-gunning-2021']}
      buckets={[
        { id: 'gt', label: 'Glanzmann thrombasthenia', hue: 270, hint: 'GPIIb/IIIa' },
        { id: 'bss', label: 'Bernard-Soulier syndrome', hue: 205, hint: 'GPIb-IX-V' },
        { id: 'vwd', label: 'Type 2B or platelet-type VWD', hue: 330, hint: 'avid GPIb-VWF binding' },
        { id: 'gran', label: 'Granule or secretion defect', hue: 150, hint: 'dense or alpha granules' },
      ]}
      items={[
        { text: 'Absent aggregation to ADP, collagen and arachidonic acid, with normal ristocetin agglutination', bucket: 'gt', why: 'Ristocetin works through GPIb and VWF, so it is preserved when GPIIb/IIIa is the missing receptor.' },
        { text: 'Absent clot retraction', bucket: 'gt', why: 'Clot retraction needs GPIIb/IIIa to pull fibrin strands together.' },
        { text: 'Giant platelets with a count of 60 x10\u2079/L and absent ristocetin agglutination', bucket: 'bss', why: 'Macrothrombocytopenia with loss of ristocetin agglutination that normal plasma does not correct is the GPIb-IX-V defect.' },
        { text: 'Loss of GPIb-IX on flow cytometry, with a monoallelic carrier parent labelled as having immune thrombocytopenia', bucket: 'bss', why: 'Monoallelic Bernard-Soulier gives mild macrothrombocytopenia and is commonly mistaken for immune thrombocytopenia.' },
        { text: 'Agglutination to ristocetin 0.5 mg/mL with normal responses to every other agonist', bucket: 'vwd', why: 'Normal platelets ignore ristocetin at 0.6 mg/mL or less, so a response means an abnormally avid GPIb-VWF interaction.' },
        { text: 'Thrombocytopenia that worsens in pregnancy, with loss of high-molecular-weight VWF multimers', bucket: 'vwd', why: 'The avid interaction clears both platelets and large multimers, and stress that raises VWF makes it worse.' },
        { text: 'A gain-of-function GP1BA variant, treated with platelet transfusion rather than VWF concentrate', bucket: 'vwd', why: 'That is platelet-type von Willebrand disease; separating it from type 2B changes which product is given.' },
        { text: 'Blunted second wave to low-dose ADP with disaggregation, and only 1-2 dense granules per platelet on electron microscopy', bucket: 'gran', why: 'The second wave depends on dense granule release, and whole-mount electron microscopy is the most reliable test.' },
        { text: 'Large pale platelets lacking alpha-granules, with NBEAL2 mutations', bucket: 'gran', why: 'That is grey platelet syndrome, an autosomal recessive alpha-granule disorder.' },
        { text: 'Oculocutaneous albinism with a dense granule defect', bucket: 'gran', why: 'Hermansky-Pudlak syndrome: the pigment and granule defects share a biogenesis pathway.' },
        { text: 'Bleeding controlled by desmopressin in most patients', bucket: 'gran', why: 'Desmopressin is often effective in storage pool disorders and does not correct a missing integrin or GPIb complex.' },
        { text: 'Refractory bleeding after repeated transfusions, with platelet antibodies, treated with rFVIIa 90 micrograms/kg', bucket: 'gt', why: 'Alloimmunisation is a recognised problem in Glanzmann thrombasthenia, which is the licensed indication for rFVIIa.' },
      ]}
    />
  );
}

export const TOOLS_ADVLAB: Record<string, () => ReactElement> = {
  'parallelism-plot': () => <ParallelismPlot />,
  'assay-discrepancy': () => <AssayDiscrepancy />,
  'rotem-gen': () => <RotemGen />,
  'vet-algorithm': () => <VetAlgorithm />,
  'lta-gen': () => <LtaGen />,
  'pfa-interp': () => <PfaInterp />,
  'platelet-disorder-sorter': () => <PlateletDisorderSorter />,
};
