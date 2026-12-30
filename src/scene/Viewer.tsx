import { Component as ReactComponent, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as Orbit } from 'three-stdlib';
import * as THREE from 'three';
import { create } from 'zustand';
import { useApp, type Quality, type State } from '../store';
import { BY_ID } from '../data/components';
import { EXPLODE, START as CAM, viewsOf } from '../data/trucks';
import { GEN, GENERATIONS } from '../data/fleet';
import { FLOWS } from '../data/flows';
import { EffectLayer, FlowLayer } from './flow';
import { loadParts } from './loadModel';
import { CAB_HEAD, TruckModel, type Part } from './TruckModel';

interface Overlay { labels: { id: string; x: number; y: number; left: boolean }[]; moving: boolean; hover: { id: string; x: number; y: number } | null; fps: number; level: Exclude<Quality, 'auto'>; drawn: number }
export const useOverlay = create<Overlay>(() => ({ labels: [], moving: false, hover: null, fps: 0, level: 'medium', drawn: 0 }));
export const walkKeys = new Set<string>();

/** Width the open panel takes from the side of the canvas; 0 when it sits below the truck (portrait phones and tablets). Matches index.css. */
const sidePanel = () => { const w = window.innerWidth; return w > 1340 ? 372 : w > 1023 ? 326 : window.innerHeight > w ? 0 : w > 767 ? 326 : w * 0.52; };
/** First camera of what stands on the floor now. */
/** On an upright phone the long trailer is seen more from the end, or its ends would be cut off. */
const START = { get pos() { const r = useApp.getState().rig; return new THREE.Vector3(...(r === 'trailer' && window.innerWidth < window.innerHeight * 0.75 ? CAM.narrow : CAM[r]).pos); }, get target() { return new THREE.Vector3(...CAM[useApp.getState().rig].target); } };
/** Which vehicle the last picture showed. After a change the camera starts fresh instead of staying where it was. */
let shown: string | null = null;
const FOV = { orbit: 36, walk: 58, cabin: 68 };
type CamMode = keyof typeof FOV;
/** Changing quality rebuilds the canvas, so the camera is kept here and put back where the learner left it. */
let keep: { pos: THREE.Vector3; target: THREE.Vector3; fov: number; mode: CamMode; yaw: number; pitch: number } | null = null;

function Stage({ level }: { level: Exclude<Quality, 'auto'> }) {
  const lone = useApp((s) => (!!s.explodeScope && s.explodeScope !== 'all') || s.isolate === 'part'), trailer = useApp((s) => s.rig === 'trailer');
  const scene = useThree((s) => s.scene);
  const floor = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d')!; g.fillStyle = '#4b5158'; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1.5; for (let i = 0; i <= 32; i++) { const k = i * 32; g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 1024); g.moveTo(0, k); g.lineTo(1024, k); g.stroke(); }
    g.globalCompositeOperation = 'destination-in'; const f = g.createRadialGradient(512, 512, 130, 512, 512, 505); f.addColorStop(0, '#000'); f.addColorStop(0.55, 'rgba(0,0,0,.62)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, 1024, 1024); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }, []);
  useEffect(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d')!; g.fillStyle = '#17191d'; g.fillRect(0, 0, 512, 320); const r = g.createRadialGradient(262, 150, 20, 262, 160, 330); r.addColorStop(0, '#434a53'); r.addColorStop(0.5, '#2a2f35'); r.addColorStop(1, 'rgba(23,25,29,0)'); g.fillStyle = r; g.fillRect(0, 0, 512, 320); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; return () => { scene.background = null; t.dispose(); }; }, [scene]);
  const contact = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d')!; g.filter = 'blur(22px)'; g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(58, 66, 396, 124); g.fillRect(44, 78, 60, 100); const t = new THREE.CanvasTexture(c); return t; }, []);
  return (
    <>
      <Environment resolution={level === 'low' ? 64 : 256} frames={1}>
        <color attach="background" args={['#2a2e34']} />
        <Lightformer form="rect" intensity={3.6} position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[13, 5, 1]} />
        <Lightformer form="rect" intensity={1.7} position={[-3, 4.5, -12]} scale={[16, 3.2, 1]} />
        <Lightformer form="rect" intensity={1.7} position={[-3, 4.5, 12]} rotation-y={Math.PI} scale={[16, 3.2, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[13, 4, 0]} rotation-y={-Math.PI / 2} scale={[9, 2.6, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[-15, 5, 0]} rotation-y={Math.PI / 2} scale={[9, 4, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#8d9299" position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[20, 12, 1]} />
      </Environment>
      <directionalLight position={[5, 11, -6.5]} intensity={1.5} castShadow={level !== 'low'} shadow-mapSize={level === 'high' ? [3072, 3072] : [1536, 1536]} shadow-camera-left={-11} shadow-camera-right={8} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-near={2} shadow-camera-far={24} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5} />
      <directionalLight position={[-6, 6, 8]} intensity={0.55} />
      <hemisphereLight args={['#e6edf5', '#3a3f46', 0.35]} />
      <mesh rotation-x={-Math.PI / 2} position={[-3, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial map={floor} transparent depthWrite={false} roughness={0.86} metalness={0} envMapIntensity={0.25} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-3.05, 0.002, 0]} renderOrder={1} visible={!lone} scale={trailer ? [1.62, 1.08, 1] : 1}><planeGeometry args={[11.4, 4.3]} /><meshBasicMaterial map={contact} transparent opacity={0.72} depthWrite={false} /></mesh>
    </>
  );
}

/** Everything that has to run inside the render loop: camera, animation, labels, picking. */
function Rig({ model, level, setLevel }: { model: TruckModel; level: Exclude<Quality, 'auto'>; setLevel: (l: Exclude<Quality, 'auto'>) => void }) {
  const { camera, gl, size, invalidate, scene } = useThree(); const cam = camera as THREE.PerspectiveCamera; const orbit = useRef<Orbit>(null); const flow = useMemo(() => new FlowLayer(), []); const fx = useMemo(() => new EffectLayer(), []);
  const lamp = useMemo(() => { const l = new THREE.PointLight('#fff6ea', 0, 9, 1.4); return l; }, []);
  const R = useRef({ mode: 'orbit' as CamMode, tw: null as null | { p0: THREE.Spherical; p1: THREE.Spherical; t0: THREE.Vector3; t1: THREE.Vector3; f0: number; f1: number; k: number; T: number; done?: () => void }, yaw: 0, pitch: 0, rest: 0, dirty: true, slow: 0, frames: 0, clock: 0, up: 0, ox: 0, oy: 0 });

  const fly = (pos: THREE.Vector3, target: THREE.Vector3, mode: CamMode = 'orbit', T = 0.95, done?: () => void) => {
    const r = R.current, o = orbit.current!, t0 = r.mode === 'orbit' ? o.target.clone() : cam.position.clone().add(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(1.2)); if (cam.position.distanceTo(t0) < 0.01) t0.x += 0.05;
    const p0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(t0)), p1 = new THREE.Spherical().setFromVector3(pos.clone().sub(target)); let d = p1.theta - p0.theta; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; p1.theta = p0.theta + d;
    r.mode = mode; o.enabled = false; r.tw = { p0, p1, t0, t1: target.clone(), f0: cam.fov, f1: FOV[mode], k: 0, T: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.01 : T, done }; invalidate();
  };

  /** Look at a box from a given direction, close enough to fill the free part of the screen. */
  const frame = (b: THREE.Box3, dir: THREE.Vector3) => {
    const c = b.getCenter(new THREE.Vector3()), d = dir.clone().normalize(), right = new THREE.Vector3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(right), tv = Math.tan((FOV.orbit * Math.PI) / 360), panel = useApp.getState().rightOpen ? sidePanel() : 0, free = useApp.getState().rightOpen && !sidePanel() ? 0.44 : 1, th = (tv * Math.max(320, size.width - panel)) / size.height, v = new THREE.Vector3(); let k = 0.5;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c); const z = v.dot(d); k = Math.max(k, Math.abs(v.dot(right)) / (th * 0.88) + z, Math.abs(v.dot(up)) / (tv * 0.76 * free) + z); }
    k = Math.min(20, k * 0.93); c.y -= k * tv * 0.05; fly(c.clone().addScaledVector(d, k), c);
  };

  /** Preset cameras are made for a wide window. On a narrow one the camera steps back until the same picture fits. */
  const stepBack = (pos: THREE.Vector3, target: THREE.Vector3) => { const p = useApp.getState().rightOpen, side = p ? sidePanel() : 0, k = Math.max(1.28 / ((size.width - side) / size.height), p && !side ? 2 : 1), d = pos.clone().sub(target); return target.clone().addScaledVector(d, Math.min(Math.max(1, Math.min(2.5, k)), 25 / d.length())); };

  /** Frame everything an animation shows, seen from the side its author chose. */
  const whole = (f: (typeof FLOWS)[number]) => frame(model.worldBox(model.parts.filter((p) => p.vis === 'solid' && !p.node.grp.startsWith('hood'))), new THREE.Vector3(...f.view[0]).sub(new THREE.Vector3(...f.view[1])));

  const focus = (s: State, id: string, inst: string | null, first: boolean) => {
    let ps = (model.byId.get(id) ?? []).filter((p) => !inst || p.inst === inst); if (!ps.length) return;
    if (!inst && ps.length > 1) { const v = cam.position; const best = [...ps].sort((a, b) => a.center.distanceTo(v) - b.center.distanceTo(v))[0]; ps = best.radius < 0.5 && ps.every((p) => p.center.distanceTo(best.center) < 1.2) ? ps : [best]; }
    if (first && model.hoodOpensFor(ps[0]) && !s.hood && !s.xray && !s.isolate && !s.explodeScope && s.mode !== 'exam') { useApp.setState({ hood: true }); }
    else if (first && s.tour && s.hood && !model.hoodOpensFor(ps[0])) useApp.setState({ hood: false });
    const v = model.bestView(ps, cam, useApp.getState()); model.setOccluders(s.isolate || s.xray || (s.explodeScope && s.explodeScope !== 'all') ? [] : v.block); model.apply(useApp.getState());
    const cab = ps[0].node.asm === 'cabin' && ps[0].id !== 'apu'; fly(v.pos, v.target, 'orbit', cab ? 1.1 : 0.95);
  };

  const lit = (s: State) => { model.setOccluders([]); const ps = model.parts.filter((p) => s.glow.includes(p.id)); if (ps.length) frame(model.worldBox(ps), new THREE.Vector3(0.62, 0.5, ps.reduce((a, p) => a + p.center.z, 0) > 0.4 * ps.length ? 1 : -1)); };
  const toView = (s: State) => {
    const v = viewsOf(s.rig).find((x) => x.id === s.view.id);
    if (!v) fly(stepBack(START.pos, START.target), START.target); else if (v.cabin) { const d = new THREE.Vector3(...v.target).sub(CAB_HEAD); fly(CAB_HEAD, CAB_HEAD.clone().add(d.normalize()), 'cabin', 1.3, () => { const e = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ'); R.current.yaw = e.y; R.current.pitch = e.x; }); } else { const g = new THREE.Vector3(...v.target); fly(stepBack(new THREE.Vector3(...v.pos), g), g); }
  };

  useEffect(() => {
    scene.add(model.root, flow.root, fx.root, lamp); let s0 = useApp.getState(); model.apply(s0); const fresh = shown !== null && shown !== s0.rig; shown = s0.rig; if (fresh) keep = null; { const k = keep, r = R.current; cam.position.copy(k?.pos ?? stepBack(START.pos, START.target)); cam.fov = k?.fov ?? FOV.orbit; cam.updateProjectionMatrix(); if (k) { r.mode = k.mode; r.yaw = k.yaw; r.pitch = k.pitch; } if (orbit.current) { orbit.current.target.copy(k?.target ?? START.target); orbit.current.enabled = r.mode === 'orbit'; if (r.mode === 'orbit') orbit.current.update(); } if (s0.hiw) flow.setSystem(s0.hiw.id); fx.set(s0.effects); }
    // A part, an animation or a problem on the other vehicle was opened: go to it now that this vehicle is here.
    if (fresh) { if (s0.hiw) whole(FLOWS.find((f) => f.id === s0.hiw!.id)!); else if (s0.sel) focus(s0, s0.sel.id, s0.sel.inst, true); else if (s0.glow.length) lit(s0); else if (s0.view.id !== 'start') toView(s0); }
    const un = useApp.subscribe((s) => {
      const o = s0; s0 = s; R.current.dirty = true;
      if (s.sel !== o.sel && !s.sel) model.setOccluders([]);
      if (s.lamps !== o.lamps || s.gauges !== o.gauges || s.dashMsg !== o.dashMsg) model.drawDash(s.lamps, s.gauges, s.dashMsg ?? undefined);
      if (s.hiw?.n !== o.hiw?.n || s.hiw?.id !== o.hiw?.id) { flow.setSystem(s.hiw?.id ?? null); if (s.hiw) { const f = FLOWS.find((x) => x.id === s.hiw!.id)!; if (f.hood && !s.hood) useApp.setState({ hood: true }); model.setOccluders([]); model.apply(s); whole(f); } }
      else if (s.hiw && o.hiw && s.hiw.step !== o.hiw.step) { const f = FLOWS.find((x) => x.id === s.hiw!.id)!, v = s.hiw.step !== null && f.steps[s.hiw.step].view; if (!v) whole(f); else fly(new THREE.Vector3(...v[0]), new THREE.Vector3(...v[1])); }
      if (s.effects !== o.effects) fx.set(s.effects);
      if (s.explodeScope !== o.explodeScope && s.explodeScope) { const e = EXPLODE.find((x) => x.id === s.explodeScope)!; model.setOccluders([]); frame(model.explodedBox(e.id), new THREE.Vector3(...e.pos).sub(new THREE.Vector3(...e.target))); }
      model.apply(s);
      if (s.glow.length && !s.sel && (s.glow !== o.glow || o.sel)) lit(s);
      if (s.focusN !== o.focusN && s.sel) { focus(s, s.sel.id, s.sel.inst, true); }
      if (s.isolate !== o.isolate && s.sel && s.isolate !== 'system') { model.setOccluders([]); focus(s, s.sel.id, s.sel.inst, false); }
      if (s.isolate === 'system' && s.isolateSys && (s.isolateSys !== o.isolateSys || o.isolate !== 'system')) { frame(model.worldBox(model.parts.filter((p) => p.sys === s.isolateSys && !p.node.int)), new THREE.Vector3(0.75, 0.5, -1)); }
      if (s.view !== o.view) {
        model.setOccluders([]); model.apply(s); if (s.rig === o.rig) toView(s);
      }
      if (s.walk !== o.walk) { if (s.walk) { const p = new THREE.Vector3(4.6, 1.72, -4.2); fly(p, new THREE.Vector3(0.6, 1.5, 0).sub(p).normalize().add(p), 'walk', 1.1, () => { const e = new THREE.Euler().setFromQuaternion(cam.quaternion, 'YXZ'); R.current.yaw = e.y; R.current.pitch = e.x; }); } else if (R.current.mode === 'walk' && s.view === o.view && s.focusN === o.focusN) { const d = cam.getWorldDirection(new THREE.Vector3()); fly(cam.position.clone(), cam.position.clone().addScaledVector(d, 4)); } }
      invalidate();
    });
    const ev = (e: Event) => { const [a, b] = (e as CustomEvent<[number[], number[]]>).detail; fly(new THREE.Vector3(...(a as [number, number, number])), new THREE.Vector3(...(b as [number, number, number]))); }; window.addEventListener('fly', ev);
    const o1 = orbit.current; invalidate(); return () => { const r = R.current; keep = { pos: cam.position.clone(), target: r.tw ? r.tw.t1.clone() : (o1?.target.clone() ?? START.target.clone()), fov: r.tw ? r.tw.f1 : cam.fov, mode: r.mode, yaw: r.yaw, pitch: r.pitch }; if (r.tw) keep.pos.setFromSpherical(r.tw.p1).add(r.tw.t1); window.removeEventListener('fly', ev); un(); scene.remove(model.root, flow.root, fx.root, lamp); model.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model]);

  // Pointer: click to select, hover to name, drag to look around in walk and cabin modes.
  useEffect(() => {
    const el = gl.domElement; let down: { x: number; y: number; t: number } | null = null, lastHover = 0, looking = false; const ndc = new THREE.Vector2(); const at = (e: PointerEvent) => { const b = el.getBoundingClientRect(); return ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); };
    const pd = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; looking = R.current.mode !== 'orbit'; if (looking) el.setPointerCapture(e.pointerId); };
    const pm = (e: PointerEvent) => {
      if (down && looking && !R.current.tw) { const r = R.current; r.yaw += (e.movementX || 0) * 0.0032; r.pitch = Math.max(-1.45, Math.min(1.45, r.pitch + (e.movementY || 0) * 0.0032)); r.dirty = true; invalidate(); return; }
      if (e.pointerType !== 'mouse' || e.buttons || performance.now() - lastHover < 55 || R.current.tw) return; lastHover = performance.now();
      const p = model.pick(at(e), cam, R.current.mode === 'cabin'), b = el.getBoundingClientRect(), s = useApp.getState(), hide = s.mode === 'find' || s.mode === 'name' || s.mode === 'exam' || s.mode === 'call'; useOverlay.setState({ hover: p && !hide ? { id: p.id, x: e.clientX - b.left, y: e.clientY - b.top } : null }); el.style.cursor = p ? 'pointer' : 'grab';
    };
    const pu = (e: PointerEvent) => { const d = down; down = null; if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6 || performance.now() - d.t > 600 || e.button !== 0) return; const p = model.pick(at(e), cam, R.current.mode === 'cabin'), s = useApp.getState(); if (s.pickHandler) { if (p) s.pickHandler(p.id); return; } if (p) s.select(p.id, p.inst); else if (s.sel) s.select(null); };
    const lv = () => useOverlay.setState({ hover: null });
    const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? ''); const kd = (e: KeyboardEvent) => { if (R.current.mode === 'walk' && !typing() && /^(Arrow|Key[WASD])/.test(e.code)) { walkKeys.add(e.code); e.preventDefault(); invalidate(); } }, ku = (e: KeyboardEvent) => walkKeys.delete(e.code), clear = () => walkKeys.clear();
    el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); el.addEventListener('pointerup', pu); el.addEventListener('pointerleave', lv); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', clear);
    return () => { el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); el.removeEventListener('pointerup', pu); el.removeEventListener('pointerleave', lv); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', clear); };
  }, [gl, cam, model, invalidate]);

  /** Labels are placed once the camera rests: visible parts only, checked with rays, and never on top of each other. */
  const place = () => {
    const s = useApp.getState(); if (!s.labels || s.hiw || s.mode !== 'learn' || (s.sel && !s.explodeScope)) { useOverlay.setState({ labels: [], moving: false }); return; }
    const w = size.width, h = size.height, v = new THREE.Vector3(), q = new THREE.Vector3(), cands: { p: Part; x: number; y: number; k: number }[] = [], fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), inside = R.current.mode === 'cabin';
    for (const p of model.parts) {
      if (p.vis !== 'solid' || !p.obj.visible || (inside && p.glass)) continue; if (inside && p.node.asm !== 'cabin') continue; v.copy(p.center).add(p.off); if (p.node.grp === 'hood' && s.hood) p.obj.getWorldPosition(v).add(p.center).sub(q.set(...p.node.p)); const d = v.distanceTo(cam.position); if (!fr.containsPoint(v)) continue; q.copy(v).project(cam); cands.push({ p, x: ((q.x + 1) / 2) * w, y: ((1 - q.y) / 2) * h, k: p.radius / d });
    }
    cands.sort((a, b) => (b.k > 0.42 ? 0.05 : b.k) - (a.k > 0.42 ? 0.05 : a.k)); const out: Overlay['labels'] = [], used = new Set<string>(), ndc = new THREE.Vector2(); let tries = 0; const max = w < 700 ? 9 : 26;
    for (const c of cands) {
      if (out.length >= max || tries > 90) break; if (used.has(c.p.id)) continue; const name = s.t(BY_ID[c.p.id].name), lw = Math.max(name.length, BY_ID[c.p.id].name[0].length) * 6.6 + 26, left = c.x > w - lw - 24, x0 = left ? c.x - lw - 14 : c.x + 10; if (x0 < 6 || c.y < 56 || c.y > h - 70) continue;
      if (out.some((o) => { const on = s.t(BY_ID[o.id].name).length * 6.6 + 26, ox = o.left ? o.x - on - 14 : o.x + 10; return Math.abs(o.y - c.y) < (s.lang === 'ru' ? 33 : 24) && x0 < ox + on && ox < x0 + lw; })) continue;
      tries++; ndc.set((c.x / w) * 2 - 1, 1 - (c.y / h) * 2); const hit = model.pick(ndc, cam, inside); if (hit?.id !== c.p.id) continue; used.add(c.p.id); out.push({ id: c.p.id, x: c.x, y: c.y, left });
    }
    useOverlay.setState({ labels: out, moving: false });
  };

  useFrame((_, dt0) => {
    const r = R.current, s = useApp.getState(), dt = Math.min(0.1, dt0), o = orbit.current; let busy = false;
    if (r.tw) {
      const w = r.tw; w.k = Math.min(1, w.k + dt / w.T); const e = w.k < 0.5 ? 4 * w.k ** 3 : 1 - (-2 * w.k + 2) ** 3 / 2, L = THREE.MathUtils.lerp, sp = new THREE.Spherical(L(w.p0.radius, w.p1.radius, e), L(w.p0.phi, w.p1.phi, e), L(w.p0.theta, w.p1.theta, e)), t = w.t0.clone().lerp(w.t1, e);
      cam.position.setFromSpherical(sp).add(t); cam.lookAt(t); cam.fov = L(w.f0, w.f1, e); cam.updateProjectionMatrix(); busy = true; r.dirty = true; if (w.k >= 1) { r.tw = null; if (o) { o.target.copy(t); o.enabled = r.mode === 'orbit'; o.update(); } w.done?.(); }
    } else if (r.mode !== 'orbit') {
      if (r.mode === 'walk' && walkKeys.size) {
        const f = (walkKeys.has('KeyW') || walkKeys.has('ArrowUp') ? 1 : 0) - (walkKeys.has('KeyS') || walkKeys.has('ArrowDown') ? 1 : 0), a = (walkKeys.has('KeyD') ? 1 : 0) - (walkKeys.has('KeyA') ? 1 : 0); r.yaw -= ((walkKeys.has('ArrowRight') ? 1 : 0) - (walkKeys.has('ArrowLeft') ? 1 : 0)) * dt * 1.5;
        const nx = cam.position.x + (-Math.sin(r.yaw) * f + Math.cos(r.yaw) * a) * dt * 2.1, nz = cam.position.z + (-Math.cos(r.yaw) * f - Math.sin(r.yaw) * a) * dt * 2.1, bump = nx > -7.8 && nx < (s.hood ? 2.35 : 1.75) && Math.abs(nz) < 1.62; if (!bump && Math.abs(nx + 3) < 13 && Math.abs(nz) < 11) { cam.position.x = nx; cam.position.z = nz; } busy = true; r.dirty = true;
      }
      cam.quaternion.setFromEuler(new THREE.Euler(r.pitch, r.yaw, 0, 'YXZ'));
    }
    // The side panel covers part of the canvas, so the optical centre moves into the free area.
    const side = sidePanel(), tx = s.rightOpen ? side / 2 : 0, ty = s.rightOpen && !side ? size.height * 0.28 : 0; if (Math.abs(r.ox - tx) + Math.abs(r.oy - ty) > 0.5) { r.ox += (tx - r.ox) * Math.min(1, dt * 9); r.oy += (ty - r.oy) * Math.min(1, dt * 9); if (Math.abs(r.ox - tx) + Math.abs(r.oy - ty) <= 0.5) { r.ox = tx; r.oy = ty; } cam.setViewOffset(size.width, size.height, r.ox, r.oy, size.width, size.height); busy = true; r.dirty = true; }
    if (model.prepare(4)) busy = true; const moving = model.update(dt, s); if (moving) { busy = true; r.dirty = true; } if (flow.update(dt, s)) busy = true; if (fx.update(dt, size.height)) busy = true;
    if (moving || r.up < 3) { gl.shadowMap.needsUpdate = true; r.up++; }
    const tr = s.rig === 'trailer', near = cam.position.distanceTo(new THREE.Vector3(THREE.MathUtils.clamp(cam.position.x, tr ? -11 : -7.3, tr ? 5 : 1.2), THREE.MathUtils.clamp(cam.position.y, 0.5, 3), THREE.MathUtils.clamp(cam.position.z, -1.1, 1.1))); lamp.position.copy(cam.position).add(new THREE.Vector3(0, 0.25, 0)); lamp.intensity = r.mode === 'cabin' ? 3.2 : 5 * Math.max(0, 1 - near / 5);
    // Frame timing while animating; on "Auto" the quality steps down when the machine is slow.
    if (busy && dt0 < 0.5) { r.frames++; r.clock += dt0; if (r.clock > 1) { const fps = r.frames / r.clock; useOverlay.setState({ fps: Math.round(fps) }); r.frames = r.clock = 0; if (s.quality === 'auto' && s.ready) { r.slow = fps < 26 ? r.slow + 1 : 0; if (r.slow >= 2 && level !== 'low') { r.slow = 0; setLevel(level === 'high' ? 'medium' : 'low'); } } } }
    if (r.dirty) { r.dirty = false; r.rest = 0.16; if (!useOverlay.getState().moving) useOverlay.setState({ moving: true }); }
    else if (r.rest > 0) { r.rest -= dt; if (r.rest <= 0) { useOverlay.setState({ drawn: model.cull(cam, size.height, s) }); place(); } else busy = true; }
    if (r.dirty || r.rest > 0) busy = true; if (busy) invalidate();
  });
  useEffect(() => { R.current.dirty = true; if (cam.view?.enabled) cam.setViewOffset(size.width, size.height, R.current.ox, R.current.oy, size.width, size.height); invalidate(); }, [size, level, invalidate, cam]);
  useEffect(() => { window.__sim = { model, cam, app: useApp, overlay: useOverlay, R: R.current, gl, trucks: GENERATIONS.map((g) => [g.id, g.years[0], g.body]) }; }, [model, cam, gl]);
  return <OrbitControls ref={orbit as never} makeDefault enableDamping dampingFactor={0.12} minDistance={0.12} maxDistance={26} maxPolarAngle={Math.PI * 0.97} zoomSpeed={0.9} onChange={() => { R.current.dirty = true; }} />;
}

/** Shown when the computer has no 3D support. The guide, calls and tests are text and keep working. */
function NoView() {
  const ru = useApp((s) => s.lang === 'ru'), open = useApp((s) => s.rightOpen), side = open ? sidePanel() : 0;
  return <div role="alert" className="absolute inset-y-0 left-0 grid place-items-center p-8 text-center max-sm:items-start" style={{ right: side }}><div className="max-w-[380px]"><h2 className="mt-0 mb-2 text-[22px]">{ru ? 'Этот браузер не показывает 3D' : 'This browser cannot show 3D'}</h2><p className="m-0 text-[15px] text-[var(--mut)]">{ru ? 'Откройте сайт в Chrome. Если уже в Chrome: Настройки, Система, включите аппаратное ускорение и перезапустите его. Проблемы водителей и звонки работают и без 3D.' : 'Open the site in Chrome. Already in Chrome? Go to Settings, System, turn on graphics acceleration and restart it. Common problems and practice calls work without 3D.'}</p></div></div>;
}

class Boundary extends ReactComponent<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: Error) { return { err: e.message }; }
  render() { return this.state.err ? <NoView /> : this.props.children; }
}

export default function Viewer() {
  const quality = useApp((s) => s.quality); const [model, setModel] = useState<TruckModel | null>(null); const [auto, setAuto] = useState<Exclude<Quality, 'auto'>>(() => (window.innerWidth < 1024 ? 'low' : 'medium')); const level = quality === 'auto' ? auto : quality; const dpr = level === 'low' ? 1 : level === 'medium' ? Math.min(1.5, window.devicePixelRatio) : Math.min(2, window.devicePixelRatio);
  useEffect(() => { useOverlay.setState({ level }); }, [level]);
  const body = useApp((s) => (s.rig === 'trailer' ? 'trailer' : GEN[s.gen].body));
  // The shared chassis, engine and cabin load once. A truck change only fetches its own hood, grille, lamps, bumper and roof (about 0.5 MB).
  useEffect(() => {
    let live = true; const first = !useApp.getState().ready; useApp.setState({ swapping: !first });
    Promise.all([body === 'trailer' ? [] : loadParts('common', (p) => live && first && useApp.setState({ loadPct: p })), loadParts(body, (p) => live && first && body === 'trailer' && useApp.setState({ loadPct: p }), body === 'trailer' ? 1.3e6 : 0.55e6)]).then(([common, own]) => { if (!live) return; setModel(new TruckModel(common, own)); useApp.setState({ ready: true, swapping: false }); }).catch((e: Error) => { console.error(e); if (live) useApp.setState(first ? { error: e.message } : { swapping: false, ...(body === 'trailer' ? { rig: 'truck' as const } : {}), notice: body === 'trailer' ? ['The trailer did not load. Check the connection and open it again.', 'Прицеп не загрузился. Проверьте связь и откройте снова.'] : ['This truck did not load. Check the connection and pick it again.', 'Этот грузовик не загрузился. Проверьте связь и выберите снова.'] }); });
    return () => { live = false; };
  }, [body]);
  return (
    <Boundary>
      <Canvas key={level === 'low' ? 'l' : 'h'} frameloop="demand" shadows={level === 'low' ? false : { type: THREE.PCFShadowMap, autoUpdate: false }} dpr={dpr} gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.02 }} camera={{ position: START.pos.toArray(), fov: FOV.orbit, near: 0.03, far: 90 }} style={{ touchAction: 'none' }}>
        <Stage level={level} />
        {model && <Rig model={model} level={level} setLevel={setAuto} />}
      </Canvas>
    </Boundary>
  );
}
