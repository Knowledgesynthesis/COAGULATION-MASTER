import type { Pillar, Topic } from './types';
import { DOMAINS } from './all';

export const PILLARS: Record<Pillar, { name: string; blurb: string; hue: number }> = {
  physiology: { name: 'Hemostasis physiology', blurb: 'Cell-based model, brakes and fibrinolysis, the newborn and pregnancy', hue: 0 },
  lab: { name: 'The coagulation lab', blurb: 'PT, aPTT, mixing, lupus anticoagulant, factor assays, viscoelastic and platelet tests', hue: 205 },
  bleeding: { name: 'Bleeding disorders', blurb: 'Approach, hemophilia, VWD, DIC, liver and vitamin K, massive bleeding', hue: 345 },
  platelets: { name: 'Platelets', blurb: 'Thrombocytopenia and ITP, TTP and HUS, HIT', hue: 280 },
  thrombosis: { name: 'Thrombosis', blurb: 'VTE diagnosis and treatment, thrombophilia and APS', hue: 25 },
  therapy: { name: 'Anticoagulant therapy', blurb: 'Drugs and monitoring, reversal, procedures', hue: 160 },
};

export const PILLAR_ORDER: Pillar[] = ['physiology', 'lab', 'bleeding', 'platelets', 'thrombosis', 'therapy'];

/** Topics in teaching order: grouped by pillar, domain order within a pillar. */
export const TOPICS: Topic[] = PILLAR_ORDER.flatMap((p) => DOMAINS.flatMap((d) => d.topics).filter((t) => t.pillar === p));
export const TOPIC: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
