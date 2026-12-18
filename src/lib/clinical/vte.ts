import type { SelfTest } from './types';

/* VTE domain math: diagnostic rules, severity scores, risk models, APS 2023 classification.
   Every item list and threshold is checked in /mnt/project-files/coagulation-work/verified-vte.md. */

export interface Item { id: string; label: string; pts: number }
const sumOf = (items: Item[], on: Record<string, boolean>) => items.reduce((s, it) => s + (on[it.id] ? it.pts : 0), 0);

/* ───────── Wells DVT (two-level, Wells NEJM 2003 as reproduced by NICE NG158) */
export const WELLS_DVT: Item[] = [
  { id: 'cancer', label: 'Active cancer (treatment ongoing, within 6 months, or palliative)', pts: 1 },
  { id: 'paresis', label: 'Paralysis, paresis or recent plaster immobilisation of the legs', pts: 1 },
  { id: 'bed', label: 'Bedridden ≥3 days, or major surgery within 12 weeks', pts: 1 },
  { id: 'tender', label: 'Localised tenderness along the deep venous system', pts: 1 },
  { id: 'leg', label: 'Entire leg swollen', pts: 1 },
  { id: 'calf', label: 'Calf swelling ≥3 cm larger than the other side', pts: 1 },
  { id: 'pitting', label: 'Pitting oedema confined to the symptomatic leg', pts: 1 },
  { id: 'collat', label: 'Collateral superficial (non-varicose) veins', pts: 1 },
  { id: 'prior', label: 'Previously documented DVT', pts: 1 },
  { id: 'alt', label: 'Alternative diagnosis at least as likely as DVT', pts: -2 },
];
export const wellsDvt = (on: Record<string, boolean>) => sumOf(WELLS_DVT, on);
/** two-level: likely ≥2, unlikely ≤1 */
export const dvtLikely = (score: number) => score >= 2;

/* ───────── Wells PE (Wells 2000) */
export const WELLS_PE: Item[] = [
  { id: 'dvt', label: 'Clinical signs of DVT (leg swelling and pain on palpation of deep veins)', pts: 3 },
  { id: 'alt', label: 'PE is the most likely diagnosis (alternative less likely)', pts: 3 },
  { id: 'hr', label: 'Heart rate >100/min', pts: 1.5 },
  { id: 'immob', label: 'Immobilisation ≥3 days or surgery in the previous 4 weeks', pts: 1.5 },
  { id: 'prior', label: 'Previous DVT or PE', pts: 1.5 },
  { id: 'hemopt', label: 'Haemoptysis', pts: 1 },
  { id: 'cancer', label: 'Malignancy (treated within 6 months or palliative)', pts: 1 },
];
export const wellsPe = (on: Record<string, boolean>) => sumOf(WELLS_PE, on);
/** two-level: unlikely ≤4, likely >4 */
export const peLikely = (score: number) => score > 4;
/** three-level: low <2, moderate 2–6, high >6 */
export const peThreeLevel = (score: number): 'low' | 'moderate' | 'high' => (score < 2 ? 'low' : score <= 6 ? 'moderate' : 'high');

/* ───────── PERC (Kline 2004): rule applies only when gestalt pretest probability is low */
export const PERC: Item[] = [
  { id: 'age', label: 'Age ≥50 years', pts: 1 },
  { id: 'hr', label: 'Heart rate ≥100/min', pts: 1 },
  { id: 'sat', label: 'SaO₂ ≤94% on room air', pts: 1 },
  { id: 'leg', label: 'Unilateral leg swelling', pts: 1 },
  { id: 'hemopt', label: 'Haemoptysis', pts: 1 },
  { id: 'surg', label: 'Surgery or trauma in the past 4 weeks', pts: 1 },
  { id: 'prior', label: 'Prior PE or DVT', pts: 1 },
  { id: 'hormone', label: 'Hormone use (oral contraceptive, HRT, oestrogen)', pts: 1 },
];
export const percPositives = (on: Record<string, boolean>) => sumOf(PERC, on);

/* ───────── D-dimer thresholds (ng/mL FEU, assays with a 500 ng/mL cut-off) */
/** Age-adjusted cut-off: age × 10 for age ≥50 (ADJUST-PE). */
export const ageAdjustedCutoff = (age: number) => (age >= 50 ? Math.round(age) * 10 : 500);
/** YEARS: 0 items → <1000 excludes; ≥1 item → <500 excludes. */
export const yearsThreshold = (nItems: number) => (nItems <= 0 ? 1000 : 500);
export const yearsExcludes = (nItems: number, dd: number) => dd < yearsThreshold(nItems);
/** PEGeD: low clinical pretest probability → <1000; moderate → <500; high → imaging. */
export const pegedThreshold = (ptp: 'low' | 'moderate' | 'high') => (ptp === 'low' ? 1000 : ptp === 'moderate' ? 500 : 0);

/* ───────── sPESI (Jiménez 2010; thresholds per ESC 2019 Table 7) */
export const SPESI: Item[] = [
  { id: 'age', label: 'Age >80 years', pts: 1 },
  { id: 'cancer', label: 'Cancer', pts: 1 },
  { id: 'cardiopulm', label: 'Chronic heart failure or chronic pulmonary disease', pts: 1 },
  { id: 'hr', label: 'Heart rate ≥110/min', pts: 1 },
  { id: 'sbp', label: 'Systolic BP <100 mmHg', pts: 1 },
  { id: 'sat', label: 'Arterial O₂ saturation <90%', pts: 1 },
];
export const spesi = (on: Record<string, boolean>) => sumOf(SPESI, on);

export type EscClass = 'high' | 'intermediate-high' | 'intermediate-low' | 'low';
/** ESC 2019 Table 8. A low score with an abnormal RV or troponin is intermediate-low. */
export function escClass(o: { unstable: boolean; spesi: number; rv: boolean; trop: boolean }): EscClass {
  if (o.unstable) return 'high';
  if (o.spesi >= 1) return o.rv && o.trop ? 'intermediate-high' : 'intermediate-low';
  return o.rv || o.trop ? 'intermediate-low' : 'low';
}

/** AHA/ACC 2026 clinical category, at the level verified (the C2 versus C3 split is not encoded). */
export type AhaCat = 'A' | 'B' | 'C1' | 'C2–C3' | 'D1' | 'D2' | 'E1' | 'E2';
export function ahaCategory(o: { symptomatic: boolean; spesi: number; rv: boolean; trop: boolean; transientHypo: boolean; normoShock: boolean; persistentHypo: boolean; refractory: boolean }): AhaCat {
  if (o.refractory) return 'E2';
  if (o.persistentHypo) return 'E1';
  if (o.normoShock) return 'D2';
  if (o.transientHypo) return 'D1';
  if (!o.symptomatic) return 'A';
  if (o.spesi === 0) return 'B';
  return o.rv || o.trop ? 'C2–C3' : 'C1';
}

/* ───────── Khorana (2008) */
export type KhoranaSite = 'very-high' | 'high' | 'other';
export function khorana(o: { site: KhoranaSite; plt: number; hb: number; esa: boolean; wbc: number; bmi: number }) {
  const parts = [
    { label: 'Site of cancer', pts: o.site === 'very-high' ? 2 : o.site === 'high' ? 1 : 0 },
    { label: 'Platelets ≥350 ×10⁹/L', pts: o.plt >= 350 ? 1 : 0 },
    { label: 'Hb <100 g/L (10 g/dL) or ESA use', pts: o.hb < 100 || o.esa ? 1 : 0 },
    { label: 'WBC >11 ×10⁹/L', pts: o.wbc > 11 ? 1 : 0 },
    { label: 'BMI ≥35 kg/m²', pts: o.bmi >= 35 ? 1 : 0 },
  ];
  const total = parts.reduce((s, p) => s + p.pts, 0);
  const band: 'low' | 'intermediate' | 'high' = total === 0 ? 'low' : total <= 2 ? 'intermediate' : 'high';
  /** validation-cohort symptomatic VTE over a median 2.5 months (%) */
  const rate = band === 'low' ? 0.3 : band === 'intermediate' ? 2 : 6.7;
  return { parts, total, band, rate };
}

/* ───────── Padua (Barbar 2010) */
export const PADUA: Item[] = [
  { id: 'cancer', label: 'Active cancer (metastases and/or chemo- or radiotherapy in past 6 months)', pts: 3 },
  { id: 'prior', label: 'Previous VTE (excluding superficial vein thrombosis)', pts: 3 },
  { id: 'mobility', label: 'Reduced mobility (bed rest ≥3 days)', pts: 3 },
  { id: 'thromboph', label: 'Known thrombophilic condition', pts: 3 },
  { id: 'trauma', label: 'Recent (≤1 month) trauma and/or surgery', pts: 2 },
  { id: 'age', label: 'Age ≥70 years', pts: 1 },
  { id: 'hf', label: 'Heart and/or respiratory failure', pts: 1 },
  { id: 'mi', label: 'Acute myocardial infarction or ischaemic stroke', pts: 1 },
  { id: 'infect', label: 'Acute infection and/or rheumatologic disorder', pts: 1 },
  { id: 'obese', label: 'Obesity (BMI ≥30 kg/m²)', pts: 1 },
  { id: 'hormone', label: 'Ongoing hormonal treatment', pts: 1 },
];
export const padua = (on: Record<string, boolean>) => sumOf(PADUA, on);
export const PADUA_HIGH = 4;

/* ───────── Caprini 2005 (items per published validation table); categories per ACCP 2012 */
export const CAPRINI: Item[] = [
  { id: 'age41', label: 'Age 41–60', pts: 1 },
  { id: 'minor', label: 'Minor surgery planned', pts: 1 },
  { id: 'bmi', label: 'BMI >25 kg/m²', pts: 1 },
  { id: 'swollen', label: 'Swollen legs (current)', pts: 1 },
  { id: 'varic', label: 'Varicose veins', pts: 1 },
  { id: 'preg', label: 'Pregnant or postpartum (<1 month)', pts: 1 },
  { id: 'ocp', label: 'Oral contraceptive or hormone therapy', pts: 1 },
  { id: 'sepsis', label: 'Sepsis (<1 month)', pts: 1 },
  { id: 'lung', label: 'Serious lung disease incl. pneumonia (<1 month), or COPD', pts: 1 },
  { id: 'chf', label: 'Acute MI or heart failure', pts: 1 },
  { id: 'ibd', label: 'Inflammatory bowel disease', pts: 1 },
  { id: 'bedrest', label: 'Medical patient at bed rest', pts: 1 },
  { id: 'age61', label: 'Age 61–74', pts: 2 },
  { id: 'major', label: 'Major or laparoscopic surgery >45 min, or arthroscopy', pts: 2 },
  { id: 'malig', label: 'Malignancy (present or previous)', pts: 2 },
  { id: 'confined', label: 'Confined to bed >72 h', pts: 2 },
  { id: 'cast', label: 'Immobilising plaster cast (<1 month)', pts: 2 },
  { id: 'cvc', label: 'Central venous access', pts: 2 },
  { id: 'age75', label: 'Age ≥75', pts: 3 },
  { id: 'vte', label: 'History of DVT/PE', pts: 3 },
  { id: 'fhx', label: 'Family history of VTE', pts: 3 },
  { id: 'thromboph', label: 'FVL, prothrombin G20210A, lupus anticoagulant, anticardiolipin, high homocysteine or HIT', pts: 3 },
  { id: 'stroke', label: 'Stroke (<1 month)', pts: 5 },
  { id: 'arthro', label: 'Elective major lower-extremity arthroplasty', pts: 5 },
  { id: 'fract', label: 'Hip, pelvis or leg fracture (<1 month)', pts: 5 },
  { id: 'sci', label: 'Acute spinal cord injury or multiple trauma (<1 month)', pts: 5 },
];
/** Age items are mutually exclusive: only the highest age band counts. */
export function caprini(on: Record<string, boolean>) {
  const o = { ...on };
  if (o.age75) { o.age61 = false; o.age41 = false; } else if (o.age61) o.age41 = false;
  return sumOf(CAPRINI, o);
}
export function capriniBand(score: number) {
  if (score <= 0) return { band: 'Very low', risk: '<0.5%', plan: 'Early ambulation only' };
  if (score <= 2) return { band: 'Low', risk: '~1.5%', plan: 'Mechanical prophylaxis, preferably intermittent pneumatic compression (IPC)' };
  if (score <= 4) return { band: 'Moderate', risk: '~3%', plan: 'LMWH, low-dose UFH or IPC; IPC alone if bleeding risk is high' };
  return { band: 'High', risk: '~6%', plan: 'LMWH or low-dose UFH plus mechanical; 4 weeks of LMWH after abdominal or pelvic cancer surgery' };
}

/* ───────── 2023 ACR/EULAR APS classification: highest weight per domain */
export interface ApsDomain { id: string; name: string; kind: 'clinical' | 'lab'; options: { label: string; w: number }[] }
export const APS_DOMAINS: ApsDomain[] = [
  { id: 'd1', name: 'D1 Macrovascular: venous thromboembolism', kind: 'clinical', options: [
    { label: 'None', w: 0 }, { label: 'VTE with a high-risk VTE profile', w: 1 }, { label: 'VTE without a high-risk VTE profile', w: 3 }] },
  { id: 'd2', name: 'D2 Macrovascular: arterial thrombosis', kind: 'clinical', options: [
    { label: 'None', w: 0 }, { label: 'Arterial thrombosis with a high-risk CVD profile', w: 2 }, { label: 'Arterial thrombosis without a high-risk CVD profile', w: 4 }] },
  { id: 'd3', name: 'D3 Microvascular', kind: 'clinical', options: [
    { label: 'None', w: 0 }, { label: 'Suspected (e.g. livedo racemosa, livedoid vasculopathy)', w: 2 }, { label: 'Established (biopsy- or imaging-proven)', w: 5 }] },
  { id: 'd4', name: 'D4 Obstetric', kind: 'clinical', options: [
    { label: 'None', w: 0 }, { label: '≥3 consecutive early losses and/or fetal death 16–34 wk, without severe preeclampsia or placental insufficiency', w: 1 },
    { label: 'Severe preeclampsia or placental insufficiency <34 wk', w: 3 }, { label: 'Severe preeclampsia and placental insufficiency <34 wk', w: 4 }] },
  { id: 'd5', name: 'D5 Cardiac valve', kind: 'clinical', options: [
    { label: 'None', w: 0 }, { label: 'Valve thickening', w: 2 }, { label: 'Valve vegetation', w: 4 }] },
  { id: 'd6', name: 'D6 Haematology', kind: 'clinical', options: [
    { label: 'None', w: 0 }, { label: 'Thrombocytopenia 20–130 ×10⁹/L', w: 2 }] },
  { id: 'd7', name: 'D7 Lupus anticoagulant (clot-based)', kind: 'lab', options: [
    { label: 'Negative', w: 0 }, { label: 'Positive once', w: 1 }, { label: 'Persistently positive (≥12 weeks apart)', w: 5 }] },
  { id: 'd8', name: 'D8 aCL / anti-β2GPI by ELISA (persistent)', kind: 'lab', options: [
    { label: 'Negative or low', w: 0 }, { label: 'IgM moderate or high (aCL and/or anti-β2GPI)', w: 1 }, { label: 'IgG moderate, 40–79 units (aCL and/or anti-β2GPI)', w: 4 },
    { label: 'IgG high, ≥80 units (aCL or anti-β2GPI)', w: 5 }, { label: 'IgG high, ≥80 units (aCL and anti-β2GPI)', w: 7 }] },
];
/** picks: domain id → option index. Returns clinical and lab points and the classification. */
export function apsScore(picks: Record<string, number>, entry: boolean) {
  let clinical = 0, lab = 0;
  for (const d of APS_DOMAINS) {
    const i = picks[d.id] ?? 0;
    const w = d.options[Math.max(0, Math.min(d.options.length - 1, i))].w;
    if (d.kind === 'clinical') clinical += w; else lab += w;
  }
  return { clinical, lab, classified: entry && clinical >= 3 && lab >= 3 };
}

/* ───────── Hand-worked self-tests */
export const TESTS: SelfTest[] = [
  // Wells DVT: cancer + calf swelling + pitting = 3; adding "alternative dx as likely" (−2) = 1 → unlikely
  ['vte: Wells DVT cancer+calf+pitting', wellsDvt({ cancer: true, calf: true, pitting: true }), 3, 0],
  ['vte: Wells DVT with alternative dx', wellsDvt({ cancer: true, calf: true, pitting: true, alt: true }), 1, 0],
  // Wells PE: HR 1.5 + prior 1.5 + hemoptysis 1 = 4.0 → unlikely (≤4)
  ['vte: Wells PE HR+prior+hemoptysis', wellsPe({ hr: true, prior: true, hemopt: true }), 4, 1e-9],
  ['vte: Wells PE 4.0 is unlikely', peLikely(4) ? 1 : 0, 0, 0],
  // Age-adjusted D-dimer: 72 y → 720 ng/mL; 45 y → 500
  ['vte: age-adjusted D-dimer 72 y', ageAdjustedCutoff(72), 720, 0],
  ['vte: age-adjusted D-dimer 45 y', ageAdjustedCutoff(45), 500, 0],
  // YEARS: 0 items, D-dimer 800 → excluded; 1 item, D-dimer 800 → CTPA
  ['vte: YEARS 0 items DD 800 excludes', yearsExcludes(0, 800) ? 1 : 0, 1, 0],
  ['vte: YEARS 1 item DD 800 needs CTPA', yearsExcludes(1, 800) ? 1 : 0, 0, 0],
  // sPESI: age 84 + cancer + HR 115 = 3
  ['vte: sPESI age+cancer+HR', spesi({ age: true, cancer: true, hr: true }), 3, 0],
  // ESC: sPESI ≥1 with RV dysfunction and raised troponin → intermediate-high (index 2)
  ['vte: ESC intermediate-high', ['low', 'intermediate-low', 'intermediate-high', 'high'].indexOf(escClass({ unstable: false, spesi: 1, rv: true, trop: true })), 2, 0],
  // Khorana: pancreas (2) + platelets 400 (1) + Hb 95 g/L (1) = 4 → high
  ['vte: Khorana pancreas+plt+Hb', khorana({ site: 'very-high', plt: 400, hb: 95, esa: false, wbc: 9, bmi: 24 }).total, 4, 0],
  // Padua: cancer 3 + age 1 + infection 1 = 5
  ['vte: Padua cancer+age+infection', padua({ cancer: true, age: true, infect: true }), 5, 0],
  // Caprini: age 61–74 (2) + major surgery (2) + malignancy (2) = 6; age ≥75 replaces lower bands
  ['vte: Caprini 61-74+major+malignancy', caprini({ age61: true, major: true, malig: true }), 6, 0],
  ['vte: Caprini age bands exclusive', caprini({ age41: true, age61: true, age75: true }), 3, 0],
  // APS 2023: VTE without high-risk profile (3) + persistent LA (5) → classified
  ['vte: APS clinical points', apsScore({ d1: 2, d7: 2 }, true).clinical, 3, 0],
  ['vte: APS lab points', apsScore({ d1: 2, d7: 2 }, true).lab, 5, 0],
  // VTE with high-risk VTE profile (1) + IgM only (1): not classified
  ['vte: APS not classified', apsScore({ d1: 1, d8: 1 }, true).classified ? 1 : 0, 0, 0],
];
