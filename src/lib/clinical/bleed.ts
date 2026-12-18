// Bleeding disorders: ISTH-BAT, hemophilia dosing and severity, VWD typing. Pure functions, no React.
import type { SelfTest } from './types';

const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, fin(v, lo)));

/* ───────────── ISTH-BAT (Rodeghiero 2010; cut-offs Elbatarny 2014) */

export interface BatItem {
  id: string;
  name: string;
  /** text for scores 0..4; null where the score is not allowed (CNS: 0, 3, 4 only) */
  levels: (string | null)[];
  /** scored only in women and girls */
  female?: boolean;
}

const STD = (one: string, three: string): (string | null)[] => [
  'No or trivial',
  one,
  'Consultation only',
  three,
  'Transfusion, replacement therapy or desmopressin',
];

/** The 14 ISTH-BAT domains with the scoring key condensed. */
export const BAT_ITEMS: BatItem[] = [
  { id: 'epistaxis', name: 'Epistaxis', levels: STD('>5 a year or >10 min', 'Packing, cautery or antifibrinolytic') },
  { id: 'skin', name: 'Cutaneous (bruises, petechiae)', levels: ['No or trivial', '>=5 bruises >1 cm on exposed skin', 'Consultation only', 'Extensive', 'Spontaneous hematoma needing transfusion'] },
  { id: 'wounds', name: 'Bleeding from minor wounds', levels: STD('>5 a year or >10 min', 'Surgical hemostasis') },
  { id: 'oral', name: 'Oral cavity (gums, tongue, tooth eruption)', levels: STD('Present', 'Surgical hemostasis or antifibrinolytic') },
  { id: 'gi', name: 'GI bleeding (no ulcer, varices, hemorrhoids, angiodysplasia)', levels: STD('Present', 'Surgical hemostasis or antifibrinolytic') },
  { id: 'hematuria', name: 'Hematuria (macroscopic)', levels: STD('Present', 'Surgical hemostasis or iron therapy') },
  { id: 'tooth', name: 'Tooth extraction', levels: ['None, trivial or no extraction', 'Bleeding after <=25% of extractions, no intervention', 'Bleeding after >25% of extractions, no intervention', 'Resuturing, packing or antifibrinolytic', 'Transfusion, replacement therapy or desmopressin'] },
  { id: 'surgery', name: 'Surgery', levels: ['None, trivial or no surgery', 'Bleeding after <=25% of procedures, no intervention', 'Bleeding after >25% of procedures, no intervention', 'Surgical hemostasis or antifibrinolytic', 'Transfusion, replacement therapy or desmopressin'] },
  { id: 'hmb', name: 'Heavy menstrual bleeding', female: true, levels: ['No or trivial', 'Consultation, pads more often than every 2 h, clots/flooding, or PBAC >100', 'Time off school/work >2 a year, or antifibrinolytic, hormonal or iron therapy', 'Antifibrinolytic + hormonal therapy, or present since menarche for >12 months', 'Emergency admission, transfusion, replacement, desmopressin, D&C, ablation or hysterectomy'] },
  { id: 'pph', name: 'Postpartum hemorrhage', female: true, levels: ['No, trivial or no deliveries', 'Consultation, oxytocin, or lochia >6 weeks', 'Iron therapy or antifibrinolytic', 'Transfusion, replacement, desmopressin, exam under anesthesia or balloon', 'Hysterectomy, artery ligation or embolization, critical care'] },
  { id: 'muscle', name: 'Muscle hematomas', levels: ['Never', 'Post-trauma, no therapy', 'Spontaneous, no therapy', 'Needed desmopressin or replacement', 'Needed surgery or transfusion'] },
  { id: 'joint', name: 'Hemarthrosis', levels: ['Never', 'Post-trauma, no therapy', 'Spontaneous, no therapy', 'Needed desmopressin or replacement', 'Needed surgery or transfusion'] },
  { id: 'cns', name: 'CNS bleeding', levels: ['Never', null, null, 'Subdural, any intervention', 'Intracerebral, any intervention'] },
  { id: 'other', name: 'Other (umbilical stump, cephalohematoma, circumcision, venipuncture)', levels: STD('Present', 'Surgical hemostasis or antifibrinolytic') },
];

export type BatGroup = 'man' | 'woman' | 'child';
/** Abnormal from this score up (Elbatarny 2014): men >=4, women >=6, children (<18 y) >=3. */
export const BAT_CUTOFF: Record<BatGroup, number> = { man: 4, woman: 6, child: 3 };

export function batTotal(scores: Record<string, number>, group: BatGroup): number {
  let t = 0;
  for (const it of BAT_ITEMS) {
    if (it.female && group === 'man') continue;
    const raw = Math.round(clamp(scores[it.id] ?? 0, 0, 4));
    if (it.levels[raw] == null) continue;
    t += raw;
  }
  return t;
}
export const batAbnormal = (total: number, group: BatGroup) => fin(total) >= BAT_CUTOFF[group];

/* ───────────── Hemophilia */

export type Severity = 'severe' | 'moderate' | 'mild' | 'borderline' | 'normal';
/** WFH 2020: severe <1 IU/dL; moderate 1-5; mild >5 to <40. 40-50: borderline (carrier range, not hemophilia). */
export function hemophiliaSeverity(levelIUdL: number): Severity {
  const v = fin(levelIUdL, 0);
  if (v < 1) return 'severe';
  if (v <= 5) return 'moderate';
  if (v < 40) return 'mild';
  if (v < 50) return 'borderline';
  return 'normal';
}

export type Factor = 'VIII' | 'IX';
/** Expected rise in IU/dL per IU/kg infused: SHL FVIII ~2, SHL FIX ~1 (WFH 2020 ch.5). */
export const RECOVERY: Record<Factor, number> = { VIII: 2, IX: 1 };
/** Typical adult half-life (h) of standard half-life products: FVIII ~12; FIX 18-24 (lower end used). */
export const HALF_LIFE: Record<Factor, number> = { VIII: 12, IX: 18 };

/** IU needed = weight (kg) x desired rise (IU/dL) / rise per IU/kg. Never negative. */
export function factorDose(weightKg: number, baseline: number, target: number, recoveryPerIUkg: number): number {
  const w = Math.max(0, fin(weightKg));
  const rise = Math.max(0, fin(target) - fin(baseline));
  const r = fin(recoveryPerIUkg) > 0 ? recoveryPerIUkg : 1;
  return (w * rise) / r;
}

/** Round up to whole vials (default 250 IU steps). */
export function roundToVial(iu: number, vial = 250): number {
  const v = vial > 0 ? vial : 250;
  const x = Math.max(0, fin(iu));
  return Math.ceil(x / v - 1e-9) * v;
}

/** Level after t hours of first-order decay. */
export function decay(peak: number, hours: number, halfLife: number): number {
  const h = fin(halfLife) > 0 ? halfLife : 12;
  return Math.max(0, fin(peak)) * Math.pow(0.5, Math.max(0, fin(hours)) / h);
}

/** Hours until the level falls from peak to trough; 0 when the trough is at or above the peak. */
export function hoursToTrough(peak: number, trough: number, halfLife: number): number {
  const p = fin(peak), tr = fin(trough), h = fin(halfLife) > 0 ? halfLife : 12;
  if (p <= 0 || tr <= 0 || tr >= p) return 0;
  return h * Math.log2(p / tr);
}

/** WFH 2020 Table 7-2 (peak IU/dL [lo, hi]); higher-dose and lower-dose practice patterns. */
export interface TargetRow { id: string; label: string; A: [number, number]; B: [number, number]; days: string; lowA: [number, number]; lowB: [number, number] }
export const WFH_TARGETS: TargetRow[] = [
  { id: 'joint', label: 'Joint', A: [40, 60], B: [40, 60], days: '1-2 d (longer if response inadequate)', lowA: [10, 20], lowB: [10, 20] },
  { id: 'muscle', label: 'Superficial muscle, no NV compromise', A: [40, 60], B: [40, 60], days: '2-3 d', lowA: [10, 20], lowB: [10, 20] },
  { id: 'iliopsoas', label: 'Iliopsoas / deep muscle (initial)', A: [80, 100], B: [60, 80], days: '1-2 d, then 30-60 for 3-5 d', lowA: [20, 40], lowB: [15, 30] },
  { id: 'cns', label: 'Intracranial (initial)', A: [80, 100], B: [60, 80], days: '1-7 d, then 50 (A) / 30 (B) to day 21', lowA: [50, 80], lowB: [50, 80] },
  { id: 'neck', label: 'Throat and neck (initial)', A: [80, 100], B: [60, 80], days: '1-7 d, then 50 / 30 to day 14', lowA: [30, 50], lowB: [30, 50] },
  { id: 'gi', label: 'Gastrointestinal (initial)', A: [80, 100], B: [60, 80], days: '7-14 d, then 50 / 30', lowA: [30, 50], lowB: [30, 50] },
  { id: 'renal', label: 'Renal', A: [50, 50], B: [40, 40], days: '3-5 d', lowA: [20, 40], lowB: [15, 30] },
  { id: 'lac', label: 'Deep laceration', A: [50, 50], B: [40, 40], days: '5-7 d', lowA: [20, 40], lowB: [15, 30] },
  { id: 'major', label: 'Major surgery (pre-op)', A: [80, 100], B: [60, 80], days: 'post-op d1-3 60-80 (A) / 40-60 (B); d4-6 40-60 / 30-50; d7-14 30-50 / 20-40', lowA: [60, 80], lowB: [50, 70] },
  { id: 'minor', label: 'Minor surgery (pre-op)', A: [50, 80], B: [50, 80], days: 'post-op 30-80 for 1-5 d', lowA: [40, 80], lowB: [40, 80] },
];

/* ───────────── VWD (ASH ISTH NHF WFH 2021) */

export const vwfRatio = (activity: number, antigen: number) => (fin(antigen) > 0 ? fin(activity) / antigen : NaN);

export type VwdCall = 'normal' | 'low-vwf' | 'type1' | 'type2-ratio' | '2A' | '2B' | '2M' | '2N' | '3' | 'avws' | 'hemophilia-mimic';
export interface VwdInput {
  /** VWF:Ag, IU/mL */ ag: number;
  /** platelet-dependent activity (e.g. VWF:GPIbM), IU/mL */ act: number;
  /** FVIII, IU/mL */ f8: number;
  abnormalBleeding: boolean;
  multimers: 'normal' | 'loss-hmw' | 'unknown';
  lowDoseRipa: 'increased' | 'normal' | 'unknown';
  lowPlatelets: boolean;
  /** VWF:FVIIIB reduced */ f8bindingLow: boolean;
  /** late onset, no family history, valve/LVAD/MPN/MGUS */ acquiredClue: boolean;
}
export interface VwdResult { call: VwdCall; title: string; why: string[]; next: string }

/** 2021 logic: type 1 cut-offs, ratio <0.7 for type 2, multimers / genetics / RIPA to subtype, FVIII binding for 2N. */
export function classifyVwd(x: VwdInput): VwdResult {
  const ag = Math.max(0, fin(x.ag)), act = Math.max(0, fin(x.act)), f8 = Math.max(0, fin(x.f8));
  const ratio = vwfRatio(act, ag);
  const lowest = Math.min(ag, act);
  const why: string[] = [];
  if (ag < 0.05 && act < 0.05) {
    why.push(`VWF:Ag ${ag.toFixed(2)} and activity ${act.toFixed(2)} IU/mL: virtually absent.`);
    why.push(`FVIII ${f8.toFixed(2)} IU/mL is very low because no VWF carries it.`);
    return { call: '3', title: 'Type 3 VWD pattern', why, next: 'Repeat to confirm; test both parents (usually asymptomatic carriers). Treat bleeds with VWF-containing concentrate; DDAVP does not work.' };
  }
  if (Number.isFinite(ratio) && ratio < 0.7 && (lowest < 0.5 || x.abnormalBleeding)) {
    why.push(`Activity/antigen ratio ${ratio.toFixed(2)} is <0.7: a qualitative (type 2) defect.`);
    if (x.acquiredClue) {
      why.push('Late onset, no personal or family history, and a shear, clonal or immune disease point to an acquired syndrome.');
      return { call: 'avws', title: 'Acquired von Willebrand syndrome likely', why, next: 'Multimers usually show loss of the largest forms. Treat the cause (valve replacement, LVAD review, cytoreduction in ET, IVIG in IgG MGUS).' };
    }
    if (x.lowDoseRipa === 'increased' || x.lowPlatelets) {
      why.push(x.lowDoseRipa === 'increased' ? 'Low-dose RIPA increased: gain-of-function binding to GPIb.' : 'Thrombocytopenia with a type 2 ratio suggests 2B.');
      return { call: '2B', title: 'Type 2B VWD', why, next: 'Confirm with targeted VWF genetic testing (preferred over low-dose RIPA, 2021). Exclude platelet-type VWD (GP1BA variant). DDAVP generally contraindicated.' };
    }
    if (x.multimers === 'loss-hmw') {
      why.push('High-molecular-weight multimers are missing and low-dose RIPA is not increased.');
      return { call: '2A', title: 'Type 2A VWD', why, next: 'DDAVP trial (response often partial or short); VWF concentrate for major procedures.' };
    }
    if (x.multimers === 'normal') {
      why.push('Multimer sizes are normal, so the defect is in binding (to GPIb or collagen), not in multimer size.');
      return { call: '2M', title: 'Type 2M VWD', why, next: 'VWF:CB/VWF:Ag ratio identifies collagen-binding variants; DDAVP trial.' };
    }
    return { call: 'type2-ratio', title: 'Type 2 VWD (2A, 2B or 2M): subtype needed', why, next: 'Order multimers or VWF:CB/VWF:Ag; if 2B is suspected (low platelets), targeted genetic testing.' };
  }
  if (lowest < 0.3) {
    why.push(`Lowest VWF level ${lowest.toFixed(2)} IU/mL is <0.30: type 1 regardless of bleeding history.`);
    return { call: 'type1', title: 'Type 1 VWD', why, next: 'DDAVP trial with 1-h and 4-h levels (a fall by 4 h suggests type 1C, increased clearance). Tranexamic acid for mucosal bleeding.' };
  }
  if (lowest < 0.5) {
    if (x.abnormalBleeding) {
      why.push(`Lowest VWF level ${lowest.toFixed(2)} IU/mL is 0.30-0.50 with abnormal bleeding: type 1 VWD.`);
      return { call: 'type1', title: 'Type 1 VWD', why, next: 'DDAVP trial; if borderline, repeat away from stress, pregnancy, estrogen and inflammation.' };
    }
    why.push(`Lowest VWF level ${lowest.toFixed(2)} IU/mL is 0.30-0.50 without abnormal bleeding.`);
    return { call: 'low-vwf', title: 'Low VWF (not VWD by 2021 criteria)', why, next: 'Write a bleeding plan for surgery and delivery; reassess if bleeding appears.' };
  }
  if (f8 < 0.4) {
    why.push(`VWF normal but FVIII ${f8.toFixed(2)} IU/mL is low.`);
    if (x.f8bindingLow) {
      why.push('VWF:FVIII binding is reduced: VWF cannot carry and protect FVIII.');
      return { call: '2N', title: 'Type 2N VWD', why, next: 'Autosomal recessive; mimics mild hemophilia A. Infused FVIII alone is cleared fast; use a VWF-containing concentrate.' };
    }
    return { call: 'hemophilia-mimic', title: 'Isolated low FVIII: hemophilia A, carrier or type 2N', why, next: 'Order VWF:FVIIIB or targeted F8 / VWF genetics; inheritance pattern helps (X-linked vs recessive).' };
  }
  why.push(`VWF:Ag ${ag.toFixed(2)}, activity ${act.toFixed(2)} and FVIII ${f8.toFixed(2)} IU/mL are all >=0.50; ratio ${Number.isFinite(ratio) ? ratio.toFixed(2) : '–'}.`);
  return { call: 'normal', title: 'VWF testing does not support VWD', why, next: x.abnormalBleeding ? 'Abnormal bleeding with normal VWF: platelet LTA, FXI, FIX, thrombin time; if all normal, bleeding disorder of unknown cause (BDUC).' : 'No further VWF testing. VWF rises with stress, pregnancy and inflammation: repeat once if suspicion is high.' };
}

/* ───────────── Multimer gel model: relative band intensity by multimer size (index 0 = smallest) */
export type GelLane = 'normal' | 'type1' | '2A' | '2B' | '2M' | '2N' | '3' | 'avws';
export function gelBands(lane: GelLane, n = 14): number[] {
  const base = Array.from({ length: n }, (_, i) => Math.max(0.15, 1 - i * 0.055));
  switch (lane) {
    case 'normal': case '2N': return base;
    case 'type1': return base.map((b) => b * 0.4);
    case '2M': return base.map((b) => b * 0.65);
    case '3': return base.map(() => 0);
    case '2A': return base.map((b, i) => (i < 5 ? b * 0.9 : i < 7 ? b * 0.3 : 0));
    case '2B': return base.map((b, i) => (i < 6 ? b * 0.8 : i < 8 ? b * 0.3 : 0));
    case 'avws': return base.map((b, i) => (i < 8 ? b * 0.8 : i < 10 ? b * 0.3 : 0));
  }
}

/* ───────────── Hand-worked checks */
const scoresA: Record<string, number> = { epistaxis: 2, skin: 1, hmb: 3, tooth: 3 };
export const TESTS: SelfTest[] = [
  ['FVIII dose: 50 kg, 0 -> 100 IU/dL = 50 x 100 / 2', factorDose(50, 0, 100, RECOVERY.VIII), 2500, 0.01],
  ['FIX dose: 20 kg, 2 -> 80 IU/dL = 20 x 78 / 1', factorDose(20, 2, 80, RECOVERY.IX), 1560, 0.01],
  ['Round 1560 IU up to 250-IU vials', roundToVial(1560, 250), 1750, 0.01],
  ['FVIII 80 IU/dL after 24 h, t1/2 12 h', decay(80, 24, 12), 20, 0.001],
  ['Hours from 100 to 50 IU/dL, t1/2 12 h', hoursToTrough(100, 50, 12), 12, 0.001],
  ['BAT woman: 2+1+3+3', batTotal(scoresA, 'woman'), 9, 0],
  ['BAT man ignores female items: 2+1+3', batTotal(scoresA, 'man'), 6, 0],
  ['VWF ratio GPIbM 0.21 / Ag 0.42', vwfRatio(0.21, 0.42), 0.5, 0.001],
  ['Target below baseline gives 0 IU', factorDose(70, 60, 40, 2), 0, 0],
];
