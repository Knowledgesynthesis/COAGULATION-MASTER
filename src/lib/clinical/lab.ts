import type { SelfTest } from './types';

/* Pure functions for the lab domain (screening, preanalytic, mixing). No React. */

const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, fin(v, lo)));

/* ───────────── PT / INR (WHO TRS 979 Annex 6) */

/** INR = (PT / MNPT)^ISI. Returns NaN when an input is not positive. */
export function inr(pt: number, mnpt: number, isi: number) {
  if (!(pt > 0) || !(mnpt > 0) || !(isi > 0)) return NaN;
  return Math.pow(pt / mnpt, isi);
}

/** PT ratio = PT / MNPT. */
export function ptRatio(pt: number, mnpt: number) {
  return mnpt > 0 && pt > 0 ? pt / mnpt : NaN;
}

/* ───────────── Citrate and hematocrit (CLSI H21 equation) */

/** Citrate volume (mL) for hematocrit > 55%: C = 1.85e-3 x (100 - Hct) x V(blood, mL). */
export function citrateVolume(hctPct: number, bloodMl: number) {
  const h = clamp(hctPct, 0, 100);
  const v = Math.max(0, fin(bloodMl));
  return 1.85e-3 * (100 - h) * v;
}

/**
 * Citrate-to-plasma ratio relative to a full tube at Hct 45% (= 1.0).
 * Model tube: 2.7 mL blood into 0.3 mL citrate. Underfilling or a high Hct both raise the ratio,
 * which binds more of the recalcifying calcium and prolongs clot-based tests.
 */
export function citrateExcess(fillPct: number, hctPct: number) {
  const fill = clamp(fillPct, 10, 110) / 100;
  const hct = clamp(hctPct, 15, 80) / 100;
  const ref = 0.3 / (2.7 * (1 - 0.45));
  const now = 0.3 / (2.7 * fill * (1 - hct));
  return now / ref;
}

/* ───────────── D-dimer (ADJUST-PE; unit conversion) */

export type DdUnit = 'FEU' | 'DDU';
/** Age-adjusted cut-off in ug/L FEU: age x 10 at >= 50 y, else 500. */
export function ddimerCutoff(age: number) {
  const a = clamp(Math.round(age), 0, 120);
  return a >= 50 ? a * 10 : 500;
}
/** FEU is about twice DDU. */
export function toFeu(value: number, unit: DdUnit) {
  return unit === 'FEU' ? value : value * 2;
}
export function toDdu(value: number, unit: DdUnit) {
  return unit === 'DDU' ? value : value / 2;
}
/** Mass-unit multipliers to ug/L. */
export const MASS_TO_UGL = { 'ug/L': 1, 'ng/mL': 1, 'mg/L': 1000, 'ug/mL': 1000 } as const;
export type MassUnit = keyof typeof MASS_TO_UGL;

/* ───────────── Mixing studies */

/** Index of circulating anticoagulant (Rosner): (mix - NPP) / patient x 100. */
export function ica(mix: number, npp: number, patient: number) {
  if (!(patient > 0)) return NaN;
  return ((mix - npp) / patient) * 100;
}
/** Percent correction: (patient - mix) / (patient - NPP) x 100. */
export function pctCorrection(patient: number, mix: number, npp: number) {
  const d = patient - npp;
  if (!(Math.abs(d) > 1e-9)) return NaN;
  return ((patient - mix) / d) * 100;
}

export type MixCause = 'viii' | 'ix' | 'xii' | 'la' | 'inhibitor' | 'heparin' | 'doac';
export interface MixResult { base: number; immediate: number; incubated: number; npp: number; note: string }

/**
 * Teaching model: aPTT (s) from a single intrinsic factor level. 100% gives the NPP time;
 * the curve is log-shaped, so halving a normal level barely moves the aPTT.
 */
export function aptFromFactor(levelPct: number, npp = 30) {
  const l = clamp(levelPct, 0.5, 150);
  return npp + 26 * Math.pow(Math.max(0, Math.log10(100 / l)), 1.6);
}
/** Baseline, immediate 1:1 mix and incubated (2 h, 37 C) aPTT for each cause; strength 0-1. Illustrative. */
export function mixingModel(cause: MixCause, strength: number, npp = 30): MixResult {
  const s = clamp(strength, 0, 1);
  switch (cause) {
    case 'viii':
    case 'ix': {
      const lvl = 40 - 39 * s;
      const base = aptFromFactor(lvl, npp);
      const mix = aptFromFactor((lvl + 100) / 2, npp);
      return { base, immediate: mix, incubated: mix + 0.3, npp, note: `Factor ${cause === 'viii' ? 'VIII' : 'IX'} at ${lvl.toFixed(0)}%: the 1:1 mix lifts the level to about ${((lvl + 100) / 2).toFixed(0)}%, enough to bring the aPTT back to normal, and incubation changes nothing.` };
    }
    case 'xii': {
      const lvl = 20 - 19.5 * s;
      const base = aptFromFactor(lvl, npp) * 1.35 - npp * 0.35;
      const mix = aptFromFactor((lvl + 100) / 2, npp);
      return { base, immediate: mix, incubated: mix + 0.3, npp, note: 'FXII deficiency can give a very long aPTT with no bleeding; the mix corrects fully.' };
    }
    case 'la': {
      const base = npp + 10 + 30 * s;
      const imm = npp + 3 + 14 * s;
      return { base, immediate: imm, incubated: imm + 0.5, npp, note: 'Lupus anticoagulant: immediate inhibition that does not grow with incubation. A weak LA may correct in the mix because the normal plasma dilutes it.' };
    }
    case 'inhibitor': {
      const base = npp + 22 + 40 * s;
      const imm = npp + 1 + 3 * s;
      const inc = npp + 9 + 26 * s;
      return { base, immediate: imm, incubated: inc, npp, note: 'Acquired FVIII inhibitor: the immediate mix can look corrected; after 1-2 h at 37 C the antibody inactivates the FVIII supplied by the normal plasma and the aPTT lengthens again (time- and temperature-dependent).' };
    }
    case 'heparin': {
      const base = npp + 25 + 60 * s;
      const imm = npp + 12 + 40 * s;
      return { base, immediate: imm, incubated: imm + 1, npp, note: 'Unfractionated heparin: immediate inhibition that does not correct. A long thrombin time with a normal reptilase time points to heparin; an anti-Xa level confirms it.' };
    }
    case 'doac': {
      const base = npp + 8 + 20 * s;
      const imm = npp + 4 + 10 * s;
      return { base, immediate: imm, incubated: imm + 0.4, npp, note: 'Direct oral anticoagulant: the mix only halves the drug concentration, so it often fails to correct and can mimic an LA. Check the time of the last dose or measure the drug.' };
    }
  }
}

/* ───────────── Lupus anticoagulant (ISTH 2020: screen, mix, confirm; normalized ratios) */

export interface LaInput { screen: number; mix: number; confirm: number; npp: number; nppConfirm: number }
export interface LaOut { screenR: number; mixR: number; confirmR: number; laRatio: number; pctCorr: number }
/** Normalized ratios: each test / NPP run in parallel; LA ratio = screen ratio / confirm ratio. */
export function laRatios({ screen, mix, confirm, npp, nppConfirm }: LaInput): LaOut {
  const screenR = npp > 0 ? screen / npp : NaN;
  const mixR = npp > 0 ? mix / npp : NaN;
  const confirmR = nppConfirm > 0 ? confirm / nppConfirm : NaN;
  const laRatio = confirmR > 0 ? screenR / confirmR : NaN;
  const pctCorr = screenR > 0 ? ((screenR - confirmR) / screenR) * 100 : NaN;
  return { screenR, mixR, confirmR, laRatio, pctCorr };
}

/* ───────────── Bethesda / Nijmegen-Bethesda */

/** BU = log(RA)/log(0.5) x dilution factor; RA = residual FVIII fraction against the control mix. */
export function bethesdaUnits(residualPct: number, dilution: number) {
  const ra = clamp(residualPct, 0.1, 100) / 100;
  const d = Math.max(1, fin(dilution, 1));
  return (Math.log(ra) / Math.log(0.5)) * d;
}
/** Residual activity (%) expected for a titre at a given dilution. */
export function residualFromBu(bu: number, dilution: number) {
  const d = Math.max(1, fin(dilution, 1));
  return 100 * Math.pow(0.5, Math.max(0, fin(bu)) / d);
}

/* ───────────── Westgard multirule QC (two control levels per run, z-scores) */

export type QcRule = '1-2s' | '1-3s' | '2-2s' | 'R-4s' | '4-1s' | '10x';
export const RULE_INFO: Record<QcRule, { reject: boolean; error: 'random' | 'systematic' | 'warning'; text: string }> = {
  '1-2s': { reject: false, error: 'warning', text: 'One control beyond 2 SD: a warning that triggers a check with the other rules.' },
  '1-3s': { reject: true, error: 'random', text: 'One control beyond 3 SD: reject (random error).' },
  '2-2s': { reject: true, error: 'systematic', text: 'Two consecutive controls beyond the same 2 SD limit (both levels in one run, or one level in two runs): reject (systematic error).' },
  'R-4s': { reject: true, error: 'random', text: 'Within one run, one control above +2 SD and the other below -2 SD: reject (random error).' },
  '4-1s': { reject: true, error: 'systematic', text: 'Four consecutive controls beyond the same 1 SD limit: reject (systematic error, a shift).' },
  '10x': { reject: true, error: 'systematic', text: 'Ten consecutive controls on one side of the mean: reject (systematic error, a shift or trend).' },
};

/** Evaluate the latest run. runs[i] = [zLevel1, zLevel2]. Returns the rules violated. */
export function westgard(runs: [number, number][]): QcRule[] {
  const out: QcRule[] = [];
  if (!runs.length) return out;
  const last = runs[runs.length - 1];
  const prev = runs.length > 1 ? runs[runs.length - 2] : null;
  if (last.some((z) => Math.abs(z) > 2)) out.push('1-2s');
  if (last.some((z) => Math.abs(z) > 3)) out.push('1-3s');
  const both = (a: number, b: number) => (a > 2 && b > 2) || (a < -2 && b < -2);
  if (both(last[0], last[1]) || (prev && (both(prev[0], last[0]) || both(prev[1], last[1])))) out.push('2-2s');
  if ((last[0] > 2 && last[1] < -2) || (last[0] < -2 && last[1] > 2)) out.push('R-4s');
  const flat = runs.flat();
  const t4 = flat.slice(-4);
  if (t4.length === 4 && (t4.every((z) => z > 1) || t4.every((z) => z < -1))) out.push('4-1s');
  const t10 = flat.slice(-10);
  if (t10.length === 10 && (t10.every((z) => z > 0) || t10.every((z) => z < 0))) out.push('10x');
  return out;
}

/** Deterministic pseudo-random standard normal generator (Box-Muller on an LCG). */
export function makeRng(seed = 1) {
  let s = seed >>> 0 || 1;
  const u = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s + 0.5) / 4294967296; };
  return () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
}

/* ───────────── Optical clot waveform (aPTT transmittance) */

export type Wave = 'normal' | 'deficiency' | 'biphasic' | 'lipemic' | 'heparin';
export interface WaveOut { pts: [number, number][]; vel: [number, number][]; ct: number; note: string }
/**
 * Transmittance (%) against time (s). Fibrin formation lowers transmittance in a sigmoid fall.
 * Biphasic: an early fall before clotting from CRP-VLDL precipitation on recalcification.
 * Lipemic: high baseline absorbance leaves a small signal. ct = midpoint of the main fall.
 */
export function clotWave(kind: Wave, tMax = 120): WaveOut {
  const cfg: Record<Wave, { ct: number; w: number; base: number; amp: number; pre: number; note: string }> = {
    normal: { ct: 30, w: 1.6, base: 95, amp: 35, pre: 0, note: 'Flat baseline, a steep sigmoid fall as fibrin forms, then a plateau.' },
    deficiency: { ct: 62, w: 3.2, base: 95, amp: 30, pre: 0, note: 'Factor deficiency: the fall starts late and is less steep; the shape is otherwise normal.' },
    biphasic: { ct: 34, w: 1.8, base: 95, amp: 30, pre: 14, note: 'Biphasic: transmittance drifts down before the clot forms because a calcium-dependent CRP-VLDL complex precipitates. Seen in sepsis and before overt DIC.' },
    lipemic: { ct: 30, w: 1.6, base: 38, amp: 8, pre: 0, note: 'Lipemic: low baseline transmittance and a small fall; an optical reader may not find an endpoint. Use a mechanical endpoint or high-speed centrifugation.' },
    heparin: { ct: 85, w: 2.6, base: 95, amp: 33, pre: 0, note: 'Heparin: a long delay with normal amplitude.' },
  };
  const c = cfg[kind];
  const sig = (x: number) => 1 / (1 + Math.exp(-x));
  const pts: [number, number][] = [];
  for (let t = 0; t <= tMax; t += 0.5) {
    const pre = c.pre * sig((t - 6) / 2.5) * (1 - 0.4 * sig((t - c.ct) / c.w));
    const main = c.amp * sig((t - c.ct) / c.w);
    pts.push([t, c.base - pre - main]);
  }
  const vel: [number, number][] = pts.slice(1).map(([t, y], i) => [t, -(y - pts[i][1]) / 0.5]);
  return { pts, vel, ct: c.ct, note: c.note };
}

/* ───────────── Screening pattern interpreter */

export type Lvl = 'n' | 'up';
export interface PatternIn { pt: Lvl; aptt: Lvl; tt: Lvl; fib: 'n' | 'low'; plt: 'n' | 'low'; bleed: boolean }
export interface Dx { name: string; why: string; next: string; score: number }

export function interpretPattern(p: PatternIn): Dx[] {
  const L: Dx[] = [];
  const add = (name: string, score: number, why: string, next: string) => { if (!L.some((d) => d.name === name)) L.push({ name, score, why, next }); };
  const clotN = p.pt === 'n' && p.aptt === 'n' && p.tt === 'n' && p.fib === 'n';
  if (clotN && p.plt === 'n') {
    if (p.bleed) {
      add('Von Willebrand disease', 9, 'Screens are often normal in VWD because FVIII is only mildly low or normal.', 'VWF antigen, VWF activity (GPIbM or ristocetin cofactor), FVIII:C, with a validated bleeding score.');
      add('Platelet function disorder', 8, 'A platelet count and clotting times do not test platelet function.', 'Light transmission aggregometry once VWD is excluded; stop or review aspirin, NSAIDs and SSRIs first.');
      add('Mild FVIII, FIX or FXI deficiency', 6, 'Some aPTT reagents stay normal with factor levels around 30-40%.', 'Specific factor assays.');
      add('FXIII deficiency, fibrinolytic or vascular causes', 4, 'None of these prolong the PT, aPTT or TT.', 'FXIII activity; alpha2-antiplasmin and PAI-1 in a specialist laboratory; assess for connective-tissue disorders.');
    } else add('Normal screen', 9, 'No abnormality and no bleeding history.', 'No further testing; screening tests do not predict surgical bleeding when the bleeding history is negative.');
    return L;
  }
  if (p.plt === 'low' && p.fib === 'low' && (p.pt === 'up' || p.aptt === 'up')) add('Disseminated intravascular coagulation', 10, 'Low platelets, low fibrinogen and long clotting times together mean consumption.', 'D-dimer, blood smear for schistocytes, ISTH DIC score; repeat serially and treat the trigger.');
  if (p.pt === 'up' && p.aptt === 'n' && p.tt === 'n') {
    add('FVII deficiency, or early vitamin K deficiency or VKA', 8, 'FVII has the shortest half-life of the vitamin K-dependent factors, so it falls first.', 'FVII activity; FII and FX to separate vitamin K deficiency; drug history; repeat after vitamin K.');
    add('Early liver disease', 6, 'FVII falls first as synthesis drops.', 'FV (low in liver disease, normal in vitamin K deficiency) and liver tests.');
    add('Anti-Xa DOAC effect (rivaroxaban)', 5, 'PT reagents respond more to rivaroxaban than the aPTT does; a normal PT does not exclude the drug.', 'Time of the last dose; drug-calibrated anti-Xa level.');
  }
  if (p.aptt === 'up' && p.pt === 'n' && p.tt === 'n') {
    if (p.bleed) {
      add('FVIII deficiency (hemophilia A) or VWD', 9, 'An isolated long aPTT with bleeding points to an intrinsic factor deficiency.', '1:1 mix (immediate and incubated), FVIII:C, VWF tests, FIX and FXI.');
      add('FIX or FXI deficiency', 7, 'Same pathway; FXI bleeding tracks poorly with the level.', 'FIX and FXI activity.');
      add('Acquired FVIII inhibitor (acquired hemophilia A)', 6, 'New bleeding in an older adult, a postpartum woman or a patient with autoimmune disease or cancer.', 'Incubated mix (2 h at 37 C), FVIII:C, Nijmegen-Bethesda titre.');
    } else {
      add('Lupus anticoagulant', 8, 'A long aPTT without bleeding; LA is linked to thrombosis, not bleeding.', 'dRVVT and an LA-sensitive aPTT, each with screen, mix and confirm; aCL and anti-beta2GPI.');
      add('FXII, prekallikrein or HMWK deficiency', 7, 'Contact factor deficiency prolongs the aPTT, often markedly, without bleeding.', 'FXII activity; prekallikrein deficiency shortens with longer activator preincubation.');
      add('Unfractionated heparin or line contamination', 7, 'A draw from a heparinised line carries heparin into the tube.', 'TT (long) with a normal reptilase time; anti-Xa level; redraw by clean venipuncture.');
      add('Mild FVIII, FIX or FXI deficiency not yet challenged', 4, 'A young child may not have met a bleeding challenge (surgery, dental extraction).', 'Factor assays when the history is short or uncertain.');
    }
  }
  if (p.pt === 'up' && p.aptt === 'up' && p.tt === 'n') {
    add('Vitamin K deficiency or VKA (warfarin)', 8, 'FII, VII, IX and X fall; fibrinogen and the TT stay normal.', 'Drug and diet history; FII, VII, IX, X low with normal FV; response to vitamin K.');
    add('Liver disease', 7, 'Synthesis of most factors falls; fibrinogen falls late.', 'FV and FVIII (FV low, FVIII normal or high) and liver tests.');
    add('Common pathway deficiency (FX, FV, FII)', 5, 'Both screens run through the common pathway.', 'FX, FV and FII activity.');
    add('High direct oral anticoagulant level', 4, 'Strong FXa or thrombin inhibition prolongs both screens.', 'Drug-specific level.');
  }
  if (p.tt === 'up') {
    if (p.fib === 'low') {
      add('Hypofibrinogenemia or afibrinogenemia', 8, 'All three clotting times depend on fibrinogen and lengthen at low levels.', 'Clauss fibrinogen and fibrinogen antigen; family history.');
      add('Consumption (DIC) or fibrinolysis', p.plt === 'low' ? 9 : 6, 'Low fibrinogen with long clotting times; D-dimer is high in DIC.', 'D-dimer, platelet count, smear, ISTH DIC score; treat the trigger.');
    } else {
      add('Heparin in the patient or the sample', 8, 'The TT is very sensitive to heparin and to direct thrombin inhibitors.', 'Reptilase time: normal with heparin or dabigatran, long with fibrinogen defects.');
      add('Dabigatran or another direct thrombin inhibitor', 7, 'A normal TT excludes dabigatran; a long TT does not measure how much is present.', 'Diluted TT or ecarin assay calibrated for dabigatran.');
      add('Dysfibrinogenemia', 6, 'Abnormal fibrinogen polymerises slowly; Clauss activity is lower than antigen.', 'Reptilase time (long), Clauss-to-antigen ratio, FGA/FGB/FGG sequencing.');
      add('High FDPs, paraprotein or amyloid', 4, 'They interfere with fibrin polymerisation.', 'D-dimer or FDP, serum protein electrophoresis.');
    }
  }
  if (p.plt === 'low' && clotN) {
    add('Immune thrombocytopenia or another isolated thrombocytopenia', 7, 'Low platelets with normal clotting times.', 'Blood smear; drug, infection and pregnancy review.');
    add('EDTA-dependent pseudothrombocytopenia', 5, 'Platelets clump in EDTA and the analyser counts them low.', 'Smear for clumps; repeat the count in a citrate tube.');
  }
  if (p.fib === 'low' && p.tt === 'n') add('Mild hypofibrinogenemia', 5, 'Fibrinogen just below range may not lengthen the TT.', 'Repeat Clauss; look for liver disease, asparaginase or thrombolysis.');
  if (!L.length) add('Mixed or atypical pattern', 3, 'The combination does not fit one cause.', 'Repeat on a clean venipuncture sample; factor assays guided by the longest test.');
  return L.sort((a, b) => b.score - a.score);
}

/* ───────────── Specimen checker (teaching model; limits from Magnette 2016 / CLSI H21 via Labcorp) */

export type SpecTest = 'pt' | 'aptt' | 'ufh' | 'fviii';
export interface SpecIn {
  fill: number; hct: number; winged: boolean; discard: boolean;
  line: 'vein' | 'line-discard' | 'line-none'; hemolysis: 'none' | 'mild' | 'gross';
  hours: number; temp: 'room' | 'fridge'; clot: boolean; test: SpecTest;
}
export interface SpecOut { effFill: number; ratio: number; pt: number; aptt: number; reject: boolean; reasons: { tone: 'stop' | 'warn' | 'ok'; text: string }[]; citrateMl: number }
export const STABILITY_H: Record<SpecTest, number> = { pt: 24, aptt: 4, ufh: 1, fviii: 3 };
const TEST_NAME: Record<SpecTest, string> = { pt: 'PT/INR', aptt: 'aPTT', ufh: 'aPTT for UFH monitoring', fviii: 'FVIII/FV assay' };

/** Illustrative PT and aPTT (s) from a normal patient (PT 12.5 s, aPTT 30 s) after pre-analytic errors, with accept/reject reasons. */
export function specimenCheck(x: SpecIn): SpecOut {
  const reasons: SpecOut['reasons'] = [];
  const tubingLoss = x.winged && !x.discard ? 12 : 0; // illustrative underfill from tubing air
  const effFill = clamp(x.fill - tubingLoss, 10, 110);
  const hct = clamp(x.hct, 15, 80);
  const ratio = citrateExcess(effFill, hct);
  let pt = 12.5 * (1 + 0.12 * (ratio - 1));
  let aptt = 30 * (1 + 0.3 * (ratio - 1));
  if (tubingLoss) reasons.push({ tone: 'warn', text: 'Winged set without a discard tube: the air in the tubing underfills the first citrate tube. Draw a discard tube first.' });
  if (effFill < 90) reasons.push({ tone: 'stop', text: `Fill about ${Math.round(effFill)}%: below the 90% minimum. Excess citrate binds the added calcium and prolongs the aPTT more than the PT. Reject and redraw.` });
  if (hct > 55) reasons.push({ tone: 'stop', text: `Hct ${hct}%: less plasma for the same citrate. Redraw into a tube with ${citrateVolume(hct, 2.7).toFixed(2)} mL citrate per 2.7 mL blood (C = 1.85 x 10^-3 x (100 - Hct) x V).` });
  if (x.line === 'line-none') { aptt = Math.max(aptt, 120); reasons.push({ tone: 'stop', text: 'Heparinised line without discard: heparin in the tube. Expect a very long aPTT and TT with a normal reptilase time. Redraw by venipuncture.' }); }
  if (x.line === 'line-discard') reasons.push({ tone: 'warn', text: 'Line draw with a discard of 5 mL or 6 x dead space: acceptable if unavoidable; venipuncture is preferred.' });
  if (x.clot) reasons.push({ tone: 'stop', text: 'Visible clot: factors are consumed. Reject.' });
  if (x.hemolysis === 'gross') reasons.push({ tone: 'stop', text: 'Gross hemolysis: effects are variable (PT and D-dimer may rise; aPTT up or down). Reject and redraw.' });
  if (x.hemolysis === 'mild') reasons.push({ tone: 'warn', text: 'Mild hemolysis: accept or reject according to the assay\'s validated limit.' });
  const lim = STABILITY_H[x.test];
  const h = clamp(x.hours, 0, 48);
  if (h > lim) reasons.push({ tone: 'stop', text: `${TEST_NAME[x.test]} after ${h} h: beyond the ${lim} h limit. ${x.test === 'ufh' ? 'Heparin aPTT samples must be centrifuged within 1 h (citrate).' : 'Redraw.'}` });
  if (x.test === 'ufh' && h > lim) aptt = aptt * 0.85;
  if (x.temp === 'fridge') {
    pt = pt * 0.94;
    reasons.push({ tone: 'stop', text: 'Refrigerated whole blood: FVII cold activation can shorten the PT, and FVIII and VWF are lost (false hemophilia A or VWD). Keep at room temperature.' });
  }
  const reject = reasons.some((r) => r.tone === 'stop');
  if (!reasons.length) reasons.push({ tone: 'ok', text: 'Tube filled, mixed and processed within limits: accept.' });
  return { effFill, ratio, pt, aptt, reject, reasons, citrateMl: citrateVolume(hct, 2.7) };
}

/* ───────────── LA step interpretation (ISTH 2020 three steps) */
export type Step3 = { screen: boolean; mix: boolean; confirm: boolean };
export function laSystem(r: LaOut, cut: { screen: number; mix: number; confirm: number }): Step3 & { verdict: 'pos' | 'neg' | 'disc' } {
  const screen = r.screenR > cut.screen;
  const mix = r.mixR > cut.mix;
  const confirm = r.laRatio > cut.confirm;
  const verdict = !screen ? 'neg' : mix && confirm ? 'pos' : !mix && !confirm ? 'neg' : 'disc';
  return { screen, mix, confirm, verdict };
}

/* ───────────── Self-tests (hand-worked) */

export const TESTS: SelfTest[] = [
  ['lab INR PT 30 MNPT 12 ISI 1.0', inr(30, 12, 1.0), 2.5, 1e-9],
  ['lab INR PT 24 MNPT 12 ISI 1.2 = 2^1.2', inr(24, 12, 1.2), 2.2974, 1e-3],
  ['lab citrate Hct 60% V 5.0 mL = 1.85e-3*40*5', citrateVolume(60, 5), 0.37, 1e-9],
  ['lab ICA (38-30)/60*100', ica(38, 30, 60), 13.333, 1e-2],
  ['lab % correction (60-33)/(60-30)*100', pctCorrection(60, 33, 30), 90, 1e-9],
  ['lab BU RA 50% neat = 1.0', bethesdaUnits(50, 1), 1.0, 1e-9],
  ['lab BU RA 25% at 1:4 = 8.0', bethesdaUnits(25, 4), 8.0, 1e-9],
  ['lab BU RA 75% neat = 0.415', bethesdaUnits(75, 1), 0.415, 1e-3],
  ['lab D-dimer cut-off age 72 = 720 ug/L FEU', ddimerCutoff(72), 720, 0],
  ['lab D-dimer cut-off age 40 = 500', ddimerCutoff(40), 500, 0],
  ['lab FEU 1000 -> DDU 500', toDdu(1000, 'FEU'), 500, 0],
  ['lab LA ratio (45/30)/(33/30)', laRatios({ screen: 45, mix: 40, confirm: 33, npp: 30, nppConfirm: 30 }).laRatio, 1.3636, 1e-3],
  ['lab citrate excess full tube Hct 45 = 1', citrateExcess(100, 45), 1, 1e-9],
  ['lab citrate excess 90% fill Hct 45 = 1/0.9', citrateExcess(90, 45), 1.1111, 1e-3],
  ['lab citrate tube Hct 65 V 2.7 = 0.175 mL', citrateVolume(65, 2.7), 0.17483, 1e-4],
  ['lab BU RA 40% at 1:8 = 10.575', bethesdaUnits(40, 8), 10.575, 1e-2],
  ['lab residual at 2 BU neat = 25%', residualFromBu(2, 1), 25, 1e-9],
  ['lab Westgard R-4s on (+2.5,-2.3)', westgard([[0.1, 0.2], [2.5, -2.3]]).includes('R-4s') ? 1 : 0, 1, 0],
  ['lab Westgard 4-1s on two runs beyond +1 SD', westgard([[1.4, 1.6], [1.3, 1.8]]).includes('4-1s') ? 1 : 0, 1, 0],
  ['lab INR 26/12.5 ISI 1.3 = 2.591', inr(26, 12.5, 1.3), 2.5911, 1e-3],
];
