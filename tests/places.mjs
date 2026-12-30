/** Every part must stand where the Blender source put it, and a click on its surface must reach it. The first half needs blender/raw/*.glb, which is not in the repository because of its size. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { open } from './open.mjs';
const dir = new URL('../blender/raw/', import.meta.url).pathname, raw = existsSync(dir); if (!raw) console.log('places not checked: no blender/raw');
const want = {}; for (const f of raw ? readdirSync(dir).filter((x) => x.endsWith('.glb')) : []) {
  const b = readFileSync(dir + f), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString()), m = (want[f.slice(0, -4)] = {});
  const walk = (i, t) => { const n = j.nodes[i], T = t.map((v, k) => v + (n.translation?.[k] ?? 0)); if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) { const a = j.accessors[p.attributes.POSITION], r = (m[n.name] ??= [[9e9, 9e9, 9e9], [-9e9, -9e9, -9e9]]); for (let k = 0; k < 3; k++) { r[0][k] = Math.min(r[0][k], T[k] + a.min[k]); r[1][k] = Math.max(r[1][k], T[k] + a.max[k]); } } for (const c of n.children ?? []) walk(c, T); };
  for (const r of j.scenes[j.scene ?? 0].nodes) walk(r, [0, 0, 0]);
}
const { b, p, errs } = await open(900, 600); let bad = 0, n = 0; const done = new Set();
const clicks = async (name) => { const r = await p.evaluate(() => { const { model, cam } = window.__sim, R = model.ray, V = cam.position.constructor; model.prepare(60000); model.root.updateMatrixWorld(true); R.firstHitOnly = true; const out = [];
  for (const q of model.parts) for (const { mesh } of q.meshes) { const g = mesh.geometry, ix = g.index, pos = g.getAttribute('position'), T = ix.count / 3; let miss = 0, k = 0; for (let i = 0; i < 12; i++) { const t = Math.floor(((i + 0.5) / 12) * T) * 3, [a, b, c] = [0, 1, 2].map((j) => new V().fromBufferAttribute(pos, ix.getX(t + j)).applyMatrix4(mesh.matrixWorld)), n = b.clone().sub(a).cross(c.clone().sub(a)); if (n.length() < 1e-7) continue; n.normalize(); R.set(a.clone().add(b).add(c).divideScalar(3).addScaledVector(n, 0.004), n.clone().negate()); R.near = 0; R.far = 0.01; k++; if (!R.intersectObject(mesh, false).length) miss++; } if (miss > k / 3) out.push(q.key); } return out; }); for (const k of new Set(r)) { bad++; console.log('FAIL', name, k, 'does not feel clicks'); } };
const check = async (name) => { await clicks(name); if (!raw) return; const at = await p.evaluate(() => window.__sim.model.parts.map((q) => { const bb = [[9e9, 9e9, 9e9], [-9e9, -9e9, -9e9]]; for (const { mesh } of q.meshes) { const g = mesh.geometry.boundingBox; for (const [k, a] of ['x', 'y', 'z'].entries()) { bb[0][k] = Math.min(bb[0][k], g.min[a] + q.node.p[k]); bb[1][k] = Math.max(bb[1][k], g.max[a] + q.node.p[k]); } } return [q.key, bb]; }));
  for (const [key, bb] of at) { const src = want[name][key] ? name : 'common', w = want[src][key]; if (!w) { bad++; console.log('FAIL', name, key, 'is not in the source'); continue; } const id = src + key; if (done.has(id)) continue; done.add(id); n++; const off = Math.max(...[0, 1].flatMap((s) => [0, 1, 2].map((k) => Math.abs(bb[s][k] - w[s][k])))); if (off > 0.004) { bad++; console.log('FAIL', src, key, `off by ${(off * 100).toFixed(1)} cm`); } } };
for (const [gen, year, body] of await p.evaluate(() => window.__sim.trucks)) {
  const same = await p.evaluate((g) => { window.__was = window.__sim.model; return window.__sim.app.getState().gen === g; }, gen); await p.evaluate(([g, y]) => window.__sim.app.getState().pickTruck(g, y), [gen, year]);
  if (!same) await p.waitForFunction(() => window.__sim.model !== window.__was, null, { timeout: 60000 }); await check(body);
}
await p.evaluate(() => window.__sim.app.getState().setRig('trailer')); await p.waitForFunction(() => window.__sim.model.byId.has('trailer-axle'), null, { timeout: 60000 }); await check('trailer');
console.log(`places: ${n} parts, ${bad} wrong`, errs.length ? errs : ''); await b.close(); process.exit(bad || errs.length ? 1 : 0);
