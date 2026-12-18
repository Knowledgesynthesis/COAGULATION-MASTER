import type { ReactElement } from 'react';
import { TOOLS_PHYSIO } from './Physio';
import { TOOLS_LAB } from './Lab';
import { TOOLS_ADVLAB } from './AdvLab';
import { TOOLS_BLEED } from './Bleed';
import { TOOLS_ACQUIRED } from './Acquired';
import { TOOLS_PLATELETS } from './Platelets';
import { TOOLS_VTE } from './Vte';
import { TOOLS_ANTICOAG } from './Anticoag';

/** Every interactive tool, by the key topics use. */
export const TOOLS: Record<string, () => ReactElement> = {
  ...TOOLS_PHYSIO, ...TOOLS_LAB, ...TOOLS_ADVLAB, ...TOOLS_BLEED, ...TOOLS_ACQUIRED, ...TOOLS_PLATELETS, ...TOOLS_VTE, ...TOOLS_ANTICOAG,
};
