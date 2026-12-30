import * as THREE from 'three';
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from 'three-mesh-bvh';
import { BY_ID } from '../data/components';
import { FLOWS, type Run } from '../data/flows';
import { EXPLODE, RIG } from '../data/trucks';
import type { State } from '../store';
import type { PartNode, SystemId } from '../types';
import { MaterialLibrary, type Look } from './materials';
import { clusterTexture, drawCluster, eldTexture } from './cluster';
import { doorDecal, logoDecal } from './decal';
import type { RawPart } from './loadModel';

THREE.Mesh.prototype.raycast = acceleratedRaycast;
Object.assign(THREE.BufferGeometry.prototype, { computeBoundsTree, disposeBoundsTree });

type Vis = 'solid' | 'ghost' | 'hidden';
export interface Part { key: string; id: string; inst: string; node: PartNode; sys: SystemId; obj: THREE.Group; rest: THREE.Vector3; meshes: { mesh: THREE.Mesh; mat: string }[]; vis: Vis; look: Look; off: THREE.Vector3; center: THREE.Vector3; radius: number; far: boolean; glass: boolean }

const TAU = Math.PI * 2;
/** Outer skin kept as a faint outline when a system is shown on its own. */
const SHELL = new Set(['cab-shell', 'roof-fairing', 'hood', 'door', 'frame-rail', 'steer-tire', 'drive-tire', 'fuel-tank', 'bumper', 'side-extender', 'engine-block', 'cylinder-head', 'valve-cover', 'transmission', 'aftertreatment', 'axle-housing', 'trailer-box', 'trailer-door', 'trailer-axle', 'trailer-tire', 'slider']);
/** Long parts behind a panel read best from straight beside the truck, with the panel see-through. */
const SIDE_ON: Record<string, [number, number]> = { 'fuel-tank': [0.35, 0.32], 'air-tank': [-0.25, 0.4], battery: [0.15, 0.55], 'aftertreatment': [0.3, 0.3] };
/** Parts spread over the whole trailer are shown from the end where people look for them. */
const LOOK: Record<string, [[number, number, number], [number, number, number]]> = { 'trailer-light': [[-16.2, 2.3, -3.4], [-11, 2.0, 0]], 'trailer-tape': [[-17.2, 2.4, -5.4], [-9.6, 1.6, 0]], 'trailer-axle': [[-3.5, 0.36, -0.5], [-7.4, 0.66, 0.02]] };
const SKIN = new Set(['cab-shell', 'roof-fairing', 'windshield', 'door', 'mirror', 'side-extender', 'side-skirt', 'sun-visor', 'sleeper-window', 'wiper', 'hood', 'fender', 'grille', 'headlight', 'hood-mirror', 'bumper', 'fog-light', 'marker-light', 'hood-latch', 'step', 'reflective-tape', 'radar-sensor', 'trailer-box', 'trailer-door', 'trailer-floor', 'trailer-skirt', 'trailer-tape', 'trailer-light', 'trailer-nose']);
const CASES = new Set(['engine-block', 'cylinder-head', 'valve-cover', 'oil-pan', 'transmission', 'aftertreatment', 'axle-housing', 'differential', 'air-filter-housing', 'wheel-hub', 'brake-drum', 'trailer-hub', 'trailer-drum', 'trailer-wheel']);
const FIRE = [1, 5, 3, 6, 2, 4];
export const CAB_HEAD = new THREE.Vector3(-1.78, 2.4, -0.3);

const ease = (a: number, b: number, dt: number, k = 7) => (Math.abs(b - a) < 1e-4 ? b : a + (b - a) * (1 - Math.exp(-k * dt)));

export class TruckModel {
  readonly root = new THREE.Group(); readonly parts: Part[] = []; readonly byId = new Map<string, Part[]>(); readonly mats = new MaterialLibrary();
  private hood = new THREE.Group(); private doorL = new THREE.Group(); private doorR = new THREE.Group(); private cluster = clusterTexture(); private gas: THREE.Mesh[] = [];
  private hoodA = 0; private doorA = 0; private exp = 0; private dim = 0; private ghostO = 0; private crank = 0; private spinA = 0; private occluders = new Set<string>(); private ray = new THREE.Raycaster();
  /** Bounds trees are built after the first frame so that the truck appears sooner. */
  private queue: THREE.BufferGeometry[] = [];
  moving = true;

  constructor(common: RawPart[], private own: RawPart[]) {
    const raw = [...common, ...own];
    this.mats.clusterTex = this.cluster.texture; this.mats.eldTex = eldTexture(); this.drawDash([], undefined, undefined);
    const h = RIG.hood, d = RIG.doors; this.hood.position.set(...h.pivot); this.doorL.position.set(d.pivotX, 0, -d.pivotZ); this.doorR.position.set(d.pivotX, 0, d.pivotZ); this.root.add(this.hood, this.doorL, this.doorR);
    const seen = new Set<THREE.BufferGeometry>();
    for (const { node, prims } of raw) {
      const c = BY_ID[node.id]; if (!c) { console.warn('No data for part', node.id); continue; }
      const obj = new THREE.Group(), parent = node.grp === 'hood' ? this.hood : node.grp === 'doorL' ? this.doorL : node.grp === 'doorR' ? this.doorR : this.root, rest = new THREE.Vector3(...node.p).sub(parent.position); obj.name = node.n; obj.position.copy(rest); parent.add(obj);
      const box = new THREE.Box3(), meshes = prims.map(({ geo, mat }) => { const mesh = new THREE.Mesh(geo, this.mats.get(mat, 'base')); mesh.userData.key = node.n; obj.add(mesh); box.union(geo.boundingBox!); if (!seen.has(geo)) { seen.add(geo); if (!(geo as unknown as { boundsTree?: unknown }).boundsTree) this.queue.push(geo); } return { mesh, mat }; });
      const center = box.getCenter(new THREE.Vector3()).add(new THREE.Vector3(...node.p)), radius = box.getSize(new THREE.Vector3()).length() / 2, glass = prims.every((p) => p.mat === 'glass');
      for (const { mesh, mat } of meshes) { mesh.castShadow = radius > 0.3 && !this.mats.isTransparent(mat) && !node.int; mesh.receiveShadow = !this.mats.isTransparent(mat); if (this.mats.isTransparent(mat)) mesh.renderOrder = 2; }
      const part: Part = { key: node.n, id: node.id, inst: node.inst, node, sys: c.sys, obj, rest, meshes, vis: 'solid', look: 'base', off: new THREE.Vector3(), center, radius, far: false, glass };
      this.parts.push(part); (this.byId.get(node.id) ?? this.byId.set(node.id, []).get(node.id)!).push(part);
    }
    this.addDecals();
    const g = new THREE.CylinderGeometry(0.0675, 0.0675, 1, 28); g.translate(0, -0.5, 0);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#3aa0ff', transparent: true, opacity: 0.55, depthWrite: false })); m.position.set(0.3 - 0.165 * i, 1.377, 0); m.visible = false; m.renderOrder = 5; this.gas.push(m); this.root.add(m); }
  }

  /** Give graphics memory back when another truck is picked. The shared parts stay loaded. */
  dispose() { this.mats.dispose(); for (const { mesh } of this.decals) { mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); } for (const m of this.gas) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } for (const r of this.own) for (const p of r.prims) p.geo.dispose(); }

  /** Company lettering on the doors and the sleeper. It belongs to those parts: it moves, hides and turns to glass with them. */
  private decals: { mesh: THREE.Mesh; part: Part }[] = [];
  private addDecals() {
    const add = (id: string, inst: string, side: 1 | -1, w: number, h: number, at: [number, number, number], tex: THREE.Texture, tilt = 0) => {
      const part = this.parts.find((p) => p.id === id && p.inst === inst); if (!part) return; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.42, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      m.position.set(at[0] - part.node.p[0], at[1] - part.node.p[1], at[2] * side - part.node.p[2]); m.rotation.set(-tilt * side, side > 0 ? 0 : Math.PI, 0, 'XYZ'); m.receiveShadow = true; m.renderOrder = 1; m.raycast = () => undefined; part.obj.add(m); this.decals.push({ mesh: m, part });
    };
    const door = doorDecal(), side = logoDecal(); for (const [i, s] of [['R', 1], ['L', -1]] as const) { add('door', i, s, 0.62, 0.36, [-1.34, 1.585, 1.1325], door); add('cab-shell', '', s, 0.98, 0.374, [-2.72, 2.69, 1.1085], side, 0.05); add('trailer-box', '', s, 4.4, 1.68, [-1.6, 2.72, 1.3015], side); }
  }

  /** Build a few bounds trees; returns true while there is work left. */
  prepare(ms = 8) { const t = performance.now(); while (this.queue.length && performance.now() - t < ms) { const g = this.queue.pop()!; (g as unknown as { computeBoundsTree(): void }).computeBoundsTree(); } return this.queue.length > 0; }

  drawDash(lamps: State['lamps'], gauges?: State['gauges'], msg?: string) { drawCluster(this.cluster.g, gauges ?? { air1: 118, air2: 116, temp: 185, oil: 32, fuel: 0.7, def: 0.65, rpm: 650, mph: 0, volt: 13.9 }, lamps, msg); this.cluster.texture.needsUpdate = true; }

  private hiwSet: { id: string; solid: Set<string>; internal: Set<string> } | null = null;
  private resolve(p: Part, s: State): [Vis, Look] {
    const sel = s.sel, isSel = sel ? sel.id === p.id && (!sel.inst || sel.inst === p.inst) : false, isMark = s.mark?.id === p.id, internal = !!p.node.int;
    if (s.gone.length && !isMark && !s.hiw && s.gone.some((g) => g.id === p.id && (!g.inst || g.inst === p.inst))) return ['hidden', 'base'];
    if (s.hiw && this.hiwSet) {
      const f = FLOWS.find((x) => x.id === s.hiw!.id)!, st = s.hiw.step === null ? null : f.steps[s.hiw.step];
      if (this.hiwSet.solid.has(p.id) || this.hiwSet.internal.has(p.id)) {
        if (f.id === 'driveline' && ['drive-tire', 'tire-tread', 'wheel-rim'].includes(p.id) && !p.inst.startsWith('R')) return ['ghost', 'base'];
        if (f.id === 'suspension' && p.center.x > -2) return ['hidden', 'base']; // this one is about the rear
        if (f.id === 'steering' && ['tire-tread', 'wheel-rim'].includes(p.id) && !p.inst.startsWith('steer')) return ['hidden', 'base'];
        if (f.id === 'driveline' && ['engine-block', 'transmission', 'axle-housing', 'differential'].includes(p.id)) return ['ghost', 'base'];
        return [internal || this.hiwSet.solid.has(p.id) ? 'solid' : 'ghost', st?.hi.includes(p.id) ? 'hi' : 'base'];
      }
      return [SHELL.has(p.id) && !(f.id !== 'driveline' && f.id !== 'brakes' && p.id === 'drive-tire') ? 'ghost' : 'hidden', 'base'];
    }
    if (s.explodeScope && s.explodeScope !== 'all') {
      if (!this.inScope(p, s.explodeScope)) return ['hidden', 'base'];
      return ['solid', isSel ? 'hi' : sel ? 'dim' : 'base'];
    }
    if (s.glow.length && !sel) return s.glow.includes(p.id) ? ['solid', 'hi'] : [p.node.asm === 'tr-susp' ? 'solid' : SHELL.has(p.id) ? 'ghost' : 'hidden', 'base']; // the trailer's axles stay visible, or its small parts would float
    if (isMark) return ['solid', s.mark!.look];
    if (s.isolate === 'part' && sel) return isSel ? ['solid', 'base'] : ['hidden', 'base'];
    if (s.isolate === 'system' && s.isolateSys) return p.sys === s.isolateSys ? ['solid', isSel ? 'hi' : sel ? 'dim' : 'base'] : [SHELL.has(p.id) ? 'ghost' : 'hidden', 'base'];
    if (isSel) return ['solid', 'hi'];
    if (this.occluders.has(p.key)) return ['ghost', 'base'];
    if (s.hideBody && (SKIN.has(p.id) || p.node.grp === 'hood')) return ['hidden', 'base'];
    if (s.xray) { if (SKIN.has(p.id) || p.node.grp === 'hood' || CASES.has(p.id)) return ['ghost', 'base']; if (sel && BY_ID[sel.id].sys !== p.sys) return [internal ? 'hidden' : 'ghost', 'base']; return ['solid', sel ? 'dim' : 'base']; }
    if (s.clearCab && ['cab-shell', 'roof-fairing', 'door', 'windshield', 'sun-visor', 'sleeper-window', 'wiper', 'side-extender', 'mirror'].includes(p.id)) return ['ghost', 'base'];
    if (internal) return ['hidden', 'base'];
    return ['solid', sel || s.mark ? 'dim' : 'base'];
  }

  setOccluders(keys: Iterable<string>) { this.occluders = new Set(keys); }

  /** Re-evaluate what every part should look like. Cheap: only changed parts are touched. */
  apply(s: State) {
    this.hiwSet = s.hiw ? (() => { const f = FLOWS.find((x) => x.id === s.hiw!.id)!; return { id: f.id, solid: new Set(f.solid), internal: new Set(f.internal ?? []) }; })() : null;
    const inspect = s.hiw || s.sel || s.isolate || s.explodeScope || s.xray || s.hideBody || s.hood || s.mark || s.glow.length > 0; // nothing may be missing while the learner looks closely
    // A blown drive tire has lost its tread and taken the mud flap with it.
    const torn = s.effects.find((e) => e.type === 'flat' && e.part === 'drive-tire');
    for (const p of this.parts) {
      if (inspect) p.far = false;
      let [vis, look] = this.resolve(p, s); if (torn && ((p.id === 'tire-tread' && p.inst === torn.inst) || (p.id === 'mud-flap' && p.inst === 'L'))) vis = 'hidden';
      if (vis !== p.vis || look !== p.look) { p.vis = vis; p.look = look; for (const m of p.meshes) m.mesh.material = vis === 'ghost' ? this.mats.ghost : this.mats.get(m.mat, look); }
      const glassGhost = vis === 'ghost'; for (const m of p.meshes) m.mesh.visible = !(glassGhost && this.mats.isTransparent(m.mat));
      p.obj.visible = vis !== 'hidden' && !p.far;
    }
    for (const d of this.decals) d.mesh.visible = d.part.vis === 'solid';
    const flat = s.effects.find((e) => e.type === 'flat'), drive = flat?.part === 'drive-tire';
    for (const id of ['steer-tire', 'drive-tire', 'tire-tread', 'tire-sidewall']) for (const p of this.byId.get(id) ?? []) { const f = !!flat && (drive ? p.inst === flat.inst : p.node.p[0] === 0 && p.node.p[2] < 0); p.obj.scale.set(f ? 1.035 : 1, f ? 0.93 : 1, f ? 1.12 : 1); p.obj.position.y = p.rest.y + p.off.y - (f ? 0.034 : 0); }
    this.moving = true;
  }

  /** Level of detail: parts smaller than ~2 px, and small engine-bay parts under a closed hood, are not drawn. */
  cull(cam: THREE.PerspectiveCamera, h: number, s: State) {
    const k = h / (2 * Math.tan((cam.fov * Math.PI) / 360)), closed = this.hoodA > -2 && !s.xray && !s.hideBody && !s.hiw && !s.isolate && !s.explodeScope && !s.sel && !s.glow.length; let n = 0;
    for (const p of this.parts) { const d = Math.max(0.05, cam.position.distanceTo(p.center) - p.radius), px = (p.radius * 2 * k) / d; p.far = px < 2.4 || (closed && (p.node.grp === 'engine' || p.node.asm === 'cabin') && p.radius < 0.35 && d > 3.2); p.obj.visible = p.vis !== 'hidden' && !p.far; n += +p.obj.visible; }
    return n;
  }

  private setSpin(id: string, axis: 'x' | 'z', a: number, about?: THREE.Vector3) {
    for (const p of this.byId.get(id) ?? []) { if (about) { const v = p.rest.clone().sub(about).applyAxisAngle(new THREE.Vector3(+(axis === 'x'), 0, +(axis === 'z')), a).add(about); p.obj.position.copy(v).add(p.off); } p.obj.rotation[axis] = a; }
  }

  /** Advance every animation. Returns true while something still moves. */
  update(dt: number, s: State): boolean {
    let busy = false; const go = (a: number, b: number, k?: number) => { const v = ease(a, b, dt, k); if (Math.abs(v - b) > 1e-4) busy = true; return v; };
    this.hoodA = go(this.hoodA, s.hood ? RIG.hood.open : 0, 3.4); this.hood.rotation.z = (this.hoodA * Math.PI) / 180;
    this.doorA = go(this.doorA, s.doors ? RIG.doors.open : 0, 4); this.doorR.rotation.y = (this.doorA * Math.PI) / 180; this.doorL.rotation.y = -this.doorR.rotation.y;
    this.aimStruts();
    this.exp = go(this.exp, s.explodeScope ? s.explode : 0, 8);
    this.dim = go(this.dim, s.sel || s.mark ? 0.5 : 0, 9); this.mats.looks.dim.uDim.value = this.dim; this.ghostO = go(this.ghostO, 1, 6); this.mats.ghostOpacity.value = this.ghostO;
    for (const p of this.parts) {
      let x = 0, y = 0, z = 0; const e = (s.explodeScope && this.offsetFor(p, s.explodeScope)) || p.node.ex;
      if (s.explodeScope) { x = e[0] * this.exp; y = e[1] * this.exp; z = e[2] * this.exp; }
      if (p.node.grp.startsWith('wheel') && s.removed[p.node.grp]) z += (p.node.grp.endsWith('i') ? 0.85 : p.node.grp.endsWith('o') ? 1.75 : 1.0) * (p.node.grp[6] === 'L' ? -1 : 1);
      if (Math.abs(p.off.x - x) + Math.abs(p.off.y - y) + Math.abs(p.off.z - z) > 1e-4) { p.off.set(go(p.off.x, x, 6), go(p.off.y, y, 6), go(p.off.z, z, 6)); p.obj.position.copy(p.rest).add(p.off); }
    }
    const run = s.hiw ? FLOWS.find((f) => f.id === s.hiw!.id)!.run ?? [] : [], sp = s.hiw?.playing ? s.hiw.speed : 0; this.motion(run, dt * sp, s.hiw?.step ?? null); this.runEngine(run.includes('engine'), dt * sp, s);
    if (run.length && sp) busy = true; this.spinA = (this.spinA + dt * sp * 5) % TAU;
    if (run.includes('fan')) this.setSpin('cooling-fan', 'x', this.spinA); if (run.includes('turbo')) this.setSpin('turbo-rotor', 'x', this.spinA * 3);
    if (run.includes('wheels')) for (const id of ['drive-tire', 'tire-tread', 'wheel-rim', 'tire-sidewall']) for (const p of this.byId.get(id) ?? []) if (/^[LR][23]/.test(p.inst)) p.obj.rotation.z = -this.spinA * 0.4;
    this.moving = busy; return busy;
  }

  private posed = new Set<Part>(); private mt = 0; private lastRun = '';
  /** Turn or shift a part for a demonstration. `a` radians about `axis` through `about`, then moved by `d`. Undone when the demonstration ends. */
  private pose3(p: Part, about: THREE.Vector3 | null, axis: THREE.Vector3 | null, a: number, d?: THREE.Vector3) {
    this.posed.add(p); const q = p.obj.quaternion; if (about && axis) { q.setFromAxisAngle(axis, a); p.obj.position.copy(p.rest).sub(about).applyQuaternion(q).add(about).add(p.off); } else p.obj.position.copy(p.rest).add(p.off); if (d) p.obj.position.add(d);
  }
  private each(ids: string[], ok: (inst: string) => boolean, f: (p: Part) => void) { for (const id of ids) for (const p of this.byId.get(id) ?? []) if (ok(p.inst)) f(p); }
  private motion(run: Run[], dt: number, step: number | null) {
    const kind = run.find((r) => r === 'steer' || r === 'ride' || r === 'couple' || r === 'rock') ?? '', X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z); void X;
    if (kind !== this.lastRun) { for (const p of this.posed) { p.obj.quaternion.identity(); p.obj.scale.setScalar(1); p.obj.position.copy(p.rest).add(p.off); } this.posed.clear(); this.lastRun = kind; this.mt = 0; } if (!kind) return; this.mt += dt; const t = this.mt;
    if (kind === 'steer') {
      const a = 0.4 * Math.sin(t * 0.9);
      for (const [S, s] of [['R', 1], ['L', -1]] as const) { const k = V(0, 0, 0.82 * s); this.each(['steer-tire', 'steering-knuckle'], (i) => i === S, (p) => this.pose3(p, k, Y, a)); this.each(['tire-tread', 'tire-sidewall', 'wheel-rim', 'lug-nut', 'wheel-stud', 'valve-stem', 'wheel-hub', 'wheel-bearing', 'wheel-seal', 'brake-rotor', 'brake-caliper', 'brake-pad', 'brake-chamber', 'abs-sensor'], (i) => i === 'steer' + S, (p) => this.pose3(p, k, Y, a)); }
      const arm = V(0.16, 0, 0.148), go = arm.clone().applyAxisAngle(Y, a).sub(arm), tie = V(-0.215, 0, 0.05), gt = tie.clone().applyAxisAngle(Y, a).sub(tie);
      this.each(['pitman-arm'], () => true, (p) => this.pose3(p, V(0.6, 0.86, 0), Z, Math.asin(go.x / 0.17))); this.each(['drag-link'], () => true, (p) => this.pose3(p, V(0.6, 0.69, -0.7), Y, Math.asin(go.z / 0.44), V(go.x, 0, 0))); this.each(['tie-rod'], () => true, (p) => this.pose3(p, null, null, 0, gt));
      this.each(['steering-wheel'], () => true, (p) => this.pose3(p, V(-1.115, 1.865, p.center.z), V(-0.62, 0.78, 0).normalize(), -a * 6));
    } else if (kind === 'ride') {
      for (const [n, x, ph] of [['2', -5.25, 0], ['3', -6.57, 1.3]] as const) {
        const h = 0.034 * Math.sin(t * 2.1 - ph), mine = (i: string) => i.replace(/[LRoi]/g, '') === n, up = V(0, h, 0);
        this.each(['drive-tire', 'tire-tread', 'tire-sidewall', 'wheel-rim', 'lug-nut', 'wheel-stud', 'valve-stem', 'wheel-hub', 'wheel-bearing', 'wheel-seal', 'axle-shaft', 'brake-drum', 'brake-shoe', 'brake-spider', 's-cam', 'slack-adjuster', 'brake-chamber', 'spring-brake', 'abs-sensor', 'axle-housing', 'differential', 'diff-gears'], mine, (p) => this.pose3(p, null, null, 0, up));
        this.each(['trailing-arm'], mine, (p) => this.pose3(p, V(x + 0.56, 0.545, 0), Z, -Math.asin(h / 0.56)));
        this.each(['air-spring'], mine, (p) => { const k = 1 - (h * 1.8) / 0.25; this.pose3(p, null, null, 0, V(0, 0.722 * (1 - k), 0)); p.obj.scale.y = k; });
      }
    } else if (kind === 'rock') {
      for (const [n, s] of [['1', 1], ['2', -1]] as const) {
        const h = 0.022 * Math.sin(t * 1.9) * s, mine = (i: string) => i.replace(/[LRoi]/g, '') === n, up = V(0, h, 0), fx = -6.82 + 0.62, rx = -8.065 - 0.62;
        this.each(['trailer-axle', 'trailer-tire', 'trailer-wheel', 'trailer-lug-nut', 'trailer-hub', 'trailer-bearing', 'trailer-seal', 'trailer-drum', 'trailer-shoe', 'trailer-cam', 'trailer-slack', 'trailer-chamber', 'trailer-u-bolt'], mine, (p) => this.pose3(p, null, null, 0, up));
        this.each(['trailer-spring'], mine, (p) => (s > 0 ? this.pose3(p, V(fx, 0.68, 0), Z, -Math.asin(h / 0.62)) : this.pose3(p, V(rx, 0.68, 0), Z, Math.asin(h / 0.62))));
        this.each(['radius-rod'], mine, (p) => this.pose3(p, V(s > 0 ? fx : -7.4425, 0.55, 0), Z, -Math.asin(h / 0.52)));
      }
      this.each(['equalizer'], () => true, (p) => this.pose3(p, p.rest.clone(), Z, Math.asin((0.044 * Math.sin(t * 1.9)) / 0.19)));
    } else {
      // Coupling: the pin slides in from behind, the jaws close, the handle goes back in. Each step repeats its own part.
      const T = 7, u = step === null ? (t % T) / T : step === 0 ? ((t % 3.2) / 3.2) * 0.46 : step === 1 ? 0.46 + Math.min(1, (t % 2.8) / 1.6) * 0.2 : 1, ez = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); }, pin = -1.25 * (1 - ez(u / 0.44)), shut = ez((u - 0.46) / 0.12), tug = step === 3 ? 0.006 * Math.sin(t * 5) : 0;
      this.each(['kingpin'], () => true, (p) => this.pose3(p, null, null, 0, V(pin + tug, 0, 0))); this.each(['locking-jaw'], () => true, (p) => { this.pose3(p, null, null, 0); p.obj.scale.z = 1.5 - 0.5 * shut; }); this.each(['release-handle'], () => true, (p) => this.pose3(p, null, null, 0, V(0, 0, -0.13 * (1 - shut))));
    }
  }

  private stepHold = 0;
  private runEngine(on: boolean, dt: number, s: State) {
    if (!on) { if (this.crank !== 0) { this.crank = 0; this.pose(0); } for (const g of this.gas) g.visible = false; return; }
    const step = s.hiw?.step; // Steps 0-3 hold cylinder 1 inside one stroke, slowly repeating it.
    if (step !== null && step !== undefined && step < 4) { this.stepHold = (this.stepHold + dt * 0.45) % 1.35; const start = [360, 540, 0, 180][step]; this.crank = start + 180 * Math.min(1, this.stepHold); }
    else this.crank = (this.crank + dt * 150) % 720;
    this.pose(this.crank);
  }
  private pose(deg: number) {
    const r = 0.0815, L = 0.262, PH = [0, 240, 120, 120, 240, 0]; for (const p of this.byId.get('crankshaft') ?? []) p.obj.rotation.x = (deg * Math.PI) / 180;
    for (const p of this.byId.get('flywheel') ?? []) if (p.vis !== 'hidden') { p.obj.rotation.x = (deg * Math.PI) / 180; const y = 0.95; p.obj.position.set(p.off.x, y - y * Math.cos(p.obj.rotation.x), -y * Math.sin(p.obj.rotation.x)); }
    for (const p of this.byId.get('camshaft') ?? []) p.obj.rotation.x = (deg * Math.PI) / 360;
    for (let i = 0; i < 6; i++) {
      const a = ((PH[i] + deg) * Math.PI) / 180, y = 0.95 + r * Math.cos(a) + Math.sqrt(L * L - (r * Math.sin(a)) ** 2), k = String(i + 1), cyc = (((deg - 120 * FIRE.indexOf(i + 1)) % 720) + 720) % 720;
      const pi = this.byId.get('piston')!.find((p) => p.inst === k)!, ro = this.byId.get('connecting-rod')!.find((p) => p.inst === k)!; pi.obj.position.set(pi.rest.x, y, 0).add(pi.off); ro.obj.position.set(ro.rest.x, y, 0).add(ro.off); ro.obj.rotation.x = -Math.asin((r * Math.sin(a)) / L);
      const lift = (from: number) => (cyc > from && cyc < from + 180 ? Math.sin(((cyc - from) / 180) * Math.PI) * 0.011 : 0);
      for (const p of this.byId.get('valve')!) if (p.inst[0] === k) p.obj.position.y = p.rest.y + p.off.y - lift(p.inst[1] === 'e' ? 180 : 360);
      const g = this.gas[i], top = y + 0.069, m = g.material as THREE.MeshBasicMaterial; g.visible = deg !== 0; g.scale.y = Math.max(0.003, 1.377 - top);
      const ph = Math.floor(cyc / 180); m.color.set(['#ff3b1f', '#ff9a3c', '#3aa0ff', '#ffd23a'][ph]); m.opacity = ph === 0 ? 0.85 - 0.45 * ((cyc % 180) / 180) : ph === 3 ? 0.3 + 0.5 * ((cyc % 180) / 180) : 0.5;
    }
  }

  private aimStruts() {
    const st = RIG.struts; this.hood.updateMatrix();
    for (const S of ['R', 'L'] as const) {
      const f = S === 'R' ? 1 : -1, A = new THREE.Vector3(st.a[0], st.a[1], st.a[2] * f), B = new THREE.Vector3(st.b[0], st.b[1], st.b[2] * f).sub(this.hood.position).applyMatrix4(this.hood.matrix), d = B.clone().sub(A).normalize(), X = new THREE.Vector3(1, 0, 0);
      for (const p of this.byId.get('hood-strut') ?? []) { if (p.inst === S + 'a') { p.obj.position.copy(A).add(p.off); p.obj.quaternion.setFromUnitVectors(X, d); } if (p.inst === S + 'b') { p.obj.position.copy(B).add(p.off); p.obj.quaternion.setFromUnitVectors(X, d.clone().negate()); } }
    }
  }

  solidMeshes(filter?: (p: Part) => boolean) { const out: THREE.Mesh[] = []; for (const p of this.parts) if (p.vis === 'solid' && p.obj.visible && (!filter || filter(p))) for (const m of p.meshes) if (m.mesh.visible) out.push(m.mesh); return out; }
  partOf(o: THREE.Object3D) { return this.parts.find((p) => p.key === o.userData.key); }

  pick(ndc: THREE.Vector2, cam: THREE.Camera, inside: boolean): Part | null {
    if (this.queue.length) this.prepare(400);
    this.ray.setFromCamera(ndc, cam); this.ray.near = 0; this.ray.far = 60; (this.ray as unknown as { firstHitOnly: boolean }).firstHitOnly = true;
    const h = this.ray.intersectObjects(this.solidMeshes((p) => !(inside && p.glass)), false)[0]; return h ? this.partOf(h.object) ?? null : null;
  }

  private inScope(p: Part, scope: string) { const e = EXPLODE.find((x) => x.id === scope)!; return e.asm.includes(p.node.asm) && (!e.only || e.only.test(p.inst)) && (!e.x || (p.center.x > e.x[0] && p.center.x < e.x[1])); }
  private offsetFor(p: Part, scope: string) { const o = EXPLODE.find((x) => x.id === scope)?.spread?.[p.id]; return o && p.node.grp.endsWith('i') ? ([o[0], o[1], o[2] + 0.8] as [number, number, number]) : o; }
  /** Bounds of an exploded view at 100%, so the camera can frame it before the parts have moved. */
  explodedBox(scope: string) {
    const b = new THREE.Box3(), q = new THREE.Box3(), v = new THREE.Vector3(); this.root.updateMatrixWorld(true);
    for (const p of this.parts) { if (scope !== 'all' && !this.inScope(p, scope)) continue; q.setFromObject(p.obj).translate(v.set(...((this.offsetFor(p, scope) ?? p.node.ex) as [number, number, number])).sub(p.off)); b.union(q); }
    return b;
  }

  worldBox(ps: Part[]) { const b = new THREE.Box3(); this.root.updateMatrixWorld(true); for (const p of ps) b.expandByObject(p.obj); return b; }

  /** Choose a camera position from which the part can be seen, and list the parts that would still block it. */
  bestView(ps: Part[], cam: THREE.PerspectiveCamera, s: State): { pos: THREE.Vector3; target: THREE.Vector3; block: string[] } {
    this.prepare(400); const box = this.worldBox(ps), c = box.getCenter(new THREE.Vector3()), r = Math.max(0.035, box.getSize(new THREE.Vector3()).length() / 2);
    const look = LOOK[ps[0].id]; if (look) return { pos: new THREE.Vector3(...look[0]), target: new THREE.Vector3(...look[1]), block: [] };
    if (ps[0].id === 'radar-sensor') return { pos: c.clone().add(new THREE.Vector3(1.75, 0.45, -0.95)), target: c, block: [] }; // it needs the bumper around it to make sense
    if (ps[0].node.asm === 'cabin' && ps[0].id !== 'apu' && CAB_HEAD.distanceTo(c) > r) { // from the driver’s eyes, unless the part is around them, like the seat
      const dir = CAB_HEAD.clone().sub(c), L = dir.length(), d = Math.min(L, Math.max(0.42, r * 3.2)); return { pos: c.clone().addScaledVector(dir.normalize(), d), target: c, block: L < 0.6 ? [] : this.blockers(c.clone().addScaledVector(dir, d), ps, () => true).keys };
    }
    const dist = Math.min(16, Math.max(0.42, (r / Math.sin((cam.fov * Math.PI) / 360)) * 1.55)), now = cam.position.clone().sub(c).normalize(), opens = s.hood || this.hoodOpensFor(ps[0]);
    const skip = (p: Part) => !(s.hideBody && SKIN.has(p.id)), z0 = this.hood.rotation.z; this.hood.rotation.z = opens ? (RIG.hood.open * Math.PI) / 180 : 0; this.root.updateMatrixWorld(true); let best = { score: -1e9, pos: c.clone(), keys: [] as string[] };
    const els = c.y < 0.95 && ps[0].node.grp !== 'body' ? [-0.35, 0.18, 0.55] : [0.2, 0.55, 1.0], side = Math.abs(c.z) > 0.08 ? Math.sign(c.z) : 0;
    const want = SIDE_ON[ps[0].id]; if (want && side) { const pos = c.clone().addScaledVector(new THREE.Vector3(want[0], want[1], side).normalize(), dist); best = { score: 0, pos, keys: this.blockers(pos, ps, skip).keys }; }
    else for (const el of els) for (let i = 0; i < 12; i++) {
      const az = (i / 12) * TAU + 0.12, d = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)), pos = c.clone().addScaledVector(d, dist); if (pos.y < 0.12 && el > 0) pos.y = 0.12;
      const b = this.blockers(pos, ps, skip), score = b.seen * 3 + d.dot(now) * 0.45 + d.z * side * 0.7 - Math.abs(el - 0.42) * 0.5 - (el < 0 ? 0.5 : 0) + (ps[0].node.grp === 'engine' ? d.x * 0.25 : 0);
      if (score > best.score) best = { score, pos, keys: b.seen > 0.8 ? [] : b.keys };
    }
    this.hood.rotation.z = z0; this.root.updateMatrixWorld(true); return { pos: best.pos, target: c, block: best.keys };
  }
  hoodOpensFor(p: Part) { return p.node.grp === 'engine' || ['cooling', 'intake'].includes(p.node.asm) || p.id === 'vpdm' || p.id === 'washer-reservoir' || p.id === 'hood-strut' || p.id === 'hood-hinge'; }
  private blockers(from: THREE.Vector3, ps: Part[], use: (p: Part) => boolean) {
    const pts: THREE.Vector3[] = [], v = new THREE.Vector3(); for (const p of ps.slice(0, 3)) for (const { mesh } of p.meshes.slice(0, 4)) { const a = mesh.geometry.getAttribute('position'); for (let i = 0; i < 4; i++) pts.push(v.fromBufferAttribute(a, Math.floor(((i + 0.5) / 4) * a.count)).applyMatrix4(mesh.matrixWorld).clone()); }
    const S = pts.slice(0, 14), id = ps[0].id, meshes: THREE.Mesh[] = []; for (const p of this.parts) if (p.id !== id && !p.node.int && p.obj.visible && !p.glass && use(p)) for (const m of p.meshes) meshes.push(m.mesh);
    (this.ray as unknown as { firstHitOnly: boolean }).firstHitOnly = true; const keys = new Set<string>(); let seen = 0;
    for (const q of S) { const d = q.clone().sub(from), L = d.length(); this.ray.set(from, d.normalize()); this.ray.near = 0; this.ray.far = L - 0.012; const h = this.ray.intersectObjects(meshes, false); if (!h.length) seen++; for (const x of h) keys.add(x.object.userData.key as string); }
    return { seen: seen / Math.max(1, S.length), keys: [...keys] };
  }
}
