import { create } from 'zustand';
import type { Lang, LampId, Rig, T } from './types';
import { COMPONENTS, rigOf } from './data/components';
import { FLOWS } from './data/flows';
import { GEN } from './data/fleet';
import { ISSUES } from './data/issues';
import { TOURS } from './data/tours';
import { PARKED, type Gauges } from './scene/cluster';

export type Mode = 'learn' | 'find' | 'name' | 'symptom' | 'vocab' | 'call' | 'estimate' | 'exam' | 'progress' | 'accuracy' | 'fleet' | 'help' | 'vin' | 'wear' | 'pretrip' | 'specs';
/** Modes that only work on the tractor. The others keep whatever stands on the floor. */
const TRACTOR = new Set<Mode>(['call', 'estimate', 'exam', 'fleet', 'help']);
export type Quality = 'auto' | 'low' | 'medium' | 'high';
export interface Sel { id: string; inst: string | null }
export type Effect = { type: 'steam' | 'smoke' | 'drip' | 'hiss' | 'glow' | 'flat' | 'puddle'; at: readonly [number, number, number]; color?: string; dir?: readonly [number, number, number]; part?: string; inst?: string; size?: number };

/** Learning record for one part: Leitner box 0-4 plus counts. */
export interface Rec { box: number; ok: number; bad: number; due: number; seen: boolean }
export interface WrongAnswer { at: number; mode: string; q: T; given: T; right: T; id?: string }
export interface ExamResult { at: number; score: number; passed: boolean; criticalOk: boolean; seconds: number }
export interface Progress { name: string; rec: Record<string, Rec>; wrong: WrongAnswer[]; exams: ExamResult[]; seconds: number; calls: Record<string, number>; hiw: string[]; estimates: Record<string, number> }

const KEY = 'fnf-truck-sim-v1';
const fresh = (): Progress => ({ name: '', rec: {}, wrong: [], exams: [], seconds: 0, calls: {}, hiw: [], estimates: {} });
interface Saved { lang: Lang; quality: Quality; progress: Progress; gen: string; year: number; welcomed: boolean }
function load(): Partial<Saved> { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>; } catch { return {}; } }

export interface State {
  lang: Lang; quality: Quality; mode: Mode; rig: Rig; gen: string; year: number; swapping: boolean; notice: T | null; welcomed: boolean; issue: string | null; ready: boolean; loadPct: number; error: string | null;
  sel: Sel | null; hood: boolean; doors: boolean; xray: boolean; explode: number; explodeScope: string | null; isolate: 'part' | 'system' | null; isolateSys: string | null;
  hideBody: boolean; clearCab: boolean; labels: boolean; removed: Record<string, boolean>; walk: boolean; view: { id: string; n: number };
  hiw: { id: string; step: number | null; playing: boolean; speed: number; n: number } | null;
  effects: Effect[]; faults: string[]; mark: { id: string; look: 'hi' | 'fault' } | null; glow: string[]; gone: Sel[]; tour: { id: string; i: number } | null; vin: string; vinGo: boolean; practice: string | null; lamps: LampId[]; gauges: Gauges; dashMsg: string | null;
  progress: Progress; leftOpen: boolean; rightOpen: boolean; pickHandler: ((id: string) => void) | null; focusN: number;
  set: (p: Partial<State>) => void;
  t: (x: T) => string;
  select: (id: string | null, inst?: string | null) => void;
  setMode: (m: Mode) => void;
  setRig: (r: Rig) => void;
  goView: (id: string) => void;
  startHiw: (id: string | null) => void;
  reset: () => void;
  toggleWheel: (grp: string) => void;
  pickTruck: (gen: string, year: number) => void;
  openIssue: (id: string | null) => void;
  startTour: (id: string | null, i?: number) => void;
  hidePart: () => void;
  answer: (id: string, ok: boolean) => void;
  miss: (w: Omit<WrongAnswer, 'at'>) => void;
  patchProgress: (f: (p: Progress) => Progress) => void;
}

const saved = load();
const clean = { sel: null, hood: false, doors: false, xray: false, explode: 0, explodeScope: null, isolate: null, isolateSys: null, hideBody: false, clearCab: false, removed: {}, walk: false, hiw: null, effects: [], faults: [], mark: null, glow: [] as string[], gone: [] as Sel[], tour: null, lamps: [] as LampId[], gauges: PARKED, dashMsg: null } satisfies Partial<State>;

export const useApp = create<State>((set, get) => ({ vin: '', vinGo: false, rig: 'truck',
  lang: saved.lang ?? 'en', quality: saved.quality ?? 'auto', mode: 'learn', gen: saved.gen && GEN[saved.gen] ? saved.gen : 'cascadia-new', year: saved.gen && GEN[saved.gen] ? (saved.year ?? 2020) : 2020, swapping: false, notice: null, welcomed: saved.welcomed ?? false, issue: null, practice: null, ready: false, loadPct: 0, error: null, ...clean,
  labels: true, view: { id: 'start', n: 0 }, progress: { ...fresh(), ...saved.progress }, leftOpen: false, rightOpen: !saved.welcomed, pickHandler: null, focusN: 0,
  set: (p) => set(p),
  t: (x) => x[get().lang === 'ru' ? 1 : 0],
  select: (id, inst = null) => {
    if (!id) return set({ sel: null, isolate: get().isolate === 'part' ? null : get().isolate });
    const p = get().progress, r = p.rec[id] ?? { box: 0, ok: 0, bad: 0, due: 0, seen: false };
    set({ rig: rigOf(id), sel: { id, inst }, focusN: get().focusN + 1, rightOpen: true, welcomed: true, walk: false, progress: r.seen || get().mode !== 'learn' ? p : { ...p, rec: { ...p.rec, [id]: { ...r, seen: true } } } });
  },
  setRig: (rig) => set({ ...clean, rig, welcomed: true, labels: get().mode === 'learn', rightOpen: get().mode !== 'learn', leftOpen: false, view: { id: 'start', n: get().view.n + 1 } }),
  setMode: (mode) => set({ ...clean, mode, rig: mode === 'wear' ? 'trailer' : TRACTOR.has(mode) || mode === 'pretrip' ? 'truck' : get().rig, issue: null, pickHandler: null, hood: false, labels: mode === 'learn', rightOpen: mode !== 'learn', leftOpen: false, view: { id: 'start', n: get().view.n + 1 } }),
  goView: (id) => set({ view: { id, n: get().view.n + 1 }, walk: false, sel: null, isolate: get().isolate === 'part' ? null : get().isolate, ...(id === 'engine' ? { hood: true } : {}) }),
  startHiw: (id) => set(id ? { ...clean, rig: FLOWS.find((f) => f.id === id)?.rig ?? 'truck', welcomed: true, hiw: { id, step: null, playing: true, speed: 1, n: Date.now() }, rightOpen: true, labels: false } : { hiw: null, labels: true, hood: get().hood }),
  reset: () => set({ ...clean, labels: get().mode === 'learn', view: { id: 'start', n: get().view.n + 1 }, ...(get().mode === 'learn' ? {} : { effects: get().effects, faults: get().faults, lamps: get().lamps, gauges: get().gauges, dashMsg: get().dashMsg, mark: get().mark, hood: get().hood }) }),
  pickTruck: (gen, year) => set({ rig: 'truck', gen, year, sel: null, view: { id: 'start', n: get().view.n + 1 } }),
  startTour: (id, i = 0) => {
    const stop = TOURS.find((x) => x.id === id)?.stops[i]; if (!id || !stop) return set({ tour: null, sel: null, hood: false, view: { id: 'start', n: get().view.n + 1 } });
    if (get().mode !== 'learn') get().setMode('learn'); set({ tour: { id, i }, isolate: null, isolateSys: null, xray: false, explodeScope: null, hiw: null }); get().select(stop.part, stop.inst ?? null);
  },
  hidePart: () => { const x = get().sel; if (x) set({ gone: [...get().gone, x], sel: null, isolate: null }); },
  openIssue: (id) => { if (get().mode !== 'help') get().setMode('help'); const i = ISSUES.find((x) => x.id === id); set({ issue: id, rig: i ? rigOf(i.parts[0]) : get().rig }); },
  toggleWheel: (g) => set({ removed: { ...get().removed, [g]: !get().removed[g] } }),
  answer: (id, ok) => get().patchProgress((p) => {
    const r = p.rec[id] ?? { box: 0, ok: 0, bad: 0, due: 0, seen: true }, box = ok ? Math.min(4, r.box + 1) : 0;
    const wait = [2 * 60e3, 10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5][box]; // minutes, then days
    return { ...p, rec: { ...p.rec, [id]: { box, ok: r.ok + +ok, bad: r.bad + +!ok, due: Date.now() + wait, seen: true } } };
  }),
  miss: (w) => get().patchProgress((p) => ({ ...p, wrong: [{ ...w, at: Date.now() }, ...p.wrong].slice(0, 80) })),
  patchProgress: (f) => set({ progress: f(get().progress) }),
}));

let timer = 0;
useApp.subscribe((s, o) => {
  if (s.lang === o.lang && s.quality === o.quality && s.progress === o.progress && s.gen === o.gen && s.year === o.year && s.welcomed === o.welcomed) return;
  clearTimeout(timer);
  timer = window.setTimeout(() => { const { lang, quality, progress, gen, year, welcomed } = useApp.getState(); try { localStorage.setItem(KEY, JSON.stringify({ lang, quality, progress, gen, year, welcomed })); } catch { /* private mode: progress lasts for this visit */ } }, 300);
});
// Count learning time only while the tab is visible and somebody is using it.
let last = Date.now();
if (typeof window !== 'undefined') {
  for (const e of ['pointermove', 'keydown', 'pointerdown', 'wheel']) window.addEventListener(e, () => { last = Date.now(); }, { passive: true });
  window.setInterval(() => { if (!document.hidden && Date.now() - last < 60e3) useApp.getState().patchProgress((p) => ({ ...p, seconds: p.seconds + 10 })); }, 10e3);
}

export function completion(p: Progress) {
  const known = COMPONENTS.filter((c) => (p.rec[c.id]?.ok ?? 0) > 0).length, seen = COMPONENTS.filter((c) => p.rec[c.id]?.seen).length, calls = Object.values(p.calls).filter((v) => v >= 0.7).length, exam = p.exams.some((e) => e.passed);
  return { seen, known, calls, exam, total: COMPONENTS.length };
}
