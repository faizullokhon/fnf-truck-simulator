import * as THREE from 'three';

/** How each named material in the GLB is drawn. Names come from blender/mats.py. */
interface Def { c: string; m?: number; r?: number; coat?: number; alpha?: number; grain?: number; gs?: number; map?: 'core' | 'mesh' | 'fabric' | 'brush'; emissive?: string; ei?: number; dust?: number; env?: number }

const D: Record<string, Def> = {
  paint: { c: '#e9ebed', r: 0.36, coat: 1, dust: 0.35 }, paint_in: { c: '#34383d', r: 0.8, grain: 0.25, gs: 9 }, trim: { c: '#8b8982', r: 0.9, map: 'fabric' },
  plastic: { c: '#1f2124', r: 0.66, grain: 0.3, gs: 26, dust: 0.3 }, gloss: { c: '#0d0e10', r: 0.18, coat: 0.7 }, chrome: { c: '#e3e6e9', m: 1, r: 0.08 },
  alu: { c: '#a3a7ab', m: 0.88, r: 0.5, grain: 0.55, gs: 14 }, alu_raw: { c: '#b9bdc1', m: 0.95, r: 0.34, map: 'brush' }, alu_polish: { c: '#d9dcdf', m: 1, r: 0.17, dust: 0.25 },
  iron: { c: '#4a4e53', m: 0.5, r: 0.66, grain: 0.7, gs: 12, dust: 0.25 }, detroit: { c: '#59616a', m: 0.35, r: 0.56, grain: 0.65, gs: 11 }, cover: { c: '#191b1d', r: 0.52, grain: 0.35, gs: 22 },
  steel: { c: '#83878c', m: 0.92, r: 0.4, grain: 0.15, gs: 18, dust: 0.2 }, zinc: { c: '#b5b4a8', m: 0.95, r: 0.33 }, stainless: { c: '#c3c6c9', m: 1, r: 0.24, map: 'brush' }, machined: { c: '#c8cbcf', m: 1, r: 0.22, map: 'brush' },
  heat: { c: '#8a7360', m: 0.85, r: 0.48, grain: 0.4, gs: 13 }, heatshield: { c: '#b4b7ba', m: 0.95, r: 0.34, map: 'brush', dust: 0.25 }, rust: { c: '#6b4a3a', m: 0.3, r: 0.9, grain: 0.6, gs: 10 },
  rubber: { c: '#191a1c', r: 0.86, grain: 0.25, gs: 20, dust: 0.3 }, tire: { c: '#1b1c1e', r: 0.92, grain: 0.35, gs: 16, dust: 0.75 }, tire_text: { c: '#26282b', r: 0.85 },
  hose: { c: '#1b1c1f', r: 0.6, grain: 0.2, gs: 24 }, hose_blue: { c: '#1f4f9c', r: 0.52 }, belt: { c: '#151618', r: 0.75 }, loom: { c: '#212226', r: 0.82, grain: 0.5, gs: 40 }, conn: { c: '#2a2c30', r: 0.5 }, conn_lock: { c: '#c8742a', r: 0.5 },
  brass: { c: '#b08d45', m: 1, r: 0.34 }, copper: { c: '#b4683f', m: 1, r: 0.32 }, pulley: { c: '#2f3236', m: 0.7, r: 0.42 },
  glass: { c: '#a9c0c9', r: 0.03, alpha: 0.2, env: 1.3 }, lens: { c: '#f2f6f8', r: 0.05, alpha: 0.16, env: 1.4 }, lens_red: { c: '#b3121a', r: 0.16, coat: 0.6, emissive: '#5a0508', ei: 0.5 }, lens_amber: { c: '#e08a12', r: 0.16, coat: 0.6, emissive: '#7a3f00', ei: 0.5 },
  led: { c: '#ffffff', r: 0.3, emissive: '#e8f1ff', ei: 1.1 }, reflector: { c: '#e9edf0', m: 1, r: 0.06 },
  red: { c: '#b51d22', r: 0.45 }, blue: { c: '#1d56b0', r: 0.45 }, yellow: { c: '#e2b213', r: 0.45 }, green: { c: '#2f8a4a', r: 0.5 }, white: { c: '#dcdcd6', r: 0.5 },
  poly: { c: '#e2e0cf', r: 0.45, alpha: 0.86 }, frame: { c: '#222427', m: 0.2, r: 0.58, grain: 0.25, gs: 12, dust: 0.5 }, core: { c: '#7b7f83', m: 0.6, r: 0.6, map: 'core' }, mesh: { c: '#15161a', m: 0.3, r: 0.6, map: 'mesh' },
  fabric: { c: '#4a4e55', r: 0.95, map: 'fabric' }, vinyl: { c: '#2b2d31', r: 0.6, grain: 0.4, gs: 30 }, dash: { c: '#3a3d42', r: 0.74, grain: 0.35, gs: 34 }, dash_lt: { c: '#8a8780', r: 0.8, grain: 0.35, gs: 34 }, screen: { c: '#0b0d10', r: 0.12 }, carpet: { c: '#25262a', r: 1, map: 'fabric' },
  tape: { c: '#e8e8e8', r: 0.35 }, plate: { c: '#a9adb1', m: 0.9, r: 0.4, map: 'brush', dust: 0.35 }, batt: { c: '#24272c', r: 0.5 }, filter: { c: '#d8c79a', r: 0.95 }, ceramic: { c: '#c9c2b2', r: 0.95, map: 'mesh' }, ceramic_d: { c: '#8c8478', r: 0.95, map: 'mesh' }, ceramic_g: { c: '#b8b48c', r: 0.95, map: 'mesh' },
  friction: { c: '#5a5148', r: 0.92, grain: 0.6, gs: 20 }, grease: { c: '#3a3326', r: 0.35 }, gauge: { c: '#0b0d10', r: 0.3 }, cluster: { c: '#ffffff', r: 0.4 }, eld: { c: '#ffffff', r: 0.2 },
};

function canvas(n: number, draw: (g: CanvasRenderingContext2D, n: number) => void) {
  const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d')!, n); return c;
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** Tileable value-noise height field turned into a normal map. */
function grainTexture(n = 256) {
  const h = new Float32Array(n * n);
  for (const [cells, amp] of [[16, 0.5], [32, 0.7], [64, 0.8], [128, 0.6]] as const) {
    const g = Array.from({ length: cells * cells }, rnd);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x / n) * cells, v = (y / n) * cells, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), at = (p: number, q: number) => g[(p % cells) + (q % cells) * cells];
      h[y * n + x] += amp * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t);
    }
  }
  const d = new Uint8Array(n * n * 4), H = (x: number, y: number) => h[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4; d[k] = 127.5 + (H(x - 1, y) - H(x + 1, y)) * 190; d[k + 1] = 127.5 + (H(x, y - 1) - H(x, y + 1)) * 190; d[k + 2] = Math.min(255, H(x, y) * 98); d[k + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function patternTexture(kind: string) {
  const c = canvas(128, (g, n) => {
    if (kind === 'core') { g.fillStyle = '#8c9094'; g.fillRect(0, 0, n, n); for (let y = 0; y < n; y += 16) { g.fillStyle = '#3c4044'; g.fillRect(0, y, n, 9); g.fillStyle = '#c9cdd0'; g.fillRect(0, y + 10, n, 2); } g.strokeStyle = 'rgba(210,214,218,.65)'; for (let x = 0; x < n; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 2, n); g.stroke(); } }
    if (kind === 'mesh') { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.fillStyle = '#222'; for (let y = 0; y < n; y += 16) for (let x = 0; x < n; x += 16) g.fillRect(x + 2, y + 2, 12, 12); }
    if (kind === 'fabric') { for (let y = 0; y < n; y += 4) for (let x = 0; x < n; x += 4) { const v = 190 + rnd() * 60 + (((x + y) / 4) % 2 ? -25 : 0); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); } }
    if (kind === 'brush') { for (let y = 0; y < n; y++) { const v = 205 + rnd() * 50; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, n, 1); } }
  });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const PSCALE = { core: 11, mesh: 9, fabric: 14, brush: 6 };

/** Raised sidewall lettering: how US drivers read a tire size. */
function tireText() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const g = c.getContext('2d')!; g.fillStyle = '#26282b'; g.fillRect(0, 0, 2048, 128); g.fillStyle = '#6a6e73'; g.font = '700 62px "Sofia Sans Semi Condensed Variable", Arial, sans-serif'; g.textBaseline = 'middle';
  g.fillText('295/75R22.5', 60, 64); g.font = '600 38px "Sofia Sans Semi Condensed Variable", Arial, sans-serif'; g.fillText('LOAD RANGE G   TUBELESS RADIAL   MAX 110 PSI COLD', 520, 66); g.fillText('DOT TRNG 2020', 1560, 66);
  g.fillStyle = '#3b3e42'; g.fillRect(0, 4, 2048, 3); g.fillRect(0, 121, 2048, 3); const t = new THREE.CanvasTexture(c); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export type Look = 'base' | 'dim' | 'hi' | 'fault' | 'hot';
interface LookUniforms { uDim: { value: number }; uTint: { value: THREE.Color }; uTintAmt: { value: number } }

export class MaterialLibrary {
  readonly looks: Record<Look, LookUniforms> = {
    base: { uDim: { value: 0 }, uTint: { value: new THREE.Color('#000') }, uTintAmt: { value: 0 } },
    dim: { uDim: { value: 0 }, uTint: { value: new THREE.Color('#000') }, uTintAmt: { value: 0 } },
    hi: { uDim: { value: 0 }, uTint: { value: new THREE.Color('#2f8dff') }, uTintAmt: { value: 0.5 } },
    fault: { uDim: { value: 0 }, uTint: { value: new THREE.Color('#ff2b1f') }, uTintAmt: { value: 0.6 } },
    hot: { uDim: { value: 0 }, uTint: { value: new THREE.Color('#ff5a00') }, uTintAmt: { value: 0.85 } },
  };
  readonly ghost: THREE.ShaderMaterial;
  readonly ghostOpacity = { value: 1 };
  private grain = grainTexture();
  private maps: Record<string, THREE.Texture> = {};
  private cache = new Map<string, THREE.Material>();
  clusterTex: THREE.Texture | null = null; eldTex: THREE.Texture | null = null;

  constructor() {
    this.ghost = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: { uO: this.ghostOpacity },
      vertexShader: 'varying float vF; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); vF=1.-abs(dot(n,normalize(-p.xyz))); gl_Position=projectionMatrix*p; }',
      fragmentShader: 'uniform float uO; varying float vF; void main(){ gl_FragColor=vec4(.52,.68,.86,(.018+.26*pow(vF,2.6))*uO); }',
    });
  }

  dispose() { for (const m of this.cache.values()) m.dispose(); this.ghost.dispose(); for (const x of [this.grain, this.clusterTex, this.eldTex, ...Object.values(this.maps)]) x?.dispose(); }

  get(name: string, look: Look): THREE.Material {
    const key = name + '|' + look; const hit = this.cache.get(key); if (hit) return hit;
    const d = D[name] ?? { c: '#888888', r: 0.6 }; const L = this.looks[look];
    const p: THREE.MeshPhysicalMaterialParameters = { color: d.c, metalness: d.m ?? 0, roughness: d.r ?? 0.6, vertexColors: true, envMapIntensity: d.env ?? 1 };
    if (d.emissive) { p.emissive = d.emissive; p.emissiveIntensity = d.ei; }
    if (d.alpha !== undefined) { p.transparent = true; p.opacity = look === 'hi' || look === 'fault' ? Math.max(0.55, d.alpha) : d.alpha; p.depthWrite = false; p.vertexColors = false; }
    const m = d.coat ? new THREE.MeshPhysicalMaterial({ ...p, clearcoat: d.coat, clearcoatRoughness: 0.04 }) : new THREE.MeshStandardMaterial(p);
    if (name === 'tire_text') m.map = this.maps.tire ??= tireText();
    if (name === 'cluster' && this.clusterTex) { m.map = this.clusterTex; m.emissive.set('#fff'); m.emissiveMap = this.clusterTex; m.emissiveIntensity = 0.85; m.vertexColors = false; }
    if (name === 'eld' && this.eldTex) { m.map = this.eldTex; m.emissive.set('#fff'); m.emissiveMap = this.eldTex; m.emissiveIntensity = 0.7; m.vertexColors = false; }
    const defines = { PATTERN: d.map ? 1 : 0, GRAIN: d.grain ? 1 : 0, DUST: d.dust ? 1 : 0 };
    m.defines = { ...m.defines, ...defines };
    const pat = d.map ? (this.maps[d.map] ??= patternTexture(d.map)) : null;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, L, { uGrain: { value: this.grain }, uGA: { value: d.grain ?? 0 }, uGS: { value: d.gs ?? 10 }, uPat: { value: pat }, uPS: { value: d.map ? PSCALE[d.map] : 1 }, uDust: { value: d.dust ?? 0 } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON; varying float vWY;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position; vON=normal; vWY=(modelMatrix*vec4(position,1.)).y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOP; varying vec3 vON; varying float vWY; uniform sampler2D uGrain,uPat; uniform float uGA,uGS,uPS,uDust,uDim,uTintAmt; uniform vec3 uTint; uniform mat3 normalMatrix;
vec2 boxUV(out vec3 T,out vec3 B){ vec3 a=abs(vON); if(a.x>a.y&&a.x>a.z){T=vec3(0,0,1);B=vec3(0,1,0);return vOP.zy;} if(a.y>a.z){T=vec3(1,0,0);B=vec3(0,0,1);return vOP.xz;} T=vec3(1,0,0);B=vec3(0,1,0);return vOP.xy; }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
vec3 bT,bB; vec2 bUV=boxUV(bT,bB);
#if PATTERN==1
 diffuseColor.rgb*=texture2D(uPat,bUV*uPS).rgb;
#endif
#if DUST==1
 float dn=texture2D(uGrain,bUV*1.7).b*.6+texture2D(uGrain,bUV*.45).b*.7; float dd=clamp((1.15-vWY)*.75,0.,1.)*clamp(dn*1.25-.25,0.,1.)*uDust; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.265,.225),dd);
#endif`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
#if DUST==1
 roughnessFactor=mix(roughnessFactor,.95,dd);
#endif
#if GRAIN==1
 roughnessFactor*=.86+.28*texture2D(uGrain,bUV*uGS*.35).b;
#endif`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if GRAIN==1
 vec2 gn=(texture2D(uGrain,bUV*uGS).rg-.5)*uGA*1.5; normal=normalize(normal+normalMatrix*(bT*gn.x+bB*gn.y));
#endif`)
        .replace('#include <opaque_fragment>', `float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.); if(uTintAmt>0.){ float lm=dot(outgoingLight,vec3(.299,.587,.114)); lm=lm/(1.+lm); outgoingLight=mix(outgoingLight,uTint*(.3+1.15*lm+.75*fr)+vec3(.05*lm),min(1.,uTintAmt*2.)); } outgoingLight*=1.-uDim; 
#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `fnf${defines.PATTERN}${defines.GRAIN}${defines.DUST}`;
    this.cache.set(key, m); return m;
  }
  isTransparent(name: string) { return D[name]?.alpha !== undefined; }
}
