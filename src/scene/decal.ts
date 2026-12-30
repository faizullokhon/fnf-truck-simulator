import * as THREE from 'three';
import { LOGO_BOX, LOGO_GREEN, LOGO_LIME } from '../ui/logo';

const [X, Y, W, H] = LOGO_BOX; let door: THREE.CanvasTexture | null = null, side: THREE.CanvasTexture | null = null;
function sheet(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function logo(g: CanvasRenderingContext2D, x: number, y: number, w: number) { g.save(); g.translate(x, y); g.scale(w / W, w / W); g.translate(-X, -Y); g.fillStyle = '#6fae00'; g.fill(new Path2D(LOGO_LIME)); g.fillStyle = '#12894f'; g.fill(new Path2D(LOGO_GREEN)); g.restore(); }
/** On white paint the bright lime of the logo is hard to read, so the truck lettering uses darker shades of the same two greens. */
export const logoDecal = () => (side ??= sheet(1024, Math.round((1024 * H) / W), (g) => logo(g, 0, 0, 1024)));
export const doorDecal = () => (door ??= sheet(1024, 595, (g) => { logo(g, 62, 0, 900); g.fillStyle = '#1b1e23'; g.textAlign = 'center'; g.font = '700 82px "Sofia Sans Semi Condensed Variable", Arial, sans-serif'; g.fillText('USDOT 3291459', 512, 452); g.fillText('MC 1042376', 512, 552); }));
