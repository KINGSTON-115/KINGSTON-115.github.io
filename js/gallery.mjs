import { setupMuseum } from './museum.mjs';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
setupMuseum({motion:()=>!reduce.matches});
