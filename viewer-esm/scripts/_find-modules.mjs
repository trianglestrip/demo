import fs from 'fs';
import { extractAllModules, findMatchingBrace } from './extract-bundle-core.mjs';

const source = fs.readFileSync('vendor/webgi-bundle.mjs', 'utf8');
const mods = extractAllModules(source);
const pos = mods.at(-1).end;
console.log('after 957:', JSON.stringify(source.slice(pos, pos + 30)));

const closeObj = source.indexOf('};', pos);
console.log('}; at', closeObj, JSON.stringify(source.slice(closeObj, closeObj + 40)));

const viewerAt = source.indexOf('class ViewerApp');
const between = source.slice(pos, viewerAt);
console.log('between 957 and ViewerApp length', between.length);
console.log('function modules in between', (between.match(/\d+:function\(/g) || []).length);

// extract runtime as single block + anchor slices
const exportIdx = source.lastIndexOf('export{');
const runtime = source.slice(closeObj + 2, exportIdx);
console.log('runtime block size', runtime.length);
