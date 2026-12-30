import type { Component, SystemId, T } from '../types';
import type { Progress } from '../store';
import { COMPONENTS, comp, low, rigOf } from './components';
import { SAFETY, SLANG } from './training';

export type QKind = 'find' | 'name' | 'symptom' | 'purpose' | 'vocab' | 'safety';
export interface Question { kind: QKind; id: string; q: T; big?: T; options: { key: string; t: T; ok: boolean; why?: T }[]; critical?: boolean; why: T; after?: T }

export const shuffle = <X,>(a: readonly X[]): X[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Parts too small, hidden or generic to be a fair "point at it" question. */
const SKIP = new Set(['cab-floor', 'cab-shell', 'dashboard', 'cabinet', 'overhead-console', 'sleeper-window', 'brake-spider', 'ps-hose', 'bushing', 'wheel-stud', 'ground-connection', 'fifth-wheel-switch', 'pedals', 'steering-column', 'hood-hinge', 'reflective-tape', 'ssam', 'crank-sensor', 'oil-pressure-sensor', 'trailer-tape', 'trailer-floor', 'trailer-bushing', 'trailer-u-bolt', 'trailer-air-line']);
const INSIDE = new Set(['air-filter', 'brake-shoe', 'brake-pad', 'camshaft', 'clutch', 'connecting-rod', 'crankshaft', 'cylinder-liner', 'diff-gears', 'doc', 'dpf', 'flywheel', 'fuel-injector', 'kingpin', 'piston', 'scr', 'transmission-gears', 'turbo-rotor', 'valve', 'wheel-bearing', 'wheel-seal', 'trailer-bearing', 'trailer-seal', 'trailer-shoe', 'trailer-cam', 'trailer-abs']);
const CABIN = new Set(COMPONENTS.filter((c) => c.sys === 'cabin' && c.id !== 'apu').map((c) => c.id));
export const FINDABLE = COMPONENTS.filter((c) => !SKIP.has(c.id) && !INSIDE.has(c.id) && !CABIN.has(c.id));
const NAMEABLE = COMPONENTS.filter((c) => !SKIP.has(c.id) && !CABIN.has(c.id));

/** Leitner spacing: overdue first, then parts answered wrongly, then new ones, then the rest. */
export function pickNext(pool: Component[], p: Progress, last: string[], sys?: SystemId | null): Component {
  const now = Date.now(), c = pool.filter((x) => (!sys || x.sys === sys) && !last.includes(x.id)), src = c.length ? c : pool;
  const w = (x: Component) => { const r = p.rec[x.id]; if (!r || r.ok + r.bad === 0) return r?.seen ? 3 : 2; if (r.due <= now) return r.box === 0 ? 9 : 5; return 0.25; };
  const ws = src.map(w), sum = ws.reduce((a, b) => a + b, 0); let k = Math.random() * sum; for (let i = 0; i < src.length; i++) { k -= ws[i]; if (k <= 0) return src[i]; } return src[src.length - 1];
}
const others = (c: Component, n: number, ok: (x: Component) => boolean = () => true) => { const same = shuffle(COMPONENTS.filter((x) => x.sys === c.sys && x.id !== c.id && ok(x))), far = shuffle(COMPONENTS.filter((x) => x.sys !== c.sys && ok(x))); return [...same, ...far].slice(0, n); };
const whyPart = (c: Component): T => [`${c.name[0]}: ${c.purpose[0]}. ${c.location[0]}.`, `${c.name[1]}: ${c.purpose[1]}. ${c.location[1]}.`];

/** `truckOnly` keeps questions that are answered on the 3D model on one vehicle, as in the exam. */
export function make(kind: QKind, p: Progress, last: string[] = [], sys?: SystemId | null, truckOnly = false): Question {
  if (kind === 'safety') { const c = SAFETY.filter((x) => !last.includes(x.id)), s = shuffle(c.length ? c : SAFETY)[0]; return { kind, id: s.id, q: s.q, options: shuffle(s.a).map((a, i) => ({ key: String(i), t: a.t, ok: a.ok, why: a.why })), critical: true, why: s.a.find((a) => a.ok)!.why }; }
  if (kind === 'vocab' && Math.random() < 0.35 && !sys) { const c = SLANG.filter((x) => !last.includes('slang:' + x.term)), s = shuffle(c)[0], o = shuffle([s, ...shuffle(SLANG.filter((x) => x !== s)).slice(0, 3)]); return { kind, id: 'slang:' + s.term, q: ['What does this trucking word mean?', 'Что значит это слово?'], big: [s.term, s.term], options: o.map((x) => ({ key: x.term, t: [x.en, `${x.ru} · ${x.en}`] as const, ok: x === s })), why: [`“${s.term}” = ${s.en}`, `«${s.term}» = ${s.ru}`] }; }
  const on3d = kind === 'find' ? FINDABLE : kind === 'name' ? NAMEABLE : null, c = pickNext(on3d ? (truckOnly ? on3d.filter((x) => rigOf(x.id) === 'truck') : on3d) : COMPONENTS, p, last, sys);
  if (kind === 'find') return { kind, id: c.id, q: rigOf(c.id) === 'trailer' ? ['Click this part on the trailer', 'Нажмите на эту деталь на прицепе'] : ['Click this part on the truck', 'Нажмите на эту деталь на грузовике'], big: c.name, options: [], why: whyPart(c) };
  if (kind === 'name') return { kind, id: c.id, q: ['What is the blue part called?', 'Как называется синяя деталь?'], options: shuffle([c, ...others(c, 3)]).map((x) => ({ key: x.id, t: x.name, ok: x === c })), why: whyPart(c) };
  if (kind === 'symptom') { const s = shuffle(c.symptoms)[0], bad = others(c, 3, (x) => x.sys !== c.sys && !x.symptoms.some((y) => y[0] === s[0]) && !c.related.includes(x.id)); return { kind, id: c.id, q: ['A driver says this. Which part could be involved?', 'Водитель говорит это. Какая деталь может быть причиной?'], big: [`“${s[0]}”`, `«${s[1]}»\n“${s[0]}”`], options: shuffle([c, ...bad]).map((x) => ({ key: x.id, t: x.name, ok: x === c })), why: [`This can come from the ${low(c.name[0])}. It is a lead, not a diagnosis.`, `Причиной может быть: ${low(c.name[1])}. Это версия, а не диагноз.`] }; }
  if (kind === 'purpose') return { kind, id: c.id, q: ['What does this part do?', 'Для чего нужна эта деталь?'], big: c.name, options: shuffle([c, ...others(c, 3)]).map((x) => ({ key: x.id, t: x.purpose, ok: x === c })), why: whyPart(c) };
  const o = shuffle([c, ...others(c, 3)]), toRu = Math.random() < 0.5; return { kind: 'vocab', id: c.id, q: toRu ? ['Choose the Russian translation', 'Выберите перевод на русский'] : ['Choose the English word', 'Выберите слово на английском'], big: toRu ? [c.name[0], c.name[0]] : [c.name[1], c.name[1]], options: o.map((x) => ({ key: x.id, t: toRu ? ([x.name[1], x.name[1]] as const) : ([x.name[0], x.name[0]] as const), ok: x === c })), why: [`${c.name[0]} = ${c.name[1]}. Mechanics also say: ${c.mechanic}.`, `${c.name[0]} = ${c.name[1]}. Механики ещё говорят: ${c.mechanic}.`] };
}

export const EXAM_PLAN: QKind[] = ['find', 'name', 'purpose', 'safety', 'symptom', 'find', 'vocab', 'safety', 'name', 'symptom', 'find', 'purpose', 'safety', 'vocab', 'name', 'find', 'symptom', 'safety', 'purpose', 'find', 'vocab', 'safety', 'name', 'symptom'];
export const PASS = 0.85;

export function systemScores(p: Progress) {
  const m = new Map<SystemId, { ok: number; bad: number; n: number; known: number }>(); for (const c of COMPONENTS) { const e = m.get(c.sys) ?? { ok: 0, bad: 0, n: 0, known: 0 }, r = p.rec[c.id]; e.n++; if (r) { e.ok += r.ok; e.bad += r.bad; e.known += +(r.box > 0); } m.set(c.sys, e); }
  return [...m].map(([sys, e]) => ({ sys, ...e, rate: e.ok + e.bad ? e.ok / (e.ok + e.bad) : null }));
}
export { comp };
