import * as THREE from 'three';
import { LAMPS } from '../data/reference';
import type { LampId } from '../types';

export interface Gauges { air1: number; air2: number; temp: number; oil: number; fuel: number; def: number; rpm: number; mph: number; volt: number }
export const PARKED: Gauges = { air1: 118, air2: 116, temp: 185, oil: 32, fuel: 0.7, def: 0.65, rpm: 650, mph: 0, volt: 13.9 };
export const KEY_OFF: Gauges = { ...PARKED, rpm: 0, oil: 0, volt: 12.7, temp: 120 };

const W = 1280, H = 512, F = '"Sofia Sans Semi Condensed Variable", "Arial Narrow", Arial, sans-serif';

/** Draws the instrument cluster. The same picture is used on the 3D dash and in the call panel. */
export function drawCluster(g: CanvasRenderingContext2D, v: Gauges, on: LampId[], msg?: string, blink = true) {
  g.fillStyle = '#0a0c0f'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  const dial = (u: number, vy: number, r: number, min: number, max: number, val: number, label: string, ticks: number[], bad?: [number, number], big = false) => {
    const x = u * W, y = (1 - vy) * H, a = (t: number) => ((135 + (270 * (Math.min(max, Math.max(min, t)) - min)) / (max - min)) * Math.PI) / 180;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#12151a'; g.fill();
    if (bad) { g.beginPath(); g.arc(x, y, r * 0.88, a(bad[0]), a(bad[1])); g.strokeStyle = '#d8322a'; g.lineWidth = r * 0.08; g.stroke(); }
    g.strokeStyle = '#dfe5ea'; g.fillStyle = '#dfe5ea'; g.font = `600 ${big ? 27 : 19}px ${F}`;
    for (const t of ticks) { const q = a(t), c = Math.cos(q), s = Math.sin(q); g.lineWidth = big ? 4 : 3; g.beginPath(); g.moveTo(x + c * r * 0.92, y + s * r * 0.92); g.lineTo(x + c * r * 0.78, y + s * r * 0.78); g.stroke(); g.fillText(String(t), x + c * r * 0.58, y + s * r * 0.58); }
    g.fillStyle = '#8f99a3'; g.font = `600 ${big ? 25 : 17}px ${F}`; g.fillText(label, x, y + r * 0.72);
    const q = a(val); g.strokeStyle = '#ff7a2e'; g.lineWidth = big ? 7 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(q) * r * 0.14, y - Math.sin(q) * r * 0.14); g.lineTo(x + Math.cos(q) * r * 0.8, y + Math.sin(q) * r * 0.8); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.1, 0, 7); g.fillStyle = '#2a2f36'; g.fill();
  };
  dial(0.27, 0.5, 155, 0, 25, v.rpm / 100, 'RPM x100', [0, 5, 10, 15, 20, 25], [22, 25], true);
  dial(0.73, 0.5, 155, 0, 80, v.mph, 'MPH', [0, 20, 40, 60, 80], undefined, true);
  dial(0.085, 0.72, 77, 0, 150, v.air1, 'AIR 1', [0, 50, 100, 150], [0, 70]); dial(0.085, 0.27, 77, 0, 150, v.air2, 'AIR 2', [0, 50, 100, 150], [0, 70]);
  dial(0.915, 0.72, 77, 100, 250, v.temp, 'TEMP °F', [100, 150, 200, 250], [234, 250]); dial(0.915, 0.27, 77, 0, 100, v.oil, 'OIL PSI', [0, 50, 100], [0, 14]);
  const X0 = 0.415 * W, X1 = 0.585 * W; g.fillStyle = '#171c22'; g.fillRect(X0, 0.14 * H, X1 - X0, 0.46 * H); g.fillStyle = '#e9eef2'; g.font = `600 30px ${F}`; g.fillText(`${v.volt.toFixed(1)} V`, W / 2, 0.2 * H + 6);
  g.font = `600 25px ${F}`; const words = (msg ?? 'No messages').split(' '); const lines: string[] = ['']; for (const w of words) { if (g.measureText(lines[lines.length - 1] + ' ' + w).width > X1 - X0 - 16) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); }
  g.fillStyle = msg ? '#ffb066' : '#7d8791'; lines.slice(0, 4).forEach((l, i) => g.fillText(l, W / 2, 0.36 * H + i * 30));
  for (const [x, val, lab] of [[0.455, v.fuel, 'FUEL'], [0.545, v.def, 'DEF']] as const) { const x0 = x * W - 44; g.fillStyle = '#20262d'; g.fillRect(x0, 0.72 * H, 88, 26); g.fillStyle = val < 0.125 ? '#e8a21b' : lab === 'DEF' ? '#5a8fe8' : '#dfe5ea'; g.fillRect(x0 + 3, 0.72 * H + 3, 82 * Math.max(0.02, val), 20); g.fillStyle = '#9aa4ae'; g.font = `600 19px ${F}`; g.fillText(lab, x * W, 0.72 * H + 46); }
  const ids = Object.keys(LAMPS) as LampId[], n = ids.length, w = (0.7 * W) / n;
  ids.forEach((id, i) => { const x = 0.15 * W + w * (i + 0.5), lit = on.includes(id) && (blink || LAMPS[id].color === 'amber'); g.fillStyle = lit ? (LAMPS[id].color === 'red' ? '#ff3b30' : '#ffb020') : '#1a1f25'; g.fillRect(x - w / 2 + 2, 0.02 * H, w - 4, 0.09 * H); g.fillStyle = lit ? '#0a0c0f' : '#3a424b'; g.font = `700 17px ${F}`; g.fillText(LAMPS[id].label, x, 0.067 * H); });
}

export function clusterTexture() { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { canvas: c, texture: t, g: c.getContext('2d')! }; }
export const CLUSTER_SIZE = [W, H] as const;

export function eldTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 340; const g = c.getContext('2d')!; g.fillStyle = '#0e1217'; g.fillRect(0, 0, 512, 340); g.fillStyle = '#1d6fe0'; g.fillRect(0, 0, 512, 52); g.fillStyle = '#fff'; g.font = `700 26px ${F}`; g.textBaseline = 'middle'; g.fillText('ELD · OFF DUTY', 18, 28);
  g.strokeStyle = '#38424d'; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(60, 80 + i * 34); g.lineTo(494, 80 + i * 34); g.stroke(); } g.fillStyle = '#9aa4ae'; g.font = `600 18px ${F}`; ['OFF', 'SB', 'D', 'ON'].forEach((t, i) => g.fillText(t, 16, 97 + i * 34));
  g.strokeStyle = '#3fd07c'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 131); g.lineTo(180, 131); g.lineTo(180, 199); g.lineTo(200, 199); g.lineTo(200, 165); g.lineTo(380, 165); g.lineTo(380, 97); g.lineTo(494, 97); g.stroke(); g.fillStyle = '#eef2f5'; g.font = `700 30px ${F}`; g.fillText('5:12 drive left', 20, 262); g.fillStyle = '#9aa4ae'; g.font = `600 20px ${F}`; g.fillText('Training screen', 20, 304);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
