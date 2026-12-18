/* eslint-disable react-refresh/only-export-components */
import { useMemo, useState, type ReactElement } from 'react';
import { RotateCcw } from 'lucide-react';
import { Frame, Stat } from './Frame';
import { Tree, type TreeNode } from './Kit';
import { Slider, Toggle, Segmented, Verdict, type Tone } from '@/components/ui/Controls';
import { Plot } from '@/components/ui/Plot';
import { Button } from '@/components/ui/Button';
import { pathOf } from '@/lib/plot';
import { cn } from '@/lib/utils';
import * as B from '@/lib/clinical/bleed';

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

/* ───────────────────────── 1. ISTH-BAT scorer */

type BatPreset = 'teen' | 'man' | 'boy' | 'woman';
const BAT_PRESETS: Record<BatPreset, { l: string; g: B.BatGroup; s: Record<string, number> }> = {
  teen: { l: 'Girl 15 y, HMB', g: 'child', s: { epistaxis: 1, skin: 1, hmb: 3 } },
  man: { l: 'Man 40 y, easy bruising', g: 'man', s: { skin: 1, tooth: 1 } },
  boy: { l: 'Boy 2 y, circumcision bleed', g: 'child', s: { other: 4, muscle: 2 } },
  woman: { l: 'Woman 32 y, PPH', g: 'woman', s: { epistaxis: 2, hmb: 2, pph: 3, tooth: 2 } },
};

function IsthBat() {
  const [g, setG] = useState<B.BatGroup>('child');
  const [s, setS] = useState<Record<string, number>>(BAT_PRESETS.teen.s);
  const total = B.batTotal(s, g);
  const cut = B.BAT_CUTOFF[g];
  const abn = B.batAbnormal(total, g);
  const items = B.BAT_ITEMS.filter((it) => !(it.female && g === 'man'));
  const max = 24;
  const sx = (v: number) => 10 + (Math.min(max, v) / max) * 320;
  return (
    <Frame id="isth-bat" title="ISTH-BAT bleeding score" sub="Score each of 14 domains 0-4 by the worst episode ever; the cut-off depends on age and sex." src={['bl-rodeghiero2010', 'bl-elbatarny2014', 'bl-batkey']}>
      <Chips label="Preset" items={Object.entries(BAT_PRESETS).map(([v, p]) => ({ v: v as BatPreset, l: p.l }))} onPick={(v) => { setG(BAT_PRESETS[v].g); setS(BAT_PRESETS[v].s); }} />
      <div className="mt-3">
        <Segmented label="Who" value={g} onChange={setG} options={[{ v: 'child', l: 'Child (<18 y)' }, { v: 'woman', l: 'Adult woman' }, { v: 'man', l: 'Adult man' }]} />
      </div>
      <div className="mt-3 space-y-2">
        {items.map((it) => {
          const v = s[it.id] ?? 0;
          return (
            <div key={it.id} className="rounded-xl border p-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">{it.name}</span>
                <div className="flex gap-1" role="radiogroup" aria-label={`${it.name} score`}>
                  {[0, 1, 2, 3, 4].map((k) => {
                    const ok = it.levels[k] != null;
                    return (
                      <button key={k} type="button" role="radio" aria-checked={v === k} disabled={!ok} title={it.levels[k] ?? 'Not a valid score for this item'}
                        onClick={() => setS({ ...s, [it.id]: k })}
                        className={cn('h-7 w-7 rounded-lg border text-xs font-semibold tabular-nums transition', v === k ? 'border-primary bg-primary text-primary-foreground' : 'hover:border-primary', !ok && 'opacity-30')}>
                        {k}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{v}: {it.levels[v] ?? it.levels[0]}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Total" value={total} />
        <Stat label={`Abnormal from (${g === 'child' ? 'child' : g === 'woman' ? 'woman' : 'man'})`} value={`>= ${cut}`} />
        <Stat label="Normal range" value={`0-${cut - 1}`} />
      </div>
      <svg viewBox="0 0 340 46" className="mt-3 h-auto w-full" role="img" aria-label={`Score ${total} against cut-off ${cut}`}>
        <rect x={10} y={14} width={sx(cut) - 10} height={12} fill="hsl(150 70% 45% / .25)" />
        <rect x={sx(cut)} y={14} width={330 - sx(cut)} height={12} fill="hsl(0 70% 50% / .22)" />
        <line x1={sx(cut)} x2={sx(cut)} y1={8} y2={32} stroke="hsl(var(--foreground))" strokeDasharray="3 2" />
        <text x={sx(cut)} y={42} fontSize={9} textAnchor="middle" fill="currentColor" className="text-muted-foreground">cut-off {cut}</text>
        <circle cx={sx(total)} cy={20} r={6} fill={abn ? 'hsl(0 70% 50%)' : 'hsl(150 60% 40%)'} />
        <text x={sx(total)} y={9} fontSize={9} textAnchor="middle" fill="currentColor">{total}{total > max ? '+' : ''}</text>
      </svg>
      <div className="mt-2">
        <Verdict tone={abn ? 'warn' : 'ok'} title={abn ? `Abnormal bleeding score (${total} >= ${cut})` : `Within the normal range (${total} < ${cut})`}>
          {abn
            ? 'Go on to laboratory testing: CBC, PT, aPTT, VWF:Ag, platelet-dependent VWF activity, FVIII (and fibrinogen). A high score raises the pretest probability; it does not name the disorder.'
            : 'A normal score in primary care (low pretest probability) argues against specific VWD testing. With intermediate or high probability (referral, affected relative), test anyway: the 2021 guideline advises against letting the BAT decide.'}
        </Verdict>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Young children have had few hemostatic challenges, so a low score in a toddler is weak reassurance. The tool was validated for VWD and platelet disorders; it is less sensitive in children.</p>
    </Frame>
  );
}

/* ───────────────────────── 2. Workup tree */

const WORKUP: Record<string, TreeNode> = {
  start: {
    q: 'What is the bleeding pattern?',
    help: 'Mucocutaneous = primary hemostasis (platelets, VWF). Deep, delayed = coagulation factors.',
    options: [
      { label: 'Mucocutaneous: bruises, nosebleeds, gums, heavy menses, dental bleeding', next: 'muco' },
      { label: 'Deep or delayed: joints, muscles, post-op oozing hours later, umbilical stump', next: 'screen' },
      { label: 'Young child with bruises and concern for abuse', next: 'abuse' },
      { label: 'New bleeding in an adult with no prior history', next: 'acquired' },
    ],
  },
  muco: {
    q: 'First-line results (CBC, PT, aPTT, VWF:Ag, VWF activity, FVIII)?',
    options: [
      { label: 'Platelets low', result: { tone: 'info', title: 'Thrombocytopenia', body: 'Look at the smear (clumping, giant platelets), repeat in citrate if clumped, then work up as in the platelet pillar.', src: ['bl-baker2024'] } },
      { label: 'VWF level or activity low', result: { tone: 'warn', title: 'Go to the VWD pathway', body: 'Lowest VWF <0.30 IU/mL = type 1 regardless of bleeding; 0.30-0.50 with abnormal bleeding = type 1; ratio <0.7 = type 2. Use the VWD tools on that topic.', src: ['bl-james2021'] } },
      { label: 'aPTT long, FVIII low, VWF normal', result: { tone: 'warn', title: 'Mild hemophilia A, carrier, or type 2N VWD', body: 'FVIII 5-40 IU/dL with normal VWF. Order VWF:FVIIIB (2N, autosomal recessive) or F8 genetics. A woman with FVIII <0.40 IU/mL is a woman with mild hemophilia (ISTH 2021).', src: ['bl-vangalen2021', 'bl-james2021'] } },
      { label: 'All normal', next: 'second' },
    ],
  },
  screen: {
    q: 'PT and aPTT?',
    options: [
      { label: 'aPTT long, PT normal', next: 'aptt' },
      { label: 'PT long, aPTT normal', result: { tone: 'warn', title: 'Factor VII pathway', body: 'Isolated PT prolongation: FVII deficiency (rare, autosomal recessive), early vitamin K deficiency or warfarin, early liver disease. Assay FVII; give vitamin K if deficiency is possible. FVII level correlates only weakly with bleeding.', src: ['bl-peyvandi2012'] } },
      { label: 'Both long', next: 'both' },
      { label: 'Both normal', next: 'second' },
    ],
  },
  aptt: {
    q: 'Factor assays (FVIII, FIX, FXI, FXII) and mixing?',
    options: [
      { label: 'FVIII low (male, maternal relatives affected)', result: { tone: 'stop', title: 'Hemophilia A', body: 'Grade severity: <1 IU/dL severe, 1-5 moderate, >5-<40 mild. Check VWF to exclude type 2N or type 3 VWD.', src: ['bl-wfh2020'] } },
      { label: 'FIX low', result: { tone: 'stop', title: 'Hemophilia B', body: 'Same severity bands. Exclude vitamin K deficiency and liver disease (FII, VII, X would also be low). Newborn FIX is physiologically lower; repeat mild results later.', src: ['bl-wfh2020'] } },
      { label: 'FXI low', result: { tone: 'warn', title: 'FXI deficiency', body: 'Bleeding is mostly after injury to tissues rich in fibrinolysis (mouth, nose, urinary tract). FXI level does not predict bleeding. Antifibrinolytics first; FFP or FXI concentrate for major surgery.', src: ['bl-peyvandi2012', 'bl-peyvandi2016'] } },
      { label: 'Only FXII (or prekallikrein) low', result: { tone: 'ok', title: 'Contact factor deficiency: no bleeding risk', body: 'FXII deficiency prolongs the aPTT but does not cause bleeding. Look elsewhere if the patient bleeds.', src: ['bl-baker2024'] } },
      { label: 'Mix does not correct, FVIII low, new bleeding', result: { tone: 'stop', title: 'Acquired hemophilia A', body: 'Bethesda titer; type 2 kinetics are common. Bypassing agent or rpFVIII for bleeding; immunosuppression. See the hemophilia topic.', src: ['bl-tiede2020'] } },
    ],
  },
  both: {
    q: 'Fibrinogen and thrombin time?',
    options: [
      { label: 'Fibrinogen low, TT long', result: { tone: 'stop', title: 'Fibrinogen problem', body: 'Congenital afibrinogenemia/hypofibrinogenemia or dysfibrinogenemia (compare Clauss activity with antigen), or consumption (DIC), liver disease, or heparin/thrombin inhibitor in the sample. Fibrinogen concentrate 50-100 mg/kg for congenital deficiency bleeds.', src: ['bl-peyvandi2016'] } },
      { label: 'Fibrinogen and TT normal', result: { tone: 'warn', title: 'Common pathway: FII, FV, FX (or V + VIII)', body: 'First exclude vitamin K deficiency, liver disease and anti-Xa DOACs. Then assay FII, FV, FX, FVIII. Combined FV + FVIII deficiency comes from LMAN1 or MCFD2, not two separate genes for the factors.', src: ['bl-peyvandi2016', 'bl-mannucci2004'] } },
    ],
  },
  second: {
    q: 'Screen normal, bleeding score abnormal. Second-line results?',
    help: 'Minimum ISTH set before BDUC: CBC, PT, aPTT, TT, VWF:Ag, VWF function, FVIII, FIX, FXI, platelet LTA.',
    options: [
      { label: 'Platelet aggregation (LTA) abnormal', result: { tone: 'warn', title: 'Platelet function disorder', body: 'Repeat off aspirin, NSAIDs and SSRIs for 10-14 days; consider flow cytometry and genetics (platelet pillar).', src: ['bl-baker2024'] } },
      { label: 'FIX or FXI mildly low', result: { tone: 'warn', title: 'Mild factor deficiency hidden by a normal aPTT', body: 'Reagents differ in sensitivity; mild FIX and FXI deficiency can give a normal aPTT. This is why the ISTH minimum set includes the factor assays.', src: ['bl-baker2024'] } },
      { label: 'FXIII activity low', result: { tone: 'stop', title: 'FXIII deficiency', body: 'All screening tests are normal. Umbilical stump bleeding, intracranial hemorrhage and delayed bleeding are typical. Monthly prophylaxis with FXIII concentrate; level correlates strongly with bleeding.', src: ['bl-peyvandi2012', 'bl-peyvandi2016'] } },
      { label: 'All normal, including LTA and factors', result: { tone: 'info', title: 'Bleeding disorder of unknown cause (BDUC)', body: 'ISTH 2024: register as BDUC rather than "possible mild bleeding disorder". Treat with tranexamic acid, DDAVP (after a trial) or platelet transfusion. Often presents as heavy menstrual bleeding.', src: ['bl-baker2024'] } },
    ],
  },
  abuse: {
    q: 'Bruising pattern in a child <4 y (TEN-4-FACESp)?',
    help: 'Torso, Ear, Neck, Frenulum, Angle of jaw, Cheek (fleshy), Eyelid, Subconjunctiva; any bruise at <=4.99 months; patterned bruise.',
    options: [
      { label: 'Patterned (hand, loop) or ears/neck/genitals', result: { tone: 'stop', title: 'Abuse evaluation; bleeding tests usually not needed', body: 'AAP 2022: a hand print or bruises on the ears, neck or genitals are not explained by a bleeding disorder. Follow child-protection pathways and skeletal survey per age.', src: ['bl-aap2022', 'bl-pierce2021'] } },
      { label: 'TEN-4-FACESp positive, non-patterned', result: { tone: 'warn', title: 'Screen for bleeding disorders and evaluate for abuse in parallel', body: 'AAP 2022 screen: CBC with platelets, PT, aPTT, VWF:Ag, VWF activity, FVIII, FIX. Do not use TEG/ROTEM. After transfusion, wait until donor factors clear. A bleeding disorder found does not exclude abuse.', src: ['bl-aap2022', 'bl-pierce2021'] } },
      { label: 'Shins, knees, forehead in a cruising toddler', result: { tone: 'ok', title: 'Pattern of accidental bruising', body: 'Bony-prominence bruises in a mobile child fit everyday falls. Reassess if the history does not match or bruises appear in TEN-4-FACESp sites.', src: ['bl-pierce2021'] } },
    ],
  },
  acquired: {
    q: 'Adult with new bleeding. Labs?',
    options: [
      { label: 'Isolated long aPTT, low FVIII, big bruises or muscle bleeds', result: { tone: 'stop', title: 'Acquired hemophilia A', body: 'Elderly or postpartum; half have autoimmune disease or cancer. Mixing tests are unreliable; FVIII and Bethesda decide. Bypass (rFVIIa 90 µg/kg q2-3 h, aPCC 50-100 U/kg q8-12 h, max 200 U/kg/day) or rpFVIII; steroids +/- cyclophosphamide or rituximab.', src: ['bl-tiede2020'] } },
      { label: 'Mucosal bleeding, aortic stenosis or LVAD', result: { tone: 'warn', title: 'Acquired von Willebrand syndrome', body: 'Shear stress unfolds VWF and ADAMTS13 cleaves the largest multimers: type 2A-like pattern, ratio <0.7. Valve replacement corrects it.', src: ['bl-vincentelli2003', 'bl-franchini2020'] } },
      { label: 'Both PT and aPTT long, low platelets, sick patient', result: { tone: 'stop', title: 'Consumptive or hepatic coagulopathy', body: 'DIC, liver disease or vitamin K deficiency: see the acquired bleeding topics.', src: ['bl-tiede2020'] } },
    ],
  },
};

function BleedWorkup() {
  return <Tree id="bleed-workup" title="Bleeding workup walker" sub="From the pattern and first-line labs to the diagnosis and the next test, including normal-screen pathways." src={['bl-baker2024', 'bl-aap2022']} start="start" nodes={WORKUP} />;
}

/* ───────────────────────── 3. Rare factor explorer */

type RF = 'I' | 'II' | 'V' | 'V+VIII' | 'VII' | 'X' | 'XI' | 'XIII';
const RARE: Record<RF, { name: string; gene: string; prev: string; pt: number; aptt: number; tt: number; corr: 'strong' | 'weak' | 'none' | 'n/a'; asym: string; grade3: string; asymPct: number | null; tx: string; hallmark: string }> = {
  I: { name: 'Fibrinogen', gene: 'FGA, FGB, FGG', prev: 'Homozygous RBDs: 1 in 500,000-2 million', pt: 1, aptt: 1, tt: 1, corr: 'strong', asym: '>100 mg/dL (>1 g/L)', grade3: 'Undetectable', asymPct: null, tx: 'Fibrinogen concentrate 50-100 mg/kg on demand; prophylaxis 20-30 mg/kg weekly to a trough of 1 g/L. Cryoprecipitate or FFP if no concentrate.', hallmark: 'Afibrinogenemia: umbilical stump bleeding, mucosal and deep bleeding. Dysfibrinogenemia: Clauss activity low, antigen normal; bleeding or thrombosis.' },
  II: { name: 'Prothrombin', gene: 'F2', prev: '~1 in 1-3 million', pt: 1, aptt: 1, tt: 0, corr: 'n/a', asym: 'Not established', grade3: 'Not established', asymPct: null, tx: 'PCC 20-40 U/kg (no single-factor concentrate) or FFP; target >10% (older target 20-30%).', hallmark: 'Complete absence is thought incompatible with life; patients have low but detectable levels.' },
  V: { name: 'Factor V', gene: 'F5', prev: 'Homozygous RBDs: 1 in 500,000-2 million', pt: 1, aptt: 1, tt: 0, corr: 'weak', asym: '12 U/dL', grade3: 'Undetectable', asymPct: 12, tx: 'FFP 15-25 mL/kg (no FV concentrate); platelet transfusion adds platelet FV; target 10%.', hallmark: 'Mucosal bleeding; platelets carry a pool of FV, so plasma levels predict bleeding poorly.' },
  'V+VIII': { name: 'Combined FV + FVIII', gene: 'LMAN1 or MCFD2 (ER-Golgi transport)', prev: 'Homozygous RBDs: 1 in 500,000-2 million', pt: 1, aptt: 1, tt: 0, corr: 'strong', asym: '43 U/dL', grade3: '<15 U/dL', asymPct: 43, tx: 'FFP for FV; DDAVP (mild) or FVIII concentrate for FVIII; FV target 40% after EN-RBD data.', hallmark: 'Both factors usually 5-20%; aPTT prolonged more than PT.' },
  VII: { name: 'Factor VII', gene: 'F7', prev: '~1 in 500,000 (severe)', pt: 1, aptt: 0, tt: 0, corr: 'weak', asym: '25 U/dL', grade3: '<8 U/dL', asymPct: 25, tx: 'rFVIIa 15-30 µg/kg every 4-6 h on demand; prophylaxis 20-40 µg/kg 2-3 times weekly; target >20%.', hallmark: 'Most common RBD. Isolated long PT. Severe neonatal forms can cause intracranial hemorrhage.' },
  X: { name: 'Factor X', gene: 'F10', prev: 'Homozygous RBDs: 1 in 500,000-2 million', pt: 1, aptt: 1, tt: 0, corr: 'strong', asym: '56 U/dL', grade3: '<10 U/dL', asymPct: 56, tx: 'Plasma-derived FX concentrate 25 IU/kg or PCC 20-30 U/kg; target >40%.', hallmark: 'Severe forms bleed like severe hemophilia (joints, CNS, umbilicus).' },
  XI: { name: 'Factor XI', gene: 'F11', prev: '~1 in 1 million; ~1 in 450 Ashkenazi Jews', pt: 0, aptt: 1, tt: 0, corr: 'none', asym: '26 U/dL', grade3: '<25 U/dL', asymPct: 26, tx: 'Antifibrinolytics first; FFP 15-20 mL/kg or FXI concentrate 15-20 U/kg for major surgery; target 15-20%; no prophylaxis.', hallmark: 'Bleeding after injury to mouth, nose, urinary tract; heterozygotes can bleed; level does not predict.' },
  XIII: { name: 'Factor XIII', gene: 'F13A1 (most), F13B', prev: '~1 in 2-3 million', pt: 0, aptt: 0, tt: 0, corr: 'strong', asym: '31 U/dL', grade3: 'Undetectable', asymPct: 31, tx: 'Monthly prophylaxis: rFXIII-A 35 U/kg every 4 weeks or plasma FXIII 20-40 U/kg; target >30%.', hallmark: 'All screening tests normal. Umbilical stump bleeding, intracranial hemorrhage, delayed wound bleeding, miscarriage.' },
};

function RareFactors() {
  const [f, setF] = useState<RF>('XIII');
  const d = RARE[f];
  const pill = (on: number, label: string) => (
    <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', on ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300')}>{label} {on ? 'long' : 'normal'}</span>
  );
  const bars = (Object.keys(RARE) as RF[]).filter((k) => RARE[k].asymPct != null);
  return (
    <Frame id="rare-factors" title="Rare factor deficiencies" sub="Autosomal recessive; homozygous forms 1 in 500,000 to 2 million. Pick a factor." src={['bl-mannucci2004', 'bl-peyvandi2012', 'bl-peyvandi2016']}>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Factor">
        {(Object.keys(RARE) as RF[]).map((k) => (
          <button key={k} type="button" role="radio" aria-checked={f === k} onClick={() => setF(k)}
            className={cn('rounded-xl border px-3 py-1.5 text-sm font-semibold transition', f === k ? 'border-primary bg-primary/10' : 'hover:border-primary')}>
            {k === 'I' ? 'I (fibrinogen)' : k}
          </button>
        ))}
      </div>
      <div className="fade-in mt-3 space-y-3" key={f} aria-live="polite">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold">{d.name}</span>
          {pill(d.pt, 'PT')}{pill(d.aptt, 'aPTT')}{pill(d.tt, 'TT')}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Stat label="Gene" value={<span className="text-sm">{d.gene}</span>} />
          <Stat label="Prevalence" value={<span className="text-sm">{d.prev}</span>} />
          <Stat label="Level to stay asymptomatic (EN-RBD)" value={<span className="text-sm">{d.asym}</span>} />
          <Stat label="Level with grade III bleeding" value={<span className="text-sm">{d.grade3}</span>} />
        </div>
        <div className="rounded-xl bg-muted/60 p-3 text-sm">
          <div><b>Level predicts bleeding:</b> {d.corr === 'strong' ? 'strongly' : d.corr === 'weak' ? 'weakly' : d.corr === 'none' ? 'not at all' : 'not assessed in EN-RBD'}.</div>
          <div className="mt-1"><b>Clinical picture:</b> {d.hallmark}</div>
          <div className="mt-1"><b>Treatment:</b> {d.tx}</div>
        </div>
        <svg viewBox="0 0 340 150" className="h-auto w-full" role="img" aria-label="Factor level needed to stay free of bleeding, by deficiency">
          <text x={4} y={11} fontSize={10} fill="currentColor" className="text-muted-foreground">Level needed to stay asymptomatic (U/dL)</text>
          {bars.map((k, i) => {
            const v = RARE[k].asymPct ?? 0;
            const y = 20 + i * 20;
            const on = k === f;
            return (
              <g key={k} onClick={() => setF(k)} style={{ cursor: 'pointer' }}>
                <text x={44} y={y + 11} fontSize={10} textAnchor="end" fill="currentColor">{k}</text>
                <rect x={50} y={y} width={(v / 60) * 260} height={14} rx={3} fill={on ? 'hsl(345 75% 52%)' : 'hsl(345 40% 55% / .35)'} />
                <text x={54 + (v / 60) * 260} y={y + 11} fontSize={10} fill="currentColor">{v}</text>
              </g>
            );
          })}
        </svg>
        <p className="text-xs text-muted-foreground">Fibrinogen: &gt;100 mg/dL. FII was not assessed. FXI has a threshold but no level-bleeding correlation.</p>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 4. Hemophilia severity */

const SEV_HUE: Record<B.Severity, number> = { severe: 0, moderate: 25, mild: 45, borderline: 200, normal: 150 };
function HemophiliaSeverity() {
  const [lvl, setLvl] = useState(0.5);
  const [female, setFemale] = useState(false);
  const [bleeds, setBleeds] = useState(false);
  const sev = B.hemophiliaSeverity(lvl);
  const pos = (v: number) => 10 + (Math.log10(Math.max(0.3, v) / 0.3) / Math.log10(100 / 0.3)) * 320;
  const bands: [number, number, B.Severity, string][] = [[0.3, 1, 'severe', 'severe'], [1, 5, 'moderate', 'moderate'], [5, 40, 'mild', 'mild'], [40, 100, 'normal', '>=40']];
  const phen: Record<B.Severity, string> = {
    severe: 'Spontaneous bleeding into joints or muscles, mostly without an identifiable challenge.',
    moderate: 'Occasional spontaneous bleeding; prolonged bleeding with minor trauma or surgery.',
    mild: 'Severe bleeding with major trauma or surgery; spontaneous bleeding is rare.',
    borderline: 'Not hemophilia by level (>=40 IU/dL).',
    normal: 'Normal range.',
  };
  let carrier = '';
  if (female) {
    if (lvl < 1) carrier = 'Woman/girl with severe hemophilia (<0.01 IU/mL).';
    else if (lvl <= 5) carrier = 'Woman/girl with moderate hemophilia (0.01-0.05 IU/mL).';
    else if (lvl < 40) carrier = 'Woman/girl with mild hemophilia (>0.05 to <0.40 IU/mL).';
    else carrier = bleeds ? 'Symptomatic carrier (>=0.40 IU/mL with a bleeding phenotype).' : 'Asymptomatic carrier (>=0.40 IU/mL, no bleeding phenotype).';
  }
  const tone: Tone = sev === 'severe' ? 'stop' : sev === 'moderate' || sev === 'mild' ? 'warn' : 'ok';
  return (
    <Frame id="hemophilia-severity" title="Hemophilia severity and carrier terms" sub="Baseline FVIII or FIX activity sets the severity (WFH 2020); ISTH 2021 names women and girls." src={['bl-wfh2020', 'bl-vangalen2021']}>
      <Chips label="Preset" items={[{ v: '0.5', l: 'Severe boy' }, { v: '3', l: 'Moderate' }, { v: '18', l: 'Mild' }, { v: '55', l: 'Carrier mother' }]} onPick={(v) => { setLvl(Number(v)); setFemale(v === '55'); }} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Factor activity" value={lvl} min={0} max={100} step={lvl < 5 ? 0.5 : 1} unit=" IU/dL" onChange={setLvl} hint={`${f2(lvl / 100)} IU/mL = ${f1(lvl)}% of normal`} />
        <div className="space-y-2">
          <Toggle label="Female patient" on={female} onChange={setFemale} hint="Uses ISTH 2021 nomenclature" />
          {female && lvl >= 40 && <Toggle label="Bleeding phenotype" on={bleeds} onChange={setBleeds} hint="e.g. heavy menstrual bleeding, PPH" />}
        </div>
      </div>
      <svg viewBox="0 0 340 58" className="mt-3 h-auto w-full" role="img" aria-label={`Level ${lvl} IU/dL: ${sev}`}>
        {bands.map(([a, b, s, l]) => (
          <g key={l}>
            <rect x={pos(a)} y={16} width={pos(b) - pos(a)} height={14} fill={`hsl(${SEV_HUE[s]} 70% 50% / .3)`} />
            <text x={(pos(a) + pos(b)) / 2} y={12} fontSize={9} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{l}</text>
          </g>
        ))}
        {[1, 5, 40].map((v) => <text key={v} x={pos(v)} y={44} fontSize={9} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{v}</text>)}
        <circle cx={pos(lvl)} cy={23} r={6} fill="hsl(var(--foreground))" />
        <circle cx={pos(lvl)} cy={23} r={3.5} fill={`hsl(${SEV_HUE[sev]} 70% 50%)`} />
        <text x={330} y={56} fontSize={8} textAnchor="end" fill="currentColor" className="text-muted-foreground">log scale, IU/dL</text>
      </svg>
      <div className="mt-2 space-y-2">
        <Verdict tone={tone} title={sev === 'borderline' || sev === 'normal' ? (female ? 'Carrier range' : 'Not hemophilia by level') : `${sev[0].toUpperCase()}${sev.slice(1)} hemophilia`}>
          <div>{phen[sev]}</div>
          {female && <div className="mt-1 font-medium">{carrier}</div>}
          {sev === 'severe' && <div className="mt-1">WFH strongly recommends prophylaxis sufficient to prevent all bleeds, started early (primary prophylaxis: before the second joint bleed and age 3).</div>}
          {sev === 'moderate' && <div className="mt-1">Treat by phenotype: many moderate patients bleed like severe ones and need prophylaxis.</div>}
          {sev === 'mild' && <div className="mt-1">Hemophilia A at this level: test the DDAVP response (expect a 3- to 6-fold FVIII rise) before relying on it.</div>}
        </Verdict>
        <p className="text-xs text-muted-foreground">Carriers have a median level of 0.60 IU/mL, but 28% have &lt;0.40 IU/mL and therefore have mild hemophilia. Measure the level in every known or possible carrier, ideally before any procedure or delivery.</p>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 5. Factor dose calculator */

function FactorDose() {
  const [fac, setFac] = useState<B.Factor>('VIII');
  const [w, setW] = useState(30);
  const [base, setBase] = useState(0);
  const [row, setRow] = useState('joint');
  const [low, setLow] = useState(false);
  const [target, setTarget] = useState(60);
  const [hl, setHl] = useState(12);
  const [trough, setTrough] = useState(30);
  const R = B.WFH_TARGETS.find((r) => r.id === row) ?? B.WFH_TARGETS[0];
  const band = fac === 'VIII' ? (low ? R.lowA : R.A) : (low ? R.lowB : R.B);
  const pick = (id: string, lo = low, f = fac) => {
    const r = B.WFH_TARGETS.find((x) => x.id === id) ?? B.WFH_TARGETS[0];
    const b = f === 'VIII' ? (lo ? r.lowA : r.A) : (lo ? r.lowB : r.B);
    setRow(id); setTarget(b[1]); setTrough(Math.max(5, Math.round(b[0] / 2)));
  };
  const rec = B.RECOVERY[fac];
  const iu = B.factorDose(w, base, target, rec);
  const vials = B.roundToVial(iu, 250);
  const peak = Math.max(base, target);
  const redose = B.hoursToTrough(peak, trough, hl);
  const pts: [number, number][] = Array.from({ length: 49 }, (_, i) => [i, B.decay(peak, i, hl)]);
  const ymax = Math.max(100, peak);
  return (
    <Frame id="factor-dose" title="Factor replacement dose" sub="IU = weight x desired rise / expected rise per IU/kg (FVIII ~2, FIX ~1 IU/dL per IU/kg for standard half-life products)." src={['bl-wfh2020']}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Segmented label="Factor" value={fac} onChange={(v) => { setFac(v); setHl(B.HALF_LIFE[v]); pick(row, low, v); }} options={[{ v: 'VIII', l: 'FVIII (hemophilia A)' }, { v: 'IX', l: 'FIX (hemophilia B)' }]} />
        <Segmented label="WFH practice pattern" value={low ? 'low' : 'high'} onChange={(v) => { setLow(v === 'low'); pick(row, v === 'low'); }} options={[{ v: 'high', l: 'Higher-dose' }, { v: 'low', l: 'Lower-dose' }]} />
      </div>
      <label className="mt-3 block text-sm font-medium" htmlFor="fd-row">Bleed or procedure</label>
      <select id="fd-row" value={row} onChange={(e) => pick(e.target.value)} className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm">
        {B.WFH_TARGETS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
      </select>
      <div className="mt-1 text-xs text-muted-foreground">WFH target peak {band[0] === band[1] ? band[0] : `${band[0]}-${band[1]}`} IU/dL; duration {R.days}.</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Slider label="Weight" value={w} min={3} max={120} unit=" kg" onChange={setW} />
        <Slider label="Baseline level" value={base} min={0} max={40} unit=" IU/dL" onChange={(v) => setBase(Math.min(v, target))} />
        <Slider label="Target peak" value={target} min={10} max={120} step={5} unit=" IU/dL" onChange={(v) => { setTarget(v); setTrough(Math.min(trough, v - 5)); }} />
        <Slider label="Half-life" value={hl} min={6} max={30} unit=" h" onChange={setHl} hint="SHL FVIII ~12 h (adults; shorter in young children); SHL FIX 18-24 h. Use measured PK when available." />
        <Slider label="Redose when level falls to" value={trough} min={5} max={Math.max(10, target - 5)} step={5} unit=" IU/dL" onChange={setTrough} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-live="polite">
        <Stat label="Calculated" value={`${f0(iu)} IU`} />
        <Stat label="Rounded to 250-IU vials" value={`${f0(vials)} IU`} />
        <Stat label="Per kg" value={`${f1(w > 0 ? vials / w : 0)} IU/kg`} />
        <Stat label="Redose in about" value={redose > 0 ? `${f1(redose)} h` : '–'} />
      </div>
      <div className="mt-3">
        <Plot x={[0, 48]} y={[0, ymax]} xTicks={[0, 12, 24, 36, 48]} yTicks={[0, 25, 50, 75, 100].filter((v) => v <= ymax)} xLabel="Hours after the dose" yLabel="Factor level (IU/dL)" title="Expected factor level after one dose">
          {(sx, sy) => (
            <g>
              <rect x={sx(0)} y={sy(band[1])} width={sx(48) - sx(0)} height={Math.max(0, sy(band[0]) - sy(band[1]))} fill="hsl(150 70% 45% / .12)" />
              <line x1={sx(0)} x2={sx(48)} y1={sy(trough)} y2={sy(trough)} stroke="hsl(25 85% 50%)" strokeDasharray="4 3" />
              <text x={sx(47)} y={sy(trough) - 3} fontSize={9} textAnchor="end" fill="hsl(25 85% 50%)">redose level {trough}</text>
              <path d={pathOf(pts, sx, sy)} fill="none" stroke="hsl(355 75% 52%)" strokeWidth={2.2} />
              {redose > 0 && redose <= 48 && <circle cx={sx(redose)} cy={sy(trough)} r={4} fill="hsl(25 85% 50%)" />}
            </g>
          )}
        </Plot>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {fac === 'VIII' ? 'Hemophilia A' : 'Hemophilia B'}: {w} kg x ({target} - {base}) IU/dL / {rec} = {f0(iu)} IU. Shaded band = WFH target. Check the product label: extended half-life products and some recombinant FIX have different recovery and half-life; confirm with a peak level for serious bleeds. With an inhibitor, factor doses fail: use bypassing agents.
      </p>
    </Frame>
  );
}

/* ───────────────────────── 6. Therapy landscape */

type HType = 'A' | 'B';
interface Rx { id: string; name: string; kind: string; ok: (h: HType, inh: boolean, age: number) => string | null; mech: string; interval: string; perMonth: number; lab: string; warn: string; src: string[] }
const RX: Rx[] = [
  { id: 'factor', name: 'Factor concentrate (FVIII or FIX), SHL or EHL', kind: 'Replacement', ok: (_h, inh) => (inh ? 'Inhibitor neutralizes infused factor' : null), mech: 'Replaces the missing factor.', interval: 'SHL FVIII prophylaxis e.g. 25-40 IU/kg every 2 days; FIX and EHL products less often', perMonth: 15, lab: 'Measure peaks and troughs with an assay validated for the product.', warn: 'Inhibitors in ~30% of previously untreated severe HA (up to 5% in HB).', src: ['bl-wfh2020'] },
  { id: 'emi', name: 'Emicizumab (Hemlibra)', kind: 'Bispecific antibody', ok: (h) => (h === 'B' ? 'Hemophilia A only' : null), mech: 'Bridges FIXa and FX, replacing the cofactor role of FVIIIa.', interval: '3 mg/kg weekly x4, then 1.5 mg/kg weekly, 3 mg/kg q2w or 6 mg/kg q4w; newborn and older', perMonth: 4, lab: 'aPTT and all aPTT-based assays read falsely normal; use chromogenic FVIII and Bethesda with bovine reagents.', warn: 'Boxed: TMA and thrombosis when aPCC >100 U/kg/24 h was given. Prefer rFVIIa for breakthrough bleeds.', src: ['bl-hemlibra'] },
  { id: 'mars', name: 'Marstacimab (Hympavzi)', kind: 'Anti-TFPI antibody', ok: (_h, _i, age) => (age < 6 ? 'Age >=6 y' : null), mech: 'Blocks the Kunitz-2 domain of TFPI, releasing the brake on the extrinsic pathway.', interval: 'Weekly SC: >=12 y 300 mg load then 150 mg; 6-<12 y 150 mg load then 75 mg', perMonth: 4, lab: 'No specific monitoring test.', warn: 'Boxed warning (added 11/2026): venous and arterial thromboembolism in patients with thrombotic risk factors. Do not give extra doses for bleeds; treat them with factor or bypassing agent. D-dimer and F1.2 rise without thrombosis.', src: ['bl-hympavzi'] },
  { id: 'conc', name: 'Concizumab (Alhemo)', kind: 'Anti-TFPI antibody', ok: (_h, _i, age) => (age < 12 ? 'Age >=12 y' : null), mech: 'Blocks TFPI, increasing FXa and thrombin generation independent of FVIII/FIX.', interval: '1 mg/kg day 1, then 0.2 mg/kg daily SC; level at 4 weeks adjusts to 0.15 or 0.25 mg/kg', perMonth: 30, lab: 'Concizumab plasma level by ELISA at week 4: <200 ng/mL increase, >4000 ng/mL decrease.', warn: 'Thromboembolic events; hypersensitivity.', src: ['bl-alhemo'] },
  { id: 'fitu', name: 'Fitusiran (Qfitlia)', kind: 'Antithrombin siRNA', ok: (_h, _i, age) => (age < 12 ? 'Age >=12 y' : null), mech: 'Silences hepatic antithrombin (SERPINC1) so thrombin generation rebalances.', interval: '50 mg SC every 2 months to start; antithrombin-guided', perMonth: 0.5, lab: 'Antithrombin activity (FDA-cleared test) at weeks 4, 12, 20 and 24 after starting or any dose change, then yearly; keep 15-35% (<15%: step down to 20, then 10 mg every 2 months; >35% after 6 months: give monthly).', warn: 'Boxed: thrombotic events and acute and recurrent gallbladder disease; hepatotoxicity. Breakthrough bleeds after day 7: reduced doses with doubled interval (FVIII 10 IU/kg, SHL FIX 20 IU/kg, aPCC 30 U/kg, rFVIIa <=45 µg/kg).', src: ['bl-qfitlia'] },
  { id: 'bypass', name: 'Bypassing agents (rFVIIa, aPCC)', kind: 'Bypass', ok: (_h, inh) => (!inh ? 'For patients with inhibitors' : null), mech: 'Generate thrombin without FVIII/FIX.', interval: 'On demand or prophylaxis; rFVIIa 90 µg/kg every 2-3 h; aPCC 50-100 U/kg every 8-12 h (max 200 U/kg/day)', perMonth: 0, lab: 'No reliable lab monitor of effect.', warn: 'aPCC with emicizumab: if unavoidable, <=50 U/kg and <=100 U/kg/day. aPCC contains FIX: avoid in HB with anaphylaxis to FIX.', src: ['bl-wfh2020', 'bl-tiede2020'] },
  { id: 'iti', name: 'Immune tolerance induction', kind: 'Inhibitor eradication', ok: (_h, inh) => (!inh ? 'For patients with inhibitors' : null), mech: 'Frequent regular factor exposure induces tolerance.', interval: 'Daily to several times weekly for months', perMonth: 20, lab: 'Bethesda titer, FVIII recovery and half-life define success.', warn: 'Succeeds in 70-80% of severe HA; in HB with inhibitors, anaphylaxis (~50%) and nephrotic syndrome limit ITI.', src: ['bl-wfh2020'] },
  { id: 'gene', name: 'Gene therapy: Hemgenix (etranacogene)', kind: 'AAV5 gene therapy', ok: (h, inh, age) => (h === 'A' ? 'Roctavian (HA) withdrawn from market 2026' : inh ? 'Not given with FIX inhibitors' : age < 18 ? 'Adults only' : null), mech: 'One infusion of AAV5 carrying the hyperactive FIX-Padua (R338L) gene to hepatocytes.', interval: 'Single dose 2 x 10^13 genome copies/kg', perMonth: 0, lab: 'ALT weekly for 3 months then monthly to 1 year; FIX activity; FIX inhibitor test; AAV5 antibody status.', warn: 'Hepatotoxicity; with high hepatocellular carcinoma risk, ultrasound and AFP yearly for 5 years. Not for women or children (not studied). Beqvez (HB) discontinued worldwide 2025.', src: ['bl-hemgenix', 'bl-roctavian', 'bl-beqvez'] },
  { id: 'ddavp', name: 'Desmopressin (DDAVP)', kind: 'Releases endogenous FVIII/VWF', ok: (h, inh, age) => (h === 'B' ? 'No effect on FIX' : inh ? 'Label: FVIII >5% without antibodies' : age < 2 ? 'Generally avoided <2 y (hyponatremia, seizures)' : null), mech: 'V2 agonist releases VWF and FVIII from endothelial stores: 3- to 6-fold FVIII rise.', interval: '0.3 µg/kg IV (max 20 µg); repeat after 8-12 h; tachyphylaxis if given more often than every 48 h', perMonth: 0, lab: 'Trial dose with FVIII before and after to prove response.', warn: 'Mild HA only (FVIII >5%). Restrict fluids; hyponatremia. Not in type 2B VWD.', src: ['bl-ddavp', 'bl-connell2021'] },
];

function TherapyLandscape() {
  const [h, setH] = useState<HType>('A');
  const [inh, setInh] = useState(false);
  const [age, setAge] = useState(8);
  const rows = RX.map((r) => ({ r, why: r.ok(h, inh, age) }));
  const okRows = rows.filter((x) => !x.why);
  const freq = okRows.filter((x) => x.r.perMonth > 0);
  return (
    <Frame id="therapy-landscape" title="Hemophilia therapy landscape (FDA, December 2026)" sub="Choose the hemophilia type, inhibitor status and age: see what applies, how it works, how often it is given and the lab and safety catch." src={['bl-hemlibra', 'bl-hympavzi', 'bl-alhemo', 'bl-qfitlia', 'bl-hemgenix']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Segmented label="Hemophilia" value={h} onChange={setH} options={[{ v: 'A', l: 'A (FVIII)' }, { v: 'B', l: 'B (FIX)' }]} />
        <Toggle label="Inhibitor present" on={inh} onChange={setInh} hint=">=5 BU high-responding" />
        <Slider label="Age" value={age} min={0} max={80} unit=" y" onChange={setAge} />
      </div>
      {freq.length > 0 && (
        <svg viewBox="0 0 340 30" className="mt-3 h-auto w-full" role="img" aria-label="Injections per month for eligible prophylaxis options">
          <text x={4} y={10} fontSize={9} fill="currentColor" className="text-muted-foreground">Injections per month (log)</text>
          {[0.5, 1, 4, 15, 30].map((v) => {
            const x = 10 + (Math.log10(v / 0.4) / Math.log10(40 / 0.4)) * 320;
            return <text key={v} x={x} y={28} fontSize={8} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{v}</text>;
          })}
          {freq.map((x, i) => {
            const cx = 10 + (Math.log10(x.r.perMonth / 0.4) / Math.log10(40 / 0.4)) * 320;
            return <circle key={x.r.id} cx={cx} cy={17} r={4.5} fill={`hsl(${(355 + i * 47) % 360} 70% 50%)`}><title>{x.r.name}: ~{x.r.perMonth}/month</title></circle>;
          })}
        </svg>
      )}
      <div className="mt-3 space-y-2" aria-live="polite">
        {rows.map(({ r, why }) => (
          <details key={r.id} className={cn('rounded-xl border p-3', why && 'opacity-55')} open={!why && (r.id === 'emi' || r.id === 'factor' || r.id === 'bypass')}>
            <summary className="cursor-pointer list-none">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold">{r.name}</span>
                <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', why ? 'bg-muted text-muted-foreground' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300')}>{why ?? r.kind}</span>
              </div>
            </summary>
            <div className="mt-2 space-y-1 text-sm">
              <div><b>How:</b> {r.mech}</div>
              <div><b>Schedule:</b> {r.interval}</div>
              <div><b>Lab:</b> {r.lab}</div>
              <div className="text-rose-700 dark:text-rose-300"><b>Safety:</b> {r.warn}</div>
            </div>
          </details>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Tranexamic acid (oral 25 mg/kg 3-4 times daily, IV 10 mg/kg 2-3 times daily) helps mucosal and dental bleeding in every group. All non-factor agents prevent bleeds; breakthrough bleeds still need factor or bypassing agents.</p>
    </Frame>
  );
}

/* ───────────────────────── 7. VWD diagnostic pathway (ASH ISTH NHF WFH 2021) */

const VWD_PATH: Record<string, TreeNode> = {
  start: {
    q: 'Pretest probability of VWD?',
    help: 'Low: primary care, no family history. Intermediate: referred to hematology. High: first-degree relative with VWD.',
    options: [
      { label: 'Low (primary care screening)', next: 'bat' },
      { label: 'Intermediate (specialist referral)', next: 'labs' },
      { label: 'High (affected first-degree relative)', next: 'labs' },
    ],
  },
  bat: {
    q: 'Validated BAT score (ISTH-BAT)?',
    options: [
      { label: 'Normal for age and sex', result: { tone: 'ok', title: 'VWD unlikely; no specific testing', body: 'At low pretest probability the 2021 guideline recommends a validated BAT as the screen. Reassess if new bleeding appears.', src: ['bl-james2021'] } },
      { label: 'Abnormal (>=4 men, >=6 women, >=3 children)', next: 'labs' },
    ],
  },
  labs: {
    q: 'VWF:Ag, platelet-dependent VWF activity (GPIbM or GPIbR preferred over RCo), FVIII. Lowest VWF level?',
    options: [
      { label: '<0.05 IU/mL with very low FVIII', result: { tone: 'stop', title: 'Type 3 VWD', body: 'Virtual absence of VWF. FVIII is very low because VWF no longer protects it. Treat with VWF-containing concentrate; DDAVP is ineffective.', src: ['bl-james2021'] } },
      { label: '<0.30 IU/mL', next: 'ratio' },
      { label: '0.30-0.50 IU/mL', next: 'bleeding' },
      { label: '>=0.50 IU/mL (or above local lower limit)', next: 'normal' },
    ],
  },
  bleeding: {
    q: 'Abnormal bleeding?',
    options: [
      { label: 'Yes', next: 'ratio' },
      { label: 'No', result: { tone: 'info', title: 'Low VWF, not VWD', body: 'Levels 0.30-0.50 without abnormal bleeding do not meet the 2021 criteria. Plan for surgery and delivery; repeat if bleeding appears.', src: ['bl-james2021'] } },
    ],
  },
  ratio: {
    q: 'Platelet-dependent activity / VWF:Ag ratio?',
    options: [
      { label: '>=0.7', result: { tone: 'warn', title: 'Type 1 VWD', body: 'Confirm on a second sample. Offer a DDAVP trial with levels at 1 h and 4 h: a fall by 4 h suggests type 1C (increased clearance), which the guideline prefers to a VWFpp/VWF:Ag ratio for diagnosis.', src: ['bl-james2021'] } },
      { label: '<0.7', next: 'type2' },
    ],
  },
  type2: {
    q: 'Type 2 (2A, 2B or 2M). Which test next?',
    options: [
      { label: 'Multimers (or VWF:CB/VWF:Ag) show loss of HMW multimers', next: 'hmw' },
      { label: 'Multimers normal, low GPIb binding', result: { tone: 'warn', title: 'Type 2M VWD', body: 'Binding defect with normal multimer sizes. A low VWF:CB/VWF:Ag ratio identifies collagen-binding 2M variants.', src: ['bl-james2021'] } },
    ],
  },
  hmw: {
    q: 'Platelet count or suspicion of 2B?',
    options: [
      { label: 'Thrombocytopenia or family 2B', result: { tone: 'stop', title: 'Type 2B VWD', body: 'Confirm by targeted VWF genetic testing (suggested over low-dose RIPA). Distinguish from platelet-type VWD (GP1BA). Avoid DDAVP: it can worsen thrombocytopenia.', src: ['bl-james2021', 'bl-connell2021'] } },
      { label: 'Platelets normal, low-dose RIPA not increased', result: { tone: 'warn', title: 'Type 2A VWD', body: 'Loss of the largest multimers, the most hemostatically active. DDAVP response is often partial; plan concentrate for major surgery.', src: ['bl-james2021'] } },
    ],
  },
  normal: {
    q: 'FVIII relative to VWF?',
    options: [
      { label: 'FVIII low, VWF normal', result: { tone: 'warn', title: 'Suspect type 2N (or hemophilia A / carrier)', body: 'Order VWF:FVIIIB or targeted genetic testing (2021 guideline). 2N is autosomal recessive; hemophilia A is X-linked.', src: ['bl-james2021'] } },
      { label: 'All normal', result: { tone: 'ok', title: 'VWD not supported', body: 'VWF rises with stress, pregnancy, inflammation and age: if suspicion is high, repeat once at baseline. A previously diagnosed type 1 patient whose levels normalized with age keeps the diagnosis under reconsideration, not removal.', src: ['bl-james2021'] } },
    ],
  },
};

function VwdPathway() {
  return <Tree id="vwd-pathway" title="VWD diagnostic pathway (2021)" sub="ASH ISTH NHF WFH 2021: pretest probability, BAT, levels, ratio, and subtyping." src={['bl-james2021']} start="start" nodes={VWD_PATH} />;
}

/* ───────────────────────── 8. VWD typer */

type VPre = 'type1' | 'low' | '2A' | '2B' | '2M' | '2N' | '3' | 'avws';
const VPRESETS: Record<VPre, { l: string; x: B.VwdInput }> = {
  type1: { l: 'Type 1', x: { ag: 0.22, act: 0.2, f8: 0.38, abnormalBleeding: true, multimers: 'normal', lowDoseRipa: 'normal', lowPlatelets: false, f8bindingLow: false, acquiredClue: false } },
  low: { l: 'Low VWF', x: { ag: 0.42, act: 0.4, f8: 0.6, abnormalBleeding: false, multimers: 'normal', lowDoseRipa: 'normal', lowPlatelets: false, f8bindingLow: false, acquiredClue: false } },
  '2A': { l: '2A', x: { ag: 0.4, act: 0.12, f8: 0.45, abnormalBleeding: true, multimers: 'loss-hmw', lowDoseRipa: 'normal', lowPlatelets: false, f8bindingLow: false, acquiredClue: false } },
  '2B': { l: '2B', x: { ag: 0.45, act: 0.15, f8: 0.5, abnormalBleeding: true, multimers: 'loss-hmw', lowDoseRipa: 'increased', lowPlatelets: true, f8bindingLow: false, acquiredClue: false } },
  '2M': { l: '2M', x: { ag: 0.5, act: 0.18, f8: 0.55, abnormalBleeding: true, multimers: 'normal', lowDoseRipa: 'normal', lowPlatelets: false, f8bindingLow: false, acquiredClue: false } },
  '2N': { l: '2N', x: { ag: 0.85, act: 0.8, f8: 0.12, abnormalBleeding: true, multimers: 'normal', lowDoseRipa: 'normal', lowPlatelets: false, f8bindingLow: true, acquiredClue: false } },
  '3': { l: 'Type 3', x: { ag: 0.01, act: 0.01, f8: 0.03, abnormalBleeding: true, multimers: 'unknown', lowDoseRipa: 'unknown', lowPlatelets: false, f8bindingLow: false, acquiredClue: false } },
  avws: { l: 'Aortic stenosis', x: { ag: 0.7, act: 0.38, f8: 0.9, abnormalBleeding: true, multimers: 'loss-hmw', lowDoseRipa: 'normal', lowPlatelets: false, f8bindingLow: false, acquiredClue: true } },
};

function VwdTyper() {
  const [x, setX] = useState<B.VwdInput>(VPRESETS['2A'].x);
  const set = <K extends keyof B.VwdInput>(k: K, v: B.VwdInput[K]) => setX({ ...x, [k]: v });
  const res = B.classifyVwd(x);
  const ratio = B.vwfRatio(x.act, x.ag);
  const vals: [string, number, number][] = [['VWF:Ag', x.ag, 205], ['Activity', x.act, 345], ['FVIII', x.f8, 25]];
  const max = 1.5;
  const tone: Tone = res.call === 'normal' ? 'ok' : res.call === 'low-vwf' || res.call === 'hemophilia-mimic' ? 'info' : res.call === '3' || res.call === '2B' ? 'stop' : 'warn';
  return (
    <Frame id="vwd-typer" title="VWD typer" sub="Enter levels (IU/mL) and the extra tests; the 2021 cut-offs and the ratio decide, each step explained." src={['bl-james2021', 'bl-franchini2020']}>
      <Chips label="Preset" items={Object.entries(VPRESETS).map(([v, p]) => ({ v: v as VPre, l: p.l }))} onPick={(v) => setX(VPRESETS[v].x)} />
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Slider label="VWF:Ag" value={x.ag} min={0} max={1.5} step={0.01} unit=" IU/mL" onChange={(v) => set('ag', v)} />
        <Slider label="VWF activity (GPIbM)" value={x.act} min={0} max={1.5} step={0.01} unit=" IU/mL" onChange={(v) => set('act', v)} />
        <Slider label="FVIII" value={x.f8} min={0} max={1.5} step={0.01} unit=" IU/mL" onChange={(v) => set('f8', v)} />
      </div>
      <svg viewBox="0 0 340 120" className="mt-3 h-auto w-full" role="img" aria-label={`VWF:Ag ${f2(x.ag)}, activity ${f2(x.act)}, FVIII ${f2(x.f8)} IU/mL; ratio ${f2(ratio)}`}>
        {[0.3, 0.5].map((c) => {
          const X = 70 + (c / max) * 260;
          return (
            <g key={c}>
              <line x1={X} x2={X} y1={4} y2={86} stroke="hsl(var(--foreground))" strokeOpacity={0.5} strokeDasharray="3 3" />
              <text x={X} y={96} fontSize={9} textAnchor="middle" fill="currentColor" className="text-muted-foreground">{c.toFixed(2)}</text>
            </g>
          );
        })}
        {vals.map(([l, v, hue], i) => (
          <g key={l}>
            <text x={64} y={20 + i * 26} fontSize={10} textAnchor="end" fill="currentColor">{l}</text>
            <rect x={70} y={9 + i * 26} width={Math.max(1, (Math.min(max, v) / max) * 260)} height={16} rx={3} fill={`hsl(${hue} 70% 50% / .75)`} />
            <text x={74 + (Math.min(max, v) / max) * 260} y={21 + i * 26} fontSize={9} fill="currentColor">{f2(v)}</text>
          </g>
        ))}
        <text x={70} y={114} fontSize={10} fill="currentColor">Activity/Ag ratio {f2(ratio)} {Number.isFinite(ratio) ? (ratio < 0.7 ? '(<0.7: type 2 range)' : '(>=0.7)') : ''}</text>
      </svg>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Toggle label="Abnormal bleeding" on={x.abnormalBleeding} onChange={(v) => set('abnormalBleeding', v)} />
        <Toggle label="Thrombocytopenia" on={x.lowPlatelets} onChange={(v) => set('lowPlatelets', v)} />
        <Toggle label="VWF:FVIII binding reduced" on={x.f8bindingLow} onChange={(v) => set('f8bindingLow', v)} />
        <Toggle label="Acquired clues" on={x.acquiredClue} onChange={(v) => set('acquiredClue', v)} hint="Late onset, no family history; valve, LVAD, MPN, MGUS" />
        <Segmented label="Multimers" value={x.multimers} onChange={(v) => set('multimers', v)} options={[{ v: 'unknown', l: 'Not done' }, { v: 'normal', l: 'Normal' }, { v: 'loss-hmw', l: 'Loss of HMW' }]} />
        <Segmented label="Low-dose RIPA" value={x.lowDoseRipa} onChange={(v) => set('lowDoseRipa', v)} options={[{ v: 'unknown', l: 'Not done' }, { v: 'normal', l: 'Normal' }, { v: 'increased', l: 'Increased' }]} />
      </div>
      <div className="mt-3">
        <Verdict tone={tone} title={res.title}>
          <ul className="list-disc pl-4">{res.why.map((w) => <li key={w}>{w}</li>)}</ul>
          <div className="mt-1"><b>Next:</b> {res.next}</div>
        </Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 9. Multimer gel */

const LANES: { id: B.GelLane; l: string; text: string }[] = [
  { id: 'normal', l: 'Normal', text: 'A ladder of bands from small (bottom) to very large (top). The largest multimers bind platelets best.' },
  { id: 'type1', l: 'Type 1', text: 'All sizes present but every band is faint: a partial quantitative deficiency.' },
  { id: '2A', l: '2A', text: 'Large and intermediate multimers missing (defective assembly or ADAMTS13 susceptibility).' },
  { id: '2B', l: '2B', text: 'Largest multimers missing: gain-of-function VWF binds platelets spontaneously and both are cleared; platelets fall.' },
  { id: '2M', l: '2M', text: 'Normal ladder: the defect is in binding to GPIb or collagen, not in size.' },
  { id: '2N', l: '2N', text: 'Normal ladder and normal activity: only FVIII binding is defective.' },
  { id: '3', l: 'Type 3', text: 'No bands: VWF virtually absent.' },
  { id: 'avws', l: 'AS / LVAD', text: 'Acquired loss of the largest forms from high shear and ADAMTS13 cleavage; recovers after valve replacement.' },
];

function MultimerGel() {
  const [sel, setSel] = useState<B.GelLane>('2B');
  const [quiz, setQuiz] = useState<{ lane: B.GelLane; pick: B.GelLane | null } | null>(null);
  const n = 14;
  const lanes = quiz ? [LANES.find((l) => l.id === 'normal')!, { id: quiz.lane, l: '?', text: '' }] : LANES;
  const W = 340, top = 26, H = 210;
  const lw = Math.min(36, (W - 20) / lanes.length - 6);
  const bands = useMemo(() => Object.fromEntries(LANES.map((l) => [l.id, B.gelBands(l.id, n)])), []);
  const info = LANES.find((l) => l.id === sel)!;
  const newQuiz = () => {
    const pool = LANES.filter((l) => l.id !== 'normal');
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setQuiz({ lane: pick.id, pick: null });
  };
  return (
    <Frame id="multimer-gel" title="VWF multimer gel" sub="Agarose electrophoresis separates VWF by size: smallest at the bottom, largest (most active) at the top. Tap a lane." src={['bl-james2021', 'bl-vincentelli2003']}>
      <svg viewBox={`0 0 ${W} ${H + 30}`} className="h-auto w-full" role="img" aria-label="Simulated VWF multimer gel">
        <text x={6} y={top + 4} fontSize={8} fill="currentColor" className="text-muted-foreground">HMW</text>
        <text x={6} y={H - 4} fontSize={8} fill="currentColor" className="text-muted-foreground">LMW</text>
        {lanes.map((ln, j) => {
          const x = 28 + j * ((W - 30) / lanes.length) + 2;
          const on = !quiz && ln.id === sel;
          const vals = bands[ln.id] ?? [];
          return (
            <g key={`${ln.id}-${j}`} onClick={() => !quiz && setSel(ln.id)} style={{ cursor: quiz ? 'default' : 'pointer' }}>
              <rect x={x - 2} y={top - 6} width={lw + 4} height={H - top + 10} rx={4} fill={on ? 'hsl(5 70% 50% / .12)' : 'transparent'} stroke={on ? 'hsl(5 70% 50%)' : 'currentColor'} strokeOpacity={on ? 1 : 0.15} />
              {vals.map((v, i) => {
                const y = H - 10 - i * ((H - top - 10) / n);
                return <rect key={i} x={x} y={y - 3} width={lw} height={5} rx={1.5} fill="hsl(var(--foreground))" fillOpacity={Math.max(0, Math.min(1, v)) * 0.85} />;
              })}
              <text x={x + lw / 2} y={H + 18} fontSize={9} textAnchor="middle" fill="currentColor">{ln.l}</text>
            </g>
          );
        })}
      </svg>
      {!quiz ? (
        <div className="mt-2 space-y-2">
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Lane">
            {LANES.map((l) => (
              <button key={l.id} type="button" role="radio" aria-checked={sel === l.id} onClick={() => setSel(l.id)} className={cn('rounded-lg border px-2.5 py-1 text-xs font-medium', sel === l.id ? 'border-primary bg-primary/10' : 'hover:border-primary')}>{l.l}</button>
            ))}
          </div>
          <Verdict tone="info" title={info.l}>{info.text}</Verdict>
          <Button variant="outline" onClick={newQuiz}>Quiz me: name the lane</Button>
        </div>
      ) : (
        <div className="mt-2 space-y-2">
          <div className="text-sm font-medium">Which pattern is the unknown lane (next to normal)?</div>
          <div className="flex flex-wrap gap-1.5">
            {LANES.filter((l) => l.id !== 'normal').map((l) => (
              <button key={l.id} type="button" disabled={!!quiz.pick} onClick={() => setQuiz({ ...quiz, pick: l.id })}
                className={cn('rounded-lg border px-2.5 py-1 text-xs font-medium', quiz.pick && l.id === quiz.lane && 'ring-2 ring-emerald-500', quiz.pick === l.id && l.id !== quiz.lane && 'ring-2 ring-rose-500')}>{l.l}</button>
            ))}
          </div>
          {quiz.pick && (
            <Verdict tone={samePattern(quiz.pick, quiz.lane) ? 'ok' : 'warn'} title={quiz.pick === quiz.lane ? 'Right' : samePattern(quiz.pick, quiz.lane) ? 'Same gel, different disease' : `It was ${LANES.find((l) => l.id === quiz.lane)!.l}`}>
              {LANES.find((l) => l.id === quiz.lane)!.text}{samePattern(quiz.pick, quiz.lane) && quiz.pick !== quiz.lane ? ' The gel alone cannot separate these: use the ratio, FVIII binding, platelet count or history.' : ''}
            </Verdict>
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={newQuiz}>Another</Button>
            <Button variant="ghost" onClick={() => setQuiz(null)}><RotateCcw className="h-4 w-4" /> Back to all lanes</Button>
          </div>
        </div>
      )}
    </Frame>
  );
}
const GROUP: Record<B.GelLane, string> = { normal: 'n', '2M': 'n', '2N': 'n', type1: '1', '2A': 'h', '2B': 'h', avws: 'h', '3': '3' };
const samePattern = (a: B.GelLane, b: B.GelLane) => GROUP[a] === GROUP[b];

/* ───────────────────────── registry */

export const TOOLS_BLEED: Record<string, () => ReactElement> = {
  'isth-bat': () => <IsthBat />,
  'bleed-workup': () => <BleedWorkup />,
  'rare-factors': () => <RareFactors />,
  'hemophilia-severity': () => <HemophiliaSeverity />,
  'factor-dose': () => <FactorDose />,
  'therapy-landscape': () => <TherapyLandscape />,
  'vwd-pathway': () => <VwdPathway />,
  'vwd-typer': () => <VwdTyper />,
  'multimer-gel': () => <MultimerGel />,
};
