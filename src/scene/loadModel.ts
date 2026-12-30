import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { PartNode } from '../types';

export interface RawPart { node: PartNode; prims: { geo: THREE.BufferGeometry; mat: string }[] }

async function bytes(url: string, onPct: (p: number) => void, expect: number): Promise<ArrayBuffer> {
  if (url.startsWith('data:')) { const b = atob(url.slice(url.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); onPct(1); return a.buffer; }
  const r = await fetch(url); if (!r.ok || !r.body) throw new Error(`Model download failed (${r.status})`);
  const total = Number(r.headers.get('content-length')) || expect, rd = r.body.getReader(), parts: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onPct(Math.min(0.99, n / total)); }
  const out = new Uint8Array(n); let k = 0; for (const p of parts) { out.set(p, k); k += p.length; } return out.buffer;
}

/** Hosts that refuse .glb files (claude.ai artifacts among them) get the same bytes as base64 inside a .json file: see scripts/publish-copy.mjs. */
async function binary(url: string, onPct: (p: number) => void, expect: number): Promise<ArrayBuffer> {
  const wrapped = async () => { const u8 = new Uint8Array(await bytes(url + '.json', onPct, expect * 1.34)), s = new TextDecoder().decode(u8.subarray(1, u8.length - 1)), f = (Uint8Array as unknown as { fromBase64?: (x: string) => Uint8Array }).fromBase64; if (f) return f(s).buffer as ArrayBuffer; const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  if (import.meta.env.MODE === 'hosted') return wrapped();
  return bytes(url, onPct, expect);
}

/** Some embedded pages forbid WebAssembly, which the compressed model needs. */
async function canDecode() { try { await Promise.race([MeshoptDecoder.ready, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 4000))]); return MeshoptDecoder.supported; } catch { return false; } }

const cache = new Map<string, Promise<RawPart[]>>();
/** Downloads public/models/<name>.glb with its parts list. Repeated calls return the same parts, so switching back is instant. */
export function loadParts(name: string, onPct: (p: number) => void = () => undefined, size = 7.2e6): Promise<RawPart[]> {
  let c = cache.get(name); if (!c) { c = fetchParts(name, onPct, size); cache.set(name, c); c.catch(() => cache.delete(name)); } return c;
}

async function fetchParts(name: string, onPct: (p: number) => void, size: number): Promise<RawPart[]> {
  let nodes: PartNode[], buf: ArrayBuffer;
  if (import.meta.env.MODE === 'single') {
    const e = await (await import('./embedded')).embedded(name); nodes = e.parts; buf = await bytes(e.glb, onPct, 1);
  } else {
    const ok = await canDecode(), base = `models/${name}`;
    const [n, b] = await Promise.all([fetch(base + '.parts.json').then((r) => { if (!r.ok) throw new Error(`Parts list missing (${r.status})`); return r.json() as Promise<PartNode[]>; }), binary(base + (ok ? '.glb' : '.plain.glb'), onPct, ok ? size : size * 2.1)]);
    nodes = n; buf = b;
  }
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(buf, ''); gltf.scene.updateMatrixWorld(true);
  const byName = new Map(nodes.map((n) => [n.n, n])), out: RawPart[] = [], shared = new Map<string, THREE.BufferGeometry>(), inv = new THREE.Matrix4(), M = new THREE.Matrix4();
  gltf.scene.traverse((o) => {
    const node = byName.get(o.userData.name as string); if (!node) return;
    const prims: RawPart['prims'] = []; inv.makeTranslation(-node.p[0], -node.p[1], -node.p[2]);
    o.traverse((c) => {
      if (!(c instanceof THREE.Mesh)) return;
      // Two parts can share one shape and still stand in different places, so the place is part of the key.
      M.multiplyMatrices(inv, c.matrixWorld); const src = c.geometry as THREE.BufferGeometry, key = src.uuid + M.elements.map((x) => x.toFixed(5)).join(); let geo = shared.get(key);
      if (!geo) {
        // Undo quantisation so that every part is in metres around its own pivot.
        geo = new THREE.BufferGeometry(); const p = src.getAttribute('position'), a = new Float32Array(p.count * 3), v = new THREE.Vector3();
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); a[i * 3] = v.x; a[i * 3 + 1] = v.y; a[i * 3 + 2] = v.z; }
        geo.setAttribute('position', new THREE.BufferAttribute(a, 3)); geo.setAttribute('normal', src.getAttribute('normal')); geo.setIndex(src.getIndex()!.clone()); // its own copy: the click test sorts this list in place, and the file shares lists between parts
        // Baked ambient occlusion, softened so that the engine bay stays readable.
        const col = src.getAttribute('color'), ao = new Uint8Array(p.count * 3).fill(255); if (col) for (let i = 0; i < p.count; i++) ao.fill(255 * (0.3 + 0.7 * Math.pow(col.getX(i), 0.8)), i * 3, i * 3 + 3); geo.setAttribute('color', new THREE.BufferAttribute(ao, 3, true));
        const uv = src.getAttribute('uv'); if (uv) geo.setAttribute('uv', uv);
        geo.computeBoundingSphere(); geo.computeBoundingBox(); shared.set(key, geo);
      }
      prims.push({ geo, mat: ((c.material as THREE.Material).name || 'steel').replace(/\.\d+$/, '') });
    });
    if (prims.length) out.push({ node, prims });
  });
  onPct(1); return out;
}
