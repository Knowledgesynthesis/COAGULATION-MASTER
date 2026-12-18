/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { Frame, Stat } from './Frame';
import { Slider, Toggle, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Button } from '@/components/ui/Button';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as A from '@/lib/clinical/anticoag';

/* ───────────────────────── shared bits */

const f0 = (v: number) => (Number.isFinite(v) ? Math.round(v).toLocaleString() : '–');
const f1 = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '–');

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

const flagTone: Record<'ok' | 'caution' | 'avoid', { hue: number; word: string }> = {
  ok: { hue: 150, word: 'Label dose' },
  caution: { hue: 40, word: 'Reduced, watch renal function' },
  avoid: { hue: 0, word: 'Not recommended' },
};

/* ───────────────────────── 1. DOAC dose calculator */

type DosePreset = 'typical' | 'elderly' | 'ckd' | 'young';
const DOSE_PRESETS: Record<DosePreset, { l: string; age: number; wt: number; cr: number; female: boolean }> = {
  typical: { l: 'Man 68 y, 84 kg', age: 68, wt: 84, cr: 1.1, female: false },
  elderly: { l: 'Woman 84 y, 54 kg', age: 84, wt: 54, cr: 1.3, female: true },
  ckd: { l: 'Man 76 y, 70 kg, CKD', age: 76, wt: 70, cr: 2.4, female: false },
  young: { l: 'Man 54 y, 95 kg', age: 54, wt: 95, cr: 0.7, female: false },
};

function DoacDose() {
  const [age, setAge] = useState(68);
  const [wt, setWt] = useState(84);
  const [cr, setCr] = useState(1.1);
  const [female, setFemale] = useState(false);
  const [units, setUnits] = useState<'mgdl' | 'umol'>('mgdl');
  const [ind, setInd] = useState<A.Indication>('af');
  const [pgp, setPgp] = useState(false);

  const creatMgDl = units === 'mgdl' ? cr : A.umolToMgdl(cr);
  const crcl = A.crCl({ ageY: age, weightKg: wt, creatMgDl, female });
  const drugs: A.Doac[] = ['apixaban', 'rivaroxaban', 'edoxaban', 'dabigatran'];
  const results = drugs.map((d) => A.doacDose(d, ind, { ageY: age, weightKg: wt, creatMgDl, crcl, pgpInhibitor: pgp }));

  return (
    <Frame id="doac-dose" title="DOAC dose by the label" sub="Creatinine clearance by Cockcroft-Gault with actual body weight, then each drug's own rule for this indication." src={['ac-eliquis', 'ac-xarelto', 'ac-savaysa', 'ac-pradaxa', 'ac-cockcroft-1976']}>
      <Chips label="Preset" active={undefined} items={Object.entries(DOSE_PRESETS).map(([v, p]) => ({ v: v as DosePreset, l: p.l }))}
        onPick={(v) => { const p = DOSE_PRESETS[v]; setAge(p.age); setWt(p.wt); setFemale(p.female); setUnits('mgdl'); setCr(p.cr); }} />

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Age" value={age} min={18} max={100} unit=" y" onChange={setAge} />
        <Slider label="Weight" value={wt} min={35} max={160} unit=" kg" onChange={setWt} />
        <div>
          <Segmented label="Creatinine units" value={units} onChange={(u) => { setUnits(u); setCr(u === 'umol' ? Math.round(cr * 88.4) : Math.round((cr / 88.4) * 10) / 10); }}
            options={[{ v: 'mgdl', l: 'mg/dL' }, { v: 'umol', l: 'µmol/L' }]} />
          <div className="mt-2">
            {units === 'mgdl'
              ? <Slider label="Creatinine" value={cr} min={0.4} max={5} step={0.1} unit=" mg/dL" onChange={setCr} />
              : <Slider label="Creatinine" value={cr} min={35} max={440} step={5} unit=" µmol/L" onChange={setCr} />}
          </div>
        </div>
        <div className="space-y-2">
          <Toggle label="Female" on={female} onChange={setFemale} hint="Cockcroft-Gault multiplies by 0.85" />
          <Toggle label="Strong P-gp and CYP3A4 inhibitor" on={pgp} onChange={setPgp} hint="e.g. ketoconazole, clarithromycin, ritonavir" />
        </div>
      </div>

      <div className="mt-3">
        <Segmented label="Indication" value={ind} onChange={setInd}
          options={[{ v: 'af', l: 'Atrial fibrillation' }, { v: 'vte-acute', l: 'Acute VTE' }, { v: 'vte-extended', l: 'Extended VTE' }]} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Creatinine clearance" value={`${f0(crcl)} mL/min`} tone={crcl < 30 ? 'hsl(0 70% 45%)' : crcl < 50 ? 'hsl(40 80% 40%)' : undefined} />
        <Stat label="Creatinine used" value={`${f1(creatMgDl)} mg/dL`} />
        <Stat label="Apixaban criteria met" value={`${[age >= 80, wt <= 60, creatMgDl >= 1.5].filter(Boolean).length} of 3`} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        CrCl = (140 − {age}) × {f0(wt)} ÷ (72 × {f1(creatMgDl)}){female ? ' × 0.85' : ''} = {f0(crcl)} mL/min
      </p>

      <div className="mt-3 space-y-2" aria-live="polite">
        {results.map((r) => (
          <div key={r.drug} className="rounded-xl border p-3" style={{ borderColor: `hsl(${flagTone[r.flag].hue} 60% 50% / .5)`, background: `hsl(${flagTone[r.flag].hue} 70% 50% / .08)` }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold">{A.DOAC_LABEL[r.drug].name}</span>
              <span className="text-sm font-semibold tabular-nums">{r.dose}</span>
            </div>
            <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
              {r.reasons.map((x) => <li key={x}>{x}</li>)}
              <li>Half-life {A.DOAC_LABEL[r.drug].halfLifeH[0]}{A.DOAC_LABEL[r.drug].halfLifeH[1] !== A.DOAC_LABEL[r.drug].halfLifeH[0] ? `-${A.DOAC_LABEL[r.drug].halfLifeH[1]}` : ''} h, renal clearance {A.DOAC_LABEL[r.drug].renalPct}%</li>
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">A reported eGFR in mL/min/1.73 m² is not this number and can place a light, elderly patient in the wrong band.</p>
    </Frame>
  );
}

/* ───────────────────────── 2. Heparin nomogram simulator */

type HepMode = 'vte' | 'acs' | 'ped-infant' | 'ped-child';

function HeparinNomogram() {
  const [mode, setMode] = useState<HepMode>('vte');
  const [wt, setWt] = useState(80);
  const [aptt, setAptt] = useState(33);
  const [log, setLog] = useState<A.HepStep[]>([]);
  const ped = mode === 'ped-infant' || mode === 'ped-child';
  const start = A.hepStart(wt, mode);
  const rate = log.length ? log[log.length - 1].rateAfter : start.rateUkgH;
  const band = ped ? [60, 85] : [46, 70];

  const add = () => {
    const step = ped ? A.hepAdjustPed(aptt, rate, wt) : A.hepAdjust(aptt, rate, wt);
    setLog([...log, step]);
  };
  const reset = () => setLog([]);

  const pts: [number, number][] = log.map((s, i) => [i + 1, s.aptt]);

  return (
    <Frame id="heparin-nomogram" title="Weight-based heparin nomogram" sub="Enter each aPTT in turn; the nomogram sets the rebolus and the new rate." src={['ac-raschke-1993', 'ac-garcia-2012', 'ac-monagle-2012']}>
      <Segmented label="Protocol" value={mode} onChange={(m) => { setMode(m); setLog([]); setWt(m.startsWith('ped') ? (m === 'ped-infant' ? 6 : 20) : 80); setAptt(m.startsWith('ped') ? 45 : 33); }}
        options={[{ v: 'vte', l: 'Adult VTE' }, { v: 'acs', l: 'Adult ACS' }, { v: 'ped-infant', l: 'Infant <1 y' }, { v: 'ped-child', l: 'Child >1 y' }]} />

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Weight" value={wt} min={ped ? 3 : 40} max={ped ? 50 : 160} unit=" kg" onChange={(v) => { setWt(v); setLog([]); }} />
        <Slider label="Next aPTT result" value={aptt} min={15} max={200} unit=" s" onChange={setAptt} hint={`Therapeutic ${band[0]}-${band[1]} s in this protocol`} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Starting bolus" value={`${f0(start.bolusU)} U`} />
        <Stat label="Starting rate" value={`${start.rateUkgH} U/kg/h`} />
        <Stat label="Current rate" value={`${rate} U/kg/h (${f0(rate * wt)} U/h)`} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{start.note}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button onClick={add}>Apply this aPTT</Button>
        <Button variant="outline" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</Button>
      </div>

      {log.length > 0 && (
        <>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-0 text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr><th className="py-1 pr-2">Check</th><th className="py-1 pr-2">aPTT</th><th className="py-1 pr-2">Band</th><th className="py-1 pr-2">Bolus</th><th className="py-1">Rate</th></tr>
              </thead>
              <tbody>
                {log.map((s, i) => (
                  <tr key={i} className="border-t">
                    <td className="py-1 pr-2 tabular-nums">{i + 1}</td>
                    <td className="py-1 pr-2 tabular-nums">{s.aptt} s</td>
                    <td className="py-1 pr-2 text-xs">{s.band}{s.holdMin ? `, hold ${s.holdMin} min` : ''}</td>
                    <td className="py-1 pr-2 tabular-nums">{s.bolusU ? `${f0(s.bolusU)} U` : '–'}</td>
                    <td className="py-1 tabular-nums">{s.rateBefore} → {s.rateAfter} U/kg/h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3">
            <Plot w={360} h={190} x={[0.5, Math.max(4, log.length + 0.5)]} y={[0, 160]} xLabel="aPTT check" yLabel="aPTT (s)"
              xTicks={log.map((_, i) => i + 1)} yTicks={[0, 40, 80, 120, 160]} title="aPTT against the therapeutic band">
              {(sx, sy) => (
                <>
                  <rect x={sx(0.5)} y={sy(band[1])} width={Math.max(1, sx(Math.max(4, log.length + 0.5)) - sx(0.5))} height={Math.max(1, sy(band[0]) - sy(band[1]))} fill="hsl(150 70% 45% / .18)" />
                  <path d={pathOf(pts, sx, sy)} fill="none" stroke="hsl(160 70% 45%)" strokeWidth={2} />
                  {pts.map(([x, y]) => <circle key={x} cx={sx(x)} cy={sy(y)} r={3.5} fill="hsl(160 70% 45%)" />)}
                </>
              )}
            </Plot>
          </div>
          <div className="mt-2">
            {(() => {
              const last = log[log.length - 1];
              const inBand = last.aptt > band[0] - 1 && last.aptt <= band[1];
              const tone: Tone = inBand ? 'ok' : last.aptt > band[1] ? 'stop' : 'warn';
              return (
                <Verdict tone={tone} title={inBand ? 'Therapeutic: no change' : last.aptt > band[1] ? 'Above range' : 'Below range'}>
                  {inBand
                    ? `The aPTT corresponds to anti-Xa 0.3-0.7 IU/mL in this laboratory. Keep ${last.rateAfter} U/kg/h and recheck in 6 h (4 h on the paediatric protocol).`
                    : `${last.band}: ${last.bolusU ? `rebolus ${f0(last.bolusU)} U and ` : ''}${last.holdMin ? `hold ${last.holdMin} min, then ` : ''}run ${last.rateAfter} U/kg/h (${f0(last.rateAfter * wt)} U/h), then recheck.`}
                </Verdict>
              );
            })()}
          </div>
        </>
      )}
      {log.length === 0 && <p className="mt-3 text-sm text-muted-foreground">Set the first aPTT and apply it. A persistently low aPTT on more than 35,000 U/day is heparin resistance: measure antithrombin activity and switch to anti-Xa.</p>}
    </Frame>
  );
}

/* ───────────────────────── 3. Warfarin course simulator */

function WarfarinSim() {
  const [dose, setDose] = useState(5);
  const [load, setLoad] = useState(false);
  const [slow, setSlow] = useState(false);
  const [tmp, setTmp] = useState(false);
  const [rif, setRif] = useState(false);

  const course = useMemo(() => A.warfarinCourse(dose, 14, { load: load ? 10 : undefined, loadDays: 2, cyp2c9Slow: slow, inhibitor: tmp, inducer: rif }), [dose, load, slow, tmp, rif]);
  const inrPts: [number, number][] = course.map((p) => [p.day, p.inr]);
  const viiPts: [number, number][] = course.map((p) => [p.day, p.vii]);
  const iiPts: [number, number][] = course.map((p) => [p.day, p.ii]);
  const pcPts: [number, number][] = course.map((p) => [p.day, p.protC]);
  const day = A.firstTherapeuticDay(course);
  const peak = Math.max(...course.map((p) => p.inr));
  const final = course[course.length - 1];

  const tone: Tone = peak >= 5 ? 'stop' : final.inr >= 2 && final.inr <= 3 ? 'ok' : 'warn';

  return (
    <Frame id="warfarin-sim" title="Warfarin: factor levels and INR, days 0-14" sub="An illustrative kinetic model built from the published factor half-lives. Not a dosing calculator." src={['ac-coumadin', 'ac-holbrook-2012', 'ac-cpic-2017']}>
      <Slider label="Daily dose" value={dose} min={1} max={10} step={0.5} unit=" mg" onChange={setDose} accent="hsl(160 70% 45%)" />
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Toggle label="Load 10 mg for 2 days" on={load} onChange={setLoad} hint="CHEST 2012 option in healthy outpatients" />
        <Toggle label="CYP2C9 / VKORC1 sensitive" on={slow} onChange={setSlow} hint="Label expects 0.5-2 mg/day" />
        <Toggle label="Trimethoprim-sulfamethoxazole" on={tmp} onChange={(v) => { setTmp(v); if (v) setRif(false); }} hint="CYP2C9 inhibition: INR rises" />
        <Toggle label="Rifampin" on={rif} onChange={(v) => { setRif(v); if (v) setTmp(false); }} hint="Induction: INR falls" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="INR day 14" value={final.inr.toFixed(1)} />
        <Stat label="Peak INR" value={peak.toFixed(1)} tone={peak >= 5 ? 'hsl(0 70% 45%)' : undefined} />
        <Stat label="First day INR ≥2" value={day == null ? 'not reached' : `day ${day}`} />
        <Stat label="Protein C day 2" value={`${course[2]?.protC ?? 100}%`} />
      </div>

      <div className="mt-3">
        <Plot w={360} h={210} x={[0, 14]} y={[0, 6]} xLabel="Day" yLabel="INR" xTicks={[0, 2, 4, 6, 8, 10, 12, 14]} yTicks={[1, 2, 3, 4, 5, 6]} title="INR over the first two weeks">
          {(sx, sy) => (
            <>
              <rect x={sx(0)} y={sy(3)} width={sx(14) - sx(0)} height={Math.max(1, sy(2) - sy(3))} fill="hsl(150 70% 45% / .18)" />
              <path d={pathOf(inrPts, sx, sy)} fill="none" stroke="hsl(160 70% 45%)" strokeWidth={2.5} />
            </>
          )}
        </Plot>
        <Plot w={360} h={190} x={[0, 14]} y={[0, 100]} xLabel="Day" yLabel="Activity (%)" xTicks={[0, 2, 4, 6, 8, 10, 12, 14]} yTicks={[0, 25, 50, 75, 100]} title="Factor VII, factor II and protein C activity">
          {(sx, sy) => (
            <>
              <path d={pathOf(viiPts, sx, sy)} fill="none" stroke="hsl(40 80% 50%)" strokeWidth={2} />
              <path d={pathOf(iiPts, sx, sy)} fill="none" stroke="hsl(210 70% 50%)" strokeWidth={2} />
              <path d={pathOf(pcPts, sx, sy)} fill="none" stroke="hsl(340 70% 50%)" strokeWidth={2} strokeDasharray="4 3" />
            </>
          )}
        </Plot>
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span><span className="mr-1 inline-block h-2 w-3 align-middle" style={{ background: 'hsl(40 80% 50%)' }} />Factor VII (t½ 4-6 h)</span>
          <span><span className="mr-1 inline-block h-2 w-3 align-middle" style={{ background: 'hsl(210 70% 50%)' }} />Factor II (t½ 60 h)</span>
          <span><span className="mr-1 inline-block h-2 w-3 align-middle" style={{ background: 'hsl(340 70% 50%)' }} />Protein C (t½ ~8 h)</span>
        </div>
      </div>

      <div className="mt-3">
        <Verdict tone={tone} title={peak >= 5 ? `Overshoot: peak INR ${peak.toFixed(1)}` : final.inr >= 2 && final.inr <= 3 ? 'Settles in range' : final.inr < 2 ? 'Subtherapeutic at day 14' : 'Above range at day 14'}>
          Factor VII and protein C fall within the first day, so the INR moves before factor II does: an early INR in range is a factor VII effect, not full anticoagulation, and the protein C trough is why an unheparinised patient on a large loading dose can clot (warfarin-induced skin necrosis). {rif && 'Rifampin induces clearance, so this patient needs a higher dose and retitration when the antibiotic stops. '}{tmp && 'Trimethoprim-sulfamethoxazole inhibits CYP2C9, so the INR climbs on an unchanged dose. '}{slow && 'A sensitive CYP2C9/VKORC1 genotype shifts the expected maintenance dose to 0.5-2 mg/day. '}Overlap heparin for at least 5 days and until the INR is 2.0 or more on two occasions.
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 4. Drug by test matrix */

type Cell = { effect: 'up' | 'down' | 'none' | 'false-up' | 'false-pos' | 'var'; why: string };
const TESTS_ROW = ['PT / INR', 'aPTT', 'Thrombin time', 'Anti-Xa', 'Clauss fibrinogen', 'dRVVT', 'APC resistance', 'Protein S activity', 'Antithrombin activity'] as const;
const DRUG_ROWS: { drug: string; cells: Cell[] }[] = [
  {
    drug: 'Unfractionated heparin',
    cells: [
      { effect: 'none', why: 'Little effect at therapeutic levels; most PT reagents contain a heparin neutraliser.' },
      { effect: 'up', why: 'The monitoring test: therapeutic range is the local aPTT that matches anti-Xa 0.3-0.7 IU/mL.' },
      { effect: 'up', why: 'Markedly prolonged, which is why the thrombin time detects heparin and direct thrombin inhibitors.' },
      { effect: 'up', why: 'Measured with a heparin-calibrated assay, target 0.3-0.7 IU/mL.' },
      { effect: 'none', why: 'Clauss reagents contain a heparin neutraliser, so fibrinogen reads true at therapeutic levels.' },
      { effect: 'false-pos', why: 'Heparin can cause a false-positive lupus anticoagulant unless the reagent contains a neutraliser.' },
      { effect: 'var', why: 'Clot-based assays are affected; interpret off drug.' },
      { effect: 'var', why: 'Clot-based protein S assays are unreliable on heparin.' },
      { effect: 'none', why: 'Antithrombin activity is measured directly; heparin is the cofactor the assay supplies anyway. Prolonged heparin therapy can lower it modestly.' },
    ],
  },
  {
    drug: 'LMWH / fondaparinux',
    cells: [
      { effect: 'none', why: 'No useful change.' },
      { effect: 'none', why: 'The label is explicit that the aPTT is not an adequate measure of LMWH effect.' },
      { effect: 'none', why: 'Little anti-IIa activity, so the thrombin time barely moves.' },
      { effect: 'up', why: 'The only usable measure: calibrate for LMWH, or for fondaparinux specifically, never for unfractionated heparin.' },
      { effect: 'none', why: 'No meaningful effect.' },
      { effect: 'false-pos', why: 'Can interfere with lupus anticoagulant testing; test off drug.' },
      { effect: 'var', why: 'Clot-based assays are affected.' },
      { effect: 'var', why: 'Clot-based assays are affected.' },
      { effect: 'none', why: 'No direct effect on the assay.' },
    ],
  },
  {
    drug: 'Warfarin',
    cells: [
      { effect: 'up', why: 'The monitoring test, reported as the INR; factor VII falls first, so the PT moves first.' },
      { effect: 'up', why: 'Prolonged at higher intensities as factors II, IX and X fall.' },
      { effect: 'none', why: 'Fibrinogen and thrombin are unaffected.' },
      { effect: 'none', why: 'No anti-Xa activity.' },
      { effect: 'none', why: 'Fibrinogen is not vitamin K-dependent.' },
      { effect: 'false-pos', why: 'Reduced factors prolong the screen; dRVVT testing on warfarin needs mixing or an alternative approach.' },
      { effect: 'var', why: 'Clot-based ratio unreliable; use genotyping for factor V Leiden instead.' },
      { effect: 'down', why: 'Protein S is vitamin K-dependent, so activity is genuinely low: never diagnose deficiency on warfarin.' },
      { effect: 'none', why: 'Antithrombin is not vitamin K-dependent, so it reads true.' },
    ],
  },
  {
    drug: 'Dabigatran',
    cells: [
      { effect: 'var', why: 'Relatively insensitive; a normal PT does not exclude dabigatran.' },
      { effect: 'up', why: 'Usually prolonged, but a normal aPTT is insufficient to exclude dabigatran.' },
      { effect: 'up', why: 'Exquisitely sensitive. A normal thrombin time effectively excludes a relevant level.' },
      { effect: 'none', why: 'No direct anti-Xa activity, though some assays show interference.' },
      { effect: 'var', why: 'Usually unaffected, but factitiously low at higher concentrations with some reagents.' },
      { effect: 'false-pos', why: 'Thrombin inhibition prolongs the screen and can mimic a lupus anticoagulant.' },
      { effect: 'var', why: 'Clot-based ratio unreliable.' },
      { effect: 'false-up', why: 'Clot-based protein S activity is falsely raised, hiding a deficiency.' },
      { effect: 'false-up', why: 'Falsely raised in a factor IIa-based antithrombin assay, since the drug inhibits the assay\'s own enzyme.' },
    ],
  },
  {
    drug: 'Apixaban',
    cells: [
      { effect: 'none', why: 'Often normal at therapeutic levels: the PT cannot exclude apixaban.' },
      { effect: 'none', why: 'Not reliably prolonged.' },
      { effect: 'none', why: 'No effect on thrombin.' },
      { effect: 'up', why: 'A drug-calibrated anti-Xa assay gives the level; a heparin-calibrated assay shows measurable activity but not a valid number.' },
      { effect: 'none', why: 'Clauss fibrinogen is essentially unaffected.' },
      { effect: 'var', why: 'Both false positives and false negatives have been reported with apixaban.' },
      { effect: 'var', why: 'Can give a falsely normal (false-negative) ratio.' },
      { effect: 'false-up', why: 'Clot-based protein C and protein S activity are falsely raised.' },
      { effect: 'false-up', why: 'Falsely raised in a factor Xa-based antithrombin assay.' },
    ],
  },
  {
    drug: 'Rivaroxaban / edoxaban',
    cells: [
      { effect: 'up', why: 'Both prolong the PT, reagent-dependently; the INR is still not a valid measure of effect.' },
      { effect: 'var', why: 'Variable and unreliable.' },
      { effect: 'none', why: 'No effect on thrombin.' },
      { effect: 'up', why: 'Drug-calibrated anti-Xa gives the level.' },
      { effect: 'none', why: 'Essentially unaffected.' },
      { effect: 'false-pos', why: 'False-positive dRVVT is a particular risk with rivaroxaban.' },
      { effect: 'var', why: 'Can give a falsely normal ratio.' },
      { effect: 'false-up', why: 'Clot-based protein C and protein S activity are falsely raised.' },
      { effect: 'false-up', why: 'Falsely raised in a factor Xa-based antithrombin assay.' },
    ],
  },
  {
    drug: 'Argatroban / bivalirudin',
    cells: [
      { effect: 'up', why: 'Argatroban raises the INR substantially: stop the infusion at an INR above 4 and recheck after 4-6 h.' },
      { effect: 'up', why: 'The monitoring test for argatroban: 1.5-3 times baseline, not above 100 s.' },
      { effect: 'up', why: 'Markedly prolonged.' },
      { effect: 'none', why: 'No anti-Xa activity.' },
      { effect: 'var', why: 'Can read low at high drug levels with thrombin-based reagents.' },
      { effect: 'false-pos', why: 'Thrombin inhibition can mimic a lupus anticoagulant.' },
      { effect: 'var', why: 'Clot-based assays affected.' },
      { effect: 'false-up', why: 'Clot-based activity falsely raised.' },
      { effect: 'false-up', why: 'Falsely raised in a factor IIa-based assay.' },
    ],
  },
];

const EFFECT_STYLE: Record<Cell['effect'], { label: string; hue: number }> = {
  up: { label: '↑', hue: 0 },
  down: { label: '↓', hue: 210 },
  none: { label: '–', hue: 150 },
  'false-up': { label: '↑ false', hue: 40 },
  'false-pos': { label: 'false +', hue: 40 },
  var: { label: '~', hue: 280 },
};

function DrugLabMatrix() {
  const [sel, setSel] = useState<{ r: number; c: number } | null>({ r: 4, c: 0 });
  const cell = sel ? DRUG_ROWS[sel.r].cells[sel.c] : null;
  return (
    <Frame id="drug-lab-matrix" title="Which drug changes which test" sub="Tap a cell for the reason. ↑ and ↓ are real effects, 'false' marks an artefact of the assay design." src={['ac-moser-2021', 'ac-garcia-2012', 'ac-coumadin', 'ac-argatroban', 'ac-lovenox']}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 bg-card py-1 pr-2 font-medium">Drug</th>
              {TESTS_ROW.map((t) => <th key={t} className="px-1 py-1 text-center font-medium">{t}</th>)}
            </tr>
          </thead>
          <tbody>
            {DRUG_ROWS.map((row, r) => (
              <tr key={row.drug} className="border-t">
                <th scope="row" className="sticky left-0 bg-card py-1 pr-2 text-left font-medium">{row.drug}</th>
                {row.cells.map((c, ci) => {
                  const st = EFFECT_STYLE[c.effect];
                  const on = sel?.r === r && sel?.c === ci;
                  return (
                    <td key={ci} className="p-0.5 text-center">
                      <button type="button" onClick={() => setSel({ r, c: ci })} aria-pressed={on}
                        aria-label={`${row.drug}, ${TESTS_ROW[ci]}: ${st.label}`}
                        className={cn('w-full rounded-md px-1 py-1 text-[11px] font-semibold transition hover:ring-1 hover:ring-primary', on && 'ring-2 ring-primary')}
                        style={{ background: `hsl(${st.hue} 70% 50% / .15)`, color: `hsl(${st.hue} 70% 35%)` }}>
                        {st.label}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cell && sel && (
        <div className="mt-3 rounded-xl bg-muted/60 p-3 text-sm" aria-live="polite">
          <span className="font-semibold">{DRUG_ROWS[sel.r].drug} × {TESTS_ROW[sel.c]}: </span>{cell.why}
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Rule of thumb: a clot-based assay measures whatever the drug does to clotting, so protein C, protein S and APC resistance are all unreadable on a DOAC. A chromogenic protein C assay is not.</p>
    </Frame>
  );
}

/* ───────────────────────── 5. Reversal engine */

type RevDrug = 'warfarin' | 'apixaban' | 'rivaroxaban' | 'edoxaban' | 'dabigatran' | 'ufh' | 'enoxaparin' | 'fondaparinux';
const REV_T12: Record<RevDrug, number> = { warfarin: 40, apixaban: 12, rivaroxaban: 9, edoxaban: 12, dabigatran: 14, ufh: 1.5, enoxaparin: 5, fondaparinux: 19 };
const REV_NAME: Record<RevDrug, string> = { warfarin: 'Warfarin', apixaban: 'Apixaban', rivaroxaban: 'Rivaroxaban', edoxaban: 'Edoxaban', dabigatran: 'Dabigatran', ufh: 'Unfractionated heparin', enoxaparin: 'Enoxaparin', fondaparinux: 'Fondaparinux' };

function ReversalEngine() {
  const [drug, setDrug] = useState<RevDrug>('warfarin');
  const [hours, setHours] = useState(4);
  const [wt, setWt] = useState(80);
  const [inr, setInr] = useState(4.8);
  const [crcl, setCrcl] = useState(60);
  const [severity, setSeverity] = useState<'minor' | 'major' | 'critical'>('critical');

  const t12 = REV_T12[drug] * (drug === 'dabigatran' && crcl < 50 ? 1.8 : drug === 'enoxaparin' && crcl < 30 ? 1.6 : 1);
  const left = A.fractionLeft(hours, t12);
  const halfLives = A.halfLivesElapsed(hours, t12);
  const kc = A.kcentraDose(inr, wt);
  const prot = drug === 'enoxaparin' ? A.protamineEnox(Math.round(wt), hours) : A.protamineUFH(1300 * Math.min(3, hours));

  const plan = useMemo(() => {
    const adjuncts = 'Stop the drug, apply local and mechanical haemostasis, treat the lesion, transfuse red cells for anaemia. Tranexamic acid within 3 h is for trauma; desmopressin is for uraemic platelet dysfunction.';
    if (severity === 'minor') {
      return { tone: 'ok' as const, title: 'No reversal agent', body: `Minor or nuisance bleeding does not need a reversal agent. Hold the next dose if needed: about ${(left * 100).toFixed(0)}% of the drug is still present (${halfLives.toFixed(1)} half-lives at ${t12.toFixed(0)} h). ${adjuncts}` };
    }
    if (drug === 'warfarin') {
      return { tone: 'stop' as const, title: `4F-PCC ${f0(kc.units)} U plus vitamin K 5-10 mg by slow IV infusion`, body: `${kc.band}: ${kc.perKg} U/kg × ${kc.weightUsed} kg${kc.capped ? ` capped at the band maximum of ${f0(kc.maxUnits)} U` : ''} = ${f0(kc.units)} U. Weight above 100 kg is capped at 100 kg. Vitamin K every time, because the concentrate clears in hours while warfarin is still working. Repeat dosing is not recommended. ${adjuncts}` };
    }
    if (drug === 'dabigatran') {
      return { tone: 'stop' as const, title: 'Idarucizumab 5 g IV (two 2.5 g vials)', body: `About ${(left * 100).toFixed(0)}% of the dose remains (${halfLives.toFixed(1)} half-lives at an estimated ${t12.toFixed(0)} h${crcl < 50 ? ', prolonged by renal impairment' : ''}). If idarucizumab is unavailable: PCC or activated PCC 50 U/kg to a maximum of 4,000 U, and haemodialysis removes about 49% in 4 h. Restart dabigatran after 24 h when it is safe. ${adjuncts}` };
    }
    if (drug === 'apixaban' || drug === 'rivaroxaban' || drug === 'edoxaban') {
      return { tone: 'stop' as const, title: '4F-PCC at a fixed dose of 2,000 U (or activated PCC 50 U/kg)', body: `Andexanet has not been manufactured for or sold in the United States since 22 December 2025, so 4F-PCC is the available option for severe or life-threatening bleeding. About ${(left * 100).toFixed(0)}% of the dose remains (${halfLives.toFixed(1)} half-lives at ${t12.toFixed(0)} h); after 4-5 half-lives there is little left to reverse and a concentrate adds only thrombotic risk. ${adjuncts}` };
    }
    if (drug === 'ufh') {
      return { tone: 'warn' as const, title: `Protamine about ${f1(prot.mg)} mg by slow IV injection over 10 minutes`, body: `Count only the heparin given in the last 2-3 h at 1 mg per 100 units (here modelled on 1,300 U/h for ${Math.min(3, hours)} h${prot.capped ? '; capped at 50 mg per dose' : ''}). Watch for hypotension and anaphylactoid reactions, and recheck the aPTT because heparin rebound appears 30 minutes to 18 hours later. ${adjuncts}` };
    }
    if (drug === 'enoxaparin') {
      return { tone: 'warn' as const, title: `Protamine about ${f1(prot.mg)} mg (partial reversal only)`, body: `${hours <= 8 ? '1 mg per 1 mg of enoxaparin within 8 h' : '0.5 mg per 1 mg beyond 8 h or for a repeat dose'}, modelled on a ${f0(wt)} mg dose${prot.capped ? ', capped at 50 mg per dose' : ''}. Anti-Xa activity is never completely neutralised, with a maximum of about 60%. ${adjuncts}` };
    }
    return { tone: 'stop' as const, title: 'No antidote exists', body: `Fondaparinux is not neutralised by protamine and has a half-life of 17-21 h, prolonged further by renal impairment because up to 77% is excreted unchanged in urine; about ${(left * 100).toFixed(0)}% remains at ${hours} h. Support, transfuse and treat the lesion; activated PCC has been used in desperation without good evidence. ${adjuncts}` };
  }, [drug, severity, left, halfLives, t12, kc, prot, hours, wt, crcl]);

  const pts: [number, number][] = Array.from({ length: 49 }, (_, i) => [i, A.fractionLeft(i, t12) * 100]);

  return (
    <Frame id="reversal-engine" title="Reversal engine" sub="Drug, time since the last dose, renal function and bleed severity decide the agent and its dose." src={['ac-acc-ecdp-2020', 'ac-kcentra', 'ac-praxbind', 'ac-fda-andexxa-2025', 'ac-protamine', 'ac-lovenox']}>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Anticoagulant</span>
          <select value={drug} onChange={(e) => setDrug(e.target.value as RevDrug)} className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm">
            {(Object.keys(REV_NAME) as RevDrug[]).map((d) => <option key={d} value={d}>{REV_NAME[d]}</option>)}
          </select>
        </label>
        <Segmented label="Bleed severity" value={severity} onChange={setSeverity}
          options={[{ v: 'minor', l: 'Minor' }, { v: 'major', l: 'Major' }, { v: 'critical', l: 'Critical site' }]} />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Hours since the last dose" value={hours} min={0} max={48} unit=" h" onChange={setHours} />
        <Slider label="Weight" value={wt} min={40} max={160} unit=" kg" onChange={setWt} />
        <Slider label="Creatinine clearance" value={crcl} min={10} max={140} unit=" mL/min" onChange={setCrcl} />
        {drug === 'warfarin' && <Slider label="INR" value={inr} min={1.5} max={9} step={0.1} onChange={setInr} />}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Estimated half-life" value={`${t12.toFixed(0)} h`} />
        <Stat label="Half-lives elapsed" value={halfLives.toFixed(1)} />
        <Stat label="Drug remaining" value={`${(left * 100).toFixed(0)}%`} tone={left < 0.06 ? 'hsl(150 70% 35%)' : undefined} />
      </div>

      <div className="mt-3">
        <Plot w={360} h={180} x={[0, 48]} y={[0, 100]} xLabel="Hours since the last dose" yLabel="Drug remaining (%)" xTicks={[0, 12, 24, 36, 48]} yTicks={[0, 25, 50, 75, 100]} title="Drug decay since the last dose">
          {(sx, sy) => (
            <>
              <line x1={sx(0)} x2={sx(48)} y1={sy(6)} y2={sy(6)} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="4 3" className="text-muted-foreground" />
              <path d={pathOf(pts, sx, sy)} fill="none" stroke="hsl(150 70% 45%)" strokeWidth={2.5} />
              <circle cx={sx(Math.min(48, hours))} cy={sy(left * 100)} r={4} fill="hsl(0 70% 50%)" />
            </>
          )}
        </Plot>
        <p className="text-xs text-muted-foreground">The dashed line is about 6%: four half-lives, where there is little drug left to reverse.</p>
      </div>

      <div className="mt-3">
        <Verdict tone={plan.tone} title={plan.title}>{plan.body}</Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Record the thrombotic risk you are accepting: Kcentra carries a boxed thromboembolism warning, and reversal is most tempting in exactly the patients who clot.</p>
    </Frame>
  );
}

/* ───────────────────────── 6. Protamine calculator */

function ProtamineCalc() {
  const [mode, setMode] = useState<'ufh-infusion' | 'ufh-bolus' | 'enoxaparin' | 'paediatric'>('ufh-infusion');
  const [rate, setRate] = useState(1300);
  const [hoursCounted, setHoursCounted] = useState(2);
  const [bolus, setBolus] = useState(5000);
  const [enox, setEnox] = useState(70);
  const [hoursSince, setHoursSince] = useState(5);
  const [pedUnits, setPedUnits] = useState(1200);
  const [pedMin, setPedMin] = useState(45);

  let mg = 0, rule = '', note = '', capped = false;
  if (mode === 'ufh-infusion') {
    const units = rate * hoursCounted;
    const r = A.protamineUFH(units);
    mg = r.mg; capped = r.capped;
    rule = `${f0(units)} U in the last ${hoursCounted} h ÷ 100 = ${f1(r.uncapped)} mg`;
    note = 'Only heparin given in the last 2-3 h counts, because the half-life is 0.5-2 h. Counting a whole day gives a dangerous overdose.';
  } else if (mode === 'ufh-bolus') {
    const r = A.protamineUFH(bolus * A.fractionLeft(hoursSince, 1.5));
    mg = r.mg; capped = r.capped;
    rule = `${f0(bolus)} U × ${(A.fractionLeft(hoursSince, 1.5) * 100).toFixed(0)}% still present at ${hoursSince} h ÷ 100 = ${f1(r.uncapped)} mg`;
    note = 'A bolus decays with a half-life of about 1.5 h, so the protamine requirement falls rapidly with time.';
  } else if (mode === 'enoxaparin') {
    const r = A.protamineEnox(enox, hoursSince);
    mg = r.mg; capped = r.capped;
    rule = `${enox} mg × ${r.ratio} mg per mg (${hoursSince <= 8 ? 'within 8 h' : 'beyond 8 h'}) = ${f1(r.uncapped)} mg`;
    note = `Anti-Xa activity is never completely neutralised, a maximum of about 60%. ${r.note}`;
  } else {
    const r = A.protaminePedUFH(pedUnits, pedMin);
    mg = r.mg; capped = r.capped;
    rule = `${f0(pedUnits)} U ÷ 100 × ${r.per100} mg (${r.band}) = ${f1(mg)} mg`;
    note = 'Infuse at no more than 5 mg/min of a 10 mg/mL solution.';
  }

  return (
    <Frame id="protamine-calc" title="Protamine dose" sub="One rule per heparin: units in the last 2-3 h for UFH, milligram for milligram for enoxaparin, time bands for children." src={['ac-protamine', 'ac-lovenox', 'ac-monagle-2012', 'ac-garcia-2012']}>
      <Segmented label="Situation" value={mode} onChange={setMode}
        options={[{ v: 'ufh-infusion', l: 'UFH infusion' }, { v: 'ufh-bolus', l: 'UFH bolus' }, { v: 'enoxaparin', l: 'Enoxaparin' }, { v: 'paediatric', l: 'Child, UFH' }]} />

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {mode === 'ufh-infusion' && <>
          <Slider label="Infusion rate" value={rate} min={200} max={3000} step={50} unit=" U/h" onChange={setRate} />
          <Slider label="Hours counted" value={hoursCounted} min={1} max={3} unit=" h" onChange={setHoursCounted} hint="Never more than 3 h" />
        </>}
        {mode === 'ufh-bolus' && <>
          <Slider label="Bolus given" value={bolus} min={1000} max={10000} step={250} unit=" U" onChange={setBolus} />
          <Slider label="Hours since the bolus" value={hoursSince} min={0} max={8} step={0.5} unit=" h" onChange={setHoursSince} />
        </>}
        {mode === 'enoxaparin' && <>
          <Slider label="Enoxaparin dose given" value={enox} min={20} max={150} step={5} unit=" mg" onChange={setEnox} />
          <Slider label="Hours since the dose" value={hoursSince} min={0} max={16} step={0.5} unit=" h" onChange={setHoursSince} />
        </>}
        {mode === 'paediatric' && <>
          <Slider label="Heparin received" value={pedUnits} min={100} max={5000} step={50} unit=" U" onChange={setPedUnits} />
          <Slider label="Minutes since the dose" value={pedMin} min={5} max={240} step={5} unit=" min" onChange={setPedMin} />
        </>}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat label="Protamine dose" value={`${f1(mg)} mg`} tone={capped ? 'hsl(40 80% 40%)' : undefined} />
        <Stat label="Maximum per dose" value="50 mg" />
      </div>

      <div className="mt-3">
        <Verdict tone={capped ? 'warn' : 'ok'} title={capped ? 'Capped at 50 mg per dose' : `Give ${f1(mg)} mg by slow intravenous injection`}>
          {rule}. {note} Give over about 10 minutes: rapid injection causes hypotension, bradycardia and anaphylactoid reactions, and the risk is higher after exposure through NPH insulin, with fish allergy or after vasectomy.
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Fondaparinux is not reversed by protamine at all.</p>
    </Frame>
  );
}

/* ───────────────────────── 7. PAUSE timeline */

function PauseTimeline() {
  const [drug, setDrug] = useState<A.Doac>('apixaban');
  const [crcl, setCrcl] = useState(62);
  const [risk, setRisk] = useState<A.BleedRisk>('high');
  const [neuraxial, setNeuraxial] = useState(false);

  const effRisk: A.BleedRisk = neuraxial ? 'high' : risk;
  const plan = A.pausePlan(drug, crcl, effRisk);
  const resid = A.pauseResidual(drug, plan);
  const days = [-5, -4, -3, -2, -1, 0, 1, 2, 3];

  const stateOf = (d: number) => {
    if (d === 0) return { label: 'Procedure', hue: 210 };
    if (d < 0 && d <= plan.lastDoseDay) return { label: 'Take dose', hue: 150 };
    if (d < 0) return { label: 'No dose', hue: 40 };
    if (d < plan.resumeDay) return { label: 'No dose', hue: 40 };
    if (d === plan.resumeDay) return { label: 'Restart', hue: 150 };
    return { label: 'On drug', hue: 150 };
  };

  return (
    <Frame id="pause-timeline" title="PAUSE interruption calendar" sub="Day 0 is the procedure. The drug, the creatinine clearance and the procedural bleeding risk set every other day." src={['ac-pause-2019', 'ac-pause-tables', 'ac-pradaxa', 'ac-asra-2025']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium">Direct oral anticoagulant</span>
          <select value={drug} onChange={(e) => setDrug(e.target.value as A.Doac)} className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm">
            <option value="apixaban">Apixaban</option>
            <option value="rivaroxaban">Rivaroxaban</option>
            <option value="edoxaban">Edoxaban</option>
            <option value="dabigatran">Dabigatran</option>
          </select>
        </label>
        <Segmented label="Procedural bleeding risk" value={risk} onChange={setRisk} options={[{ v: 'low', l: 'Low' }, { v: 'high', l: 'High' }]} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Creatinine clearance" value={crcl} min={15} max={120} unit=" mL/min" onChange={setCrcl} />
        <Toggle label="Neuraxial anaesthesia planned" on={neuraxial} onChange={setNeuraxial} hint="Counts as high bleeding risk, with its own intervals" />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1 sm:grid-cols-9">
        {days.map((d) => {
          const s = stateOf(d);
          return (
            <div key={d} className="rounded-lg border p-1.5 text-center" style={{ background: `hsl(${s.hue} 70% 50% / .12)`, borderColor: `hsl(${s.hue} 60% 50% / .45)` }}>
              <div className="text-[11px] font-semibold tabular-nums">{d === 0 ? 'Day 0' : d > 0 ? `+${d}` : d}</div>
              <div className="text-[10px] leading-tight text-muted-foreground">{s.label}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Last dose" value={`day ${plan.lastDoseDay}`} />
        <Stat label="Days omitted" value={`${plan.skipBefore}`} />
        <Stat label="Restart" value={`day +${plan.resumeDay}`} />
        <Stat label="Drug left at surgery" value={`${(resid.fraction * 100).toFixed(1)}%`} />
      </div>

      <div className="mt-3">
        <Verdict tone="info" title={`${A.DOAC_LABEL[drug].name}: omit ${plan.skipBefore} day${plan.skipBefore === 1 ? '' : 's'} before, resume day +${plan.resumeDay}`}>
          {plan.note} About {resid.halfLives.toFixed(1)} half-lives pass between the last dose and the procedure, leaving roughly {(resid.fraction * 100).toFixed(1)}% of peak drug. No bridging, and no preoperative level: in PAUSE over 90% of patients were already below 50 ng/mL on this schedule alone.
          {neuraxial && ' For neuraxial anaesthesia the commonly used interval is about 72 h for a direct oral anticoagulant, longer for dabigatran with impaired renal function, and the catheter has its own placement and removal intervals.'}
        </Verdict>
      </div>
      {drug === 'dabigatran' && crcl < 50 && <p className="mt-2 text-xs text-muted-foreground">Dabigatran is the only DOAC whose interruption lengthens with renal impairment, because 80% of its clearance is renal.</p>}
    </Frame>
  );
}

/* ───────────────────────── 8. Bridging decision */

function Bridging() {
  const [indication, setIndication] = useState<'af' | 'valve' | 'vte'>('af');
  const [mitral, setMitral] = useState(false);
  const [oldAortic, setOldAortic] = useState(false);
  const [stroke3, setStroke3] = useState(false);
  const [vte3, setVte3] = useState(false);
  const [thrombophilia, setThrombophilia] = useState(false);
  const [cha, setCha] = useState(4);
  const [highBleed, setHighBleed] = useState(true);

  const d = A.bridgeDecision({ indication, mechanicalMitral: mitral, oldAorticValve: oldAortic, strokeWithin3mo: stroke3, vteWithin3mo: vte3, severeThrombophilia: thrombophilia, chaScore: cha, highBleedProc: highBleed });

  const rows: { day: string; what: string }[] = d.bridge
    ? [
      { day: 'Day −5', what: 'Stop warfarin.' },
      { day: 'Day −3', what: 'Start therapeutic LMWH as the INR falls.' },
      { day: 'Day −1', what: 'Last LMWH dose about 24 h before, at half the total daily dose. Check the INR; give oral vitamin K 1-2.5 mg if it is above 1.8.' },
      { day: 'Day 0', what: 'Procedure. An intravenous heparin bridge, if used instead, stops at least 4 h before.' },
      { day: 'Day +1', what: 'Restart warfarin 12-24 h after the procedure once haemostasis is secure.' },
      { day: highBleed ? 'Day +2 to +3' : 'Day +1', what: highBleed ? 'Restart therapeutic LMWH 48-72 h after a high-bleeding-risk procedure.' : 'Restart therapeutic LMWH at least 24 h after the procedure.' },
      { day: 'Day +5 or later', what: 'Stop LMWH once the INR is back in range on two readings.' },
    ]
    : [
      { day: 'Day −5', what: 'Stop warfarin. No bridging.' },
      { day: 'Day −1', what: 'Check the INR; give oral vitamin K 1-2.5 mg if it is above 1.8.' },
      { day: 'Day 0', what: 'Procedure.' },
      { day: 'Day +1', what: 'Restart warfarin 12-24 h after the procedure at the usual maintenance dose.' },
      { day: 'Day +5 to +10', what: 'INR returns to range; no further cover needed.' },
    ];

  return (
    <Frame id="bridging" title="Does this patient need a bridge?" sub="Bridging is for the highest thrombotic risk only; everyone else interrupts the vitamin K antagonist and waits." src={['ac-douketis-2022', 'ac-bridge-2015', 'ac-bridge-protocol', 'ac-afp-2023']}>
      <Segmented label="Indication for warfarin" value={indication} onChange={setIndication}
        options={[{ v: 'af', l: 'Atrial fibrillation' }, { v: 'valve', l: 'Mechanical valve' }, { v: 'vte', l: 'VTE' }]} />

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Toggle label="Mechanical mitral valve" on={mitral} onChange={setMitral} hint="Any mechanical mitral valve is high risk" />
        <Toggle label="Caged-ball or tilting-disc aortic valve" on={oldAortic} onChange={setOldAortic} hint="Older aortic designs, not a modern bileaflet valve" />
        <Toggle label="Stroke or TIA within 3 months" on={stroke3} onChange={setStroke3} />
        <Toggle label="VTE within 3 months" on={vte3} onChange={setVte3} />
        <Toggle label="Severe thrombophilia" on={thrombophilia} onChange={setThrombophilia} hint="e.g. antiphospholipid syndrome, antithrombin deficiency" />
        <Toggle label="High-bleeding-risk procedure" on={highBleed} onChange={setHighBleed} />
      </div>
      {indication === 'af' && <div className="mt-3"><Slider label="CHA2DS2-VASc score" value={cha} min={0} max={9} onChange={setCha} hint="Bridging threshold for atrial fibrillation is 7 or more" /></div>}

      <div className="mt-3">
        <Verdict tone={d.bridge ? 'warn' : 'ok'} title={d.bridge ? 'Bridging is reasonable' : 'No bridging'}>
          {d.text}{d.reasons.length > 0 && ` High-risk features: ${d.reasons.join('; ')}.`}
        </Verdict>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-muted-foreground"><tr><th className="py-1 pr-3">Day</th><th className="py-1">Action</th></tr></thead>
          <tbody>
            {rows.map((r) => <tr key={r.day} className="border-t"><td className="whitespace-nowrap py-1.5 pr-3 font-medium tabular-nums">{r.day}</td><td className="py-1.5">{r.what}</td></tr>)}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Direct oral anticoagulants are never bridged: their onset is fast enough that the interruption itself is the plan.</p>
    </Frame>
  );
}

/* ───────────────────────── 9. CHA2DS2-VASc */

type ChaPreset = 'low' | 'woman74' | 'high';
const CHA_PRESETS: Record<ChaPreset, { l: string; on: Partial<Record<A.ChaKey, boolean>> }> = {
  low: { l: 'Man 58 y, no risk factors', on: {} },
  woman74: { l: 'Woman 74 y, HTN, diabetes', on: { age65: true, htn: true, dm: true, female: true } },
  high: { l: 'Woman 79 y, prior stroke, HF', on: { age75: true, stroke: true, chf: true, female: true } },
};

function Cha2ds2Vasc() {
  const [on, setOn] = useState<Partial<Record<A.ChaKey, boolean>>>(CHA_PRESETS.woman74.on);
  const [sexCategory, setSexCategory] = useState(true);
  const score = A.chaScore(on, sexCategory);
  const advice = A.chaAdvice(score, !!on.female, sexCategory);
  const max = sexCategory ? 9 : 8;
  const threshold = sexCategory ? (on.female ? 3 : 2) : 2;

  const toggle = (k: A.ChaKey) => setOn((s) => {
    const next = { ...s, [k]: !s[k] };
    if (k === 'age75' && next.age75) next.age65 = false;
    if (k === 'age65' && next.age65) next.age75 = false;
    return next;
  });

  return (
    <Frame id="cha2ds2-vasc" title="CHA2DS2-VASc and CHA2DS2-VA" sub="The same patient scores differently on either side of the Atlantic: the 2024 ESC guideline dropped the sex category." src={['ac-accaha-af-2023', 'ac-esc-af-2024']}>
      <Chips label="Preset" items={Object.entries(CHA_PRESETS).map(([v, p]) => ({ v: v as ChaPreset, l: p.l }))} onPick={(v) => setOn(CHA_PRESETS[v].on)} />

      <div className="mt-3">
        <Segmented label="Score version" value={sexCategory ? 'vasc' : 'va'} onChange={(v) => setSexCategory(v === 'vasc')}
          options={[{ v: 'vasc', l: 'CHA2DS2-VASc (ACC/AHA 2023)' }, { v: 'va', l: 'CHA2DS2-VA (ESC 2024)' }]} />
      </div>

      <div className="mt-3 space-y-1.5">
        {A.CHA_ITEMS.filter((it) => sexCategory || it.id !== 'female').map((it) => {
          const active = !!on[it.id] && !(it.id === 'age65' && on.age75);
          return (
            <button key={it.id} type="button" role="switch" aria-checked={active} onClick={() => toggle(it.id)}
              className={cn('flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-sm transition', active ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
              <span>{it.label}</span>
              <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-bold tabular-nums">{active ? `+${it.points}` : `${it.points}`}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label={sexCategory ? 'CHA2DS2-VASc' : 'CHA2DS2-VA'} value={`${score} / ${max}`} />
        <Stat label="Treatment threshold" value={`${threshold}`} />
        <Stat label="Other score" value={`${A.chaScore(on, !sexCategory)}`} />
      </div>

      <div className="mt-3">
        <Plot w={360} h={110} x={[0, max]} y={[0, 1]} xLabel="Points" xTicks={Array.from({ length: max + 1 }, (_, i) => i)} title="Score against the treatment threshold" pad={{ l: 12, r: 12, t: 10, b: 32 }}>
          {(sx, sy) => (
            <>
              <rect x={sx(0)} y={sy(0.75)} width={Math.max(1, sx(score) - sx(0))} height={Math.max(1, sy(0.25) - sy(0.75))} fill="hsl(160 70% 45% / .5)" />
              <line x1={sx(threshold)} x2={sx(threshold)} y1={sy(0.95)} y2={sy(0.05)} stroke="hsl(0 70% 50%)" strokeWidth={2} strokeDasharray="4 3" />
              <text x={sx(threshold)} y={sy(0.98)} textAnchor="middle" fontSize={9} fill="currentColor" className="text-muted-foreground">threshold</text>
            </>
          )}
        </Plot>
      </div>

      <div className="mt-2">
        <Verdict tone={advice.tone} title={`${sexCategory ? 'CHA2DS2-VASc' : 'CHA2DS2-VA'} ${score}`}>
          {advice.text} {sexCategory
            ? 'A direct oral anticoagulant is recommended over warfarin unless there is a mechanical valve or moderate to severe rheumatic mitral stenosis, and a bleeding score is never used on its own to withhold anticoagulation.'
            : 'The ESC dropped female sex because the category complicates practice and omits non-binary and transgender patients; the level of evidence fell from A to C in doing so.'}
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── registry */

export const TOOLS_ANTICOAG: Record<string, () => ReactElement> = {
  'doac-dose': () => <DoacDose />,
  'heparin-nomogram': () => <HeparinNomogram />,
  'warfarin-sim': () => <WarfarinSim />,
  'drug-lab-matrix': () => <DrugLabMatrix />,
  'reversal-engine': () => <ReversalEngine />,
  'protamine-calc': () => <ProtamineCalc />,
  'pause-timeline': () => <PauseTimeline />,
  'bridging': () => <Bridging />,
  'cha2ds2-vasc': () => <Cha2ds2Vasc />,
};
