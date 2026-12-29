import {SKOLNI} from './skola.js';
// Všechny úkoly pohromadě.
import { KAP1 } from './kap1.js';
import { KAP3 } from './kap3.js';
import { VEDLEJSI } from './vedlejsi.js';
import { OSOBNI, HLASENI } from './osobni.js';
import { OSOBNI2 } from './osobni2.js';
import { DOBRODR } from './dobrodruzstvi.js';
import { SLUZBY } from './sluzby.js';
import { ROMANCE } from './romance.js';
import {PIVOVAR} from './pivovar.js';
import { FARMA } from './farma.js';
export const UKOLY = [...KAP1, ...KAP3, ...VEDLEJSI, ...DOBRODR, ...SLUZBY, ...ROMANCE, ...OSOBNI, ...OSOBNI2, ...HLASENI, ...FARMA,...PIVOVAR,...SKOLNI];
