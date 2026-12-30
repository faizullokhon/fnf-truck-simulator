import * as THREE from 'three';
import { FLOW_HEX, FLOWS, type HowItWorks } from '../data/flows';
import type { State, Effect } from '../store';

/** Moving stream inside a pipe: a soft tube with travelling pulses, plus arrow heads for the direction. */
class Stream {
  readonly group = new THREE.Group(); private tube: THREE.ShaderMaterial; private arrows: THREE.InstancedMesh; private curve: THREE.CatmullRomCurve3; private n: number; private len: number; private o = new THREE.Object3D();
  constructor(pts: THREE.Vector3[], w: number, color: string) {
    this.curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); this.len = this.curve.getLength(); this.n = Math.max(1, Math.round(this.len / 0.2));
    this.tube = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(color) }, a: { value: 1 }, l: { value: this.len } },
      vertexShader: 'varying vec2 vU; varying float vF; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vF=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz))); gl_Position=projectionMatrix*p; }',
      fragmentShader: 'uniform float t,a,l; uniform vec3 c; varying vec2 vU; varying float vF; void main(){ float s=fract(vU.x*l*5.-t); float p=smoothstep(0.,.35,s)*(1.-smoothstep(.35,1.,s)); gl_FragColor=vec4(mix(c,vec3(1.),p*.35),(.26+.62*p)*(.35+.65*vF)*a); }',
    });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(this.curve, Math.max(24, Math.round(this.len * 48)), w * 0.62, 8), this.tube); tube.renderOrder = 20; tube.frustumCulled = false;
    const cone = new THREE.ConeGeometry(w * 1.05, w * 2.5, 10); cone.rotateX(Math.PI / 2);
    this.arrows = new THREE.InstancedMesh(cone, new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false }), this.n); this.arrows.renderOrder = 21; this.arrows.frustumCulled = false; this.group.add(tube, this.arrows);
  }
  update(t: number, on: number) {
    this.tube.uniforms.t.value = t * 1.6; this.tube.uniforms.a.value = on; (this.arrows.material as THREE.MeshBasicMaterial).opacity = on; const v = new THREE.Vector3(), d = new THREE.Vector3();
    for (let i = 0; i < this.n; i++) { const u = (((i + t * 1.1) / this.n) % 1 + 1) % 1; this.curve.getPointAt(u, v); this.curve.getTangentAt(u, d); this.o.position.copy(v); this.o.lookAt(v.clone().add(d)); this.o.scale.setScalar(Math.min(1, u * 12, (1 - u) * 12)); this.o.updateMatrix(); this.arrows.setMatrixAt(i, this.o.matrix); }
    this.arrows.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.group.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); }
}

export class FlowLayer {
  readonly root = new THREE.Group(); private streams: { key: string; s: Stream; a: number }[] = []; private def: HowItWorks | null = null; private t = 0;
  setSystem(id: string | null) { for (const x of this.streams) { x.s.dispose(); this.root.remove(x.s.group); } this.streams = []; this.t = 0; this.def = FLOWS.find((f) => f.id === id) ?? null; if (this.def) for (const [key, p] of Object.entries(this.def.paths)) { const s = new Stream(p.p.map((q) => new THREE.Vector3(...q)), p.w, FLOW_HEX[p.c]); this.streams.push({ key, s, a: 0 }); this.root.add(s.group); } }
  update(dt: number, s: State) {
    if (!this.def || !s.hiw) return false; if (s.hiw.playing) this.t += dt * s.hiw.speed; const st = s.hiw.step === null ? null : this.def.steps[s.hiw.step];
    // The "alternator fails" and "springs apply" steps are about something NOT flowing, so they show only what is left.
    let busy = s.hiw.playing; for (const x of this.streams) { const w = !st || st.paths.includes(x.key) ? 1 : 0.06; if (Math.abs(x.a - w) > 0.01) { x.a += (w - x.a) * Math.min(1, dt * 7); busy = true; } x.s.update(this.t, x.a); } return busy;
  }
}

const KIND = {
  steam: { n: 90, life: 2.4, speed: 0.75, spread: 0.32, g: 0.12, size: 0.34, color: '#e8eef2', alpha: 0.2, add: 0 }, smoke: { n: 90, life: 2.8, speed: 0.9, spread: 0.3, g: 0.1, size: 0.4, color: '#3a3d42', alpha: 0.3, add: 0 },
  drip: { n: 10, life: 0.62, speed: 0.02, spread: 0.02, g: -2.4, size: 0.03, color: '#2fd06a', alpha: 0.95, add: 0 }, hiss: { n: 70, life: 0.4, speed: 2.4, spread: 0.32, g: 0, size: 0.08, color: '#8fd0ff', alpha: 0.4, add: 1 },
} as const;

/** Visible symptoms for the breakdown calls: steam, smoke, drips, puddles and escaping air. */
export class EffectLayer {
  readonly root = new THREE.Group(); private mats: THREE.ShaderMaterial[] = []; private t = 0; private puddles: THREE.Mesh[] = [];
  set(list: Effect[]) {
    this.root.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } }); this.root.clear(); this.mats = []; this.puddles = []; this.t = 0;
    for (const e of list) {
      if (e.type === 'puddle') { const m = new THREE.Mesh(new THREE.CircleGeometry(e.size ?? 0.45, 40), new THREE.MeshPhysicalMaterial({ color: e.color ?? '#111', roughness: 0.16, metalness: 0, envMapIntensity: 0.22, specularIntensity: 0.45, transparent: true, opacity: 0.86, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(e.at[0], 0.004, e.at[2]); m.scale.set(1.25, 0.8, 1); this.puddles.push(m); this.root.add(m); continue; }
      if (e.type === 'glow' || e.type === 'flat') continue;
      const k = KIND[e.type], g = new THREE.BufferGeometry(), seed = new Float32Array(k.n * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(k.n * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
      const dir = new THREE.Vector3(...(e.dir ?? [0, 1, 0])).normalize(), m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: k.add ? THREE.AdditiveBlending : THREE.NormalBlending,
        uniforms: { t: { value: 0 }, L: { value: k.life }, S: { value: k.speed }, W: { value: k.spread }, G: { value: k.g }, Z: { value: k.size * (e.size ?? 1) }, d: { value: dir }, c: { value: new THREE.Color(e.color ?? k.color) }, A: { value: k.alpha }, H: { value: 800 } },
        vertexShader: 'attribute vec4 seed; uniform float t,L,S,W,G,Z,H; uniform vec3 d; varying float vA; void main(){ float u=fract(seed.x+t/L); vec3 r=(seed.yzw-.5)*2.; vec3 p=d*S*u*L*(.6+.4*seed.y)+r*W*u*L*.6+vec3(0.,G*(u*L)*(u*L),0.); vA=sin(3.1416*min(1.,u*1.05)); vec4 q=modelViewMatrix*vec4(p,1.); gl_PointSize=Z*(.35+u*1.3)*H/-q.z; gl_Position=projectionMatrix*q; }',
        fragmentShader: 'uniform vec3 c; uniform float A; varying float vA; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.1,r)*vA*A; if(a<.004) discard; gl_FragColor=vec4(c,a); }',
      });
      const pts = new THREE.Points(g, m); pts.position.set(...e.at); pts.frustumCulled = false; pts.renderOrder = 15; this.mats.push(m); this.root.add(pts);
    }
  }
  update(dt: number, h: number) { if (!this.root.children.length) return false; this.t += dt; for (const m of this.mats) { m.uniforms.t.value = this.t; m.uniforms.H.value = h; } for (const p of this.puddles) { const k = Math.min(1, 0.25 + this.t * 0.12); p.scale.set(1.25 * k, 0.8 * k, 1); } return this.mats.length > 0 || this.t < 7; }
}
