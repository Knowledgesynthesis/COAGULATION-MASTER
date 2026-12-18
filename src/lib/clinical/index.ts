import type { SelfTest } from './types';
import { TESTS as physio } from './physio';
import { TESTS as lab } from './lab';
import { TESTS as advlab } from './advlab';
import { TESTS as bleed } from './bleed';
import { TESTS as acquired } from './acquired';
import { TESTS as platelets } from './platelets';
import { TESTS as vte } from './vte';
import { TESTS as anticoag } from './anticoag';

export type { SelfTest };
/** Hand-worked numbers every formula must reproduce; run by scripts/check-content.ts before each build. */
export const SELF_TESTS: SelfTest[] = [...physio, ...lab, ...advlab, ...bleed, ...acquired, ...platelets, ...vte, ...anticoag];
