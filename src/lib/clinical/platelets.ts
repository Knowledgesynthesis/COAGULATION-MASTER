import type { SelfTest } from './types';

/* Pure functions for the platelet domain (ITP, TMA, HIT). No React.
   Platelet counts are x10^9/L (the same number as x10^3/uL). */

const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, fin(v, lo)));

/** Creatinine: umol/L = mg/dL x 88.4. */
export const creatUmol = (mgdl: number) => fin(mgdl) * 88.4;
export const creatMgdl = (umol: number) => fin(umol) / 88.4;

/* ───────────── Percent fall (4Ts, HIT) */

/** Percent fall from peak to nadir. 0 if the count did not fall; NaN if the peak is not positive. */
export function pctFall(peak: number, nadir: number) {
  if (!(peak > 0)) return NaN;
  return Math.max(0, ((peak - fin(nadir)) / peak) * 100);
}

/* ───────────── 4Ts (Lo 2006; table as in May & Cuker 2024) */

export type FourTsBand = 'low' | 'intermediate' | 'high';
export interface FourTs { thrombo: number; timing: number; thrombosis: number; other: number }

/** Thrombocytopenia item from peak and nadir. 2: >50% fall and nadir >=20; 1: 30-50% fall or nadir 10-19; 0: <30% fall or nadir <10. */
export function fourTsThrombo(peak: number, nadir: number) {
  const f = pctFall(peak, nadir);
  if (!Number.isFinite(f)) return 0;
  if (nadir < 10 || f < 30) return 0;
  if (f > 50 && nadir >= 20) return 2;
  return 1;
}

export type Exposure = 'none' | 'within30' | 'd30to100';
/**
 * Timing item. dayFall = day the fall began, with the first heparin day as day 0.
 * clear = dates documented. A fall within 1 day scores 2 with heparin in the prior 30 d, 1 with heparin 30-100 d before.
 */
export function fourTsTiming(dayFall: number, prior: Exposure, clear = true) {
  const d = fin(dayFall);
  if (d <= 1 && prior === 'within30') return 2;
  if (d <= 1 && prior === 'd30to100') return 1;
  if (d >= 5 && d <= 10) return clear ? 2 : 1;
  if (d > 10) return 1;
  if (d >= 4) return 1;
  return 0;
}

export function fourTsTotal(s: FourTs) {
  return clamp(s.thrombo, 0, 2) + clamp(s.timing, 0, 2) + clamp(s.thrombosis, 0, 2) + clamp(s.other, 0, 2);
}

/** 0-3 low, 4-5 intermediate, 6-8 high. */
export function fourTsBand(total: number): FourTsBand {
  return total <= 3 ? 'low' : total <= 5 ? 'intermediate' : 'high';
}

/* ───────────── PLASMIC (Bendapudi 2017; ISTH 2020 Table 1) */

export interface PlasmicIn {
  plt: number; // x10^9/L
  hemolysis: boolean; // retic >2.5%, undetectable haptoglobin, or indirect bilirubin >2 mg/dL (34 umol/L)
  cancer: boolean; // active cancer treated in the past year
  transplant: boolean; // solid-organ or stem-cell transplant
  mcv: number; // fL
  inr: number;
  creat: number; // mg/dL
}

/** The seven items (1 point each) and the total. */
export function plasmic(p: PlasmicIn) {
  const items = {
    plt: p.plt < 30,
    hemolysis: p.hemolysis,
    noCancer: !p.cancer,
    noTransplant: !p.transplant,
    mcv: p.mcv < 90,
    inr: p.inr < 1.5,
    creat: p.creat < 2.0,
  };
  const total = Object.values(items).filter(Boolean).length;
  return { items, total };
}

/** 0-4 low (0-4% have severe ADAMTS13 deficiency), 5 intermediate (5-24%), 6-7 high (62-82%). */
export function plasmicBand(total: number) {
  if (total >= 6) return { band: 'high' as const, risk: '62-82%' };
  if (total === 5) return { band: 'intermediate' as const, risk: '5-24%' };
  return { band: 'low' as const, risk: '0-4%' };
}

/** French score: plt <30 (+1) and creatinine <2.26 mg/dL (200 umol/L) (+1). 0: 2%, 1: 70%, 2: 94%. */
export function frenchScore(plt: number, creatMg: number) {
  const s = (plt < 30 ? 1 : 0) + (creatMg < 2.26 ? 1 : 0);
  return { total: s, risk: ['2%', '70%', '94%'][s] };
}

/* ───────────── Argatroban (US label; CHEST 2012) */

/** Rate in mL/h = dose (ug/kg/min) x weight (kg) x 60 / concentration (ug/mL). */
export function argatrobanRate(ugKgMin: number, kg: number, concMgMl: number) {
  if (!(kg > 0) || !(concMgMl > 0) || !(ugKgMin >= 0)) return NaN;
  return (ugKgMin * kg * 60) / (concMgMl * 1000);
}

export type ArgaPt = 'adult' | 'hepatic' | 'critical' | 'child' | 'childHepatic';
/** Starting dose (ug/kg/min): adult 2; moderate/severe hepatic impairment 0.5; heart failure, multiorgan failure,
 *  anasarca or after cardiac surgery 0.5 (CHEST 0.5-1.2); child 0.75 (not established in label); child with hepatic impairment 0.2. */
export function argatrobanStart(p: ArgaPt) {
  return { adult: 2, hepatic: 0.5, critical: 0.5, child: 0.75, childHepatic: 0.2 }[p];
}

/** aPTT target: 1.5-3x baseline, never above 100 s. */
export function apttTarget(baseline: number) {
  const b = Math.max(0, fin(baseline));
  return { lo: 1.5 * b, hi: Math.min(100, 3 * b) };
}

/* ───────────── ITP */

/** Mosteller BSA (m^2) = sqrt(cm x kg / 3600). */
export function bsa(cm: number, kg: number) {
  if (!(cm > 0) || !(kg > 0)) return NaN;
  return Math.sqrt((cm * kg) / 3600);
}

/** Rituximab 375 mg/m^2 weekly x4. */
export const rituximabDose = (m2: number) => 375 * fin(m2);

/** IWG response: CR >=100; R >=30 and more than doubled from baseline; else NR. */
export function itpResponse(baseline: number, now: number): 'CR' | 'R' | 'NR' {
  if (now >= 100) return 'CR';
  if (now >= 30 && now > 2 * baseline) return 'R';
  return 'NR';
}

/** Child prednisone 2-4 mg/kg/d, max 120 mg/d (ASH 2019 rec 15). [low, high] mg/d. */
export function childPred(kg: number) {
  const w = Math.max(0, fin(kg));
  return [Math.min(120, 2 * w), Math.min(120, 4 * w)] as [number, number];
}

/** Child dexamethasone 0.6 mg/kg/d, max 40 mg (ASH 2019 rec 15 comparator). */
export const childDex = (kg: number) => Math.min(40, 0.6 * Math.max(0, fin(kg)));

/** Adult prednisone 0.5-2 mg/kg/d (ASH 2019 rec 4). [low, high] mg/d. */
export function adultPred(kg: number) {
  const w = Math.max(0, fin(kg));
  return [0.5 * w, 2 * w] as [number, number];
}

/** IVIG total grams for a g/kg dose. */
export const ivigGrams = (gPerKg: number, kg: number) => fin(gPerKg) * Math.max(0, fin(kg));

/* ───────────── Eculizumab pediatric bands (US label) */

export function eculizumabPeds(kg: number) {
  const w = fin(kg);
  if (w < 5) return { induction: 'Not labelled under 5 kg', maint: '' };
  if (w < 10) return { induction: '300 mg weekly x1', maint: '300 mg at week 2, then every 3 weeks' };
  if (w < 20) return { induction: '600 mg weekly x1', maint: '300 mg at week 2, then every 2 weeks' };
  if (w < 30) return { induction: '600 mg weekly x2', maint: '600 mg at week 3, then every 2 weeks' };
  if (w < 40) return { induction: '600 mg weekly x2', maint: '900 mg at week 3, then every 2 weeks' };
  return { induction: '900 mg weekly x4', maint: '1200 mg at week 5, then every 2 weeks' };
}

/* ───────────── Platelet curves (teaching shapes, not patient data) */

export type Pt = [number, number];

/** Linear interpolation through knots. */
export function interp(knots: Pt[], x: number) {
  if (!knots.length) return NaN;
  if (x <= knots[0][0]) return knots[0][1];
  for (let i = 1; i < knots.length; i++) {
    const [xa, ya] = knots[i - 1];
    const [xb, yb] = knots[i];
    if (x <= xb) return xb === xa ? yb : ya + ((yb - ya) * (x - xa)) / (xb - xa);
  }
  return knots[knots.length - 1][1];
}

/** Sample the knots every `step`. */
export function curve(knots: Pt[], step = 0.5): Pt[] {
  if (knots.length < 2) return knots.slice();
  const out: Pt[] = [];
  const x1 = knots[knots.length - 1][0];
  for (let x = knots[0][0]; x <= x1 + 1e-9; x += step) out.push([x, interp(knots, x)]);
  return out;
}

export type HitPattern = 'typical' | 'rapid' | 'delayed' | 'postop';
/** Knots (day since heparin start, platelets) for each pattern, scaled to the baseline count. */
export function hitKnots(p: HitPattern, base = 250): Pt[] {
  const b = clamp(base, 50, 600);
  const k: Record<HitPattern, Pt[]> = {
    typical: [[0, b], [4, b * 1.02], [6, b * 0.8], [8, b * 0.45], [10, b * 0.32], [12, b * 0.3], [14, b * 0.32]],
    rapid: [[0, b], [0.5, b * 0.75], [1, b * 0.5], [2, b * 0.38], [4, b * 0.35], [8, b * 0.36], [14, b * 0.38]],
    delayed: [[0, b], [5, b], [6, b * 0.98], [9, b * 0.7], [12, b * 0.4], [14, b * 0.3]],
    postop: [[0, b], [1, b * 0.6], [2, b * 0.5], [3, b * 0.55], [5, b * 0.8], [8, b * 1.1], [14, b * 1.3]],
  };
  return k[p];
}

/** Day the count first fell more than pct% below its running peak; NaN if never. */
export function dayBelow(pts: Pt[], pct: number) {
  let peak = 0;
  for (const [d, v] of pts) {
    if (v > peak) peak = v;
    if (v < peak * (1 - pct / 100)) return d;
  }
  return NaN;
}

/* ───────────── Self-tests (hand-worked) */

export const TESTS: SelfTest[] = [
  ['pl % fall 250 -> 100 = 60', pctFall(250, 100), 60, 1e-9],
  ['pl % fall 200 -> 130 = 35', pctFall(200, 130), 35, 1e-9],
  ['pl 4Ts thrombo 250 -> 100 = 2', fourTsThrombo(250, 100), 2, 0],
  ['pl 4Ts thrombo 200 -> 130 = 1 (35% fall)', fourTsThrombo(200, 130), 1, 0],
  ['pl 4Ts thrombo 60 -> 8 = 0 (nadir <10)', fourTsThrombo(60, 8), 0, 0],
  ['pl 4Ts thrombo 100 -> 15 = 1 (nadir 10-19)', fourTsThrombo(100, 15), 1, 0],
  ['pl 4Ts timing day 7 clear = 2', fourTsTiming(7, 'none'), 2, 0],
  ['pl 4Ts timing day 1, heparin 20 d ago = 2', fourTsTiming(1, 'within30'), 2, 0],
  ['pl 4Ts timing day 2, no exposure = 0', fourTsTiming(2, 'none'), 0, 0],
  ['pl 4Ts 2+2+2+2 = 8', fourTsTotal({ thrombo: 2, timing: 2, thrombosis: 2, other: 2 }), 8, 0],
  ['pl 4Ts 1+2+0+1 = 4', fourTsTotal({ thrombo: 1, timing: 2, thrombosis: 0, other: 1 }), 4, 0],
  ['pl 4Ts 4 is intermediate', fourTsBand(4) === 'intermediate' ? 1 : 0, 1, 0],
  ['pl 4Ts 3 is low', fourTsBand(3) === 'low' ? 1 : 0, 1, 0],
  ['pl PLASMIC all seven = 7', plasmic({ plt: 12, hemolysis: true, cancer: false, transplant: false, mcv: 85, inr: 1.1, creat: 1.0 }).total, 7, 0],
  ['pl PLASMIC creat 2.4 and INR 1.6 = 5', plasmic({ plt: 12, hemolysis: true, cancer: false, transplant: false, mcv: 85, inr: 1.6, creat: 2.4 }).total, 5, 0],
  ['pl PLASMIC 5 is intermediate', plasmicBand(5).band === 'intermediate' ? 1 : 0, 1, 0],
  ['pl French score plt 15 creat 1.2 = 2', frenchScore(15, 1.2).total, 2, 0],
  ['pl argatroban 2 ug/kg/min 80 kg 1 mg/mL = 9.6 mL/h', argatrobanRate(2, 80, 1), 9.6, 1e-9],
  ['pl argatroban 0.5 ug/kg/min 70 kg 1 mg/mL = 2.1 mL/h', argatrobanRate(0.5, 70, 1), 2.1, 1e-9],
  ['pl argatroban child 0.75 x 20 kg at 1 mg/mL = 0.9 mL/h', argatrobanRate(0.75, 20, 1), 0.9, 1e-9],
  ['pl aPTT target baseline 40 s: upper capped at 100', apttTarget(40).hi, 100, 0],
  ['pl BSA 170 cm 70 kg = 1.818', bsa(170, 70), 1.8181, 1e-3],
  ['pl rituximab 375 x 1.8 = 675 mg', rituximabDose(1.8), 675, 1e-9],
  ['pl child prednisone 40 kg upper capped at 120', childPred(40)[1], 120, 0],
  ['pl IWG response 10 -> 35 = R', itpResponse(10, 35) === 'R' ? 1 : 0, 1, 0],
  ['pl creatinine 2.0 mg/dL = 176.8 umol/L', creatUmol(2), 176.8, 1e-9],
  ['pl interp midpoint', interp([[0, 100], [10, 200]], 5), 150, 1e-9],
  ['pl typical HIT falls >50% on day 8', dayBelow(curve(hitKnots('typical', 250)), 50), 8, 0.5],
];
