import type { Component, FamilyId, LampId, Rig, Status, SystemId, T } from '../types';

// The database is plain text so that a trainer can edit it without touching code.
const files = import.meta.glob('./components/*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const pair = (s: string, where: string): T => {
  const [en, ru] = s.split(' = ').map((x) => x.trim());
  if (!en || !ru) throw new Error(`${where}: expected "English = Russian", got "${s}"`);
  return [en, ru];
};
const list = (s: string, where: string): T[] => s.split(' ; ').map((x) => pair(x, where));

export function parseComponents(text: string): Component[] {
  return text.split(/^# /m).slice(1).map((block) => {
    const [head, ...lines] = block.trim().split('\n');
    const [id, sys, st, family, en, ru] = head.split('|').map((x) => x.trim());
    const f: Record<string, string> = {};
    for (const l of lines) f[l[0]] = l.slice(2).trim();
    const [mechanic, driver] = f.t.split('|').map((x) => x.trim());
    return {
      id, sys: sys as SystemId, status: st[0] as Status, config: st.endsWith('*'), family: family as FamilyId, name: [en, ru] as const, mechanic, driver,
      location: pair(f.l, id), purpose: pair(f.p, id), how: pair(f.h, id), fail: pair(f.f, id), symptoms: list(f.s, id), causes: list(f.c, id),
      related: f.r.split(',').map((x) => x.trim()), lamps: f.w === 'none' ? [] : (f.w.split(',').map((x) => x.trim()) as LampId[]),
    };
  });
}

const order = ['engine', 'cooling', 'fuel_intake', 'electrical_steering', 'brakes', 'suspension_driveline', 'aftertreatment_wheels', 'coupling_cabin', 'body', 'trailer'];
export const COMPONENTS: Component[] = order.flatMap((n) => parseComponents(files[`./components/${n}.txt`]));
export const BY_ID: Record<string, Component> = Object.fromEntries(COMPONENTS.map((c) => [c.id, c]));
/** Which vehicle a part belongs to. */
export const rigOf = (id: string): Rig => (BY_ID[id]?.sys === 'trailer' ? 'trailer' : 'truck');
export const comp = (id: string): Component => BY_ID[id];

/** Lower case for use inside a sentence. Abbreviations (CB, DPF, DT12) and single letters (U-bolt, S-cam) keep their capitals. */
export const low = (x: string) => x.replace(/[\p{L}\d]+/gu, (w) => (w.length === 1 || /\p{Lu}.*\p{Lu}/u.test(w) ? w : w.toLowerCase()));
