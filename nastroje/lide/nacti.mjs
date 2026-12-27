import { readFileSync } from 'node:fs';
const img = () => ({ addEventListener() {}, removeEventListener() {}, set src(v) {} });
globalThis.document = { createElementNS: img, createElement: img }; globalThis.window = globalThis; globalThis.self = globalThis;
export const THREE = await import('three'); const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
export const nacti = f => { const b = readFileSync(f), l = new FBXLoader(); const w = console.warn; console.warn = () => { }; const g = l.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''); console.warn = w; g.updateMatrixWorld(true); return g; };
