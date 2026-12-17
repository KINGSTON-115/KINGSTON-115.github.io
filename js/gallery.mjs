import { setupMuseum } from './museum.mjs';
import { setupSoundtrack } from './soundtrack.mjs';

setupSoundtrack();
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
setupMuseum({motion:()=>!reduce.matches});
