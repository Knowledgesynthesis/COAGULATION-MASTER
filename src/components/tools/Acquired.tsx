/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement } from 'react';
import { Plus, RotateCcw, Thermometer } from 'lucide-react';
import { Frame, Stat } from './Frame';
import { Slider, Toggle, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Button } from '@/components/ui/Button';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as A from '@/lib/clinical/acquired';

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

/** Item-by-item points table shared by the two score calculators. */
function ScoreTable({ out }: { out: A.ScoreOut }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[320px] text-sm">
        <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Item</th><th>Value</th><th className="text-right">Points</th></tr></thead>
        <tbody>
          {out.items.map((i) => (
            <tr key={i.label} className={cn('border-t', i.points > 0 && 'bg-amber-500/10')}>
              <td className="py-1.5 pr-2">{i.label}</td>
              <td className="pr-2 text-muted-foreground">{i.detail}</td>
              <td className="text-right font-semibold tabular-nums">{i.points}</td>
            </tr>
          ))}
          <tr className="border-t-2 font-semibold"><td className="py-1.5">Total</td><td /><td className="text-right tabular-nums">{out.total} / {out.max}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

/** Horizontal score bar with the threshold marked. */
function ScoreBar({ total, max, threshold }: { total: number; max: number; threshold: number }) {
  const pct = Math.max(0, Math.min(1, total / max)) * 100;
  const tPct = (threshold / max) * 100;
  return (
    <svg viewBox="0 0 320 44" className="h-auto w-full" role="img" aria-label={`Score ${total} of ${max}, threshold ${threshold}`}>
      <rect x={6} y={14} width={308} height={16} rx={8} fill="currentColor" opacity={0.12} />
      <rect x={6} y={14} width={(308 * pct) / 100} height={16} rx={8} fill={total >= threshold ? RED : GREEN} />
      <line x1={6 + (308 * tPct) / 100} x2={6 + (308 * tPct) / 100} y1={8} y2={36} stroke="currentColor" strokeWidth={2} strokeDasharray="3 2" />
      <text x={6 + (308 * tPct) / 100} y={6} fontSize={9} textAnchor="middle" fill="currentColor">{threshold}</text>
      <text x={6} y={41} fontSize={9} fill="currentColor" opacity={0.7}>0</text>
      <text x={314} y={41} fontSize={9} textAnchor="end" fill="currentColor" opacity={0.7}>{max}</text>
    </svg>
  );
}

/* ───────────────────────── 1. ISTH overt DIC score */

type DicPreset = 'sepsis' | 'apl' | 'early' | 'liver' | 'none';
const DIC_PRESETS: Record<DicPreset, { l: string; p: A.DicIn }> = {
  sepsis: { l: 'Septic shock, day 3', p: { plt: 42, ptProlong: 7, fib: 1.8, ddimerXuln: 11, frm: 'strong' } },
  apl: { l: 'Suspected APL', p: { plt: 22, ptProlong: 5, fib: 0.9, ddimerXuln: 15, frm: 'strong' } },
  early: { l: 'Early sepsis, day 1', p: { plt: 96, ptProlong: 2, fib: 4.2, ddimerXuln: 4, frm: 'moderate' } },
  liver: { l: 'Cirrhosis, no DIC', p: { plt: 62, ptProlong: 5, fib: 1.7, ddimerXuln: 2, frm: 'none' } },
  none: { l: 'Normal', p: { plt: 250, ptProlong: 0, fib: 3, ddimerXuln: 0.5, frm: 'none' } },
};

function IsthDic() {
  const [v, setV] = useState<'2001' | '2025'>('2025');
  const [p, setP] = useState<A.DicIn>(A.DIC_DEFAULT);
  const [preset, setPreset] = useState<DicPreset | undefined>(undefined);
  const [days, setDays] = useState<number[]>([3, 4]);
  const out = useMemo(() => (v === '2001' ? A.isthDic2001(p) : A.isthDic2025(p)), [v, p]);
  const set = (k: Partial<A.DicIn>) => { setP({ ...p, ...k }); setPreset(undefined); };
  const series = [...days, out.total];
  const tone: Tone = out.met ? 'stop' : out.total >= 3 ? 'warn' : 'ok';
  return (
    <Frame id="isth-dic" title="ISTH overt DIC score" sub="Set the four items and read each one's points, the total against the threshold of 5, and the trend over days." src={['aq-taylor-2001', 'aq-popescu-2022', 'aq-iba-score-2025', 'aq-muroya-2026']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Version" value={v} onChange={setV} options={[{ v: '2001', l: '2001 (Taylor)' }, { v: '2025', l: '2025 revision' }]} />
        <div className="flex items-end"><Chips label="Patient" active={preset} items={Object.entries(DIC_PRESETS).map(([k, x]) => ({ v: k as DicPreset, l: x.l }))} onPick={(k) => { setP(DIC_PRESETS[k].p); setPreset(k); }} /></div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Platelets" value={p.plt} min={2} max={400} step={2} unit=" x10⁹/L" onChange={(x) => set({ plt: x })} accent={BLUE} />
        <Slider label="PT prolongation" value={p.ptProlong} min={0} max={20} step={0.5} unit=" s" onChange={(x) => set({ ptProlong: x })} hint="Seconds above the upper reference limit" accent={AMBER} />
        <Slider label="Fibrinogen" value={p.fib} min={0.2} max={6} step={0.1} unit=" g/L" onChange={(x) => set({ fib: x })} hint={`${f0(p.fib * 100)} mg/dL; scores 1 point only below 1.0 g/L`} accent={GREEN} />
        {v === '2025'
          ? <Slider label="D-dimer" value={p.ddimerXuln} min={0} max={20} step={0.5} unit="x ULN" onChange={(x) => set({ ddimerXuln: x })} hint=">3x = 2 points, >7x = 3 points" accent={RED} />
          : <Segmented label="Fibrin-related marker" value={p.frm} onChange={(x) => set({ frm: x })} options={[{ v: 'none', l: 'No rise' }, { v: 'moderate', l: 'Moderate' }, { v: 'strong', l: 'Strong' }]} />}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Total" value={`${out.total} / ${out.max}`} tone={out.met ? RED : GREEN} />
        <Stat label="Threshold" value=">= 5" />
        <Stat label="Items scoring" value={out.items.filter((i) => i.points > 0).length} />
      </div>
      <div className="mt-2 text-muted-foreground"><ScoreBar total={out.total} max={out.max} threshold={5} /></div>
      <ScoreTable out={out} />
      <div className="mt-3"><Verdict tone={tone} title={out.verdict}>{v === '2025' ? 'The 2025 revision replaces the graded fibrin-related marker with D-dimer in multiples of the upper normal limit. Score only a patient with a disorder known to cause DIC.' : 'Score only a patient with a disorder known to cause DIC: the score was built and validated in that population.'}</Verdict></div>
      <div className="mt-4 rounded-xl border p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-medium">Serial scoring</div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setDays([...days, out.total].slice(-9))} aria-label="Add today's score to the trend"><Plus className="h-4 w-4" /> Add this score</Button>
            <Button variant="outline" onClick={() => setDays([])} aria-label="Clear the trend"><RotateCcw className="h-4 w-4" /> Clear</Button>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Overt DIC is rescored daily and non-overt in 1-2 days: the trend, not one value, is the diagnosis. The last point is the score set above.</p>
        <Plot x={[1, Math.max(4, series.length)]} y={[0, 8]} xTicks={Array.from({ length: Math.max(4, series.length) }, (_, i) => i + 1)} yTicks={[0, 2, 4, 5, 6, 8]} xLabel="Day" yLabel="ISTH score" title="ISTH DIC score by day">
          {(sx, sy) => (
            <g>
              <rect x={sx(1)} y={sy(8)} width={sx(Math.max(4, series.length)) - sx(1)} height={sy(5) - sy(8)} fill="hsl(0 70% 50% / .1)" />
              <line x1={sx(1)} x2={sx(Math.max(4, series.length))} y1={sy(5)} y2={sy(5)} stroke={RED} strokeDasharray="4 3" />
              <path d={pathOf(series.map((s, i) => [i + 1, s] as [number, number]), sx, sy)} fill="none" stroke={BLUE} strokeWidth={2} />
              {series.map((s, i) => <circle key={i} cx={sx(i + 1)} cy={sy(s)} r={i === series.length - 1 ? 5 : 3.5} fill={s >= 5 ? RED : BLUE} />)}
            </g>
          )}
        </Plot>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 2. SIC score */

function SicScore() {
  const [plt, setPlt] = useState(A.SIC_DEFAULT.plt);
  const [inr, setInr] = useState(A.SIC_DEFAULT.inr);
  const [resp, setResp] = useState(2);
  const [cardio, setCardio] = useState(0);
  const [hep, setHep] = useState(0);
  const [renal, setRenal] = useState(0);
  const sofa = resp + cardio + hep + renal;
  const out = useMemo(() => A.sicScore({ plt, inr, sofa }), [plt, inr, sofa]);
  const dic25 = useMemo(() => A.isthDic2025({ plt, ptProlong: (inr - 1) * 6, fib: 2.5, ddimerXuln: 5, frm: 'moderate' }), [plt, inr]);
  const organ = (label: string, value: number, onChange: (v: number) => void) => (
    <Slider label={label} value={value} min={0} max={4} step={1} onChange={onChange} />
  );
  return (
    <Frame id="sic-score" title="Sepsis-induced coagulopathy (SIC) score" sub="The early-phase score: two coagulation items and four SOFA organ subscores, with both conditions for a positive score shown." src={['aq-muroya-2026', 'aq-iba-sic-2023', 'aq-iba-score-2025']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Slider label="Platelets" value={plt} min={5} max={400} step={5} unit=" x10⁹/L" onChange={setPlt} hint="<100 = 2 points; 100 to <150 = 1" accent={BLUE} />
        <Slider label="PT-INR" value={inr} min={0.8} max={4} step={0.05} onChange={setInr} hint=">1.4 = 2 points; >1.2 to 1.4 = 1" accent={AMBER} />
      </div>
      <div className="mt-3 rounded-xl border p-3">
        <div className="text-sm font-medium">SOFA subscores (respiratory, cardiovascular, hepatic, renal)</div>
        <p className="mb-2 text-xs text-muted-foreground">Only these four organ subscores count, summed: 2 or more scores 2 points, exactly 1 scores 1.</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {organ('Respiratory', resp, setResp)}
          {organ('Cardiovascular', cardio, setCardio)}
          {organ('Hepatic', hep, setHep)}
          {organ('Renal', renal, setRenal)}
        </div>
        <div className="mt-1 text-sm">Summed SOFA: <b className="tabular-nums">{sofa}</b></div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Total" value={`${out.total} / 6`} tone={out.met ? RED : GREEN} />
        <Stat label="Platelet + INR points" value={`${out.coagPoints}`} tone={out.coagPoints > 2 ? RED : undefined} />
        <Stat label="Thresholds" value=">=4 and >2" />
      </div>
      <div className="mt-2 text-muted-foreground"><ScoreBar total={out.total} max={6} threshold={4} /></div>
      <ScoreTable out={out} />
      <div className="mt-3"><Verdict tone={out.met ? 'stop' : out.total >= 4 ? 'warn' : 'ok'} title={out.verdict}>
        Both conditions must hold: a total of 4 or more and platelet plus INR points above 2, so organ failure alone cannot make the score positive. About 60% of patients with sepsis meet SIC, roughly twice the rate of overt DIC, and almost all overt DIC is preceded by SIC.
      </Verdict></div>
      <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
        <div className="font-medium">Why not just use the overt score?</div>
        <p className="mt-1 text-muted-foreground">With these platelets and INR (and a fibrinogen of 2.5 g/L and a D-dimer 5 times the upper normal limit), the 2025 ISTH overt score would be {dic25.total} of 8, {dic25.met ? 'which is already overt.' : 'below the threshold of 5. SIC fires first, which is the point of having it.'}</p>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 3. DIC versus its mimics */

interface PatternRow { id: string; name: string; plt: string; pt: string; fib: string; dd: string; f8: string; f5: string; schisto: string; adamts13: string; key: string }
const PATTERNS: PatternRow[] = [
  { id: 'dic', name: 'DIC', plt: 'Low and falling', pt: 'Prolonged', fib: 'Normal or low (acute-phase)', dd: 'High to very high', f8: 'Normal or high', f5: 'Low', schisto: 'Present, usually <10%', adamts13: 'Normal or mildly reduced', key: 'An underlying trigger plus a falling platelet count and a rising D-dimer; score it with the ISTH score and repeat.' },
  { id: 'liver', name: 'Chronic liver disease', plt: 'Low, stable (hypersplenism)', pt: 'Prolonged', fib: 'Low in advanced disease', dd: 'Mildly raised', f8: 'High', f5: 'Low', schisto: 'Few or none', adamts13: 'Reduced', key: 'Stable counts, high VWF and high FVIII, and the anticoagulants fall in parallel: rebalanced, not bleeding-prone.' },
  { id: 'vitk', name: 'Vitamin K deficiency or VKA', plt: 'Normal', pt: 'Prolonged (first)', fib: 'Normal', dd: 'Normal', f8: 'Normal', f5: 'Normal', schisto: 'None', adamts13: 'Normal', key: 'Factor V normal with low II, VII, IX and X; corrects within hours of vitamin K.' },
  { id: 'ttp', name: 'TTP', plt: 'Very low', pt: 'Normal', fib: 'Normal', dd: 'Normal or mildly raised', f8: 'Normal', f5: 'Normal', schisto: 'Many', adamts13: '<10 IU/dL (<10%)', key: 'Severe thrombocytopenia with a normal PT and fibrinogen and many schistocytes: ADAMTS13 below 10% is the hallmark.' },
  { id: 'hellp', name: 'HELLP', plt: 'Low', pt: 'Normal early', fib: 'Normal or high', dd: 'Raised', f8: 'Normal or high', f5: 'Normal', schisto: 'Present', adamts13: 'Normal or mildly reduced', key: 'Haemolysis with raised transaminases in pregnancy; coagulation times stay normal unless DIC supervenes.' },
  { id: 'dilution', name: 'Dilutional coagulopathy', plt: 'Low', pt: 'Prolonged', fib: 'Low', dd: 'Normal or mildly raised', f8: 'Low', f5: 'Low', schisto: 'None', adamts13: 'Normal', key: 'Large volumes of red cells and fluid with no trigger for consumption: everything is diluted together, D-dimer stays low.' },
  { id: 'heparin', name: 'Heparin effect', plt: 'Normal (low in HIT)', pt: 'Normal or mildly long', fib: 'Normal', dd: 'Normal', f8: 'Normal', f5: 'Normal', schisto: 'None', adamts13: 'Normal', key: 'A long aPTT and thrombin time with a normal reptilase time and normal fibrinogen: contamination or therapy, not consumption.' },
];
const PAT_BY_ID = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));
const FEATURES: { k: keyof PatternRow; l: string }[] = [
  { k: 'plt', l: 'Platelets' }, { k: 'pt', l: 'PT / INR' }, { k: 'fib', l: 'Fibrinogen' }, { k: 'dd', l: 'D-dimer' },
  { k: 'f8', l: 'Factor VIII' }, { k: 'f5', l: 'Factor V' }, { k: 'schisto', l: 'Schistocytes' }, { k: 'adamts13', l: 'ADAMTS13' },
];

function DicVs() {
  const [a, setA] = useState('dic');
  const [b, setB] = useState('liver');
  const ra = PAT_BY_ID[a];
  const rb = PAT_BY_ID[b];
  const opts = PATTERNS.map((p) => ({ v: p.id, l: p.name }));
  return (
    <Frame id="dic-vs" title="DIC versus its mimics" sub="Compare any two patterns side by side, then read the whole table. Differences are highlighted." src={['aq-aird-2024', 'aq-kujovich-2015', 'aq-zheng-2020', 'aq-wada-2014']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Chips label="Left" active={a} items={opts} onPick={setA} />
        <Chips label="Right" active={b} items={opts} onPick={setB} />
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[320px] text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Feature</th><th>{ra.name}</th><th>{rb.name}</th></tr></thead>
          <tbody aria-live="polite">
            {FEATURES.map((f) => {
              const differ = ra[f.k] !== rb[f.k];
              return (
                <tr key={f.k} className={cn('border-t', differ && 'bg-primary/10')}>
                  <td className="py-1.5 pr-2 font-medium">{f.l}</td>
                  <td className="pr-2">{ra[f.k]}</td>
                  <td>{rb[f.k]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border p-3 text-sm"><div className="font-semibold">{ra.name}</div><p className="mt-1 text-muted-foreground">{ra.key}</p></div>
        <div className="rounded-xl border p-3 text-sm"><div className="font-semibold">{rb.name}</div><p className="mt-1 text-muted-foreground">{rb.key}</p></div>
      </div>
      <details className="mt-3 rounded-xl border p-3">
        <summary className="cursor-pointer text-sm font-medium">All seven patterns at once</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[640px] text-xs">
            <thead><tr className="text-left text-muted-foreground"><th className="py-1 pr-2">Condition</th>{FEATURES.map((f) => <th key={f.k} className="pr-2">{f.l}</th>)}</tr></thead>
            <tbody>
              {PATTERNS.map((p) => (
                <tr key={p.id} className={cn('border-t', (p.id === a || p.id === b) && 'bg-primary/5')}>
                  <td className="py-1.5 pr-2 font-medium">{p.name}</td>
                  {FEATURES.map((f) => <td key={f.k} className="pr-2">{p[f.k]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="mt-2 text-xs text-muted-foreground">Factor VIII is an acute-phase protein: normal or high in DIC and high in cirrhosis, so it does not separate them. ADAMTS13 below 10 IU/dL is the hallmark of TTP. The entries for TTP come from the ISTH 2020 TTP guideline; the dilutional, HELLP and heparin columns follow standard teaching.</p>
    </Frame>
  );
}

/* ───────────────────────── 4. Rebalanced hemostasis in cirrhosis */

type BalPreset = 'compensated' | 'decompensated' | 'alf' | 'healthy';
const BAL_PRESETS: Record<BalPreset, { l: string; p: A.BalanceIn }> = {
  compensated: { l: 'Compensated cirrhosis', p: { plt: 110, fib: 2.2, inr: 1.4, vwf: 3, pc: 55, fviii: 190 } },
  decompensated: { l: 'Decompensated, ascites', p: A.BALANCE_DEFAULT },
  alf: { l: 'Acute liver failure', p: { plt: 90, fib: 1.1, inr: 3.4, vwf: 4.5, pc: 20, fviii: 260 } },
  healthy: { l: 'Healthy control', p: { plt: 250, fib: 3, inr: 1, vwf: 1, pc: 100, fviii: 100 } },
};

function Scale({ tilt, inrOnly }: { tilt: number; inrOnly: number }) {
  const ang = tilt * 18;
  const angInr = inrOnly * 18;
  const beam = (a: number, color: string, dash?: string) => {
    const rad = (a * Math.PI) / 180;
    const dx = Math.cos(rad) * 110;
    const dy = Math.sin(rad) * 110;
    return <line x1={170 - dx} y1={70 - dy} x2={170 + dx} y2={70 + dy} stroke={color} strokeWidth={dash ? 2 : 5} strokeLinecap="round" strokeDasharray={dash} />;
  };
  const rad = (ang * Math.PI) / 180;
  const lx = 170 - Math.cos(rad) * 110;
  const ly = 70 - Math.sin(rad) * 110;
  const rx = 170 + Math.cos(rad) * 110;
  const ry = 70 + Math.sin(rad) * 110;
  return (
    <svg viewBox="0 0 340 170" className="h-auto w-full" role="img" aria-label={`Haemostatic balance tilt ${tilt.toFixed(2)}, where negative tilts toward bleeding and positive toward thrombosis`}>
      <g className="text-muted-foreground">
        <line x1={170} y1={70} x2={170} y2={150} stroke="currentColor" strokeWidth={4} />
        <line x1={140} y1={150} x2={200} y2={150} stroke="currentColor" strokeWidth={4} strokeLinecap="round" />
        {beam(angInr, 'currentColor', '4 3')}
        {beam(ang, BLUE)}
        <circle cx={170} cy={70} r={6} fill={BLUE} />
        <g fontSize={10} fill="currentColor">
          <text x={lx} y={ly - 12} textAnchor="middle">Bleeding</text>
          <text x={rx} y={ry - 12} textAnchor="middle">Thrombosis</text>
          <text x={lx} y={ly + 20} textAnchor="middle" opacity={0.7}>low platelets, low fibrinogen</text>
          <text x={rx} y={ry + 20} textAnchor="middle" opacity={0.7}>high VWF, high FVIII, low protein C</text>
          <text x={170} y={165} textAnchor="middle" opacity={0.7}>dashed beam: what the INR alone suggests</text>
        </g>
      </g>
    </svg>
  );
}

function Rebalanced() {
  const [p, setP] = useState<A.BalanceIn>(A.BALANCE_DEFAULT);
  const [preset, setPreset] = useState<BalPreset | undefined>('decompensated');
  const out = useMemo(() => A.hemostaticBalance(p), [p]);
  const set = (k: Partial<A.BalanceIn>) => { setP({ ...p, ...k }); setPreset(undefined); };
  const tone: Tone = Math.abs(out.tilt) < 0.25 ? 'ok' : out.tilt < 0 ? 'warn' : 'warn';
  return (
    <Frame id="rebalanced-hemostasis" title="Rebalanced hemostasis" sub="Move the drivers and the brakes and watch the balance. The dashed beam is what the INR alone would predict." src={['aq-tripodi-2005', 'aq-kujovich-2015', 'aq-easl-2022', 'aq-oleary-2019']}>
      <Chips label="Patient" active={preset} items={Object.entries(BAL_PRESETS).map(([k, x]) => ({ v: k as BalPreset, l: x.l }))} onPick={(k) => { setP(BAL_PRESETS[k].p); setPreset(k); }} />
      <div className="mt-3 rounded-xl border p-2"><Scale tilt={out.tilt} inrOnly={out.inrOnly} /></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Platelets" value={p.plt} min={10} max={400} step={5} unit=" x10⁹/L" onChange={(x) => set({ plt: x })} accent={BLUE} />
        <Slider label="Fibrinogen" value={p.fib} min={0.4} max={5} step={0.1} unit=" g/L" onChange={(x) => set({ fib: x })} accent={GREEN} />
        <Slider label="INR" value={p.inr} min={0.9} max={5} step={0.1} onChange={(x) => set({ inr: x })} hint="Stands for the fall in II, VII, IX and X" accent={AMBER} />
        <Slider label="VWF" value={p.vwf} min={0.3} max={6} step={0.1} unit="x normal" onChange={(x) => set({ vwf: x })} accent={PURPLE} />
        <Slider label="Protein C" value={p.pc} min={5} max={140} step={5} unit="%" onChange={(x) => set({ pc: x })} hint="The brake the PT cannot see" accent={PURPLE} />
        <Slider label="Factor VIII" value={p.fviii} min={20} max={400} step={10} unit="%" onChange={(x) => set({ fviii: x })} accent={RED} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Procoagulant weight" value={f1(out.pro)} tone={RED} />
        <Stat label="Anticoagulant weight" value={f1(out.anti)} tone={BLUE} />
        <Stat label="Net tilt" value={f2(out.tilt)} />
      </div>
      <div className="mt-3"><Verdict tone={tone} title={Math.abs(out.tilt) < 0.25 ? 'Rebalanced: the two sides are close, which is the usual state in cirrhosis' : out.tilt < 0 ? 'Tilted toward bleeding in this model' : 'Tilted toward thrombosis in this model'}>
        <ul className="ml-4 list-disc space-y-1">
          {out.notes.map((n) => <li key={n}>{n}</li>)}
          <li>The INR alone would predict a tilt of {f2(out.inrOnly)}, because the PT measures only the procoagulant arm. Thrombin generation with thrombomodulin added is normal in cirrhosis.</li>
        </ul>
      </Verdict></div>
      <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
        <div className="font-medium">What the guidelines say to do with these numbers</div>
        <ul className="mt-1 ml-4 list-disc space-y-1 text-muted-foreground">
          <li>AASLD 2020: the INR should not be used to gauge procedural bleeding risk in cirrhosis, and measures to reduce it before a procedure are not recommended.</li>
          <li>EASL 2022: correction of a prolonged INR with FFP is not recommended (strong). No platelets or TPO-RA above 50 x10⁹/L or where local haemostasis is possible.</li>
          <li>AGA 2019 update, for active bleeding or a high-risk procedure: haematocrit at or above 25%, platelets above 50,000/uL, fibrinogen above 120 mg/dL.</li>
          <li>Hospitalised patients get venous thromboembolism prophylaxis: a long INR is not protection.</li>
        </ul>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 5. Vitamin K and warfarin timeline */

const VITK_MODES: { v: A.VitkMode; l: string }[] = [
  { v: 'start', l: 'Warfarin started' },
  { v: 'stop', l: 'Warfarin stopped' },
  { v: 'vitk-iv', l: 'Vitamin K IV' },
  { v: 'vitk-oral', l: 'Vitamin K oral' },
];
const CURVES: { k: 'vii' | 'pc' | 'ix' | 'x' | 'ii'; l: string; hue: number; hl: string }[] = [
  { k: 'vii', l: 'Factor VII', hue: 15, hl: '4-6 h' },
  { k: 'pc', l: 'Protein C', hue: 275, hl: 'about 8 h' },
  { k: 'ix', l: 'Factor IX', hue: 205, hl: '24 h' },
  { k: 'x', l: 'Factor X', hue: 150, hl: '48-72 h' },
  { k: 'ii', l: 'Factor II', hue: 38, hl: '60 h' },
];

function VitkTimeline() {
  const [mode, setMode] = useState<A.VitkMode>('vitk-iv');
  const [hours, setHours] = useState(96);
  const [showInr, setShowInr] = useState(true);
  const [t, setT] = useState(12);
  const pts = useMemo(() => A.vitkCurve(mode, hours, 2), [mode, hours]);
  const tc = Math.min(t, hours);
  const now = pts.reduce((best, p) => (Math.abs(p.t - tc) < Math.abs(best.t - tc) ? p : best), pts[0]);
  const ticks = hours <= 48 ? [0, 12, 24, 36, 48] : hours <= 96 ? [0, 24, 48, 72, 96] : [0, 48, 96, 144, 192];
  return (
    <Frame id="vitk-timeline" title="Vitamin K factor timeline" sub="Factor levels and a modelled INR after starting or stopping a vitamin K antagonist, or after vitamin K by either route." src={['aq-warfarin-label', 'aq-phyto-label', 'aq-phyto-oral', 'aq-holbrook-2012']}>
      <Chips label="Scenario" active={mode} items={VITK_MODES} onPick={setMode} />
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Slider label="Window" value={hours} min={24} max={192} step={12} unit=" h" onChange={setHours} />
        <Slider label="Read the curves at" value={tc} min={0} max={hours} step={1} unit=" h" onChange={setT} />
        <div className="flex items-end"><Toggle label="Show modelled INR" on={showInr} onChange={setShowInr} /></div>
      </div>
      <div className="mt-3 min-w-0 rounded-xl border p-2">
        <Plot x={[0, hours]} y={[0, 100]} xTicks={ticks.filter((x) => x <= hours)} yTicks={[0, 25, 50, 75, 100]} xLabel="Hours" yLabel="Activity (% of normal)" title="Vitamin K-dependent factor activity over time">
          {(sx, sy) => (
            <g>
              {CURVES.map((c) => (
                <path key={c.k} d={pathOf(pts.map((p) => [p.t, p[c.k]] as [number, number]), sx, sy)} fill="none" stroke={`hsl(${c.hue} 70% 50%)`} strokeWidth={c.k === 'pc' ? 2.4 : 2} strokeDasharray={c.k === 'pc' ? '5 3' : undefined} />
              ))}
              {showInr && <path d={pathOf(pts.map((p) => [p.t, Math.min(100, (p.inr - 1) * 25)] as [number, number]), sx, sy)} fill="none" stroke="currentColor" strokeWidth={2} strokeOpacity={0.55} />}
              <line x1={sx(tc)} x2={sx(tc)} y1={sy(0)} y2={sy(100)} stroke="currentColor" strokeDasharray="3 3" strokeOpacity={0.6} />
            </g>
          )}
        </Plot>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {CURVES.map((c) => (
            <span key={c.k} className="flex items-center gap-1"><span className="inline-block h-2 w-4 rounded" style={{ background: `hsl(${c.hue} 70% 50%)` }} />{c.l} ({c.hl})</span>
          ))}
          {showInr && <span className="flex items-center gap-1 text-muted-foreground"><span className="inline-block h-2 w-4 rounded bg-current opacity-60" />modelled INR, scaled as (INR − 1) × 25</span>}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        <Stat label="Hour" value={f0(now.t)} />
        <Stat label="FVII" value={`${f0(now.vii)}%`} tone="hsl(15 70% 50%)" />
        <Stat label="Protein C" value={`${f0(now.pc)}%`} tone={PURPLE} />
        <Stat label="FIX" value={`${f0(now.ix)}%`} />
        <Stat label="FII" value={`${f0(now.ii)}%`} tone="hsl(38 90% 45%)" />
        <Stat label="Modelled INR" value={f1(now.inr)} tone={BLUE} />
      </div>
      <div className="mt-3">
        <Verdict tone={mode === 'start' ? 'warn' : 'info'} title={
          mode === 'start' ? 'Starting a vitamin K antagonist: the INR moves before the antithrombotic effect does'
            : mode === 'stop' ? 'Stopping the drug: recovery waits on hepatic synthesis'
              : mode === 'vitk-iv' ? 'Intravenous vitamin K: effect generally detectable within an hour or two'
                : 'Oral vitamin K: effect within 6 to 10 hours'}>
          {mode === 'start' && 'Factor VII (half-life 4-6 h) and protein C (about 8 h) fall together, while factor II (60 h) and factor X (48-72 h) persist. The first 24-36 h are therefore transiently procoagulant, which is the basis of warfarin-induced skin necrosis in protein C deficiency and one reason for bridging.'}
          {mode === 'stop' && 'With the drug withdrawn, carboxylation restarts and the factors return with their own half-lives. For an INR of 4.5-10 without bleeding, CHEST suggests against routine vitamin K: holding the drug and rechecking is enough.'}
          {mode === 'vitk-iv' && 'The label gives an effect generally detectable within an hour or two, bleeding usually controlled in 3-6 h and a normal PT often by 12-14 h, and directs that the dose be repeated if the PT has not shortened 6-8 h after a parenteral dose. Boxed warning: fatal anaphylactoid reactions have followed IV and IM use; infuse at no more than 1 mg/min.'}
          {mode === 'vitk-oral' && 'Oral phytonadione acts within 6-10 h and is repeated if the PT has not shortened at 12-48 h. CHEST suggests oral vitamin K for an INR above 10 without bleeding; the supporting series used 2.5 mg.'}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Half-lives are from the warfarin label. The curves are a first-order teaching model of synthesis and clearance, not measured patient data, and the INR line is derived from the modelled FVII, FX and FII activities.</p>
    </Frame>
  );
}

/* ───────────────────────── 6. Massive transfusion simulation */

function Bar({ label, value, target, hint }: { label: string; value: number; target: number; hint: string }) {
  const pct = Math.max(0, Math.min(1.4, value / Math.max(0.01, target))) / 1.4;
  const ok = value >= target;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm"><span className="font-medium">{label}</span><span className="tabular-nums">{value.toFixed(2)}:1</span></div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full" style={{ width: `${pct * 100}%`, background: ok ? GREEN : AMBER }} />
      </div>
      <div className="text-xs text-muted-foreground">{hint}</div>
    </div>
  );
}

function MtpSim() {
  const [mode, setMode] = useState<'adult' | 'child'>('adult');
  const [weight, setWeight] = useState(80);
  const [rbc, setRbc] = useState(4);
  const [ffp, setFfp] = useState(2);
  const [plt, setPlt] = useState(0);
  const [cryo, setCryo] = useState(0);
  const [minutes, setMinutes] = useState(40);
  const [warmed, setWarmed] = useState(true);
  const [ca, setCa] = useState(0);
  const [txa, setTxa] = useState(false);
  const wt = mode === 'child' ? Math.min(weight, 39) : Math.max(weight, 40);
  const state: A.MtpState = { weightKg: wt, rbc, ffp, plt, cryo, minutes, warmed, calciumDoses: ca };
  const alerts = useMemo(() => A.mtpAlerts(state), [rbc, ffp, plt, cryo, minutes, warmed, ca, wt]); // eslint-disable-line react-hooks/exhaustive-deps
  const ped = useMemo(() => A.pedVolumes(wt), [wt]);
  const bv = A.bloodVolume(wt, mode === 'child' ? 'child' : 'adult');
  const unitVol = mode === 'child' ? 10 * wt : 300;
  const givenVol = (rbc + ffp + plt + cryo) * unitVol;
  const reset = () => { setRbc(0); setFfp(0); setPlt(0); setCryo(0); setCa(0); setTxa(false); setMinutes(10); };
  const give = (k: 'rbc' | 'ffp' | 'plt' | 'cryo') => {
    const fn = { rbc: setRbc, ffp: setFfp, plt: setPlt, cryo: setCryo }[k];
    const cur = { rbc, ffp, plt, cryo }[k];
    fn(Math.min(40, cur + 1));
  };
  const txaTone: Tone = !txa ? (minutes > 180 ? 'stop' : 'warn') : minutes > 180 ? 'stop' : 'ok';
  return (
    <Frame id="mtp-sim" title="Massive transfusion simulator" sub="Give products round by round and watch the ratios, the modelled ionised calcium and temperature, and the tranexamic acid window." src={['aq-proppr-2015', 'aq-rossaint-2023', 'aq-crash2-2011', 'aq-nhs-paeds-2025', 'aq-lin-2023']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Patient" value={mode} onChange={(v) => { setMode(v); setWeight(v === 'child' ? 20 : 80); }} options={[{ v: 'adult', l: 'Adult' }, { v: 'child', l: 'Child' }]} />
        <Slider label="Weight" value={weight} min={mode === 'child' ? 3 : 40} max={mode === 'child' ? 39 : 150} step={1} unit=" kg" onChange={setWeight} hint={`Blood volume ${f0(bv)} mL at ${mode === 'child' ? '80' : '70'} mL/kg`} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => give('rbc')}>+ Red cells</Button>
        <Button variant="outline" onClick={() => give('ffp')}>+ Plasma</Button>
        <Button variant="outline" onClick={() => give('plt')}>+ Platelets</Button>
        <Button variant="outline" onClick={() => give('cryo')}>+ Cryoprecipitate</Button>
        <Button variant="outline" onClick={() => setCa(Math.min(6, ca + 1))}>+ Calcium</Button>
        <Button variant="outline" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{mode === 'child' ? `One tap = one 10 mL/kg aliquot (${f0(10 * wt)} mL).` : 'One tap = one adult unit (about 300 mL).'} Given so far: {f0(givenVol)} mL, {f0((givenVol / Math.max(1, bv)) * 100)}% of blood volume.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Red cells" value={rbc} tone={RED} />
        <Stat label="Plasma" value={ffp} tone={AMBER} />
        <Stat label="Platelets" value={plt} tone={BLUE} />
        <Stat label="Cryoprecipitate" value={cryo} tone={GREEN} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Bar label="Plasma : red cells" value={rbc > 0 ? ffp / rbc : 0} target={1} hint="At least 1:2 (0.5) when plasma is the chosen strategy (Grade 1C); 1:1 was the PROPPR intervention arm." />
        <Bar label="Platelets : red cells" value={rbc > 0 ? plt / rbc : 0} target={mode === 'child' ? 0.75 : 1} hint="A high platelet-to-red-cell ratio is suggested (Grade 2B); PROPPR gave 1 apheresis unit with each 6 red cell units." />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border p-3">
          <div className="flex items-center gap-2 text-sm font-medium"><Thermometer className="h-4 w-4" /> Physiology</div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Stat label="Ionised calcium" value={`${f2(A.ionisedCalcium(state))} mmol/L`} tone={A.ionisedCalcium(state) < 1.1 ? RED : GREEN} />
            <Stat label="Core temperature" value={`${f1(A.coreTemp(state))} °C`} tone={A.coreTemp(state) < 36 ? RED : GREEN} />
          </div>
          <div className="mt-2"><Toggle label="Fluid warmer and active warming" on={warmed} onChange={setWarmed} hint="Normothermia is a guideline recommendation" /></div>
          <p className="mt-2 text-xs text-muted-foreground">Calcium doses given: {ca}. Normal ionised calcium is 1.1-1.3 mmol/L; the guideline recommends keeping it in range with calcium chloride.</p>
        </div>
        <div className="rounded-xl border p-3">
          <div className="text-sm font-medium">Tranexamic acid</div>
          <div className="mt-2"><Slider label="Minutes since injury" value={minutes} min={0} max={360} step={5} unit=" min" onChange={setMinutes} /></div>
          <div className="mt-2"><Toggle label="Tranexamic acid given" on={txa} onChange={setTxa} hint="1 g over 10 min, then 1 g over 8 h" /></div>
          <div className="mt-2"><Verdict tone={txaTone} title={minutes <= 60 ? 'Within 1 h: bleeding-death RR 0.68' : minutes <= 180 ? '1-3 h: bleeding-death RR 0.79' : 'Past 3 h: RR 1.44, more deaths from bleeding'}>
            {minutes > 180 ? 'The window has closed: CRASH-2 found 4.4% versus 3.1% deaths from bleeding when treatment started after 3 h.' : txa ? 'Given inside the window, as the guideline recommends (Grade 1A), without waiting for viscoelastic testing.' : 'Give it now: as soon as possible, en route if feasible, within 3 h.'}
          </Verdict></div>
        </div>
      </div>
      <ul className="mt-3 space-y-2" aria-live="polite">
        {alerts.map((a) => (
          <li key={a.text} className={cn('rounded-xl border p-2.5 text-sm',
            a.tone === 'stop' ? 'border-rose-500/40 bg-rose-500/10' : a.tone === 'warn' ? 'border-amber-500/40 bg-amber-500/10' : a.tone === 'ok' ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-sky-500/40 bg-sky-500/10')}>
            {a.text}
          </li>
        ))}
      </ul>
      {mode === 'child' && (
        <div className="mt-3 overflow-x-auto rounded-xl border p-3">
          <div className="text-sm font-medium">Paediatric doses at {wt} kg (one published protocol)</div>
          <table className="mt-2 w-full min-w-[320px] text-sm">
            <tbody>
              <tr className="border-t"><td className="py-1.5">Red cells 20 mL/kg</td><td className="text-right tabular-nums">{f0(ped.rbc)} mL</td></tr>
              <tr className="border-t"><td className="py-1.5">Plasma 20 mL/kg</td><td className="text-right tabular-nums">{f0(ped.ffp)} mL</td></tr>
              <tr className="border-t"><td className="py-1.5">Platelets 15-20 mL/kg</td><td className="text-right tabular-nums">{f0(ped.plt)} mL</td></tr>
              <tr className="border-t"><td className="py-1.5">Cryoprecipitate 10 mL/kg</td><td className="text-right tabular-nums">{f0(ped.cryo)} mL</td></tr>
              <tr className="border-t"><td className="py-1.5">Tranexamic acid 15 mg/kg (max 1 g), then 2 mg/kg/h (max 125 mg/h)</td><td className="text-right tabular-nums">{f0(ped.txaLoad)} mg, then {f0(ped.txaInfusionPerH)} mg/h</td></tr>
              <tr className="border-t"><td className="py-1.5">Calcium gluconate 10% 0.5 mL/kg (max 20 mL) if iCa &lt;1.0 mmol/L</td><td className="text-right tabular-nums">{f1(ped.calciumGluconateMl)} mL</td></tr>
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted-foreground">Targets in that protocol: fibrinogen above 1.5 g/L (above 2 g/L in major trauma or head injury), platelets above 75 x10⁹/L (above 100 in trauma or head injury). Paediatric volumes vary between networks: use the local protocol.</p>
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Calcium and temperature here are teaching models driven by the transfused volume as a fraction of blood volume; they show direction and order of magnitude, not a measured patient.</p>
    </Frame>
  );
}

/* ───────────────────────── 7. Product calculator */

function ProductCalc() {
  const [tab, setTab] = useState<'fib' | 'cryo' | 'ffp' | 'cci'>('fib');
  const [weight, setWeight] = useState(70);
  const [measured, setMeasured] = useState(60);
  const [target, setTarget] = useState(150);
  const [mlkg, setMlkg] = useState(15);
  const [pre, setPre] = useState(9);
  const [post, setPost] = useState(34);
  const [dose, setDose] = useState(4);
  const [height, setHeight] = useState(170);
  const fib = A.fibrinogenDose(target, measured, weight);
  const cryo = A.cryoUnits(target, measured, weight);
  const bsa = A.bsaMosteller(height, weight);
  const increment = Math.max(0, (post - pre) * 1000);
  const cciV = A.cci(increment, bsa, dose);
  const ref = A.refractoriness(cciV);
  return (
    <Frame id="product-calc" title="Product calculator" sub="Fibrinogen concentrate, cryoprecipitate, plasma volume and the corrected count increment, each with its published formula." src={['aq-riastap-label', 'aq-cfr-cryo', 'aq-rossaint-2023', 'aq-cohn-2020', 'aq-wada-2014']}>
      <Segmented label="Calculation" value={tab} onChange={setTab} options={[{ v: 'fib', l: 'Fibrinogen concentrate' }, { v: 'cryo', l: 'Cryoprecipitate' }, { v: 'ffp', l: 'Plasma' }, { v: 'cci', l: 'CCI' }]} />
      {(tab === 'fib' || tab === 'cryo') && (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Slider label="Weight" value={weight} min={3} max={150} step={1} unit=" kg" onChange={setWeight} />
            <Slider label="Measured fibrinogen" value={measured} min={0} max={300} step={5} unit=" mg/dL" onChange={setMeasured} hint={`${f1(measured / 100)} g/L`} />
            <Slider label="Target fibrinogen" value={target} min={50} max={300} step={5} unit=" mg/dL" onChange={setTarget} hint={`${f1(target / 100)} g/L`} />
          </div>
          {tab === 'fib' ? (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Stat label="Dose" value={`${f1(fib.mgPerKg)} mg/kg`} tone={BLUE} />
                <Stat label="Total" value={`${f1(fib.grams)} g`} tone={GREEN} />
              </div>
              <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
                <div className="font-medium">Formula (RiaSTAP label)</div>
                <p className="mt-1 font-mono text-xs">dose (mg/kg) = [target − measured (mg/dL)] / 1.7</p>
                <p className="mt-1 text-muted-foreground">= ({target} − {measured}) / 1.7 = {f1(fib.mgPerKg)} mg/kg; × {weight} kg = {f1(fib.grams)} g. The 1.7 is the mg/dL rise per mg/kg given. Where the level is unknown the label gives 70 mg/kg ({f1((70 * weight) / 1000)} g here), with a target of 100 mg/dL until haemostasis. Fibryga, approved in 2024 for acquired fibrinogen deficiency, is dosed at 4 g in adults, 50 mg/kg from age 12 and 70 mg/kg under 12.</p>
              </div>
            </>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Stat label="Cryoprecipitate units" value={f1(cryo.units)} tone={BLUE} />
                <Stat label="Plasma volume used" value={`${f1(cryo.plasmaDl)} dL`} />
              </div>
              <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm">
                <div className="font-medium">How the estimate works</div>
                <p className="mt-1 font-mono text-xs">units = rise (mg/dL) × plasma volume (dL) / 150 mg per unit</p>
                <p className="mt-1 text-muted-foreground">A unit of Cryoprecipitated AHF usually contains at least 150 mg of fibrinogen (21 CFR 606.122), and plasma volume is taken as 40 mL/kg. The European trauma guideline suggests an initial 3-4 g, equivalent to 15-20 single-donor units or 3-4 g of concentrate, when Clauss fibrinogen is 1.5 g/L or less in major bleeding.</p>
              </div>
            </>
          )}
        </>
      )}
      {tab === 'ffp' && (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Slider label="Weight" value={weight} min={3} max={150} step={1} unit=" kg" onChange={setWeight} />
            <Slider label="Dose" value={mlkg} min={5} max={30} step={1} unit=" mL/kg" onChange={setMlkg} hint="10-15 mL/kg; 15 mL/kg is the initial dose quoted for DIC" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="Volume" value={`${f0(A.ffpVolume(weight, mlkg))} mL`} tone={AMBER} />
            <Stat label="At 10 mL/kg" value={`${f0(A.ffpVolume(weight, 10))} mL`} />
            <Stat label="At 15 mL/kg" value={`${f0(A.ffpVolume(weight, 15))} mL`} />
          </div>
          <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">
            Plasma holds about 70% of normal factor levels, so 10-15 mL/kg raises activity only modestly; further plasma is guided by a PT or aPTT above 1.5 times normal or by viscoelastic testing. The guideline recommends avoiding plasma to correct hypofibrinogenaemia when fibrinogen concentrate or cryoprecipitate is available (Grade 1C), and in cirrhosis EASL recommends against plasma for a prolonged INR at all.
          </div>
        </>
      )}
      {tab === 'cci' && (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Slider label="Height" value={height} min={50} max={210} step={1} unit=" cm" onChange={setHeight} />
            <Slider label="Weight" value={weight} min={3} max={150} step={1} unit=" kg" onChange={setWeight} />
            <Slider label="Count before" value={pre} min={0} max={100} step={1} unit=" x10⁹/L" onChange={setPre} />
            <Slider label="Count 10-60 min after" value={post} min={0} max={200} step={1} unit=" x10⁹/L" onChange={setPost} />
            <Slider label="Platelets transfused" value={dose} min={0.5} max={8} step={0.1} unit=" x10¹¹" onChange={setDose} hint="An adult apheresis unit is about 3-4 x10¹¹" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="Increment" value={`${f0(increment)}/uL`} />
            <Stat label="BSA (Mosteller)" value={`${f2(bsa)} m²`} />
            <Stat label="CCI" value={f0(cciV)} tone={cciV < 5000 ? RED : GREEN} />
          </div>
          <div className="mt-3"><Verdict tone={cciV < 5000 ? 'warn' : 'ok'} title={ref.note}>
            CCI = increment (per uL) × BSA (m²) / platelets transfused (×10¹¹) = {f0(increment)} × {f2(bsa)} / {f1(dose)} = {f0(cciV)}. Most studies define refractoriness as a CCI below 5,000 after two sequential transfusions; a CCI below 7,500 or a percent platelet recovery below 30% are also used. A good 1 h increment with a poor 20 h increment is consumption, not alloimmunisation.
          </Verdict></div>
        </>
      )}
    </Frame>
  );
}

/* ───────────────────────── 8. Platelet transfusion thresholds */

interface Threshold { id: string; group: string; l: string; t: string; strength: string; note: string; src: string }
const THRESHOLDS: Threshold[] = [
  { id: 'chemo', group: 'Haematology', l: 'Chemotherapy or allogeneic transplant, not bleeding', t: '<10 x10³/uL', strength: 'Strong (AABB/ICTMG 2025)', note: 'The standard prophylactic threshold in marrow failure from treatment.', src: 'aq-aabb-plt-2025' },
  { id: 'auto', group: 'Haematology', l: 'Autologous transplant', t: 'No prophylactic transfusion', strength: 'Conditional against (2025)', note: 'A therapeutic, bleeding-triggered strategy is acceptable in this group.', src: 'aq-aabb-plt-2025' },
  { id: 'aplastic', group: 'Haematology', l: 'Adults with aplastic anaemia', t: 'No prophylactic transfusion', strength: 'Conditional against (2025)', note: 'Chronic thrombocytopenia tolerates lower counts; transfuse for bleeding.', src: 'aq-aabb-plt-2025' },
  { id: 'consumptive', group: 'Haematology', l: 'Adults, consumptive thrombocytopenia, no major bleeding', t: '<10 x10³/uL', strength: 'Conditional (2025)', note: 'Consumption includes DIC; the count alone is not an indication when there is no bleeding.', src: 'aq-aabb-plt-2025' },
  { id: 'neonate', group: 'Neonatal', l: 'Neonates, consumptive thrombocytopenia, no major bleeding', t: '<25 x10³/uL', strength: 'Strong (2025)', note: 'Higher than the adult threshold, and still well below older neonatal practice.', src: 'aq-aabb-plt-2025' },
  { id: 'lp', group: 'Procedures', l: 'Lumbar puncture', t: '<20 x10³/uL', strength: 'Strong (2025)', note: 'Transfuse below 20 x10³/uL before the procedure.', src: 'aq-aabb-plt-2025' },
  { id: 'cvc', group: 'Procedures', l: 'Central venous catheter at a compressible site', t: '<10 x10³/uL', strength: 'Conditional (2025)', note: 'A compressible site tolerates a low count; pressure controls oozing.', src: 'aq-aabb-plt-2025' },
  { id: 'ir-low', group: 'Procedures', l: 'Low-risk interventional radiology', t: '<20 x10³/uL', strength: 'Conditional (2025)', note: 'Risk category, not the organ, sets the threshold.', src: 'aq-aabb-plt-2025' },
  { id: 'ir-high', group: 'Procedures', l: 'High-risk interventional radiology', t: '<50 x10³/uL', strength: 'Conditional (2025)', note: 'Matches the surgical threshold.', src: 'aq-aabb-plt-2025' },
  { id: 'surgery', group: 'Procedures', l: 'Major non-neuraxial surgery', t: '<50 x10³/uL', strength: 'Conditional (2025)', note: 'Neuraxial and neurosurgical thresholds were not taken from the abstract read here.', src: 'aq-aabb-plt-2025' },
  { id: 'cardiac', group: 'Surgery', l: 'Cardiac surgery without thrombocytopenia or major haemorrhage', t: 'Do not transfuse', strength: 'Conditional against (2025)', note: 'Bypass alone is not an indication.', src: 'aq-aabb-plt-2025' },
  { id: 'ich', group: 'Neurology', l: 'Non-operative intracranial haemorrhage, count above 100 x10³/uL', t: 'Do not transfuse', strength: 'Conditional against (2025)', note: 'This includes patients taking antiplatelet agents.', src: 'aq-aabb-plt-2025' },
  { id: 'dengue', group: 'Infection', l: 'Dengue without major bleeding', t: 'Do not transfuse', strength: 'Strong against (2025)', note: 'A falling count in dengue is not by itself a transfusion indication.', src: 'aq-aabb-plt-2025' },
  { id: 'trauma', group: 'Bleeding', l: 'Trauma with ongoing bleeding', t: 'Keep above 50 x10⁹/L', strength: 'Grade 2C (European trauma 2023)', note: 'Initial dose 4-8 single units or one apheresis pack (Grade 2B).', src: 'aq-rossaint-2023' },
  { id: 'tbi', group: 'Bleeding', l: 'Traumatic brain injury', t: 'Keep above 100 x10⁹/L', strength: 'Grade 2C (European trauma 2023)', note: 'The higher target applies while bleeding risk persists.', src: 'aq-rossaint-2023' },
  { id: 'dic-bleed', group: 'Bleeding', l: 'DIC with bleeding or high bleeding risk', t: '<50 x10⁹/L', strength: 'BCSH 2009 / ISTH guidance', note: 'In non-bleeding DIC after chemotherapy a threshold of 10-20 x10⁹/L is adopted.', src: 'aq-bcsh-dic-2009' },
  { id: 'apl', group: 'Bleeding', l: 'Suspected or confirmed APL during induction', t: 'Above 30-50 x10⁹/L', strength: 'ELN 2019 expert panel', note: 'With fibrinogen 100-150 mg/dL and INR below 1.5, monitored at least daily.', src: 'aq-sanz-2019' },
  { id: 'cirrhosis', group: 'Liver', l: 'Cirrhosis, procedure with local haemostasis possible', t: 'No transfusion above 50 x10⁹/L', strength: 'EASL 2022', note: '20-50 x10⁹/L case by case; below 20 x10⁹/L also case by case. The AGA update gives above 50,000/uL for active bleeding or a high-risk procedure.', src: 'aq-easl-2022' },
];

function PlateletThresholds() {
  const [pick, setPick] = useState('chemo');
  const [group, setGroup] = useState<string>('all');
  const groups = ['all', ...Array.from(new Set(THRESHOLDS.map((t) => t.group)))];
  const shown = group === 'all' ? THRESHOLDS : THRESHOLDS.filter((t) => t.group === group);
  const cur = THRESHOLDS.find((t) => t.id === pick) ?? THRESHOLDS[0];
  const negative = cur.t.startsWith('Do not') || cur.t.startsWith('No ');
  return (
    <Frame id="platelet-thresholds" title="Platelet transfusion thresholds" sub="Pick the situation and read the threshold, how strong the recommendation is, and which guideline it comes from." src={['aq-aabb-plt-2025', 'aq-rossaint-2023', 'aq-bcsh-dic-2009', 'aq-easl-2022', 'aq-sanz-2019']}>
      <Chips label="Setting" active={group} items={groups.map((g) => ({ v: g, l: g === 'all' ? 'All' : g }))} onPick={setGroup} />
      <div className="mt-3 grid gap-2">
        {shown.map((t) => (
          <button key={t.id} type="button" onClick={() => setPick(t.id)} aria-pressed={pick === t.id}
            className={cn('flex flex-wrap items-baseline justify-between gap-2 rounded-xl border p-2.5 text-left text-sm transition hover:border-primary hover:bg-primary/5', pick === t.id && 'border-primary bg-primary/10')}>
            <span className="font-medium">{t.l}</span>
            <span className={cn('tabular-nums font-semibold', t.t.startsWith('Do not') || t.t.startsWith('No ') ? 'text-rose-600 dark:text-rose-300' : 'text-primary')}>{t.t}</span>
          </button>
        ))}
      </div>
      <div className="mt-3" aria-live="polite">
        <Verdict tone={negative ? 'stop' : 'info'} title={`${cur.l}: ${cur.t}`}>
          <div>{cur.strength}</div>
          <div className="mt-1">{cur.note}</div>
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">The 2025 AABB and ICTMG guideline was read in abstract, so thresholds it may give for neuraxial anaesthesia and neurosurgery are not listed. Counts are written as the source writes them: x10³/uL and x10⁹/L are the same number.</p>
    </Frame>
  );
}

export const TOOLS_ACQUIRED: Record<string, () => ReactElement> = {
  'isth-dic': () => <IsthDic />,
  'sic-score': () => <SicScore />,
  'dic-vs': () => <DicVs />,
  'rebalanced-hemostasis': () => <Rebalanced />,
  'vitk-timeline': () => <VitkTimeline />,
  'mtp-sim': () => <MtpSim />,
  'product-calc': () => <ProductCalc />,
  'platelet-thresholds': () => <PlateletThresholds />,
};
