import { BY_ID, COMPONENTS } from './components';
import { FAQ, ISSUES, type Issue } from './issues';

const STOP = new Set(['the', 'my', 'is', 'it', 'its', 'im', 'on', 'in', 'to', 'of', 'and', 'не', 'на', 'из', 'от', 'мой', 'меня', 'что', 'это']);
export const norm = (x: string) => x.toLowerCase().replace(/ё/g, 'е').replace(/[’'`]/g, '').replace(/[^\p{L}\d]+/gu, ' ').trim();
/** Words the driver used have to appear; the title and driver phrases count more than the hidden keywords. */
function rank(q: string, strong: string, weak: string) {
  const w = norm(q).split(' ').filter((x) => x.length > 1 && !STOP.has(x)); if (!w.length) return 0; let s = (' ' + weak + ' ').includes(' ' + norm(q) + ' ') ? 6 : 0, hit = 0; strong = ' ' + strong; weak = ' ' + weak;
  for (const x of w) { const k = x.length > 5 ? x.slice(0, -2) : x; if (strong.includes(' ' + k)) { s += 3; hit++; } else if (weak.includes(' ' + k)) { s += 1; hit++; } } return hit === w.length ? s + 10 : hit / w.length >= 0.5 ? s : 0;
}
const text = (i: Issue) => ({ strong: norm([...i.title, ...i.say.flat()].join(' ')), weak: norm(i.words + ' ' + i.now.flat().join(' ') + ' ' + i.could.join(' ') + ' ' + i.parts.flatMap((p) => [...(BY_ID[p]?.name ?? [])]).join(' ')) });
const INDEX = ISSUES.map((x) => ({ x, ...text(x) })), FINDEX = FAQ.map((x) => ({ x, strong: norm(x.q.join(' ')), weak: norm(x.words + ' ' + x.a.join(' ')) }));
const run = <X,>(q: string, ix: { x: X; strong: string; weak: string }[]) => ix.map((e) => ({ x: e.x, r: rank(q, e.strong, e.weak) })).filter((e) => e.r > 0).sort((a, b) => b.r - a.r).map((e) => e.x);
export const findIssues = (q: string) => (norm(q) ? run(q, INDEX) : ISSUES);
export const findFaq = (q: string) => (norm(q) ? run(q, FINDEX) : FAQ);
/** Part names in both languages plus what mechanics and drivers call them. Spaces and hyphens do not matter: "mudflap" finds "mud flap". */
export function findParts(q: string) {
  const f = (x: string) => norm(x).replace(/ /g, ''), k = f(q); if (!k) return [];
  const exact = COMPONENTS.map((c) => { const n = f(c.name[0]), r = f(c.name[1]), m = f(c.mechanic + ' ' + c.driver); return { c, w: n.startsWith(k) || r.startsWith(k) ? 0 : n.includes(k) || r.includes(k) ? 1 : m.includes(k) ? 2 : 9 }; }).filter((x) => x.w < 9).sort((a, b) => a.w - b.w).slice(0, 30).map((x) => x.c);
  return exact.length ? exact : byWords(q);
}
/** Another word order or a longer name: "steering gearbox" still finds "Steering gear (gearbox)", "fuse boxes" finds the fuse box. */
const PLAIN = new Set(['and', 'the', 'with', 'for', 'where', 'relevant', 'equipment', 'system']);
function byWords(q: string) {
  const words = norm(q).split(' ').filter((x) => x.length > 2 && !STOP.has(x) && !PLAIN.has(x)).map((x) => (x.length > 6 ? x.slice(0, -2) : x.length > 3 ? x.replace(/(e?s|ы|и|а)$/, '') : x)); if (words.length < 2 && !/s$/.test(norm(q)) && !PLAIN.has(norm(q).split(' ').pop() ?? '')) return [];
  const has = (t: string, w: string) => (' ' + t).includes(' ' + w);
  return COMPONENTS.map((c) => { const n = norm(c.name.join(' ')), all = n + ' ' + norm(c.mechanic + ' ' + c.driver), hit = words.filter((w) => has(all, w)).length; return { c, s: hit / words.length + words.filter((w) => has(n, w)).length / words.length / 2 }; }).filter((x) => x.s >= 0.75).sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.c);
}
