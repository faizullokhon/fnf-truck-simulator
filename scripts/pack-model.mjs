// blender/raw/*.glb -> public/models/*.glb (deduplicated, quantised, Meshopt-compressed) and *.plain.glb (quantised only,
// for browsers that block WebAssembly).   node scripts/pack-model.mjs [name ...]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, weld, quantize, reorder } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { readdirSync, statSync } from 'node:fs';

const raw = new URL('../blender/raw/', import.meta.url).pathname, out = new URL('../public/models/', import.meta.url).pathname;
const names = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(raw).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4));
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const rows = [];
for (const n of names) {
  const doc = await io.read(raw + n + '.glb'); doc.setLogger({ debug() {}, info() {}, warn: console.warn, error: console.error });
  await doc.transform(
    dedup({ keepUniqueNames: true }), weld(), prune({ keepAttributes: true, keepLeaves: true }),
    quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 14, quantizeColor: 8 }),
    reorder({ encoder: MeshoptEncoder, target: 'size' }),
  );
  await io.write(out + n + '.plain.glb', doc);
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(out + n + '.glb', doc);
  let t = 0, prims = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { prims++; t += p.getIndices().getCount() / 3; }
  rows.push({ name: n, nodes: doc.getRoot().listNodes().length, prims, triangles: t, MB: +(statSync(out + n + '.glb').size / 1e6).toFixed(2), 'plain MB': +(statSync(out + n + '.plain.glb').size / 1e6).toFixed(2) });
}
console.table(rows);
