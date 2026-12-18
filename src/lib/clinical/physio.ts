// Physiology domain: factor atlas, cascade/drug simulation, thrombin generation, fibrinolysis,
// developmental and pregnancy reference data. Pure functions, no React.
// Every number is traced in /mnt/project-files/coagulation-work/verified-physio.md.
import type { SelfTest } from './types';

const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, fin(v, lo)));

/* ═════════════════ 1. Factor atlas */

export type Test = 'PT' | 'aPTT' | 'TT' | 'FIB';
export interface FactorInfo {
  id: string;
  /** roman numeral or short symbol */
  sym: string;
  name: string;
  role: string;
  /** plasma half-life, as text */
  half: string;
  /** half-life in hours, for the plot */
  halfH: number;
  /** typical plasma activity or concentration */
  plasma: string;
  vitK: boolean;
  site: string;
  deficiency: string;
  inherit: string;
  /** which screening tests are abnormal in a severe deficiency */
  flags: Test[];
  /** the assay that confirms it */
  confirm: string;
  trough?: string;
}

/** Half-lives: Peyvandi 2016 (rare factors), Ar 2019 (FVIII, FIX). */
export const FACTORS: FactorInfo[] = [
  {
    id: 'fib', sym: 'I', name: 'Fibrinogen', role: 'Thrombin substrate: cleaved to fibrin monomer, then polymerised and crosslinked by FXIIIa. Also the ligand that bridges platelet GPIIb/IIIa.',
    half: '2-4 days', halfH: 72, plasma: '2-4 g/L (200-400 mg/dL)', vitK: false, site: 'Hepatocytes; acute-phase reactant',
    deficiency: 'Afibrinogenemia, hypofibrinogenemia, dysfibrinogenemia', inherit: 'Autosomal recessive (quantitative); dysfibrinogenemia often dominant',
    flags: ['PT', 'aPTT', 'TT', 'FIB'], confirm: 'Clauss fibrinogen with antigen (activity/antigen ratio <0.7 suggests dysfibrinogenemia)', trough: '0.5-1 g/L',
  },
  {
    id: 'ii', sym: 'II', name: 'Prothrombin', role: 'Zymogen of thrombin. Thrombin cleaves fibrinogen, activates V, VIII, XI and XIII and platelets through PAR-1 and PAR-4, and with thrombomodulin switches to activating protein C and TAFI.',
    half: '3-4 days', halfH: 84, plasma: 'About 1.4 umol/L (100%)', vitK: true, site: 'Hepatocyte',
    deficiency: 'Prothrombin deficiency (hypo- or dysprothrombinemia)', inherit: 'Autosomal recessive',
    flags: ['PT', 'aPTT'], confirm: 'FII activity (PT-based)', trough: '20-30%',
  },
  {
    id: 'v', sym: 'V', name: 'Factor V', role: 'Cofactor: FVa with FXa on a phospholipid surface forms prothrombinase, which makes thrombin orders of magnitude faster than FXa alone.',
    half: '36 hours', halfH: 36, plasma: 'About 20 nmol/L; roughly a fifth of the pool sits in platelet alpha-granules', vitK: false, site: 'Hepatocyte and megakaryocyte',
    deficiency: 'FV deficiency (parahemophilia); combined FV+FVIII deficiency (LMAN1/MCFD2)', inherit: 'Autosomal recessive',
    flags: ['PT', 'aPTT'], confirm: 'FV activity; add FVIII if combined deficiency is suspected', trough: '10-20%',
  },
  {
    id: 'vii', sym: 'VII', name: 'Factor VII', role: 'Binds tissue factor exposed by injury; the TF-FVIIa complex starts coagulation and activates IX and X.',
    half: '4-6 hours (shortest)', halfH: 5, plasma: 'About 10 nmol/L (0.5 mg/L)', vitK: true, site: 'Hepatocyte',
    deficiency: 'FVII deficiency: severe forms about 1 in 500,000', inherit: 'Autosomal recessive',
    flags: ['PT'], confirm: 'FVII activity (PT-based)', trough: '10-15%',
  },
  {
    id: 'viii', sym: 'VIII', name: 'Factor VIII', role: 'Cofactor: FVIIIa with FIXa forms intrinsic tenase, the step that makes most FXa during propagation. Circulates bound to VWF, which protects it from clearance.',
    half: '8-12 hours', halfH: 10, plasma: '50-150 IU/dL (0.1-0.2 nmol/L)', vitK: false, site: 'Liver sinusoidal endothelial cells, not hepatocytes',
    deficiency: 'Hemophilia A; acquired hemophilia A', inherit: 'X-linked recessive',
    flags: ['aPTT'], confirm: 'FVIII activity by one-stage and chromogenic assay (they disagree in some variants)',
  },
  {
    id: 'ix', sym: 'IX', name: 'Factor IX', role: 'FIXa with FVIIIa on the activated platelet drives the propagation phase. Activated both by TF-FVIIa and by FXIa.',
    half: '18-20 hours', halfH: 19, plasma: '50-150 IU/dL (about 90 nmol/L)', vitK: true, site: 'Hepatocyte',
    deficiency: 'Hemophilia B', inherit: 'X-linked recessive',
    flags: ['aPTT'], confirm: 'FIX activity; one-stage assays misread some gene-therapy and Padua variants',
  },
  {
    id: 'x', sym: 'X', name: 'Factor X', role: 'FXa is the catalytic half of prothrombinase and the target of every anti-Xa drug: LMWH, fondaparinux, apixaban, rivaroxaban, edoxaban.',
    half: '40-60 hours', halfH: 50, plasma: 'About 170 nmol/L', vitK: true, site: 'Hepatocyte',
    deficiency: 'FX deficiency; acquired FX deficiency in AL amyloidosis', inherit: 'Autosomal recessive',
    flags: ['PT', 'aPTT'], confirm: 'FX activity (PT-, RVV- or chromogenic-based)', trough: '10-20%',
  },
  {
    id: 'xi', sym: 'XI', name: 'Factor XI', role: 'Activated by thrombin on the platelet surface; FXIa makes more FIXa and sustains thrombin generation, which protects the clot from lysis through TAFI.',
    half: '50 hours', halfH: 50, plasma: 'About 30 nmol/L', vitK: false, site: 'Hepatocyte',
    deficiency: 'FXI deficiency, enriched in Ashkenazi Jews; bleeding is injury-related and poorly predicted by the level', inherit: 'Autosomal recessive; heterozygotes may bleed',
    flags: ['aPTT'], confirm: 'FXI activity', trough: '15-20%',
  },
  {
    id: 'xii', sym: 'XII', name: 'Factor XII', role: 'Contact factor: autoactivates on polyanions (polyphosphate, nucleic acids, misfolded protein, glass), drives the aPTT in the tube and the bradykinin pathway in the patient. Not needed for hemostasis.',
    half: '50-70 hours', halfH: 60, plasma: 'About 375 nmol/L', vitK: false, site: 'Hepatocyte',
    deficiency: 'FXII deficiency: long aPTT, no bleeding', inherit: 'Autosomal recessive',
    flags: ['aPTT'], confirm: 'FXII activity, after a mixing study corrects',
  },
  {
    id: 'xiii', sym: 'XIII', name: 'Factor XIII', role: 'Transglutaminase: crosslinks fibrin gamma- and alpha-chains and ties alpha2-antiplasmin into the clot, so the clot resists lysis.',
    half: '9-12 days', halfH: 252, plasma: 'About 70 nmol/L', vitK: false, site: 'A subunit from platelets and monocytes, B subunit from the liver',
    deficiency: 'FXIII deficiency: umbilical stump bleeding, delayed bleeding, intracranial bleeding, poor wound healing, recurrent miscarriage', inherit: 'Autosomal recessive; severe form about 1 in 2-3 million',
    flags: [], confirm: 'Quantitative FXIII activity; PT, aPTT and TT are all normal', trough: '2-5%',
  },
  {
    id: 'vwf', sym: 'VWF', name: 'Von Willebrand factor', role: 'Tethers platelets to collagen through GPIb-alpha under high shear and carries FVIII. Cleaved by ADAMTS13 in the A2 domain.',
    half: '8-12 hours', halfH: 10, plasma: '50-200 IU/dL, lower in blood group O', vitK: false, site: 'Endothelial Weibel-Palade bodies and platelet alpha-granules',
    deficiency: 'Von Willebrand disease', inherit: 'Dominant (types 1, 2A, 2B, 2M), recessive (type 3, 2N)',
    flags: [], confirm: 'VWF:Ag, VWF platelet-binding activity and FVIII; the aPTT is often normal',
  },
  {
    id: 'pk', sym: 'PK', name: 'Prekallikrein (Fletcher factor)', role: 'With HMWK amplifies FXII activation and makes bradykinin. No hemostatic role.',
    half: '35 hours', halfH: 35, plasma: 'About 500 nmol/L', vitK: false, site: 'Hepatocyte',
    deficiency: 'Prekallikrein deficiency: very long aPTT, no bleeding; the aPTT shortens markedly when the reagent preincubation is extended', inherit: 'Autosomal recessive',
    flags: ['aPTT'], confirm: 'Prekallikrein activity; the preincubation effect is the clue',
  },
  {
    id: 'hmwk', sym: 'HMWK', name: 'High-molecular-weight kininogen', role: 'Cofactor that positions prekallikrein and FXI on surfaces; bradykinin precursor. No hemostatic role.',
    half: '6 days', halfH: 144, plasma: 'About 670 nmol/L', vitK: false, site: 'Hepatocyte',
    deficiency: 'HMWK (Fitzgerald) deficiency: long aPTT, no bleeding', inherit: 'Autosomal recessive',
    flags: ['aPTT'], confirm: 'HMWK assay, rarely needed',
  },
];

/** Which factors each screening test reports on. */
export const TEST_FACTORS: Record<Test, string[]> = {
  PT: ['VII', 'X', 'V', 'II', 'I'],
  aPTT: ['XII', 'PK', 'HMWK', 'XI', 'IX', 'VIII', 'X', 'V', 'II', 'I'],
  TT: ['I'],
  FIB: ['I'],
};

/* ═════════════════ 2. Cascade and drug simulator */

export type DrugId = 'none' | 'warfarin' | 'ufh' | 'lmwh' | 'apixaban' | 'dabigatran' | 'emicizumab';
export interface DrugInfo { id: DrugId; label: string; targets: string[]; note: string }

export const DRUGS: DrugInfo[] = [
  { id: 'none', label: 'No drug', targets: [], note: 'Baseline: pick a factor to knock down, or add a drug.' },
  { id: 'warfarin', label: 'Warfarin', targets: ['II', 'VII', 'IX', 'X'], note: 'Blocks VKORC1, so II, VII, IX, X and protein C and S are made without gamma-carboxylation. FVII (4-6 h) falls first, which is why the INR rises before the patient is anticoagulated; FII (3-4 days) sets the real effect.' },
  { id: 'ufh', label: 'Unfractionated heparin', targets: ['IIa', 'Xa', 'IXa', 'XIa'], note: 'Accelerates antithrombin about 500-fold against thrombin and FXa alike (anti-Xa to anti-IIa 1:1), so the aPTT and the thrombin time both rise.' },
  { id: 'lmwh', label: 'LMWH', targets: ['Xa', 'IIa'], note: 'Mostly anti-Xa (2:1 to 4:1). At prophylactic and most treatment doses the aPTT stays near normal, so monitoring, when needed, is by anti-Xa.' },
  { id: 'apixaban', label: 'Apixaban or rivaroxaban', targets: ['Xa'], note: 'Direct FXa inhibitor. PT sensitivity depends entirely on the thromboplastin: a normal PT does not exclude the drug. Measure it with a drug-calibrated anti-Xa.' },
  { id: 'dabigatran', label: 'Dabigatran or argatroban', targets: ['IIa'], note: 'Direct thrombin inhibitor: the thrombin time is extremely sensitive, so a normal TT excludes dabigatran. Quantify with a dilute TT or ecarin assay.' },
  { id: 'emicizumab', label: 'Emicizumab', targets: [], note: 'Bispecific antibody bridging FIXa and FX: it does the job of FVIIIa, so it shortens the aPTT below the reference range while FVIII activity stays near zero. Every aPTT-based assay (one-stage factors, clot-based Bethesda, aPTT-based APC resistance) is unreliable; use bovine chromogenic assays.' },
];

export interface CascadeIn { deficient: string[]; drug: DrugId; severity: number }
export interface TestResult { test: Test; status: 'normal' | 'long' | 'low' | 'short'; why: string }
export interface CascadeOut {
  results: TestResult[];
  /** factor symbols whose node should be drawn dark */
  dark: string[];
  bleeds: 'none' | 'maybe' | 'yes';
  lesson: string;
}

const LONG_BY_DRUG: Record<DrugId, Partial<Record<Test, string>>> = {
  none: {},
  warfarin: { PT: 'FVII falls first, then II, IX and X; the INR is the monitoring test', aPTT: 'rises later, once FII, FIX and FX are low' },
  ufh: { aPTT: 'antithrombin-mediated inhibition of thrombin and FXa', TT: 'thrombin is inhibited directly in the tube; a normal reptilase time separates heparin from a fibrinogen problem' },
  lmwh: { TT: 'slight, and only at high anti-Xa levels' },
  apixaban: { PT: 'reagent-dependent, and may read normal at trough' },
  dabigatran: { aPTT: 'curvilinear, and flattens at high levels', TT: 'extremely sensitive: a normal TT rules the drug out' },
  emicizumab: {},
};

/** Which tests go abnormal given the deficient factors and the drug, with the reason for each. */
export function simulateCascade(inp: CascadeIn): CascadeOut {
  const sev = clamp(inp.severity, 0, 100);
  const def = (inp.deficient ?? []).filter((s) => FACTORS.some((f) => f.sym === s));
  const low = sev < 40;
  const results: TestResult[] = [];
  const reason: Record<Test, string[]> = { PT: [], aPTT: [], TT: [], FIB: [] };
  for (const sym of def) {
    const f = FACTORS.find((x) => x.sym === sym);
    if (!f) continue;
    for (const t of f.flags) if (low) reason[t].push(`${sym} at ${sev}%`);
  }
  const drug = DRUGS.find((d) => d.id === inp.drug) ?? DRUGS[0];
  const byDrug = LONG_BY_DRUG[drug.id] ?? {};
  for (const t of ['PT', 'aPTT', 'TT', 'FIB'] as Test[]) {
    const dr = byDrug[t];
    const fac = reason[t];
    const fibLow = t === 'FIB' && fac.length > 0;
    if (!dr && !fac.length) {
      results.push({ test: t, status: 'normal', why: t === 'FIB' ? 'Fibrinogen is made and cleaved normally.' : 'Every factor this test reads is above roughly 40%, where clotting times start to move.' });
      continue;
    }
    const parts = [...fac.map((x) => `low ${x}`), ...(dr ? [`${drug.label}: ${dr}`] : [])];
    results.push({ test: t, status: fibLow ? 'low' : 'long', why: parts.join('; ') });
  }
  if (drug.id === 'emicizumab') {
    const ap = results.find((r) => r.test === 'aPTT');
    if (ap) {
      ap.status = 'short';
      ap.why = 'Emicizumab bridges FIXa and FX, so the aPTT shortens below the reference range even when FVIII activity is under 1%.';
    }
  }
  const noBleed = ['XII', 'PK', 'HMWK'];
  const bleeders = def.filter((s) => !noBleed.includes(s));
  const bleeds: CascadeOut['bleeds'] = !low || !def.length ? (drug.id === 'none' || drug.id === 'emicizumab' ? 'none' : 'maybe') : bleeders.length ? 'yes' : 'none';
  const first = FACTORS.find((f) => f.sym === def[0]);
  const lesson = !def.length
    ? drug.note
    : bleeders.length === 0
      ? 'Contact factor deficiency (XII, prekallikrein, HMWK) prolongs the aPTT in the tube and does nothing in the patient: in vivo, coagulation starts with tissue factor, not with contact activation.'
      : def.includes('XIII')
        ? 'FXIII works after the clot has formed, so PT, aPTT, TT and fibrinogen are all normal. Only a FXIII activity assay finds it.'
        : `${def.join(', ')} at ${sev}%: ${first ? first.confirm : 'order the specific factor activity'}`;
  const dark = [...def, ...(drug.id === 'warfarin' ? ['II', 'VII', 'IX', 'X'] : [])];
  return { results, dark: [...new Set(dark)], bleeds, lesson };
}

/* ═════════════════ 3. Thrombin generation (semi-quantitative teaching model) */

export interface TgPreset { id: string; label: string; lag: number; ttPeak: number; peak: number; note: string }

/** Shapes chosen to reproduce the published direction and rough size of each pattern, not measured data. */
export const TG_PRESETS: TgPreset[] = [
  { id: 'normal', label: 'Normal plasma', lag: 2.5, ttPeak: 6.0, peak: 250, note: 'Reference thrombogram: short lag, high peak, and a tail cut off by antithrombin and the protein C system. Over 95% of the thrombin is made after the clot has already formed.' },
  { id: 'hemA-severe', label: 'Severe hemophilia A (<1%)', lag: 8.0, ttPeak: 16.0, peak: 25, note: 'Initiation still happens, since TF-FVIIa makes the first thrombin, but without intrinsic tenase the propagation burst never comes: long lag, tiny peak. This is the gap the aPTT only hints at.' },
  { id: 'hemA-mild', label: 'Mild hemophilia A (10%)', lag: 4.0, ttPeak: 9.5, peak: 120, note: 'Partial propagation: the peak is roughly halved while the lag is near normal, which fits a phenotype that bleeds after injury rather than spontaneously.' },
  { id: 'warfarin', label: 'Warfarin, INR 2.5', lag: 5.5, ttPeak: 12.0, peak: 75, note: 'Fewer functional II, VII, IX and X molecules: lag lengthens and peak falls together. Protein C falls too, which is why the first days of warfarin are transiently prothrombotic.' },
  { id: 'apixaban', label: 'Apixaban at peak', lag: 4.5, ttPeak: 10.0, peak: 110, note: 'Direct FXa inhibition slows prothrombinase: lag longer, peak lower, while the PT may still read normal with an insensitive reagent.' },
  { id: 'at-def', label: 'Antithrombin deficiency (45%)', lag: 2.3, ttPeak: 7.5, peak: 330, note: 'Nothing is missing on the procoagulant side; the brake is weak, so the peak is higher and the tail runs on. The area (ETP) rises more than the peak.' },
  { id: 'pc-def', label: 'Protein C or S deficiency, thrombomodulin added', lag: 2.4, ttPeak: 7.8, peak: 300, note: 'Only visible when thrombomodulin or APC is added to the assay: normal plasma is damped by about half, deficient plasma hardly at all.' },
];

export interface TgMetrics { lag: number; ttPeak: number; peak: number; etp: number; vIndex: number }

/**
 * Curve shape f(u) = A u^2 e^(-u/tau) with u = t - lag and tau = (ttPeak - lag)/2.
 * For this family the area (ETP) is peak x (ttPeak - lag) x e^2 / 4.
 */
export function tgMetrics(p: { lag: number; ttPeak: number; peak: number }): TgMetrics {
  const lag = clamp(p.lag, 0.2, 30);
  const ttPeak = Math.max(lag + 0.5, clamp(p.ttPeak, 0.7, 60));
  const peak = clamp(p.peak, 1, 800);
  const etp = (peak * (ttPeak - lag) * Math.E * Math.E) / 4;
  return { lag, ttPeak, peak, etp, vIndex: peak / (ttPeak - lag) };
}

export function tgCurve(p: { lag: number; ttPeak: number; peak: number }, tMax = 40, n = 160): [number, number][] {
  const m = tgMetrics(p);
  const tau = (m.ttPeak - m.lag) / 2;
  const A = m.peak / (4 * tau * tau * Math.exp(-2));
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i * tMax) / n;
    const u = t - m.lag;
    out.push([t, u <= 0 ? 0 : A * u * u * Math.exp(-u / tau)]);
  }
  return out;
}

/* ═════════════════ 4. Natural anticoagulants: the brakes */

export type BrakeId = 'at' | 'pc' | 'ps' | 'tfpi' | 'fvl';
export interface BrakeInfo { id: BrakeId; label: string; acts: string; effect: string }
export const BRAKES: BrakeInfo[] = [
  { id: 'at', label: 'Antithrombin', acts: 'Serpin that inhibits thrombin and FXa, and more slowly IXa, XIa and XIIa; heparin and endothelial heparan sulfate accelerate it about 500-fold.', effect: 'Deficiency raises peak and area together and lets the tail run on; heparin also works poorly. Prevalence 1:2000 to 1:3000, VTE risk about 25-50 times.' },
  { id: 'pc', label: 'Protein C', acts: 'Vitamin K-dependent zymogen activated by thrombin bound to thrombomodulin, with EPCR presenting it. APC cleaves FVa at Arg306, Arg506 and Arg679 and inactivates FVIIIa.', effect: 'Deficiency leaves the amplification loop switched on. Plasma 70 nmol/L and half-life about 8 h, so warfarin drops it within a day: that is warfarin-induced skin necrosis and neonatal purpura fulminans.' },
  { id: 'ps', label: 'Protein S', acts: 'Vitamin K-dependent cofactor that brings the APC active site onto the membrane, and a cofactor for TFPI. About 60% is bound to C4b-binding protein; roughly 130 nmol/L is free and active.', effect: 'Deficiency weakens APC action. Free protein S falls physiologically in pregnancy and with estrogen, so testing then misleads.' },
  { id: 'tfpi', label: 'TFPI', acts: 'TFPI-beta on the endothelium quenches TF-FVIIa; TFPI-alpha from platelets blocks early prothrombinase through a sequence like the FV B domain.', effect: 'It is why initiation is self-limited, and why the FIXa-FVIIIa step matters at all. Blocking TFPI is how marstacimab and concizumab treat hemophilia.' },
  { id: 'fvl', label: 'Factor V Leiden (APC resistance)', acts: 'Arg506Gln removes one of the three APC cleavage sites in FVa, so FVa is taken apart slowly.', effect: 'Thrombin generation with thrombomodulin present stays high. The laboratory signature is a low APC-sensitivity ratio, not a low factor level.' },
];

/**
 * Semi-quantitative: each lost brake multiplies the peak and lengthens the tail.
 * Returns a shape to feed tgCurve/tgMetrics, with or without thrombomodulin in the assay.
 */
export function brakesShape(off: BrakeId[], tm: boolean): { lag: number; ttPeak: number; peak: number } {
  const set = new Set(off ?? []);
  const lag = set.has('tfpi') ? 2.0 : 2.5;
  let peak = 250;
  let tail = 3.5;
  if (set.has('at')) { peak *= 1.32; tail *= 1.45; }
  if (set.has('tfpi')) { peak *= 1.2; }
  const apcDefect = Math.min(3, (set.has('pc') ? 1 : 0) + (set.has('ps') ? 1 : 0) + (set.has('fvl') ? 1 : 0));
  if (tm) {
    // Thrombomodulin damps normal plasma by about half; each APC-pathway defect removes most of that damping.
    peak *= Math.min(1, 0.5 + 0.17 * apcDefect);
    tail *= Math.min(1, 0.6 + 0.14 * apcDefect);
  }
  return { lag, ttPeak: lag + tail, peak };
}

/* ═════════════════ 5. Fibrinolysis and the clot lysis curve */

export type FibMod = 'none' | 'pai1' | 'a2ap' | 'txa' | 'tpa';
export interface FibModInfo { id: FibMod; label: string; effect: string }
export const FIB_MODS: FibModInfo[] = [
  { id: 'none', label: 'Normal', effect: 'The clot forms, holds, then lyses; plasmin releases D-dimer from crosslinked fibrin.' },
  { id: 'pai1', label: 'PAI-1 excess', effect: 'PAI-1 inhibits tPA and uPA within seconds. High PAI-1 (obesity, metabolic syndrome, sepsis, after surgery) means almost no lysis: the curve barely falls.' },
  { id: 'a2ap', label: 'Alpha2-antiplasmin deficiency', effect: 'Free plasmin is normally bound 1:1 and neutralised at once. Without alpha2-antiplasmin the clot dissolves early: umbilical bleeding and delayed bleeding after surgery or trauma.' },
  { id: 'txa', label: 'Tranexamic acid', effect: 'A lysine analogue that occupies the lysine-binding sites of plasminogen, so plasminogen cannot dock on fibrin. Lysis is blocked while clot formation is untouched.' },
  { id: 'tpa', label: 'tPA therapy', effect: 'Pharmacological tPA swamps PAI-1 and lyses the clot in minutes; systemic plasmin also degrades circulating fibrinogen.' },
];

export interface LysisOut { pts: [number, number][]; maxOD: number; tMax: number; lysis50: number | null; clotTime: number }

/**
 * Turbidity (optical density) against time: logistic clot formation, then exponential lysis.
 * A teaching model; the 50% lysis time is read off the generated curve the way an assay reads it.
 */
export function lysisCurve(mod: FibMod, tMax = 120, n = 240): LysisOut {
  const k: Record<FibMod, { rate: number; start: number }> = {
    none: { rate: 1, start: 15 },
    pai1: { rate: 0.12, start: 25 },
    a2ap: { rate: 3.4, start: 7 },
    txa: { rate: 0.02, start: 30 },
    tpa: { rate: 8, start: 4 },
  };
  const { rate, start } = k[mod] ?? k.none;
  const t50 = 3.5;
  const steep = 0.8;
  const tauL = 22 / Math.max(0.02, rate);
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i * tMax) / n;
    const form = 1 / (1 + Math.exp(-(t - t50) / steep));
    const lyse = t <= start ? 1 : Math.exp(-(t - start) / tauL);
    pts.push([t, Math.max(0, form * lyse)]);
  }
  let maxOD = 0;
  let tAt = 0;
  for (const [t, v] of pts) if (v > maxOD) { maxOD = v; tAt = t; }
  let lysis50: number | null = null;
  for (const [t, v] of pts) if (t > tAt && v <= maxOD / 2) { lysis50 = t; break; }
  const clotTime = pts.find(([, v]) => v >= maxOD * 0.5)?.[0] ?? 0;
  return { pts, maxOD, tMax: tAt, lysis50, clotTime };
}

/* ═════════════════ 6. Developmental hemostasis */

export interface NeoRow { key: string; label: string; unit: string; term: number[]; preterm: number[]; adult: number; adultLo: number; adultHi: number }
/** Columns: day 1, day 5, day 30, day 90, day 180. Andrew 1987 and 1988, as tabulated by the BCSH neonatal guideline. */
export const NEO_AGES = ['Day 1', 'Day 5', 'Day 30', 'Day 90', 'Day 180'];
export const NEO_ROWS: NeoRow[] = [
  { key: 'pt', label: 'PT', unit: 's', term: [13.0, 12.4, 11.8, 11.9, 12.3], preterm: [13.0, 12.5, 11.8, 12.3, 12.5], adult: 12.4, adultLo: 10.8, adultHi: 13.9 },
  { key: 'aptt', label: 'aPTT', unit: 's', term: [42.9, 42.6, 40.4, 37.1, 35.5], preterm: [53.6, 50.5, 44.7, 39.5, 37.5], adult: 33.5, adultLo: 26.6, adultHi: 40.3 },
  { key: 'tt', label: 'Thrombin clotting time', unit: 's', term: [23.5, 23.1, 24.3, 25.1, 25.5], preterm: [24.8, 24.1, 24.4, 25.1, 25.2], adult: 25.0, adultLo: 19.7, adultHi: 30.3 },
  { key: 'fib', label: 'Fibrinogen', unit: 'g/L', term: [2.83, 3.12, 2.70, 2.43, 2.51], preterm: [2.43, 2.80, 2.54, 2.46, 2.28], adult: 2.78, adultLo: 1.56, adultHi: 4.0 },
  { key: 'ii', label: 'Factor II', unit: 'U/mL', term: [0.48, 0.63, 0.68, 0.75, 0.88], preterm: [0.45, 0.57, 0.57, 0.68, 0.87], adult: 1.08, adultLo: 0.70, adultHi: 1.46 },
  { key: 'v', label: 'Factor V', unit: 'U/mL', term: [0.72, 0.95, 0.98, 0.90, 0.91], preterm: [0.88, 1.00, 1.02, 0.99, 1.02], adult: 1.06, adultLo: 0.62, adultHi: 1.50 },
  { key: 'vii', label: 'Factor VII', unit: 'U/mL', term: [0.66, 0.89, 0.90, 0.91, 0.87], preterm: [0.67, 0.84, 0.83, 0.87, 0.99], adult: 1.05, adultLo: 0.67, adultHi: 1.43 },
  { key: 'viii', label: 'Factor VIII', unit: 'U/mL', term: [1.00, 0.88, 0.91, 0.79, 0.73], preterm: [1.11, 1.15, 1.11, 1.06, 0.99], adult: 0.99, adultLo: 0.50, adultHi: 1.49 },
  { key: 'vwf', label: 'Von Willebrand factor', unit: 'U/mL', term: [1.53, 1.40, 1.28, 1.18, 1.07], preterm: [1.36, 1.33, 1.36, 1.12, 0.98], adult: 0.92, adultLo: 0.50, adultHi: 1.58 },
  { key: 'ix', label: 'Factor IX', unit: 'U/mL', term: [0.53, 0.53, 0.51, 0.67, 0.86], preterm: [0.35, 0.42, 0.44, 0.59, 0.81], adult: 1.09, adultLo: 0.55, adultHi: 1.63 },
  { key: 'x', label: 'Factor X', unit: 'U/mL', term: [0.40, 0.49, 0.59, 0.71, 0.78], preterm: [0.41, 0.51, 0.56, 0.67, 0.77], adult: 1.06, adultLo: 0.70, adultHi: 1.52 },
  { key: 'xi', label: 'Factor XI', unit: 'U/mL', term: [0.38, 0.55, 0.53, 0.69, 0.86], preterm: [0.30, 0.41, 0.43, 0.59, 0.78], adult: 0.97, adultLo: 0.67, adultHi: 1.27 },
  { key: 'xii', label: 'Factor XII', unit: 'U/mL', term: [0.53, 0.47, 0.49, 0.67, 0.77], preterm: [0.38, 0.39, 0.43, 0.61, 0.82], adult: 1.08, adultLo: 0.52, adultHi: 1.64 },
  { key: 'at', label: 'Antithrombin', unit: 'U/mL', term: [0.63, 0.67, 0.78, 0.97, 1.04], preterm: [0.38, 0.56, 0.59, 0.83, 0.90], adult: 1.05, adultLo: 0.79, adultHi: 1.31 },
  { key: 'pc', label: 'Protein C', unit: 'U/mL', term: [0.35, 0.42, 0.43, 0.54, 0.59], preterm: [0.28, 0.31, 0.37, 0.45, 0.57], adult: 0.96, adultLo: 0.64, adultHi: 1.28 },
  { key: 'ps', label: 'Protein S', unit: 'U/mL', term: [0.36, 0.50, 0.63, 0.86, 0.87], preterm: [0.26, 0.37, 0.56, 0.76, 0.82], adult: 0.92, adultLo: 0.60, adultHi: 1.24 },
  { key: 'plg', label: 'Plasminogen', unit: 'U/mL', term: [1.95, 2.17, 1.98, 2.48, 3.01], preterm: [1.70, 1.91, 1.81, 2.38, 2.75], adult: 3.36, adultLo: 2.48, adultHi: 4.24 },
];

/** One row's value at an age index, with its ratio to the adult mean. */
export function neoValue(key: string, ageIdx: number, preterm: boolean): { value: number; adult: number; ratio: number; inAdultRange: boolean } | null {
  const r = NEO_ROWS.find((x) => x.key === key);
  if (!r) return null;
  const i = clamp(Math.round(ageIdx), 0, NEO_AGES.length - 1);
  const value = (preterm ? r.preterm : r.term)[i];
  const ratio = r.adult === 0 ? 1 : value / r.adult;
  return { value, adult: r.adult, ratio, inAdultRange: value >= r.adultLo && value <= r.adultHi };
}

/* ═════════════════ 7. Vitamin K deficiency bleeding */

export type VkRegimen = 'im' | 'oral3' | 'oralWeekly' | 'oralSingle' | 'none';
export interface VkOption { id: VkRegimen; label: string; per100k: number; detail: string }
/** Late VKDB per 100,000 births by regimen (Araki and Shirahata 2020, surveillance table). */
export const VK_OPTIONS: VkOption[] = [
  { id: 'im', label: '1 mg intramuscular at birth', per100k: 0.25, detail: 'Surveillance with intramuscular prophylaxis gives 0.1-0.4 per 100,000 (Canada 0.37, New Zealand 0.16, UK 0.1). One dose, witnessed, nothing left to adherence.' },
  { id: 'oral3', label: 'Three oral doses of 2 mg', per100k: 0.44, detail: 'Germany 3 x 2 mg: 0.44 (0.2-0.9) per 100,000; Japan 3 x 2 mg menaquinone-4: 1.9; Australia 3 x 1 mg: 1.5. Every figure depends on parents giving all three doses.' },
  { id: 'oralWeekly', label: '2 mg oral, then 1 mg weekly for 3 months', per100k: 0.0, detail: 'Denmark 1992-2000: no late cases (0-0.9 per 100,000), but it needs 13 doses given at home.' },
  { id: 'oralSingle', label: 'Single 1 mg oral dose', per100k: 4.5, detail: 'Denmark 1 mg at birth: 4.5 (1.6-10.3); Sweden 1-2 mg: 6.0 per 100,000. Clearly worse than intramuscular.' },
  { id: 'none', label: 'No prophylaxis (declined)', per100k: 20.3, detail: 'Surveillance without prophylaxis runs from 4.4 to 72 per 100,000; the CDC puts the risk at 81 times that of infants given the injection. 30-60% of late cases present as intracranial bleeding.' },
];

export interface VkDose { label: string; dose: string; route: string; src: string }
export function vitKDose(weightG: number): VkDose {
  const w = clamp(weightG, 400, 5000);
  if (w > 1500) return { label: `${Math.round(w)} g: above 1500 g`, dose: '1 mg', route: 'single intramuscular dose within 6 hours of birth', src: 'AAP 2022' };
  const lo = Math.round((0.3 * w) / 100) / 10;
  const hi = Math.round((0.5 * w) / 100) / 10;
  return { label: `${Math.round(w)} g: 1500 g or less`, dose: `0.3-0.5 mg/kg (${lo}-${hi} mg)`, route: 'single intramuscular dose within 6 hours of birth', src: 'AAP 2022' };
}

export interface VkdbType { id: string; label: string; window: string; risk: string; bleed: string }
export const VKDB_TYPES: VkdbType[] = [
  { id: 'early', label: 'Early', window: 'First 24 hours', risk: '6-12% of neonates exposed to maternal enzyme-inducing drugs and given no vitamin K', bleed: 'Cephalohematoma, intracranial and intra-abdominal bleeding; often severe. Driven by maternal anticonvulsants, rifampicin, isoniazid or warfarin.' },
  { id: 'classic', label: 'Classic', window: 'Day 2 to day 7', risk: '0.25-1.7% of neonates given no prophylaxis', bleed: 'Umbilical stump, gastrointestinal and circumcision-site bleeding, puncture-site oozing, bruising.' },
  { id: 'late', label: 'Late', window: '2 weeks to 6 months, peak 3-8 weeks', risk: '4.4-72 per 100,000 births with no prophylaxis; under 1 per 100,000 after intramuscular vitamin K', bleed: 'Intracranial in 30-60% of cases, with mortality reported up to 20-50%. Nearly always an exclusively breastfed infant with no or oral-only prophylaxis, or with cholestasis.' },
];

/* ═════════════════ 8. Pregnancy */

export interface PregRow { key: string; label: string; unit: string; vals: [string, string, string, string]; dir: 'up' | 'down' | 'flat'; note: string }
/** Columns: non-pregnant, first, second, third trimester. */
export const PREG_STAGES = ['Non-pregnant', 'First trimester', 'Second trimester', 'Third trimester'];
export const PREG_ROWS: PregRow[] = [
  { key: 'fib', label: 'Fibrinogen', unit: 'g/L', vals: ['1.5-4.0', '2.38-4.44', '2.40-5.97', '2.79-5.91'], dir: 'up', note: 'Rises through pregnancy, so a "normal" 2.0 g/L at term is low for a pregnant woman and an early warning in postpartum hemorrhage.' },
  { key: 'ddimer', label: 'D-dimer', unit: 'ug/mL FEU', vals: ['<0.5', '0.01-0.31', '0.05-0.73', '0.14-2.82'], dir: 'up', note: 'By the third trimester 99-100% of healthy women are above the usual 0.5 mg/L cut-off, so a raised D-dimer says nothing. Diagnose PE in pregnancy with imaging.' },
  { key: 'viii', label: 'Factor VIII:C', unit: 'U/dL', vals: ['90-140', '110-160', '125-200', '160-230'], dir: 'up', note: 'Rises with VWF, which is why type 1 VWD often normalises in the third trimester and relapses within days of delivery.' },
  { key: 'vwf', label: 'VWF:Ag', unit: 'U/dL', vals: ['60-95', '90-150', '100-175', '135-245'], dir: 'up', note: 'VWF survival roughly doubles in pregnancy and larger multimers are lost, so function can lag behind antigen. ADAMTS13 activity does not change.' },
  { key: 'ps', label: 'Free protein S', unit: '%', vals: ['70-140', '21-143', '24-155', '17-140'], dir: 'down', note: 'Protein S activity falls substantially. Do not diagnose protein S deficiency during pregnancy or on estrogen.' },
  { key: 'at', label: 'Antithrombin', unit: '%', vals: ['80-120', '72-120', '68-125', '56-119'], dir: 'flat', note: 'Largely unchanged in uncomplicated pregnancy, so a real fall points to pre-eclampsia, HELLP or consumption.' },
  { key: 'pc', label: 'Protein C', unit: '%', vals: ['70-140', '29-150', '20-138', '20-134'], dir: 'flat', note: 'Activity stays inside the non-pregnant interval in the Danish cohort; the wide Chinese intervals reflect the assay and the population, not a physiological fall.' },
  { key: 'aptt', label: 'aPTT', unit: 's', vals: ['30-40', '26.4-41.9', '24.4-35.8', '25.6-34.9'], dir: 'down', note: 'Shortens slightly, so a mildly short aPTT in late pregnancy is expected and is not a thrombophilia test.' },
];

export interface VteRisk { stage: string; or: number; detail: string }
/** MEGA case-control odds ratios against non-pregnant women. */
export const PREG_VTE: VteRisk[] = [
  { stage: 'First trimester', or: 4.6, detail: 'Pregnancy overall carries OR 4.6 (2.7-7.8); the risk is there from the first weeks.' },
  { stage: 'Second trimester', or: 4.6, detail: 'Pregnancy overall OR 4.6. Antepartum, DVT outnumbers PE about 2:1.' },
  { stage: 'Third trimester', or: 8.8, detail: 'Highest antepartum risk, OR 8.8 (4.5-17.3).' },
  { stage: 'First 6 weeks postpartum', or: 84.0, detail: 'OR 84.0 (31.7-222.6): the highest-risk window of all, and the one prophylaxis is aimed at.' },
  { stage: '7-12 weeks postpartum', or: 60.1, detail: 'The whole first 3 months postpartum carries OR 60.1 (26.5-135.9), falling steadily after week 6.' },
];

/* ═════════════════ Self-tests */

const tgNormal = tgMetrics({ lag: 2.5, ttPeak: 6, peak: 250 });
const tgHem = tgMetrics(TG_PRESETS[1]);
const brakeAt = tgMetrics(brakesShape(['at'], false));
const brakeNone = tgMetrics(brakesShape([], true));
const brakeFvl = tgMetrics(brakesShape(['fvl'], true));
const lysisNormal = lysisCurve('none');
const lysisTxa = lysisCurve('txa');
const cascWarf = simulateCascade({ deficient: [], drug: 'warfarin', severity: 100 });
const cascXii = simulateCascade({ deficient: ['XII'], drug: 'none', severity: 5 });
const cascXiii = simulateCascade({ deficient: ['XIII'], drug: 'none', severity: 2 });
const cascEmi = simulateCascade({ deficient: ['VIII'], drug: 'emicizumab', severity: 1 });

export const TESTS: SelfTest[] = [
  // ETP of this curve family = peak x (ttPeak - lag) x e^2 / 4 = 250 x 3.5 x 7.389 / 4
  ['physio: normal ETP', tgNormal.etp, 1616, 2],
  // Severe hemophilia A preset: 25 x 8 x 7.389 / 4 = 369.5, about a quarter of normal
  ['physio: severe hem A ETP', tgHem.etp, 369.5, 1],
  // The generated curve peaks at the stated time to peak
  ['physio: curve peaks at ttPeak', tgCurve({ lag: 2.5, ttPeak: 6, peak: 250 }, 40, 160).reduce((b, p) => (p[1] > b[1] ? p : b), [0, 0])[0], 6.0, 0.3],
  // Losing antithrombin raises the peak 1.32-fold: 250 x 1.32 = 330 nmol/L
  ['physio: AT loss raises peak', brakeAt.peak, 330, 0.5],
  // Thrombomodulin damps normal plasma to about half; FV Leiden removes most of that damping
  ['physio: TM damps normal plasma', brakeNone.peak, 125, 0.5],
  ['physio: FVL resists TM damping', brakeFvl.peak, 167.5, 1],
  // Normal plasma reaches 50% lysis inside the 120-minute window; tranexamic acid does not
  ['physio: normal 50% lysis time', lysisNormal.lysis50 ?? 0, 30.5, 2],
  ['physio: TXA blocks lysis in window', lysisTxa.lysis50 === null ? 1 : 0, 1, 0],
  // Warfarin prolongs PT and aPTT and leaves TT and fibrinogen alone
  ['physio: warfarin prolongs two tests', cascWarf.results.filter((r) => r.status === 'long').length, 2, 0],
  // FXII deficiency: aPTT long, no bleeding
  ['physio: FXII does not bleed', cascXii.bleeds === 'none' ? 1 : 0, 1, 0],
  // FXIII deficiency: all four screening tests normal
  ['physio: FXIII screens all normal', cascXiii.results.filter((r) => r.status === 'normal').length, 4, 0],
  // Emicizumab shortens the aPTT despite FVIII under 1%
  ['physio: emicizumab shortens aPTT', cascEmi.results.find((r) => r.test === 'aPTT')?.status === 'short' ? 1 : 0, 1, 0],
  // Vitamin K: a 1200 g preterm infant gets 0.3-0.5 mg/kg, which is 0.4-0.6 mg
  ['physio: preterm vit K lower bound', Number(vitKDose(1200).dose.split('(')[1].split('-')[0]), 0.4, 0.001],
  ['physio: 2500 g gets 1 mg', vitKDose(2500).dose === '1 mg' ? 1 : 0, 1, 0],
  // Developmental: term day 1 FIX is 0.53 U/mL, 49% of the adult mean of 1.09
  ['physio: term day 1 FIX ratio', neoValue('ix', 0, false)?.ratio ?? 0, 0.486, 0.01],
  // Preterm day 1 antithrombin 0.38 U/mL is below the adult lower limit of 0.79
  ['physio: preterm day 1 AT below adult range', neoValue('at', 0, true)?.inAdultRange ? 1 : 0, 0, 0],
  // Term day 180 FVIII 0.73 U/mL sits inside the adult range 0.50-1.49
  ['physio: term 6-month FVIII in adult range', neoValue('viii', 4, false)?.inAdultRange ? 1 : 0, 1, 0],
];
