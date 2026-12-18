// The sky and the reflections come from one exposure. Never ship EXIF or
// decode a full camera original on a visitor's phone inside the park.
import sharp from 'sharp';
import manifest from '../photos/gallery_manifest.json' with {type:'json'};
import {coastRoll} from '../js/exhibition.mjs';
for(const {stem,id} of coastRoll){
  const {src}=manifest.find(p=>p.thumbnail.endsWith(`/${stem}.webp`));
  await sharp(src).rotate().resize(2048,1536,{fit:'cover'}).webp({quality:92}).toFile(`assets/${id}.webp`);
}
