/* Anticoagulation math: creatinine clearance, label dosing, heparin nomograms, warfarin kinetics,
   reversal doses, protamine, CHA2DS2-VASc/VA and PAUSE interruption days.
   Every constant is traced in /mnt/project-files/coagulation-work/verified-anticoag.md. */
import type { SelfTest } from './types';

const clamp = (v: number, lo: number, hi: number) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);

/* ─────────────── renal function (Cockcroft-Gault 1976, actual body weight, as the labels use) */

/** Serum creatinine µmol/L → mg/dL (divide by 88.4). */
export const umolToMgdl = (umol: number) => umol / 88.4;

/** Cockcroft-Gault creatinine clearance in mL/min. Guarded against creatinine 0. */
export function crCl({ ageY, weightKg, creatMgDl, female }: { ageY: number; weightKg: number; creatMgDl: number; female: boolean }) {
  const scr = Math.max(0.2, creatMgDl);
  const base = ((140 - clamp(ageY, 18, 110)) * Math.max(1, weightKg)) / (72 * scr);
  return base * (female ? 0.85 : 1);
}

/* ─────────────── DOAC label dosing */

export type Doac = 'apixaban' | 'rivaroxaban' | 'dabigatran' | 'edoxaban';
export type Indication = 'af' | 'vte-acute' | 'vte-extended';
export interface DoseResult { drug: Doac; dose: string; reasons: string[]; flag: 'ok' | 'caution' | 'avoid' }

export const DOAC_LABEL: Record<Doac, { name: string; halfLifeH: [number, number]; renalPct: number }> = {
  apixaban: { name: 'Apixaban', halfLifeH: [12, 12], renalPct: 27 },
  rivaroxaban: { name: 'Rivaroxaban', halfLifeH: [5, 13], renalPct: 36 },
  dabigatran: { name: 'Dabigatran', halfLifeH: [12, 17], renalPct: 80 },
  edoxaban: { name: 'Edoxaban', halfLifeH: [10, 14], renalPct: 50 },
};

/** Label dose for one DOAC, with the reason each reduction fired. */
export function doacDose(drug: Doac, ind: Indication, p: { ageY: number; weightKg: number; creatMgDl: number; crcl: number; pgpInhibitor?: boolean }): DoseResult {
  const { ageY, weightKg, creatMgDl, crcl } = p;
  const r: string[] = [];
  if (drug === 'apixaban') {
    const crit = [ageY >= 80, weightKg <= 60, creatMgDl >= 1.5];
    const n = crit.filter(Boolean).length;
    if (ind === 'af') {
      if (n >= 2) {
        r.push(`${n} of 3 reduction criteria met (age ≥80 y, weight ≤60 kg, creatinine ≥1.5 mg/dL)`);
        return { drug, dose: '2.5 mg twice daily', reasons: r, flag: 'ok' };
      }
      r.push(`Only ${n} of 3 reduction criteria met, so the full dose stands`);
      if (p.pgpInhibitor) r.push('Combined P-gp and strong CYP3A4 inhibitor: halve to 2.5 mg twice daily');
      return { drug, dose: p.pgpInhibitor ? '2.5 mg twice daily (halved for the interaction)' : '5 mg twice daily', reasons: r, flag: 'ok' };
    }
    if (ind === 'vte-acute') {
      r.push('VTE treatment dose is not reduced for age, weight or creatinine');
      if (p.pgpInhibitor) r.push('Combined P-gp and strong CYP3A4 inhibitor: halve the dose');
      return { drug, dose: '10 mg twice daily for 7 days, then 5 mg twice daily', reasons: r, flag: 'ok' };
    }
    r.push('Extended prophylaxis, after at least 6 months of treatment');
    if (p.pgpInhibitor) r.push('Avoid with a combined P-gp and strong CYP3A4 inhibitor at the 2.5 mg dose');
    return { drug, dose: '2.5 mg twice daily', reasons: r, flag: p.pgpInhibitor ? 'avoid' : 'ok' };
  }
  if (drug === 'rivaroxaban') {
    if (crcl < 15) { r.push('CrCl <15 mL/min: avoid'); return { drug, dose: 'Avoid', reasons: r, flag: 'avoid' }; }
    if (ind === 'af') {
      if (crcl <= 50) { r.push('CrCl ≤50 mL/min: 15 mg'); return { drug, dose: '15 mg once daily with the evening meal', reasons: r, flag: 'ok' }; }
      r.push('CrCl >50 mL/min: full dose; the evening meal is part of the dose, since absorption depends on food');
      return { drug, dose: '20 mg once daily with the evening meal', reasons: r, flag: 'ok' };
    }
    if (ind === 'vte-acute') {
      r.push('Treatment dose is fixed, not renally reduced; the 15 mg doses are taken with food');
      if (crcl < 30) r.push('CrCl 15 to <30 mL/min: not studied, so observe closely for blood loss');
      return { drug, dose: '15 mg twice daily for 21 days, then 20 mg once daily with food', reasons: r, flag: crcl < 30 ? 'caution' : 'ok' };
    }
    r.push('Extended risk reduction, after at least 6 months of treatment');
    return { drug, dose: '10 mg once daily', reasons: r, flag: 'ok' };
  }
  if (drug === 'dabigatran') {
    if (ind === 'af') {
      if (crcl < 15) { r.push('CrCl <15 mL/min or dialysis: no dosing recommendation'); return { drug, dose: 'Not recommended', reasons: r, flag: 'avoid' }; }
      if (crcl <= 30) { r.push('CrCl 15-30 mL/min: 75 mg twice daily'); return { drug, dose: '75 mg twice daily', reasons: r, flag: 'caution' }; }
      if (crcl <= 50 && p.pgpInhibitor) { r.push('CrCl 30-50 mL/min with dronedarone or systemic ketoconazole: 75 mg twice daily'); return { drug, dose: '75 mg twice daily', reasons: r, flag: 'caution' }; }
      r.push('CrCl >30 mL/min: full dose; 80% of clearance is renal, so recheck renal function');
      return { drug, dose: '150 mg twice daily', reasons: r, flag: 'ok' };
    }
    if (crcl <= 30) { r.push('CrCl ≤30 mL/min: no VTE dosing recommendation'); return { drug, dose: 'Not recommended', reasons: r, flag: 'avoid' }; }
    r.push('Only after 5-10 days of parenteral anticoagulation; there is no oral lead-in');
    return { drug, dose: '150 mg twice daily after 5-10 days of parenteral therapy', reasons: r, flag: 'ok' };
  }
  // edoxaban
  if (crcl > 95 && ind === 'af') { r.push('CrCl >95 mL/min in AF: boxed warning, more ischemic strokes than warfarin'); return { drug, dose: 'Do not use (AF)', reasons: r, flag: 'avoid' }; }
  if (crcl < 15) { r.push('CrCl <15 mL/min: not recommended'); return { drug, dose: 'Not recommended', reasons: r, flag: 'avoid' }; }
  if (crcl <= 50) r.push('CrCl 15-50 mL/min: 30 mg');
  if (ind !== 'af' && weightKg <= 60) r.push('Weight ≤60 kg in VTE: 30 mg');
  if (ind !== 'af' && p.pgpInhibitor) r.push('Certain P-gp inhibitors in VTE: 30 mg');
  const low = crcl <= 50 || (ind !== 'af' && (weightKg <= 60 || !!p.pgpInhibitor));
  if (!low) r.push('No reduction criterion met');
  const suffix = ind === 'af' ? ' once daily' : ' once daily after 5-10 days of parenteral therapy';
  return { drug, dose: `${low ? 30 : 60} mg${suffix}`, reasons: r, flag: 'ok' };
}

/* ─────────────── UFH: Raschke weight-based nomogram (aPTT bands as reproduced in CHEST 2012) */

export interface HepBand { lo: number; hi: number; bolus: number; deltaRate: number; holdMin: number; label: string }
/** Adult VTE nomogram, aPTT in seconds (therapeutic 46-70 s in the reference laboratory). */
export const RASCHKE_BANDS: HepBand[] = [
  { lo: -Infinity, hi: 35, bolus: 80, deltaRate: 4, holdMin: 0, label: 'aPTT <35 s' },
  { lo: 35, hi: 45, bolus: 40, deltaRate: 2, holdMin: 0, label: 'aPTT 35-45 s' },
  { lo: 45, hi: 70, bolus: 0, deltaRate: 0, holdMin: 0, label: 'aPTT 46-70 s (therapeutic)' },
  { lo: 70, hi: 90, bolus: 0, deltaRate: -2, holdMin: 0, label: 'aPTT 71-90 s' },
  { lo: 90, hi: Infinity, bolus: 0, deltaRate: -3, holdMin: 60, label: 'aPTT >90 s' },
];
/** Pediatric nomogram (Monagle, CHEST 2012): aPTT seconds, percentage rate change. */
export const PED_BANDS = [
  { lo: -Infinity, hi: 50, bolus: 50, pct: 10, holdMin: 0, label: 'aPTT <50 s' },
  { lo: 50, hi: 59, bolus: 0, pct: 10, holdMin: 0, label: 'aPTT 50-59 s' },
  { lo: 59, hi: 85, bolus: 0, pct: 0, holdMin: 0, label: 'aPTT 60-85 s (therapeutic)' },
  { lo: 85, hi: 95, bolus: 0, pct: -10, holdMin: 0, label: 'aPTT 86-95 s' },
  { lo: 95, hi: 120, bolus: 0, pct: -10, holdMin: 30, label: 'aPTT 96-120 s' },
  { lo: 120, hi: Infinity, bolus: 0, pct: -15, holdMin: 60, label: 'aPTT >120 s' },
];

export function hepBand(aptt: number): HepBand {
  return RASCHKE_BANDS.find((b) => aptt > b.lo && aptt <= b.hi) ?? RASCHKE_BANDS[2];
}

export interface HepStep { aptt: number; band: string; bolusU: number; rateBefore: number; rateAfter: number; holdMin: number }
/** Apply the adult nomogram to one aPTT. Rates in U/kg/h, bolus in units. */
export function hepAdjust(aptt: number, rateUkgH: number, weightKg: number): HepStep {
  const b = hepBand(clamp(aptt, 10, 300));
  const rateAfter = Math.max(0, Math.round((rateUkgH + b.deltaRate) * 100) / 100);
  return { aptt, band: b.label, bolusU: Math.round(b.bolus * Math.max(1, weightKg)), rateBefore: rateUkgH, rateAfter, holdMin: b.holdMin };
}

/** Apply the pediatric nomogram to one aPTT. */
export function hepAdjustPed(aptt: number, rateUkgH: number, weightKg: number): HepStep {
  const a = clamp(aptt, 10, 300);
  const b = PED_BANDS.find((x) => a > x.lo && a <= x.hi) ?? PED_BANDS[2];
  const rateAfter = Math.max(0, Math.round(rateUkgH * (1 + b.pct / 100) * 100) / 100);
  return { aptt: a, band: b.label, bolusU: Math.round(b.bolus * Math.max(1, weightKg)), rateBefore: rateUkgH, rateAfter, holdMin: b.holdMin };
}

/** Starting orders: VTE 80 U/kg + 18 U/kg/h; ACS 60-70 U/kg (max 5,000 U) + 12-15 U/kg/h (max 1,000 U/h). */
export function hepStart(weightKg: number, mode: 'vte' | 'acs' | 'ped-infant' | 'ped-child') {
  const w = Math.max(1, weightKg);
  if (mode === 'vte') return { bolusU: Math.round(80 * w), rateUkgH: 18, rateUh: Math.round(18 * w), note: 'Raschke: 80 U/kg bolus then 18 U/kg/h, first aPTT at 6 h' };
  if (mode === 'acs') return { bolusU: Math.min(5000, Math.round(60 * w)), rateUkgH: 12, rateUh: Math.min(1000, Math.round(12 * w)), note: 'ACS: 60-70 U/kg bolus (max 5,000 U) then 12-15 U/kg/h (max 1,000 U/h)' };
  if (mode === 'ped-infant') return { bolusU: Math.round(75 * w), rateUkgH: 28, rateUh: Math.round(28 * w), note: 'Infant <1 year: 75 U/kg over 10 min then 28 U/kg/h, target aPTT 60-85 s' };
  return { bolusU: Math.round(75 * w), rateUkgH: 20, rateUh: Math.round(20 * w), note: 'Child >1 year: 75 U/kg over 10 min then 20 U/kg/h, target aPTT 60-85 s' };
}

/** Pediatric enoxaparin dose per the CHEST 2012 table. */
export function enoxPed(weightKg: number, under2Months: boolean, treatment: boolean) {
  const perKg = treatment ? (under2Months ? 1.5 : 1.0) : under2Months ? 0.75 : 0.5;
  return { perKg, mg: Math.round(perKg * Math.max(0.5, weightKg) * 10) / 10, freq: 'every 12 h subcutaneously', target: treatment ? 'anti-Xa 0.5-1.0 IU/mL 4-6 h after the dose' : 'anti-Xa 0.1-0.3 IU/mL (prophylaxis)' };
}

/* ─────────────── warfarin: illustrative factor-level and INR model */

export const FACTOR_T12_H = { II: 60, VII: 5, IX: 24, X: 60, protC: 8, protS: 30 } as const;

/**
 * Illustrative day-by-day INR from a fixed daily warfarin dose. This is a teaching model, not a
 * dosing calculator: each factor falls with its own half-life toward a steady state set by the dose,
 * and the INR is modelled from the factor VII and factor II levels.
 */
export function warfarinCourse(dailyMg: number, days: number, opts?: { load?: number; loadDays?: number; cyp2c9Slow?: boolean; inducer?: boolean; inhibitor?: boolean }) {
  const d = clamp(days, 1, 30);
  let sens = 1;
  if (opts?.cyp2c9Slow) sens *= 2.2;   // CYP2C9/VKORC1 sensitive genotype (Coumadin label Table 1)
  if (opts?.inducer) sens *= 0.45;     // rifampin: CYP induction
  if (opts?.inhibitor) sens *= 1.7;    // trimethoprim-sulfamethoxazole: CYP2C9 inhibition
  const out: { day: number; dose: number; inr: number; vii: number; ii: number; protC: number }[] = [];
  let vii = 1, ii = 1, pc = 1;
  const k = (h: number) => 1 - Math.exp(-(24 * Math.LN2) / h);
  for (let day = 0; day <= d; day++) {
    const dose = day === 0 ? 0 : opts?.load && day <= (opts.loadDays ?? 2) ? opts.load : dailyMg;
    // saturating dose-response, calibrated so that 5 mg/day settles near INR 2.5
    const eff = Math.pow(Math.max(0, dose * sens) / 2.71, 1.42);
    const target = clamp(1 / (1 + eff), 0.05, 1);
    if (day > 0) {
      vii += (target - vii) * k(FACTOR_T12_H.VII);
      ii += (target - ii) * k(FACTOR_T12_H.II);
      pc += (target - pc) * k(FACTOR_T12_H.protC);
    }
    const inr = Math.pow(Math.max(0.05, 0.45 * vii + 0.55 * ii), -0.75);
    out.push({ day, dose, inr: Math.round(Math.min(12, inr) * 100) / 100, vii: Math.round(vii * 100), ii: Math.round(ii * 100), protC: Math.round(pc * 100) });
  }
  return out;
}

/** The first day the INR reaches 2.0 in a course, or null. */
export function firstTherapeuticDay(course: ReturnType<typeof warfarinCourse>) {
  const hit = course.find((p) => p.inr >= 2);
  return hit ? hit.day : null;
}

/* ─────────────── reversal doses */

/** Kcentra (4F-PCC) for VKA reversal: INR-banded U/kg, weight capped at 100 kg, dose capped. */
export function kcentraDose(inr: number, weightKg: number) {
  const w = Math.min(100, Math.max(1, weightKg));
  let perKg = 25, max = 2500, band = 'INR 2 to <4';
  if (inr >= 6) { perKg = 50; max = 5000; band = 'INR >6'; }
  else if (inr >= 4) { perKg = 35; max = 3500; band = 'INR 4-6'; }
  const units = Math.min(max, Math.round(perKg * w));
  return { band, perKg, units, capped: perKg * w > max, weightUsed: w, maxUnits: max };
}

/** Protamine for IV unfractionated heparin: 1 mg per 100 U given in the last 2-3 h, max 50 mg per dose. */
export function protamineUFH(unitsLast2to3h: number) {
  const raw = Math.max(0, unitsLast2to3h) / 100;
  return { mg: Math.min(50, Math.round(raw * 10) / 10), uncapped: Math.round(raw * 10) / 10, capped: raw > 50 };
}

/** Protamine for enoxaparin: 1 mg per 1 mg within 8 h, 0.5 mg per 1 mg later or for a repeat dose. */
export function protamineEnox(enoxMg: number, hoursSince: number) {
  const ratio = hoursSince <= 8 ? 1 : 0.5;
  const raw = Math.max(0, enoxMg) * ratio;
  return { mg: Math.min(50, Math.round(raw * 10) / 10), ratio, uncapped: Math.round(raw * 10) / 10, capped: raw > 50, note: hoursSince > 12 ? 'Beyond about 12 h little anti-Xa activity is left to neutralise' : '' };
}

/** Pediatric protamine for UFH, per 100 U received, by time since the last dose (CHEST 2012 Table 4). */
export function protaminePedUFH(unitsLastDose: number, minutesSince: number) {
  const per100 = minutesSince < 30 ? 1.0 : minutesSince < 60 ? 0.625 : minutesSince <= 120 ? 0.44 : 0.3125;
  const band = minutesSince < 30 ? '<30 min: 1 mg per 100 U' : minutesSince < 60 ? '30-60 min: 0.5-0.75 mg per 100 U' : minutesSince <= 120 ? '60-120 min: 0.375-0.5 mg per 100 U' : '>120 min: 0.25-0.375 mg per 100 U';
  const raw = (Math.max(0, unitsLastDose) / 100) * per100;
  return { mg: Math.min(50, Math.round(raw * 10) / 10), band, per100, capped: raw > 50 };
}

/** Fraction of drug left after n hours at a given half-life, and the number of half-lives elapsed. */
export const fractionLeft = (hours: number, halfLifeH: number) => Math.pow(0.5, Math.max(0, hours) / Math.max(0.1, halfLifeH));
export const halfLivesElapsed = (hours: number, halfLifeH: number) => Math.max(0, hours) / Math.max(0.1, halfLifeH);

/* ─────────────── CHA2DS2-VASc / CHA2DS2-VA */

export const CHA_ITEMS = [
  { id: 'chf', label: 'Congestive heart failure or LV dysfunction', points: 1 },
  { id: 'htn', label: 'Hypertension', points: 1 },
  { id: 'age75', label: 'Age ≥75 years', points: 2 },
  { id: 'dm', label: 'Diabetes mellitus', points: 1 },
  { id: 'stroke', label: 'Prior stroke, TIA or thromboembolism', points: 2 },
  { id: 'vasc', label: 'Vascular disease (prior MI, peripheral artery disease, aortic plaque)', points: 1 },
  { id: 'age65', label: 'Age 65-74 years', points: 1 },
  { id: 'female', label: 'Female sex', points: 1 },
] as const;

export type ChaKey = (typeof CHA_ITEMS)[number]['id'];

/** Total points. `sexCategory: false` gives the 2024 ESC CHA2DS2-VA score (female sex dropped). */
export function chaScore(on: Partial<Record<ChaKey, boolean>>, sexCategory = true) {
  let total = 0;
  for (const it of CHA_ITEMS) {
    if (it.id === 'female' && !sexCategory) continue;
    if (it.id === 'age65' && on.age75) continue; // the two age bands do not stack
    if (on[it.id]) total += it.points;
  }
  return total;
}

/** 2023 ACC/AHA thresholds, or the 2024 ESC CHA2DS2-VA thresholds when sexCategory is false. */
export function chaAdvice(score: number, female: boolean, sexCategory: boolean) {
  if (!sexCategory) {
    if (score >= 2) return { tone: 'stop' as const, text: 'CHA2DS2-VA 2 or more: oral anticoagulation is recommended (ESC 2024, Class I, level of evidence C).' };
    if (score === 1) return { tone: 'warn' as const, text: 'CHA2DS2-VA 1: oral anticoagulation should be considered (ESC 2024, Class IIa, level of evidence C).' };
    return { tone: 'ok' as const, text: 'CHA2DS2-VA 0: no anticoagulation for stroke prevention.' };
  }
  const need = female ? 3 : 2;
  if (score >= need) return { tone: 'stop' as const, text: `Score ${need} or more in a ${female ? 'woman' : 'man'}: estimated annual thromboembolic risk 2% or higher, so anticoagulate (2023 ACC/AHA Class 1).` };
  if (score === need - 1) return { tone: 'warn' as const, text: `Score ${need - 1}: estimated annual risk 1% to under 2%, anticoagulation is reasonable (Class 2a).` };
  return { tone: 'ok' as const, text: 'Score 0 in a man, or 1 from female sex alone in a woman: no anticoagulation for stroke prevention.' };
}

/* ─────────────── PAUSE interruption schedule */

export type BleedRisk = 'low' | 'high';
export interface PausePlan { skipBefore: number; lastDoseDay: number; resumeDay: number; note: string }

/**
 * PAUSE days. Day 0 is the procedure. `skipBefore` is the number of days on which no DOAC is taken
 * before surgery, so the last dose falls on day -(skipBefore + 1).
 */
export function pausePlan(drug: Doac, crcl: number, risk: BleedRisk): PausePlan {
  const high = risk === 'high';
  if (drug === 'dabigatran' && crcl < 50) {
    return {
      skipBefore: high ? 4 : 2,
      lastDoseDay: high ? -5 : -3,
      resumeDay: high ? 2 : 1,
      note: 'Dabigatran with CrCl 30 to under 50 mL/min: PAUSE omitted it for 4 days before a high-bleeding-risk and 2 days before a low-bleeding-risk procedure, because 80% of its clearance is renal.',
    };
  }
  return {
    skipBefore: high ? 2 : 1,
    lastDoseDay: high ? -3 : -2,
    resumeDay: high ? 2 : 1,
    note: high
      ? 'High bleeding risk: omit for 2 days before (last dose on day -3), resume 2 to 3 days after, once haemostasis is secure.'
      : 'Low bleeding risk: omit for 1 day before (last dose on day -2), resume 1 day after.',
  };
}

/** Residual drug fraction at the time of surgery under a PAUSE plan. */
export function pauseResidual(drug: Doac, plan: PausePlan) {
  const t12 = (DOAC_LABEL[drug].halfLifeH[0] + DOAC_LABEL[drug].halfLifeH[1]) / 2;
  const hours = (plan.skipBefore + 1) * 24 - 12; // last dose taken around the evening of its day
  return { hours, fraction: fractionLeft(hours, t12), halfLives: halfLivesElapsed(hours, t12) };
}

/* ─────────────── warfarin bridging decision (CHEST 2022 risk strata) */

export interface BridgeInput { indication: 'af' | 'valve' | 'vte'; mechanicalMitral: boolean; oldAorticValve: boolean; strokeWithin3mo: boolean; vteWithin3mo: boolean; severeThrombophilia: boolean; chaScore: number; highBleedProc: boolean }
export function bridgeDecision(i: BridgeInput) {
  const high: string[] = [];
  if (i.mechanicalMitral) high.push('any mechanical mitral valve');
  if (i.oldAorticValve) high.push('caged-ball or tilting-disc aortic valve');
  if (i.strokeWithin3mo) high.push('stroke or TIA within 3 months');
  if (i.vteWithin3mo) high.push('VTE within 3 months');
  if (i.severeThrombophilia) high.push('severe thrombophilia');
  if (i.indication === 'af' && i.chaScore >= 7) high.push('atrial fibrillation with CHA2DS2-VASc 7 or more');
  const bridge = high.length > 0;
  return {
    bridge,
    reasons: high,
    text: bridge
      ? 'High thrombotic risk: therapeutic-dose LMWH bridging is reasonable.'
      : i.indication === 'af'
        ? 'Not high risk: CHEST 2022 recommends against heparin bridging in atrial fibrillation, a strong recommendation. In BRIDGE no bridging was non-inferior for arterial thromboembolism (0.4% vs 0.3%) with less major bleeding (1.3% vs 3.2%).'
        : 'Not high risk: interrupt the vitamin K antagonist without bridging.',
    stopDay: -5,
    inrDay: -1,
    lmwhLastDay: bridge ? -1 : null,
    restartVka: 'Restart warfarin 12-24 h after the procedure once haemostasis is secure.',
    restartLmwh: bridge ? (i.highBleedProc ? 'Restart therapeutic LMWH 48-72 h after a high-bleeding-risk procedure.' : 'Restart therapeutic LMWH at least 24 h after the procedure.') : null,
  };
}

/* ─────────────── self-tests (hand-worked) */

export const TESTS: SelfTest[] = [
  // Cockcroft-Gault: man 70 y, 70 kg, creatinine 1.0 → (140-70) x 70 / (72 x 1) = 68.06
  ['CrCl man 70 y 70 kg Cr 1.0', crCl({ ageY: 70, weightKg: 70, creatMgDl: 1.0, female: false }), 68.06, 0.05],
  // the same woman: 68.06 x 0.85 = 57.85
  ['CrCl woman 70 y 70 kg Cr 1.0', crCl({ ageY: 70, weightKg: 70, creatMgDl: 1.0, female: true }), 57.85, 0.05],
  ['Creatinine 133 umol/L to mg/dL', umolToMgdl(133), 1.504, 0.005],
  // Kcentra INR 5, 80 kg → 35 U/kg x 80 = 2,800 U (under the 3,500 U cap)
  ['Kcentra INR 5 at 80 kg', kcentraDose(5, 80).units, 2800, 0],
  // Kcentra INR 7, 120 kg → weight capped at 100 kg, 50 U/kg = 5,000 U (the cap)
  ['Kcentra INR 7 at 120 kg (100 kg cap)', kcentraDose(7, 120).units, 5000, 0],
  ['Protamine for 1200 U UFH', protamineUFH(1200).mg, 12, 0],
  ['Protamine capped at 50 mg', protamineUFH(9000).mg, 50, 0],
  ['Protamine for enoxaparin 40 mg at 4 h', protamineEnox(40, 4).mg, 40, 0],
  ['Protamine for enoxaparin 40 mg at 10 h', protamineEnox(40, 10).mg, 20, 0],
  ['Raschke bolus 80 kg', hepStart(80, 'vte').bolusU, 6400, 0],
  ['Raschke infusion 80 kg (U/h)', hepStart(80, 'vte').rateUh, 1440, 0],
  ['ACS bolus 90 kg capped at 5000 U', hepStart(90, 'acs').bolusU, 5000, 0],
  // aPTT 30 s on 18 U/kg/h → +4 U/kg/h and an 80 U/kg rebolus (6,400 U at 80 kg)
  ['Nomogram aPTT 30 s new rate', hepAdjust(30, 18, 80).rateAfter, 22, 0],
  ['Nomogram aPTT 30 s rebolus (U)', hepAdjust(30, 18, 80).bolusU, 6400, 0],
  ['Nomogram aPTT 55 s unchanged', hepAdjust(55, 18, 80).rateAfter, 18, 0],
  ['Nomogram aPTT 100 s hold 60 min', hepAdjust(100, 18, 80).holdMin, 60, 0],
  ['Pediatric nomogram aPTT 90 s: -10%', hepAdjustPed(90, 20, 15).rateAfter, 18, 0.01],
  ['Pediatric enoxaparin 6 kg at 6 weeks (mg)', enoxPed(6, true, true).mg, 9, 0],
  // CHA2DS2-VASc: woman 78 y with hypertension and diabetes = 2 + 1 + 1 + 1 = 5
  ['CHA2DS2-VASc woman 78 y HTN DM', chaScore({ age75: true, htn: true, dm: true, female: true }), 5, 0],
  ['CHA2DS2-VA same patient (sex dropped)', chaScore({ age75: true, htn: true, dm: true, female: true }, false), 4, 0],
  ['Age bands do not stack', chaScore({ age75: true, age65: true }), 2, 0],
  ['PAUSE apixaban high risk: last dose day', pausePlan('apixaban', 80, 'high').lastDoseDay, -3, 0],
  ['PAUSE dabigatran CrCl 40 high risk: days omitted', pausePlan('dabigatran', 40, 'high').skipBefore, 4, 0],
  ['PAUSE rivaroxaban low risk: resume day', pausePlan('rivaroxaban', 80, 'low').resumeDay, 1, 0],
  ['Fraction left after 2 half-lives', fractionLeft(24, 12), 0.25, 0.001],
  ['Warfarin 5 mg/day: INR on day 14', warfarinCourse(5, 14).slice(-1)[0].inr, 2.5, 0.5],
  ['Warfarin day 0 INR 1.0', warfarinCourse(5, 14)[0].inr, 1.0, 0.02],
];
