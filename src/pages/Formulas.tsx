import { useEffect } from 'react';
import { Cite } from '@/components/ui/Cite';
import { TOOLS } from '@/components/tools';
import { useProgress } from '@/store/progress';

interface F { name: string; formula: string; example: string; note?: string }
const GROUPS: { title: string; src: string[]; items: F[] }[] = [
  { title: 'Screening tests', src: ['lb-who-inr-2013', 'lb-clsi-h21', 'lb-adjust-pe'], items: [
    { name: 'INR', formula: 'INR = (patient PT / mean normal PT) ^ ISI', example: 'PT 24 s, MNPT 12 s, ISI 1.0 gives INR 2.0; with ISI 1.3 the same PT gives 2.5', note: 'Calibrated for warfarin. It does not measure bleeding risk in liver disease.' },
    { name: 'Citrate for high Hct', formula: 'citrate (mL) = 0.00185 x (100 - Hct%) x blood volume (mL)', example: 'Hct 65%, 4.5 mL blood: 0.00185 x 35 x 4.5 = 0.29 mL (a standard tube holds 0.5 mL)', note: 'Adjust when Hct is above 55%.' },
    { name: 'Age-adjusted D-dimer', formula: 'cut-off (ug/L FEU) = age x 10, from age 50', example: 'Age 78: cut-off 780 ug/L FEU. FEU is about twice DDU.' },
  ] },
  { title: 'Mixing studies and inhibitors', src: ['lb-rosner-1987', 'lb-icsh-mix-2024', 'lb-kasper-1975', 'lb-verbruggen-1995'], items: [
    { name: 'Rosner index (ICA)', formula: 'ICA = (aPTT mix - aPTT normal pool) / aPTT patient x 100', example: 'Patient 60 s, mix 36 s, pool 30 s: (36 - 30) / 60 x 100 = 10, which favours a factor deficiency', note: 'Each laboratory sets its own cut-off.' },
    { name: 'Percent correction', formula: '% = (patient - mix) / (patient - normal pool) x 100', example: 'Patient 60 s, mix 36 s, pool 30 s: 24 / 30 x 100 = 80%' },
    { name: 'Bethesda units', formula: 'BU = log(residual activity) / log(0.5) x dilution', example: 'Residual FVIII 25% at a 1:4 dilution: 2 x 4 = 8 BU', note: 'Read the dilution whose residual activity sits nearest 50%.' },
  ] },
  { title: 'Factor and component replacement', src: ['bl-wfh2020', 'aq-riastap-label', 'aq-cfr-cryo', 'aq-cohn-2020'], items: [
    { name: 'Factor dose', formula: 'IU = weight (kg) x desired rise (IU/dL) / rise per IU/kg', example: 'FVIII (about 2 IU/dL per IU/kg): 24 kg, rise 50, gives 600 IU. FIX (about 1): 40 kg, rise 80, gives 3200 IU' },
    { name: 'Fibrinogen concentrate', formula: 'mg/kg = (target - measured fibrinogen, mg/dL) / 1.7', example: 'Measured 60, target 150 mg/dL, 70 kg: 53 mg/kg, about 3.7 g', note: 'RiaSTAP label formula for congenital deficiency.' },
    { name: 'Cryoprecipitate', formula: 'units = rise (mg/dL) x plasma volume (dL) / 150 mg per unit', example: 'Rise 100 mg/dL, 70 kg (28 dL plasma): about 19 units', note: 'Each unit holds at least 150 mg of fibrinogen.' },
    { name: 'Corrected count increment', formula: 'CCI = platelet increment (/uL) x BSA (m2) / platelets given (x10^11)', example: 'Increment 20,000/uL, BSA 1.8, dose 3 x10^11: CCI 12,000', note: 'Count 10-60 min after transfusion. Refractoriness: CCI below 5000 after two transfusions in a row (some use 7500).' },
  ] },
  { title: 'Anticoagulant arithmetic', src: ['ac-cockcroft-1976', 'ac-protamine', 'ac-kcentra'], items: [
    { name: 'Cockcroft-Gault', formula: 'CrCl (mL/min) = (140 - age) x weight (kg) / (72 x creatinine mg/dL), x 0.85 if female', example: '80 y, 60 kg, creatinine 1.5: 33 mL/min (28 if female)', note: 'The DOAC labels use this equation, with actual body weight.' },
    { name: 'Protamine for heparin', formula: '1 mg per 100 U of heparin given in the last 2-3 h, up to 50 mg', example: 'Infusion 1200 U/h: about 3000 U in 2.5 h, so 30 mg' },
    { name: 'Protamine for enoxaparin', formula: '1 mg per 1 mg enoxaparin within 8 h; 0.5 mg per 1 mg after 8 h', example: '80 mg given 4 h ago: 50 mg (the cap); 10 h ago: 40 mg' },
    { name: '4F-PCC for warfarin', formula: 'INR 2-<4: 25 U/kg; 4-6: 35 U/kg; >6: 50 U/kg (weight capped at 100 kg)', example: 'INR 5.2, 82 kg: 35 x 82 = 2870 U' },
  ] },
  { title: 'Scores', src: ['aq-taylor-2001', 'aq-iba-score-2025', 'pl-lo-2006', 'pl-bendapudi-2017'], items: [
    { name: 'ISTH overt DIC', formula: 'platelets (0-2) + PT prolongation (0-2) + D-dimer (0-3) + fibrinogen <1 g/L (1); 5 or more fits overt DIC', example: 'Platelets 68, PT +4 s, D-dimer moderate rise, fibrinogen 1.4 g/L: 1 + 1 + 2 + 0 = 4, so repeat in 1-2 days', note: 'The 2025 revision scores D-dimer >3x ULN as 2 and >7x as 3.' },
    { name: '4Ts', formula: 'thrombocytopenia + timing + thrombosis + other causes, 0-2 each; 0-3 low, 4-5 intermediate, 6-8 high', example: 'A 55% fall on day 7 with a new DVT and no other cause: 2 + 2 + 2 + 2 = 8', note: 'A low score rules out HIT without testing.' },
    { name: 'Platelet fall', formula: '% fall = (peak - nadir) / peak x 100', example: 'Peak 240, nadir 100: 58%' },
    { name: 'PLASMIC', formula: 'one point each: platelets <30, hemolysis, no active cancer, no transplant, MCV <90, INR <1.5, creatinine <2.0 mg/dL', example: '6-7 high (62-82% have severe ADAMTS13 deficiency); 0-4 low (0-4%)' },
  ] },
];

const CALCS: string[] = ['inr-calc', 'bethesda-calc', 'ddimer-units', 'factor-dose', 'product-calc', 'protamine-calc'];

export default function Formulas() {
  const visit = useProgress((s) => s.visit);
  useEffect(() => visit('formulas'), [visit]);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Formulas</h1>
        <p className="mt-1 text-muted-foreground">The bedside formulas, each with a worked example. Calculators sit at the bottom.</p>
      </div>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{g.title}</h2><Cite ids={g.src} /></div>
          <div className="overflow-hidden rounded-2xl border">
            {g.items.map((f) => (
              <div key={f.name} className="grid gap-1 border-b p-3 last:border-b-0 sm:grid-cols-[11rem_1fr]">
                <div className="text-sm font-semibold">{f.name}</div>
                <div className="space-y-0.5 text-sm">
                  <code className="block rounded bg-muted px-2 py-1 font-mono text-[13px]">{f.formula}</code>
                  <div className="text-muted-foreground">e.g. {f.example}</div>
                  {f.note && <div className="text-xs text-muted-foreground">{f.note}</div>}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Calculators</h2>
        {CALCS.map((k) => <div key={k}>{TOOLS[k]?.()}</div>)}
      </section>
    </div>
  );
}
