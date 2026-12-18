import type { SelfTest } from './types';

/* Pure functions for the advanced-laboratory domain: factor assay parallelism and
   assay discrepancy, viscoelastic trace generation and algorithm logic, platelet
   aggregation traces and PFA interpretation. No React. */

const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, fin(v, lo)));

/* ═══════════════ 1. One-stage factor assays: dilution curves and parallelism */

/**
 * Clotting time (s) of a one-stage factor assay at a given factor activity.
 * The calibration line is log(activity) against clotting time, as every one-stage
 * assay is read: a ten-fold fall in factor lengthens the clot time by `slope` seconds.
 */
export function clotTimeFromActivity(actPct: number, intercept = 32, slope = 22) {
  const a = clamp(actPct, 0.05, 400);
  return intercept + slope * Math.log10(100 / a);
}

/** Inverse of clotTimeFromActivity: the activity (%) a clotting time reads off the curve. */
export function activityFromClotTime(seconds: number, intercept = 32, slope = 22) {
  const t = clamp(seconds, 1, 400);
  return 100 * Math.pow(10, (intercept - t) / slope);
}

export type ParallelCase = 'deficiency' | 'inhibitor' | 'heparin' | 'normal';

/** Dilutions a one-stage assay is read at: 1:10, 1:20, 1:40, 1:80 of patient plasma. */
export const DILUTIONS = [10, 20, 40, 80] as const;

/**
 * Apparent activity (%) at one dilution.
 * A true factor deficiency gives the same answer at every dilution (parallel lines).
 * An inhibitor (lupus anticoagulant, a time-dependent FVIII inhibitor) is itself diluted
 * out, so the apparent activity RISES with dilution: the lines are not parallel.
 * `inhibitorStrength` is how much activity the inhibitor subtracts at the first dilution,
 * as a percentage; the effect falls off as the plasma is diluted.
 */
export function apparentActivity(trueActPct: number, dilution: number, kind: ParallelCase, inhibitorStrength = 0) {
  const base = clamp(trueActPct, 0.1, 200);
  const d = clamp(dilution, 5, 400);
  if (kind === 'deficiency' || kind === 'normal') return base;
  // Inhibition is proportional to the concentration of patient plasma in the cuvette.
  const rel = DILUTIONS[0] / d; // 1.0 at 1:10, 0.5 at 1:20, 0.25 at 1:40
  const suppressed = base * Math.max(0, 1 - (clamp(inhibitorStrength, 0, 100) / 100) * rel);
  return clamp(suppressed, 0.1, 200);
}

/** Coefficient of variation (%) of the activities read at the different dilutions. */
export function cvPct(values: number[]) {
  const v = values.filter((x) => Number.isFinite(x));
  if (v.length < 2) return 0;
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  if (!(mean > 0)) return 0;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1));
  return (sd / mean) * 100;
}

export interface ParallelOut {
  rows: { dilution: number; seconds: number; activity: number }[];
  mean: number;
  cv: number;
  parallel: boolean;
  /** activity at the most dilute point divided by that at the least dilute point */
  trend: number;
}

/**
 * Read a one-stage assay at several dilutions.
 * Acceptance: CV of the dilutions below 15% (20% when activities are around 10-15 IU/dL),
 * per Guy 2023 and the WFH three-dilution recommendation.
 */
export function parallelism(trueActPct: number, kind: ParallelCase, inhibitorStrength = 0): ParallelOut {
  const rows = DILUTIONS.map((dilution) => {
    const activity = apparentActivity(trueActPct, dilution, kind, inhibitorStrength);
    // Heparin lengthens every clot time by a fixed amount, which exaggerates the
    // apparent deficiency most in the least dilute cuvette.
    const hep = kind === 'heparin' ? 14 * (DILUTIONS[0] / dilution) : 0;
    const seconds = clotTimeFromActivity(activity) + hep;
    return { dilution, seconds, activity: kind === 'heparin' ? activityFromClotTime(seconds) : activity };
  });
  const acts = rows.map((r) => r.activity);
  const mean = acts.reduce((a, b) => a + b, 0) / acts.length;
  const cv = cvPct(acts);
  const limit = mean < 15 ? 20 : 15;
  return { rows, mean, cv, parallel: cv <= limit, trend: acts[acts.length - 1] / acts[0] };
}

/* ═══════════════ 2. Assay discrepancy: one-stage vs chromogenic */

export type DiscrepancyCase =
  | 'normal'
  | 'emicizumab'
  | 'valoctocogene'
  | 'etranacogene'
  | 'pegFviii'
  | 'mildDiscrepant'
  | 'mildInverse'
  | 'doacXa';

export interface DiscrepancyOut {
  /** what a one-stage aPTT-based assay reports (IU/dL) */
  oneStage: number;
  /** what a chromogenic assay with human reagents reports (IU/dL) */
  chromoHuman: number;
  /** what a chromogenic assay with bovine FX reports (IU/dL); null when not applicable */
  chromoBovine: number | null;
  ratio: number;
  trust: 'one-stage' | 'chromogenic (bovine)' | 'chromogenic' | 'neither';
  why: string;
}

/**
 * Apparent factor activity by method for a given true activity and interference.
 * Ratios come from the product labels and the WFH laboratory chapter (see verified file).
 */
export function discrepancy(trueActIuDl: number, kind: DiscrepancyCase): DiscrepancyOut {
  const t = clamp(trueActIuDl, 0, 150);
  const r = (v: number) => Math.round(v * 10) / 10;
  switch (kind) {
    case 'emicizumab':
      // Emicizumab shortens the aPTT to or below the reference range whatever the FVIII level.
      return {
        oneStage: r(Math.max(t, 120)),
        chromoHuman: r(Math.max(t, 25)),
        chromoBovine: r(t),
        ratio: r(Math.max(t, 120) / Math.max(t, 1)),
        trust: 'chromogenic (bovine)',
        why: 'Emicizumab bridges FIXa and FX, so every aPTT-based assay reads high and a clot-based Bethesda assay reads falsely negative. A chromogenic assay with human factors still responds to the drug; only bovine FX reagents are blind to it and measure the patient\u2019s own or infused FVIII.',
      };
    case 'valoctocogene':
      // Label: OSA = 1.5 x CSA (range 1.3-2.0).
      return {
        oneStage: r(t * 1.5),
        chromoHuman: r(t),
        chromoBovine: null,
        ratio: 1.5,
        trust: 'chromogenic',
        why: 'After valoctocogene roxaparvovec the one-stage assay reads about 1.5 times the chromogenic result (range 1.3-2.0). Report the method with the number and follow the patient on one assay.',
      };
    case 'etranacogene':
      // Label: mean CSA:OSA 0.41-0.55, so chromogenic reads lower.
      return {
        oneStage: r(t),
        chromoHuman: r(t * 0.48),
        chromoBovine: null,
        ratio: r(1 / 0.48),
        trust: 'one-stage',
        why: 'FIX-Padua (R338L) made by etranacogene dezaparvovec reads lower by chromogenic assay: mean CSA:OSA 0.41-0.55. The pivotal trial measured activity by the one-stage aPTT-based assay, so published levels refer to that method.',
      };
    case 'pegFviii':
      return {
        oneStage: r(t * 0.6),
        chromoHuman: r(t),
        chromoBovine: null,
        ratio: 0.6,
        trust: 'chromogenic',
        why: 'PEGylated and other modified FVIII products are underestimated by selected silica-activated one-stage assays and overestimated by some kaolin reagents. Use a chromogenic assay or a one-stage assay validated for that product.',
      };
    case 'mildDiscrepant':
      return {
        oneStage: r(t),
        chromoHuman: r(t / 2.4),
        chromoBovine: null,
        ratio: 2.4,
        trust: 'neither',
        why: 'Classic discrepant mild hemophilia A: the one-stage result is more than twice the chromogenic one, from mutations at the A1-A2-A3 domain interfaces that destabilise FVIIIa. A one-stage assay alone can read normal and miss the diagnosis.',
      };
    case 'mildInverse':
      return {
        oneStage: r(t / 2.2),
        chromoHuman: r(t),
        chromoBovine: null,
        ratio: r(1 / 2.2),
        trust: 'neither',
        why: 'Inverse discrepancy: the one-stage result is the low one, typically with mutations near thrombin cleavage sites or the FIX-binding region. Run both assays at diagnosis, whichever one is normal.',
      };
    case 'doacXa':
      return {
        oneStage: r(t),
        chromoHuman: r(t),
        chromoBovine: null,
        ratio: 1,
        trust: 'neither',
        why: 'An anti-Xa DOAC lengthens the aPTT, so one-stage factor activity reads low, and it also inhibits the FXa that a FVIII chromogenic assay generates and measures, so the chromogenic result is disturbed too. Remove the drug with an adsorbent or wait for it to clear.',
      };
    default:
      return {
        oneStage: r(t),
        chromoHuman: r(t),
        chromoBovine: r(t),
        ratio: 1,
        trust: 'one-stage',
        why: 'No interference: the methods agree within assay imprecision.',
      };
  }
}

/** Commonly used definition of a discrepant result: one-stage/chromogenic ratio >2.0 or <0.5 (the cut-offs used in the DYNAMO cohort). */
export function isDiscrepant(oneStage: number, chromogenic: number) {
  if (!(chromogenic > 0) || !(oneStage > 0)) return false;
  const r = oneStage / chromogenic;
  return r > 2 || r < 0.5;
}

/* ═══════════════ 3. Viscoelastic testing: trace generation */

export type VetAssay = 'EXTEM' | 'INTEM' | 'FIBTEM' | 'APTEM';

export interface VetParams {
  /** clotting time, s */
  ct: number;
  /** clot formation time, s (2 mm to 20 mm) */
  cft: number;
  /** maximum clot firmness, mm */
  mcf: number;
  /** maximum lysis, % of peak firmness */
  ml: number;
}

/**
 * Amplitude (mm) of a viscoelastic trace at time t (s).
 * Before CT the amplitude is zero; firmness then rises toward MCF with a time constant
 * set by CFT, and lysis subtracts an increasing fraction over the 30 min after the peak.
 */
export function vetAmplitude(tSec: number, p: VetParams) {
  const t = Math.max(0, fin(tSec));
  const ct = clamp(p.ct, 20, 1200);
  const mcf = clamp(p.mcf, 0, 80);
  const cft = clamp(p.cft, 20, 1200);
  if (t <= ct || mcf <= 0) return 0;
  // k chosen so the trace reaches 20 mm (or 90% of a low MCF) at CT + CFT.
  const target = Math.min(20, mcf * 0.9);
  const k = Math.log(1 - target / mcf) / -cft;
  const rise = mcf * (1 - Math.exp(-k * (t - ct)));
  const ml = clamp(p.ml, 0, 100) / 100;
  const lysed = ml * rise * clamp((t - ct - cft) / 1800, 0, 1);
  return Math.max(0, rise - lysed);
}

/** Amplitude at a fixed number of minutes after CT (A5, A10, A20). */
export function amplitudeAfterCt(minutesAfterCt: number, p: VetParams) {
  return vetAmplitude(p.ct + minutesAfterCt * 60, p);
}

/** alpha angle (degrees) from the clot formation time. */
export function alphaAngle(p: VetParams) {
  const cft = clamp(p.cft, 20, 1200);
  return (Math.atan(20 / (cft / 60)) * 180) / Math.PI;
}

/** Lysis index at 30 min: residual firmness as a percentage of the peak. */
export function li30(p: VetParams) {
  const a = vetAmplitude(p.ct + p.cft + 1800, p);
  const peak = vetAmplitude(p.ct + p.cft + 300, p);
  if (!(peak > 0)) return 100;
  return clamp((a / peak) * 100, 0, 100);
}

export type VetPreset = 'normal' | 'lowFib' | 'lowPlt' | 'factor' | 'heparin' | 'lysis';

/** EXTEM/INTEM/FIBTEM/APTEM parameter sets for the teaching presets. */
export const VET_PRESETS: Record<VetPreset, { label: string; note: string; a: Record<VetAssay, VetParams> }> = {
  normal: {
    label: 'Normal',
    note: 'All four traces inside their reference ranges.',
    a: {
      EXTEM: { ct: 60, cft: 90, mcf: 60, ml: 4 },
      INTEM: { ct: 180, cft: 70, mcf: 60, ml: 4 },
      FIBTEM: { ct: 62, cft: 120, mcf: 15, ml: 4 },
      APTEM: { ct: 60, cft: 90, mcf: 60, ml: 2 },
    },
  },
  lowFib: {
    label: 'Low fibrinogen',
    note: 'Postpartum haemorrhage or dilution: FIBTEM collapses first and EXTEM firmness follows.',
    a: {
      EXTEM: { ct: 70, cft: 210, mcf: 42, ml: 4 },
      INTEM: { ct: 195, cft: 180, mcf: 44, ml: 4 },
      FIBTEM: { ct: 70, cft: 300, mcf: 5, ml: 5 },
      APTEM: { ct: 70, cft: 210, mcf: 42, ml: 3 },
    },
  },
  lowPlt: {
    label: 'Thrombocytopenia',
    note: 'Platelets 30 x10\u2079/L: EXTEM firmness is low while FIBTEM is normal, so the gap between them is narrow.',
    a: {
      EXTEM: { ct: 66, cft: 230, mcf: 38, ml: 4 },
      INTEM: { ct: 190, cft: 200, mcf: 39, ml: 4 },
      FIBTEM: { ct: 64, cft: 120, mcf: 16, ml: 4 },
      APTEM: { ct: 66, cft: 230, mcf: 38, ml: 3 },
    },
  },
  factor: {
    label: 'Warfarin / factor deficiency',
    note: 'Vitamin K antagonist or dilution: EXTEM CT is long with normal fibrin firmness.',
    a: {
      EXTEM: { ct: 135, cft: 130, mcf: 55, ml: 4 },
      INTEM: { ct: 290, cft: 110, mcf: 56, ml: 4 },
      FIBTEM: { ct: 140, cft: 130, mcf: 14, ml: 4 },
      APTEM: { ct: 135, cft: 130, mcf: 55, ml: 3 },
    },
  },
  heparin: {
    label: 'Heparin effect',
    note: 'INTEM CT long, HEPTEM (heparinase) corrects it; EXTEM is near normal because it contains polybrene.',
    a: {
      EXTEM: { ct: 72, cft: 100, mcf: 58, ml: 4 },
      INTEM: { ct: 420, cft: 150, mcf: 57, ml: 4 },
      FIBTEM: { ct: 70, cft: 120, mcf: 14, ml: 4 },
      APTEM: { ct: 72, cft: 100, mcf: 58, ml: 3 },
    },
  },
  lysis: {
    label: 'Hyperfibrinolysis',
    note: 'The trace narrows after its peak; APTEM, which contains aprotinin or tranexamic acid, does not.',
    a: {
      EXTEM: { ct: 68, cft: 140, mcf: 48, ml: 65 },
      INTEM: { ct: 200, cft: 130, mcf: 49, ml: 60 },
      FIBTEM: { ct: 66, cft: 150, mcf: 7, ml: 90 },
      APTEM: { ct: 68, cft: 140, mcf: 48, ml: 5 },
    },
  },
};

/** HEPTEM is INTEM with heparinase: the same trace with the heparin removed. */
export function heptemFrom(intem: VetParams, normalCt = 180): VetParams {
  return { ...intem, ct: Math.min(intem.ct, normalCt + 10) };
}

/** CT INTEM / CT HEPTEM: >=1.25 mild heparin effect, >=2.0 severe, <=1.0 suggests protamine excess. */
export function heparinRatio(ctIntem: number, ctHeptem: number) {
  if (!(ctHeptem > 0)) return NaN;
  return ctIntem / ctHeptem;
}

/* ═══════════════ 4. Viscoelastic algorithm */

export interface VetIn {
  /** EXTEM A5, mm */
  exA5: number;
  /** FIBTEM A5, mm */
  fibA5: number;
  /** EXTEM CT, s */
  exCt: number;
  /** INTEM CT, s */
  inCt: number;
  /** HEPTEM CT, s */
  hepCt: number;
  /** EXTEM maximum lysis, % */
  ml: number;
  weightKg: number;
}

export interface VetAction {
  order: number;
  title: string;
  detail: string;
  fired: string;
}

/**
 * Fibrinogen concentrate dose (g) to raise FIBTEM A5 by a number of mm:
 * dose = target rise (mm) x weight (kg) / 160 (Görlinger 2019; factor 140-160).
 */
export function fibrinogenDose(targetRiseMm: number, weightKg: number, factor = 160) {
  const rise = Math.max(0, fin(targetRiseMm));
  const w = clamp(weightKg, 2, 250);
  return (rise * w) / clamp(factor, 100, 200);
}

/** Single-donor cryoprecipitate units carrying about as much fibrinogen as x g of concentrate. */
export function cryoUnits(grams: number) {
  return Math.ceil(clamp(grams, 0, 20) / 0.2);
}

/**
 * Walk the viscoelastic algorithm. Order matters: lysis, then fibrin, then platelets,
 * then thrombin generation, then heparin. Thresholds are device- and reagent-specific.
 */
export function vetAlgorithm(v: VetIn, fibTarget = 12): VetAction[] {
  const out: VetAction[] = [];
  let n = 0;
  const ml = clamp(v.ml, 0, 100);
  const fibA5 = clamp(v.fibA5, 0, 40);
  const exA5 = clamp(v.exA5, 0, 80);
  const exCt = clamp(v.exCt, 20, 1200);
  const inCt = clamp(v.inCt, 20, 1800);
  const hepCt = clamp(v.hepCt, 20, 1800);
  const ratio = heparinRatio(inCt, hepCt);
  const kg = Math.round(clamp(v.weightKg, 2, 250));

  if (ml >= 15) {
    out.push({
      order: ++n,
      title: 'Tranexamic acid 1 g over 10 min, then 1 g over 8 h',
      detail: 'Treat lysis before anything else: fibrinogen given into a lysing clot is wasted. In trauma give TXA within 3 h of injury and never wait for the trace.',
      fired: `Maximum lysis ${ml.toFixed(0)}% (>=15%)`,
    });
  }
  if (fibA5 < 9) {
    const dose = fibrinogenDose(fibTarget - fibA5, v.weightKg);
    out.push({
      order: ++n,
      title: `Fibrinogen ${dose.toFixed(1)} g (about ${cryoUnits(dose)} single-donor cryoprecipitate units)`,
      detail: `FIBTEM measures fibrin alone, with platelets blocked by cytochalasin D. Dose = target rise x weight / 160, here (${fibTarget} - ${fibA5.toFixed(0)}) mm x ${kg} kg / 160.`,
      fired: `FIBTEM A5 ${fibA5.toFixed(0)} mm (<9 mm)`,
    });
  }
  if (exA5 < 35 && fibA5 >= 9) {
    out.push({
      order: ++n,
      title: 'Platelets: one apheresis pack or 4-8 single units',
      detail: 'Low whole-clot firmness with normal fibrin firmness leaves the platelet contribution as the deficit. The gap EXTEM A5 minus FIBTEM A5 below about 30 mm is the platelet signal.',
      fired: `EXTEM A5 ${exA5.toFixed(0)} mm (<35 mm) with FIBTEM A5 ${fibA5.toFixed(0)} mm`,
    });
  }
  if (exCt > 80 && fibA5 >= 9) {
    out.push({
      order: ++n,
      title: 'Four-factor PCC 25 U/kg, or plasma where PCC is unavailable',
      detail: 'A long EXTEM CT with adequate fibrin firmness points to slow thrombin generation: vitamin K antagonist, dilution or an FXa inhibitor. Trauma guidance gives PCC on this trigger only once fibrinogen is normal.',
      fired: `EXTEM CT ${exCt.toFixed(0)} s (>80 s)`,
    });
  }
  if (Number.isFinite(ratio) && ratio >= 1.25) {
    out.push({
      order: ++n,
      title: ratio >= 2 ? 'Protamine: severe heparin effect' : 'Consider protamine: mild heparin effect',
      detail: 'INTEM holds no heparin inhibitor; HEPTEM adds heparinase. A long INTEM CT that HEPTEM corrects is residual heparin, not a factor deficiency.',
      fired: `CT INTEM / CT HEPTEM ${ratio.toFixed(2)} (>=${ratio >= 2 ? '2.0' : '1.25'})`,
    });
  }
  if (Number.isFinite(ratio) && ratio <= 1 && inCt > 240) {
    out.push({
      order: ++n,
      title: 'Long INTEM CT that HEPTEM does not correct',
      detail: 'No heparin effect: look for an intrinsic or contact factor deficiency, or protamine excess, rather than giving more protamine.',
      fired: `CT INTEM / CT HEPTEM ${ratio.toFixed(2)} with INTEM CT ${inCt.toFixed(0)} s`,
    });
  }
  if (!out.length) {
    out.push({
      order: 1,
      title: 'No haemostatic product indicated by the trace',
      detail: 'Every parameter sits above its trigger. Bleeding that continues is surgical until proved otherwise; viscoelastic tests are blind to antiplatelet drugs, von Willebrand disease and FXIII.',
      fired: 'No threshold crossed',
    });
  }
  return out;
}

/* ═══════════════ 5. Light transmission aggregometry traces */

export type Agonist = 'adp-low' | 'adp-high' | 'epi' | 'collagen' | 'aa' | 'risto-high' | 'risto-low' | 'trap';
export type PltDisorder = 'normal' | 'glanzmann' | 'bss' | 'aspirin' | 'p2y12' | 'deltaSpd' | 'vwd2b';

export interface LtaShape {
  /** maximum aggregation, % light transmission */
  max: number;
  /** % reached by the primary wave; equal to max when there is one wave only */
  primary: number;
  /** lag before any response, s (collagen has the longest) */
  lag: number;
  /** true when the response falls back after the primary wave */
  disaggregates: boolean;
}

const BASE: Record<Agonist, LtaShape> = {
  'adp-low': { max: 72, primary: 38, lag: 4, disaggregates: false },
  'adp-high': { max: 82, primary: 55, lag: 3, disaggregates: false },
  epi: { max: 75, primary: 32, lag: 8, disaggregates: false },
  collagen: { max: 85, primary: 85, lag: 45, disaggregates: false },
  aa: { max: 83, primary: 83, lag: 25, disaggregates: false },
  'risto-high': { max: 80, primary: 80, lag: 10, disaggregates: false },
  'risto-low': { max: 6, primary: 6, lag: 10, disaggregates: false },
  trap: { max: 86, primary: 86, lag: 5, disaggregates: false },
};

/** The shape of the aggregation curve for one agonist in one disorder. */
export function ltaShape(agonist: Agonist, disorder: PltDisorder): LtaShape {
  const b = { ...BASE[agonist] };
  const flat = (s: LtaShape): LtaShape => ({ ...s, max: 4, primary: 4, disaggregates: false });
  switch (disorder) {
    case 'glanzmann':
      // No aggregation to any agonist; ristocetin agglutination is preserved (GPIb intact).
      return agonist === 'risto-high' || agonist === 'risto-low' ? b : flat(b);
    case 'bss':
      // Absent ristocetin agglutination; other agonists normal (count low, platelets giant).
      return agonist === 'risto-high' || agonist === 'risto-low' ? flat(b) : b;
    case 'aspirin':
      if (agonist === 'aa') return flat(b);
      if (agonist === 'collagen') return { ...b, max: 28, primary: 28, lag: 70 };
      if (agonist === 'epi' || agonist === 'adp-low') return { ...b, max: b.primary, primary: b.primary, disaggregates: true };
      return b;
    case 'p2y12':
      if (agonist === 'adp-low') return { ...b, max: 22, primary: 22, disaggregates: true };
      if (agonist === 'adp-high') return { ...b, max: 36, primary: 36, disaggregates: true };
      if (agonist === 'collagen') return { ...b, max: 62, primary: 62 };
      return b;
    case 'deltaSpd':
      // Dense granule deficiency: the second wave is blunted; up to a third have a normal trace.
      if (agonist === 'adp-low' || agonist === 'epi') return { ...b, max: b.primary + 6, primary: b.primary, disaggregates: true };
      if (agonist === 'collagen') return { ...b, max: 48, primary: 48, lag: 60 };
      return b;
    case 'vwd2b':
      // Type 2B VWD and platelet-type VWD: agglutination to LOW-dose ristocetin.
      if (agonist === 'risto-low') return { ...b, max: 58, primary: 58 };
      return b;
    default:
      return b;
  }
}

/** Points (seconds, % aggregation) of one aggregation trace, for plotting. */
export function ltaTrace(agonist: Agonist, disorder: PltDisorder, durationS = 300, step = 5): [number, number][] {
  const s = ltaShape(agonist, disorder);
  const pts: [number, number][] = [];
  const single = agonist === 'collagen' || agonist === 'aa' || agonist.startsWith('risto') || agonist === 'trap';
  for (let t = 0; t <= durationS; t += step) {
    let y = 0;
    if (t > s.lag) {
      const u = t - s.lag;
      if (single) {
        y = s.max * (1 - Math.exp(-u / 45));
      } else {
        // Two waves: a reversible primary wave, then release-dependent secondary aggregation.
        const w1 = s.primary * (1 - Math.exp(-u / 18));
        const w2 = Math.max(0, s.max - s.primary) * (1 - Math.exp(-Math.max(0, u - 35) / 50));
        y = w1 + w2;
        if (s.disaggregates) {
          const fall = s.primary * 0.55 * clamp((u - 50) / 140, 0, 1);
          y = Math.max(0, y - fall);
        }
      }
      // Shape change dips transmission slightly before aggregation starts.
      if (u < 12) y -= 3 * (1 - u / 12);
    }
    pts.push([t, Math.max(-4, Math.min(100, y))]);
  }
  return pts;
}

/* ═══════════════ 6. PFA closure time interpretation */

export interface PfaIn {
  /** collagen/epinephrine closure time, s (maximum reported 300) */
  colEpi: number;
  /** collagen/ADP closure time, s */
  colAdp: number;
  hct: number;
  plt: number;
}

export interface PfaOut {
  epiLong: boolean;
  adpLong: boolean;
  valid: boolean;
  pattern: string;
  causes: string[];
  next: string;
  caveat: string;
}

export const PFA_CUTOFF = { colEpi: 183, colAdp: 122, max: 300 } as const;

/** Interpret a pair of closure times, with the two conditions that invalidate them. */
export function pfaInterpret(p: PfaIn): PfaOut {
  const colEpi = clamp(p.colEpi, 40, 300);
  const colAdp = clamp(p.colAdp, 40, 300);
  const hct = clamp(p.hct, 10, 60);
  const plt = clamp(p.plt, 1, 600);
  const epiLong = colEpi > PFA_CUTOFF.colEpi;
  const adpLong = colAdp > PFA_CUTOFF.colAdp;
  const valid = hct >= 28 && plt >= 100;
  const caveat = !valid
    ? `Not interpretable: ${hct < 28 ? `haematocrit ${hct.toFixed(0)}%` : ''}${hct < 28 && plt < 100 ? ' and ' : ''}${plt < 100 ? `platelets ${plt.toFixed(0)} x10\u2079/L` : ''}. The cartridge needs flowing blood with enough cells to build a plug.`
    : 'Cut-offs are cartridge- and laboratory-specific. A normal pair does not exclude von Willebrand disease, a mild platelet defect or a storage pool disorder.';

  if (!epiLong && !adpLong) {
    return {
      epiLong, adpLong, valid,
      pattern: 'Both closure times normal',
      causes: ['No aspirin effect', 'Severe von Willebrand disease and Glanzmann thrombasthenia unlikely'],
      next: 'A normal PFA does not rule out a bleeding disorder: with a high ISTH-BAT score go on to VWF studies and light transmission aggregometry.',
      caveat,
    };
  }
  if (epiLong && !adpLong) {
    return {
      epiLong, adpLong, valid,
      pattern: 'Collagen/epinephrine long, collagen/ADP normal',
      causes: ['Aspirin or another COX-1 inhibitor (the classic pattern)', 'Mild platelet secretion defect', 'Mild von Willebrand disease'],
      next: 'Ask again about aspirin and NSAIDs in the last 7-10 days. If there are none, measure VWF antigen and activity and run aggregometry with arachidonic acid.',
      caveat,
    };
  }
  if (epiLong && adpLong) {
    const severe = colEpi >= PFA_CUTOFF.max && colAdp >= PFA_CUTOFF.max;
    return {
      epiLong, adpLong, valid,
      pattern: severe ? 'Non-closure on both cartridges (300 s)' : 'Both closure times long',
      causes: ['von Willebrand disease, which this test detects best', 'Glanzmann thrombasthenia or Bernard-Soulier syndrome', 'Anaemia or thrombocytopenia', 'Uraemia, cardiopulmonary bypass, a GPIIb/IIIa antagonist'],
      next: 'Measure VWF:Ag, VWF activity and FVIII, read the blood film for platelet size, then flow cytometry for GPIIb/IIIa and GPIb-IX with light transmission aggregometry.',
      caveat,
    };
  }
  return {
    epiLong, adpLong, valid,
    pattern: 'Collagen/ADP long with normal collagen/epinephrine',
    causes: ['Unusual pairing: repeat the test', 'Pre-analytical problem such as an underfilled or old sample'],
    next: 'Repeat on a fresh citrated sample within 4 hours before working this up as a platelet defect.',
    caveat,
  };
}

/* ═══════════════ Self-tests (hand-worked) */

const nrm = VET_PRESETS.normal.a;

export const TESTS: SelfTest[] = [
  ['advlab clot time at 100% = intercept 32 s', clotTimeFromActivity(100), 32, 1e-9],
  ['advlab clot time at 10% = 32 + 22 s', clotTimeFromActivity(10), 54, 1e-9],
  ['advlab activity from 54 s = 10%', activityFromClotTime(54), 10, 1e-6],
  ['advlab deficiency is parallel (CV 0%)', parallelism(4, 'deficiency').cv, 0, 1e-9],
  ['advlab inhibitor is non-parallel', parallelism(60, 'inhibitor', 70).parallel ? 1 : 0, 0, 0],
  ['advlab inhibitor apparent activity rises with dilution', parallelism(60, 'inhibitor', 70).trend > 2 ? 1 : 0, 1, 0],
  ['advlab CV of [40,50,60] = 20%', cvPct([40, 50, 60]), 20, 1e-9],
  ['advlab valoctocogene one-stage = 1.5 x chromogenic', discrepancy(20, 'valoctocogene').oneStage, 30, 1e-6],
  ['advlab etranacogene chromogenic = 0.48 x one-stage', discrepancy(50, 'etranacogene').chromoHuman, 24, 1e-6],
  ['advlab emicizumab: bovine chromogenic reads true 2 IU/dL', discrepancy(2, 'emicizumab').chromoBovine ?? -1, 2, 1e-6],
  ['advlab discrepant at ratio 2.4', isDiscrepant(24, 10) ? 1 : 0, 1, 0],
  ['advlab ratio 1.8 is not discrepant', isDiscrepant(18, 10) ? 1 : 0, 0, 0],
  ['advlab amplitude before CT = 0 mm', vetAmplitude(40, nrm.EXTEM), 0, 1e-9],
  ['advlab normal EXTEM A5 >= 35 mm', amplitudeAfterCt(5, nrm.EXTEM) >= 35 ? 1 : 0, 1, 0],
  ['advlab low-fibrinogen FIBTEM A5 < 9 mm', amplitudeAfterCt(5, VET_PRESETS.lowFib.a.FIBTEM) < 9 ? 1 : 0, 1, 0],
  ['advlab heparin ratio 420/190 = 2.21', heparinRatio(420, 190), 2.2105, 1e-3],
  ['advlab fibrinogen dose 7 mm x 80 kg / 160 = 3.5 g', fibrinogenDose(7, 80), 3.5, 1e-9],
  ['advlab fibrinogen dose 5 mm x 70 kg / 160 = 2.1875 g', fibrinogenDose(5, 70), 2.1875, 1e-9],
  ['advlab cryoprecipitate units for 3 g = 15', cryoUnits(3), 15, 0],
  ['advlab algorithm puts TXA first at ML 65%', vetAlgorithm({ exA5: 30, fibA5: 6, exCt: 90, inCt: 180, hepCt: 175, ml: 65, weightKg: 70 })[0].title.includes('ranexamic') ? 1 : 0, 1, 0],
  ['advlab algorithm gives platelets when FIBTEM is normal', vetAlgorithm({ exA5: 30, fibA5: 14, exCt: 70, inCt: 180, hepCt: 175, ml: 3, weightKg: 70 }).some((a) => a.title.startsWith('Platelets')) ? 1 : 0, 1, 0],
  ['advlab algorithm gives no product when all normal', vetAlgorithm({ exA5: 45, fibA5: 15, exCt: 60, inCt: 180, hepCt: 178, ml: 3, weightKg: 70 }).length, 1, 0],
  ['advlab Glanzmann: ADP flat', ltaShape('adp-high', 'glanzmann').max, 4, 1e-9],
  ['advlab Glanzmann: high-dose ristocetin preserved', ltaShape('risto-high', 'glanzmann').max, 80, 1e-9],
  ['advlab Bernard-Soulier: high-dose ristocetin absent', ltaShape('risto-high', 'bss').max, 4, 1e-9],
  ['advlab aspirin: arachidonic acid flat', ltaShape('aa', 'aspirin').max, 4, 1e-9],
  ['advlab 2B/PT-VWD: low-dose ristocetin response', ltaShape('risto-low', 'vwd2b').max, 58, 1e-9],
  ['advlab normal low-dose ristocetin near zero', ltaShape('risto-low', 'normal').max, 6, 1e-9],
  ['advlab LTA trace stays within -4 to 100%', ltaTrace('collagen', 'normal').every(([, y]) => y >= -4 && y <= 100) ? 1 : 0, 1, 0],
  ['advlab PFA aspirin pattern: Col/Epi long only', pfaInterpret({ colEpi: 240, colAdp: 95, hct: 42, plt: 250 }).epiLong ? 1 : 0, 1, 0],
  ['advlab PFA invalid at haematocrit 24%', pfaInterpret({ colEpi: 240, colAdp: 200, hct: 24, plt: 250 }).valid ? 1 : 0, 0, 0],
  ['advlab PFA valid at Hct 30% and platelets 140', pfaInterpret({ colEpi: 150, colAdp: 100, hct: 30, plt: 140 }).valid ? 1 : 0, 1, 0],
];
