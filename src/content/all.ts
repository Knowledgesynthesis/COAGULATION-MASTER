import type { Domain } from './types';
import { DOMAIN as physio } from './domains/physio';
import { DOMAIN as lab } from './domains/lab';
import { DOMAIN as advlab } from './domains/advlab';
import { DOMAIN as bleed } from './domains/bleed';
import { DOMAIN as acquired } from './domains/acquired';
import { DOMAIN as platelets } from './domains/platelets';
import { DOMAIN as vte } from './domains/vte';
import { DOMAIN as anticoag } from './domains/anticoag';

export const DOMAINS: Domain[] = [physio, lab, advlab, bleed, acquired, platelets, vte, anticoag];
export const ALL_SOURCES = DOMAINS.flatMap((d) => d.sources);
export const ALL_NOT_CONFIRMED = DOMAINS.flatMap((d) => d.notConfirmed);
