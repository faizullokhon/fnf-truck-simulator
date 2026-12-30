import type { PartNode } from '../types';

/** Only used by `vite build --mode single`: every model is stored inside the HTML file. */
const glb = import.meta.glob<string>(['../../public/models/*.glb', '!../../public/models/*.plain.glb'], { query: '?inline', import: 'default' }), parts = import.meta.glob<PartNode[]>('../../public/models/*.parts.json', { import: 'default' });
export async function embedded(name: string) { const k = `../../public/models/${name}`; return { glb: await glb[k + '.glb'](), parts: await parts[k + '.parts.json']() }; }
