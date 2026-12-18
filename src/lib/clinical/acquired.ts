import type { SelfTest } from './types';

/* Pure functions for the acquired domain (DIC, liver disease and vitamin K, massive bleeding).
   Every formula and cut-off is traced in /mnt/project-files/coagulation-work/verified-acquired.md. No React. */

const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, fin(v, lo)));

export interface ScoreItem { label: string; detail: string; points: number }
export interface ScoreOut { items: ScoreItem[]; total: number; max: number; met: boolean; verdict: string }

/* ───────────── ISTH overt DIC score, 2001 (Taylor) and 2025 revision (Iba) */

export interface DicIn {
  /** platelets x10^9/L */
  plt: number;
  /** PT prolongation above the upper reference limit, seconds */
  ptProlong: number;
  /** fibrinogen g/L */
  fib: number;
  /** D-dimer as multiples of the upper normal limit (2025 score) */
  ddimerXuln: number;
  /** fibrin-related marker rise, 2001 score */
  frm: 'none' | 'moderate' | 'strong';
}

export const DIC_DEFAULT: DicIn = { plt: 68, ptProlong: 4, fib: 1.4, ddimerXuln: 5, frm: 'moderate' };

/** ISTH 2001 overt DIC score (Taylor 2001, as tabulated in Popescu 2022). Max 8; >=5 compatible with overt DIC. */
export function isthDic2001(inp: DicIn): ScoreOut {
  const plt = clamp(inp.plt, 0, 1000);
  const pt = clamp(inp.ptProlong, 0, 60);
  const fib = clamp(inp.fib, 0, 10);
  const pPlt = plt < 50 ? 2 : plt <= 100 ? 1 : 0;
  const pPt = pt > 6 ? 2 : pt >= 3 ? 1 : 0;
  const pFrm = inp.frm === 'strong' ? 3 : inp.frm === 'moderate' ? 2 : 0;
  const pFib = fib < 1 ? 1 : 0;
  const items: ScoreItem[] = [
    { label: 'Platelet count', detail: plt < 50 ? '<50 x10^9/L' : plt <= 100 ? '50-100 x10^9/L' : '>100 x10^9/L', points: pPlt },
    { label: 'PT prolongation', detail: pt > 6 ? '>6 s' : pt >= 3 ? '3-6 s' : '<3 s', points: pPt },
    { label: 'Fibrin-related marker', detail: inp.frm === 'strong' ? 'strong increase' : inp.frm === 'moderate' ? 'moderate increase' : 'no increase', points: pFrm },
    { label: 'Fibrinogen', detail: fib < 1 ? '<1.0 g/L (100 mg/dL)' : '>1.0 g/L', points: pFib },
  ];
  const total = items.reduce((s, i) => s + i.points, 0);
  return {
    items,
    total,
    max: 8,
    met: total >= 5,
    verdict: total >= 5 ? 'Score >=5: compatible with overt DIC. Repeat the score daily.' : 'Score <5: suggestive (not affirmative) of non-overt DIC. Repeat in 1-2 days.',
  };
}

/** ISTH 2025 revision: the fibrin-related marker item becomes D-dimer >3x ULN = 2, >7x ULN = 3. Max 8; >=5 overt. */
export function isthDic2025(inp: DicIn): ScoreOut {
  const plt = clamp(inp.plt, 0, 1000);
  const pt = clamp(inp.ptProlong, 0, 60);
  const fib = clamp(inp.fib, 0, 10);
  const dd = clamp(inp.ddimerXuln, 0, 100);
  const pPlt = plt < 50 ? 2 : plt < 100 ? 1 : 0;
  const pPt = pt >= 6 ? 2 : pt >= 3 ? 1 : 0;
  const pDd = dd > 7 ? 3 : dd > 3 ? 2 : 0;
  const pFib = fib < 1 ? 1 : 0;
  const items: ScoreItem[] = [
    { label: 'Platelet count', detail: plt < 50 ? '<50 x10^9/L' : plt < 100 ? '50 to <100 x10^9/L' : '>=100 x10^9/L', points: pPlt },
    { label: 'PT prolongation', detail: pt >= 6 ? '>=6 s' : pt >= 3 ? '3 to <6 s' : '<3 s', points: pPt },
    { label: 'D-dimer', detail: dd > 7 ? '>7x upper normal limit' : dd > 3 ? '>3x upper normal limit' : '<=3x upper normal limit', points: pDd },
    { label: 'Fibrinogen', detail: fib < 1 ? '<100 mg/dL (1 g/L)' : '>=100 mg/dL', points: pFib },
  ];
  const total = items.reduce((s, i) => s + i.points, 0);
  return {
    items,
    total,
    max: 8,
    met: total >= 5,
    verdict: total >= 5 ? 'Score >=5: consistent with overt DIC (2025 ISTH criteria).' : 'Score <5: not overt DIC. In sepsis, score the early phase with SIC and repeat.',
  };
}

/* ───────────── SIC score (Iba, ISTH SSC 2019) */

export interface SicIn {
  /** platelets x10^9/L */
  plt: number;
  /** PT-INR */
  inr: number;
  /** SOFA points from the respiratory, cardiovascular, hepatic and renal subscores, summed */
  sofa: number;
}
export const SIC_DEFAULT: SicIn = { plt: 120, inr: 1.3, sofa: 2 };

/** SIC: total >=4 AND platelet + INR points >2. Max 6. */
export function sicScore(inp: SicIn): ScoreOut & { coagPoints: number } {
  const plt = clamp(inp.plt, 0, 1000);
  const inr = clamp(inp.inr, 0.8, 10);
  const sofa = Math.round(clamp(inp.sofa, 0, 16));
  const pPlt = plt < 100 ? 2 : plt < 150 ? 1 : 0;
  const pInr = inr > 1.4 ? 2 : inr > 1.2 ? 1 : 0;
  const pSofa = sofa >= 2 ? 2 : sofa === 1 ? 1 : 0;
  const items: ScoreItem[] = [
    { label: 'Platelet count', detail: plt < 100 ? '<100 x10^9/L' : plt < 150 ? '100 to <150 x10^9/L' : '>=150 x10^9/L', points: pPlt },
    { label: 'PT-INR', detail: inr > 1.4 ? '>1.4' : inr > 1.2 ? '>1.2 to 1.4' : '<=1.2', points: pInr },
    { label: 'SOFA (respiratory + cardiovascular + hepatic + renal)', detail: sofa >= 2 ? '>=2' : String(sofa), points: pSofa },
  ];
  const total = items.reduce((s, i) => s + i.points, 0);
  const coagPoints = pPlt + pInr;
  const met = total >= 4 && coagPoints > 2;
  return {
    items,
    total,
    max: 6,
    coagPoints,
    met,
    verdict: met
      ? 'SIC present: total >=4 with platelet + INR points >2.'
      : total >= 4
        ? 'Total >=4 but the platelet + INR points are not >2: SIC criteria not met.'
        : 'Total <4: SIC criteria not met.',
  };
}

/* ───────────── Vitamin K antagonist factor kinetics (warfarin label half-lives) */

export interface FactorHalfLife { key: string; name: string; hours: number; hue: number }
/** Warfarin US label: II 60 h, VII 4-6 h (5 used), IX 24 h, X 48-72 h (60 used), protein C about 8 h. */
export const FACTORS: FactorHalfLife[] = [
  { key: 'vii', name: 'Factor VII', hours: 5, hue: 15 },
  { key: 'pc', name: 'Protein C', hours: 8, hue: 275 },
  { key: 'ix', name: 'Factor IX', hours: 24, hue: 200 },
  { key: 'x', name: 'Factor X', hours: 60, hue: 150 },
  { key: 'ii', name: 'Factor II', hours: 60, hue: 40 },
];

/** First-order decay toward a new steady state: level (% of baseline) at time t. */
export function factorLevel(t: number, halfLife: number, start = 100, plateau = 0) {
  const h = halfLife > 0 ? halfLife : 1;
  const k = Math.log(2) / h;
  return plateau + (start - plateau) * Math.exp(-k * Math.max(0, fin(t)));
}

/** Rise back toward the ceiling after vitamin K or stopping the drug. */
export function factorRecovery(t: number, halfLife: number, start: number, ceiling = 100) {
  const h = halfLife > 0 ? halfLife : 1;
  const k = Math.log(2) / h;
  return ceiling - (ceiling - start) * Math.exp(-k * Math.max(0, fin(t)));
}

/**
 * Teaching model of the INR from the vitamin K-dependent procoagulant factors: the PT responds
 * mainly to FVII, FX and FII, so the INR is modelled as (100 / geometric mean activity %)^1.3,
 * floored at 1.0. A shape for teaching, not a measured relation.
 */
export function inrFromFactors(vii: number, x: number, ii: number) {
  const a = clamp(vii, 1, 200) / 100;
  const b = clamp(x, 1, 200) / 100;
  const c = clamp(ii, 1, 200) / 100;
  const mean = Math.cbrt(a * b * c);
  return Math.max(1, Math.pow(1 / mean, 1.3));
}

export type VitkMode = 'start' | 'stop' | 'vitk-iv' | 'vitk-oral';
export interface VitkPoint { t: number; vii: number; ix: number; x: number; ii: number; pc: number; inr: number }

/**
 * Factor levels and modelled INR over `hours`.
 * start: warfarin begun; factors fall from 100% toward 20% with their own half-lives.
 * stop: warfarin stopped at a therapeutic INR; factors recover from 20% as synthesis restarts.
 * vitk-iv / vitk-oral: recovery after a lag (IV effect detectable in 1-2 h, oral in 6-10 h).
 */
export function vitkCurve(mode: VitkMode, hours = 96, step = 2): VitkPoint[] {
  const span = clamp(hours, 6, 240);
  const dt = Math.max(1, step);
  const n = Math.max(2, Math.round(span / dt));
  const out: VitkPoint[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i * dt;
    const lvl = (hl: number) => {
      if (mode === 'start') return factorLevel(t, hl, 100, 20);
      if (mode === 'stop') return factorRecovery(t, hl * 1.2, 20);
      const lag = mode === 'vitk-iv' ? 1.5 : 8;
      // carboxylation restarts: recovery half-time is about a third of the clearance half-life
      return factorRecovery(Math.max(0, t - lag), hl / 3, 20);
    };
    const vii = lvl(5);
    const pc = lvl(8);
    const ix = lvl(24);
    const x = lvl(60);
    const ii = lvl(60);
    out.push({ t, vii, ix, x, ii, pc, inr: inrFromFactors(vii, x, ii) });
  }
  return out;
}

/* ───────────── Rebalanced hemostasis in cirrhosis (teaching model) */

export interface BalanceIn {
  /** platelets x10^9/L */
  plt: number;
  /** fibrinogen g/L */
  fib: number;
  /** INR */
  inr: number;
  /** VWF as multiples of normal (1 = 100 IU/dL) */
  vwf: number;
  /** protein C activity, % of normal */
  pc: number;
  /** factor VIII, % of normal */
  fviii: number;
}
export const BALANCE_DEFAULT: BalanceIn = { plt: 70, fib: 1.6, inr: 1.9, vwf: 3.5, pc: 40, fviii: 220 };

export interface BalanceOut {
  pro: number;
  anti: number;
  /** -1 (bleeding-tilted) to +1 (thrombosis-tilted); near 0 = rebalanced */
  tilt: number;
  /** what the INR alone would suggest, on the same scale */
  inrOnly: number;
  notes: string[];
}

/**
 * Weighs the procoagulant drivers (fibrinogen, FVIII, VWF, platelets) against the anticoagulant ones
 * (the fall in vitamin K-dependent factors that the INR reads, low protein C, thrombocytopenia).
 * A teaching picture of Tripodi's thrombin-generation finding, not a validated score.
 */
export function hemostaticBalance(inp: BalanceIn): BalanceOut {
  const plt = clamp(inp.plt, 5, 450);
  const fib = clamp(inp.fib, 0.2, 7);
  const inr = clamp(inp.inr, 0.8, 8);
  const vwf = clamp(inp.vwf, 0.3, 8);
  const pc = clamp(inp.pc, 5, 160);
  const f8 = clamp(inp.fviii, 10, 500);
  const pFib = clamp(fib / 2.5, 0, 2);
  const pF8 = clamp(f8 / 100, 0, 3);
  const pVwf = clamp(vwf, 0, 4);
  const pPlt = clamp(plt / 150, 0, 2);
  const pro = pFib + pF8 * 0.8 + pVwf * 0.5 + pPlt * 0.8;
  const aVk = clamp((inr - 1) * 1.1, 0, 4);
  const aPc = clamp((100 - pc) / 100, 0, 1) * 1.6;
  const anti = aVk + 1.2 + (2 - pPlt) * 0.4;
  const tilt = clamp((pro - anti - aPc + 1.1) / 3, -1, 1);
  const inrOnly = clamp(-(inr - 1) / 2, -1, 1);
  const notes: string[] = [];
  if (vwf >= 2) notes.push('VWF is several-fold raised, which counteracts the low platelet count in primary hemostasis.');
  if (pc <= 60) notes.push('Protein C is low, so one of the main brakes on thrombin is missing. The INR cannot see that side at all.');
  if (f8 >= 150) notes.push('FVIII is raised (acute-phase protein, reduced clearance): another procoagulant counterweight.');
  if (fib < 1.2) notes.push('Fibrinogen below about 1.0-1.2 g/L is the laboratory value most consistently linked to bleeding in cirrhosis.');
  if (plt < 50) notes.push('Platelets below 50 x10^9/L: the AGA update\'s threshold for active bleeding or a high-risk procedure.');
  return { pro, anti, tilt, inrOnly, notes };
}

/* ───────────── Transfusion arithmetic */

/**
 * Fibrinogen concentrate dose, RiaSTAP label formula (congenital deficiency):
 * dose (mg/kg) = [target - measured (mg/dL)] / 1.7 (mg/dL per mg/kg).
 */
export function fibrinogenDose(targetMgDl: number, measuredMgDl: number, weightKg: number) {
  const target = clamp(targetMgDl, 0, 500);
  const meas = clamp(measuredMgDl, 0, 500);
  const wt = clamp(weightKg, 1, 250);
  const mgPerKg = Math.max(0, (target - meas) / 1.7);
  return { mgPerKg, grams: (mgPerKg * wt) / 1000 };
}

/**
 * Cryoprecipitate units to raise fibrinogen, from the regulatory minimum of 150 mg per unit
 * (21 CFR 606.122) and a plasma volume of about 40 mL/kg.
 */
export function cryoUnits(targetMgDl: number, measuredMgDl: number, weightKg: number, mgPerUnit = 150) {
  const rise = Math.max(0, clamp(targetMgDl, 0, 500) - clamp(measuredMgDl, 0, 500));
  const plasmaDl = (clamp(weightKg, 1, 250) * 40) / 100;
  const perUnit = mgPerUnit > 0 ? mgPerUnit : 150;
  return { units: (rise * plasmaDl) / perUnit, plasmaDl };
}

/** FFP volume at a chosen mL/kg (10-15 mL/kg adult guidance; 15 mL/kg the DIC starting dose). */
export function ffpVolume(weightKg: number, mlPerKg: number) {
  return clamp(weightKg, 1, 250) * clamp(mlPerKg, 0, 40);
}

/** Corrected count increment = increment (/uL) x BSA (m^2) / platelets transfused (x10^11). */
export function cci(increment: number, bsa: number, plateletsE11: number) {
  const p = clamp(plateletsE11, 0.1, 20);
  return (Math.max(0, fin(increment)) * clamp(bsa, 0.1, 3)) / p;
}

/** Mosteller body surface area: sqrt(height cm x weight kg / 3600). */
export function bsaMosteller(heightCm: number, weightKg: number) {
  return Math.sqrt((clamp(heightCm, 30, 230) * clamp(weightKg, 1, 250)) / 3600);
}

/** Percent platelet recovery = increment (/uL) x blood volume (mL) x 100 / platelets transfused. */
export function ppr(increment: number, bloodVolumeMl: number, plateletsE11: number) {
  const p = clamp(plateletsE11, 0.1, 20) * 1e11;
  const inc = Math.max(0, fin(increment)) * 1000; // per uL -> per mL
  return (inc * clamp(bloodVolumeMl, 100, 12000) * 100) / p;
}

export function refractoriness(cci1h: number, cci20h?: number) {
  const a = fin(cci1h, 0);
  if (a < 5000) return { refractory: true, note: 'CCI <5,000 at 1 h: refractory if a second sequential transfusion also gives CCI <5,000.' };
  if (cci20h !== undefined && fin(cci20h, 0) < 5000) return { refractory: false, note: 'A good 1 h increment with a poor 20 h increment is consumption (sepsis, bleeding, DIC, splenomegaly), not alloimmunisation.' };
  return { refractory: false, note: 'CCI >=5,000: adequate increment.' };
}

/* ───────────── Massive transfusion simulation */

export interface MtpState {
  weightKg: number;
  rbc: number;
  ffp: number;
  plt: number;
  cryo: number;
  minutes: number;
  warmed: boolean;
  calciumDoses: number;
}

/** Blood volume: 90 mL/kg under 1 year, 80 mL/kg from 1 year, 70 mL/kg adult. */
export function bloodVolume(weightKg: number, ageGroup: 'infant' | 'child' | 'adult') {
  const per = ageGroup === 'infant' ? 90 : ageGroup === 'child' ? 80 : 70;
  return clamp(weightKg, 1, 250) * per;
}

/**
 * Modelled ionised calcium during massive transfusion: citrate in red cells, plasma, platelets and
 * cryoprecipitate chelates calcium, and each calcium dose raises iCa about 0.2 mmol/L. Anchored on
 * the normal range 1.1-1.3 mmol/L (European trauma guideline). A teaching model.
 */
export function ionisedCalcium(s: MtpState) {
  const wt = clamp(s.weightKg, 1, 250);
  const bv = bloodVolume(wt, wt < 40 ? 'child' : 'adult');
  const units = Math.max(0, s.rbc + s.ffp + s.plt + s.cryo);
  const volumePerUnit = wt < 40 ? 10 * wt : 300;
  const fraction = (units * volumePerUnit) / Math.max(1, bv);
  const ca = 1.2 - 0.22 * fraction + 0.2 * Math.max(0, s.calciumDoses);
  return clamp(ca, 0.4, 1.6);
}

/** Modelled core temperature: falls with unwarmed product volume, held near normothermia when fluids are warmed. */
export function coreTemp(s: MtpState) {
  const wt = clamp(s.weightKg, 1, 250);
  const bv = bloodVolume(wt, wt < 40 ? 'child' : 'adult');
  const volumePerUnit = wt < 40 ? 10 * wt : 300;
  const fraction = ((s.rbc + s.ffp + s.plt + s.cryo) * volumePerUnit) / Math.max(1, bv);
  const drop = (s.warmed ? 0.4 : 2.2) * Math.max(0, fraction);
  return clamp(37 - drop, 30, 37.2);
}

export interface MtpAlert { tone: 'ok' | 'warn' | 'stop' | 'info'; text: string }

/** Ratio and physiology alerts, each naming the rule that fired. */
export function mtpAlerts(s: MtpState): MtpAlert[] {
  const a: MtpAlert[] = [];
  const ca = ionisedCalcium(s);
  const temp = coreTemp(s);
  const ratioFfp = s.rbc > 0 ? s.ffp / s.rbc : 0;
  const ratioPlt = s.rbc > 0 ? s.plt / s.rbc : 0;
  if (s.rbc >= 2 && ratioFfp < 0.5) a.push({ tone: 'stop', text: `Plasma:RBC is ${ratioFfp.toFixed(2)}:1. The European trauma guideline asks for at least 1:2 (0.5) when plasma is the chosen strategy (Grade 1C).` });
  else if (s.rbc >= 2 && ratioFfp < 1) a.push({ tone: 'warn', text: `Plasma:RBC is ${ratioFfp.toFixed(2)}:1: above the 1:2 minimum, below the 1:1:1 arm of PROPPR.` });
  else if (s.rbc >= 2) a.push({ tone: 'ok', text: `Plasma:RBC is ${ratioFfp.toFixed(2)}:1, at or above the 1:1:1 ratio used in the PROPPR intervention arm.` });
  if (s.rbc >= 4 && ratioPlt < 0.4) a.push({ tone: 'warn', text: 'Platelet:RBC ratio is low: the guideline suggests a high platelet:RBC ratio (Grade 2B), and PROPPR gave 1 apheresis unit with each 6 red cell units.' });
  if (ca < 1.1) a.push({ tone: ca < 0.9 ? 'stop' : 'warn', text: `Modelled ionised calcium ${ca.toFixed(2)} mmol/L, below the normal 1.1-1.3 mmol/L. The guideline recommends keeping iCa in range, with calcium chloride.` });
  else a.push({ tone: 'ok', text: `Modelled ionised calcium ${ca.toFixed(2)} mmol/L, inside the normal 1.1-1.3 mmol/L.` });
  if (temp < 35) a.push({ tone: 'stop', text: `Modelled core temperature ${temp.toFixed(1)} C. Hypothermia slows the coagulation enzymes and platelet function; the guideline recommends early warming and normothermia.` });
  else if (temp < 36) a.push({ tone: 'warn', text: `Modelled core temperature ${temp.toFixed(1)} C: warm the patient and the fluids.` });
  if (s.minutes > 180) a.push({ tone: 'stop', text: 'Over 3 h since injury: in CRASH-2, tranexamic acid started after 3 h increased death from bleeding (RR 1.44).' });
  else if (s.minutes > 0) a.push({ tone: 'ok', text: `${s.minutes} min since injury: inside the 3 h window (1 g over 10 min, then 1 g over 8 h).` });
  return a;
}

/** Paediatric major-haemorrhage volumes (NHS Lanarkshire 2025 protocol) in mL for this weight. */
export function pedVolumes(weightKg: number) {
  const wt = clamp(weightKg, 1, 80);
  return {
    rbc: 20 * wt,
    ffp: 20 * wt,
    plt: 15 * wt,
    cryo: 10 * wt,
    txaLoad: Math.min(1000, 15 * wt),
    txaInfusionPerH: Math.min(125, 2 * wt),
    calciumGluconateMl: Math.min(20, 0.5 * wt),
  };
}

/* ───────────── Self-tests: hand-worked numbers */

export const TESTS: SelfTest[] = [
  ['acq ISTH 2001: plt 68, PT+4 s, FRM moderate, fib 1.4 = 1+1+2+0', isthDic2001(DIC_DEFAULT).total, 4, 0],
  ['acq ISTH 2001: plt 40, PT+7 s, FRM strong, fib 0.8 = 2+2+3+1', isthDic2001({ plt: 40, ptProlong: 7, fib: 0.8, ddimerXuln: 9, frm: 'strong' }).total, 8, 0],
  ['acq ISTH 2025: plt 40, PT+7 s, D-dimer 9x, fib 0.8 = 2+2+3+1', isthDic2025({ plt: 40, ptProlong: 7, fib: 0.8, ddimerXuln: 9, frm: 'strong' }).total, 8, 0],
  ['acq ISTH 2025: plt 120, PT+2 s, D-dimer 5x, fib 2.0 = 0+0+2+0', isthDic2025({ plt: 120, ptProlong: 2, fib: 2, ddimerXuln: 5, frm: 'moderate' }).total, 2, 0],
  ['acq SIC: plt 90, INR 1.5, SOFA 3 = 2+2+2', sicScore({ plt: 90, inr: 1.5, sofa: 3 }).total, 6, 0],
  ['acq SIC: plt 130, INR 1.3, SOFA 1 = 1+1+1 (total 3)', sicScore({ plt: 130, inr: 1.3, sofa: 1 }).total, 3, 0],
  ['acq SIC coagulation points: plt 90 + INR 1.5 = 4', sicScore({ plt: 90, inr: 1.5, sofa: 3 }).coagPoints, 4, 0],
  ['acq CCI: increment 25,000/uL, BSA 1.8 m2, 4x10^11 = 11,250', cci(25000, 1.8, 4), 11250, 1e-6],
  ['acq BSA Mosteller 170 cm, 70 kg = 1.8181 m2', bsaMosteller(170, 70), 1.8181, 1e-3],
  ['acq fibrinogen concentrate: (150-60)/1.7 = 52.9 mg/kg', fibrinogenDose(150, 60, 70).mgPerKg, 52.941, 1e-3],
  ['acq fibrinogen concentrate: 52.9 mg/kg x 70 kg = 3.71 g', fibrinogenDose(150, 60, 70).grams, 3.7059, 1e-3],
  ['acq cryoprecipitate: +90 mg/dL, 28 dL plasma, 150 mg/unit = 16.8 units', cryoUnits(150, 60, 70).units, 16.8, 1e-6],
  ['acq FFP 15 mL/kg x 70 kg = 1050 mL', ffpVolume(70, 15), 1050, 0],
  ['acq blood volume, infant 4 kg at 90 mL/kg = 360 mL', bloodVolume(4, 'infant'), 360, 0],
  ['acq paediatric TXA load 15 mg/kg at 20 kg = 300 mg', pedVolumes(20).txaLoad, 300, 0],
  ['acq paediatric TXA load capped at 1000 mg for 80 kg', pedVolumes(80).txaLoad, 1000, 0],
  ['acq FVII at 5 h, t1/2 5 h, plateau 20% = 60%', factorLevel(5, 5, 100, 20), 60, 1e-9],
  ['acq FII at 60 h, t1/2 60 h, plateau 20% = 60%', factorLevel(60, 60, 100, 20), 60, 1e-9],
  ['acq INR model at 100% of every factor = 1.0', inrFromFactors(100, 100, 100), 1, 1e-9],
  ['acq INR model at 25% of every factor = 4^1.3', inrFromFactors(25, 25, 25), Math.pow(4, 1.3), 1e-6],
];
