import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownUp, Box, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, ClipboardCheck, Combine, Container, Disc3, DoorOpen, Eye, FileText, Footprints, Gauge, GraduationCap, Languages, Layers, LifeBuoy, Maximize, Menu, Phone, PlayCircle, RotateCcw, Route, ScanEye, ScanLine, Search, Settings2, ShieldCheck, Tag, Target, Trophy, Truck, Video, Wrench, X } from 'lucide-react';
import { completion, useApp, type Mode, type Quality } from '../store';
import { COMPONENTS } from '../data/components';
import { SYSTEMS } from '../data/reference';
import { EXPLODE, viewsOf } from '../data/trucks';
import { GEN, MAKES } from '../data/fleet';
import { LOGO_BOX, LOGO_GREEN, LOGO_LIME } from './logo';
import { FLOWS } from '../data/flows';
import { findIssues, findParts } from '../data/search';
import { TOURS } from '../data/tours';
import { useOverlay } from '../scene/Viewer';
import type { T } from '../types';
import { Bar, Seg, useT } from './bits';

function usePop() { const [open, set] = useState(false), ref = useRef<HTMLDivElement>(null); useEffect(() => { if (!open) return; const f = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) set(false); }; document.addEventListener('pointerdown', f); document.addEventListener('keydown', f); return () => { document.removeEventListener('pointerdown', f); document.removeEventListener('keydown', f); }; }, [open]); return { open, set, ref }; }

export const Logo = () => <svg viewBox={LOGO_BOX.join(' ')} aria-hidden="true" className="logo"><path fill="#a1ed07" d={LOGO_LIME} /><path fill="#1fc070" d={LOGO_GREEN} /></svg>;

export function TopBar() {
  const t = useT(), s = useApp(), gfx = usePop(), c = completion(s.progress), ov = useOverlay(), [full, setFull] = useState(false), g = GEN[s.gen], make = MAKES.find((m) => m.id === g.make)!.name;
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const Q: Record<Quality, T> = { auto: ['Automatic', 'Автоматически'], low: ['Low: office laptop', 'Низкое: офисный ноутбук'], medium: ['Medium', 'Среднее'], high: ['High', 'Высокое'] };
  const home = () => { s.setMode('learn'); useApp.setState({ welcomed: false, rightOpen: true }); };
  return (
    <header className="top flex items-center gap-[6px] sm:gap-2 border-b border-[var(--line)] bg-[var(--pan)] px-2 sm:px-3 lg:gap-3 lg:px-4">
      <button className="btn icon lg:!hidden" aria-label={t(['Parts and training', 'Детали и обучение'])} aria-expanded={s.leftOpen} onClick={() => s.set({ leftOpen: !s.leftOpen })}><Menu size={19} /></button>
      <button className="flex min-w-0 items-center gap-3 border-0 bg-transparent p-0 text-left" onClick={home} aria-label={t(['FNF Global Fleet Training Simulator, start page', 'FNF Global Fleet Training Simulator, начало'])}><Logo /><span className="h hidden truncate text-[18px] font-[560] text-[#dfe4e9] xl:block">Fleet Training Simulator</span></button>
      <div className="flex min-w-0 flex-1 items-center gap-2 lg:ml-3">
        <button className={`btn min-w-0 max-sm:!px-[9px] ${s.mode === 'fleet' ? 'on' : ''}`} aria-pressed={s.mode === 'fleet'} onClick={() => s.setMode(s.mode === 'fleet' ? 'learn' : 'fleet')} title={t(['Change the truck', 'Сменить грузовик'])}>{s.rig === 'trailer' ? <><Container size={17} className="flex-none max-sm:hidden" /><span className="truncate">{t(['53 ft trailer', 'Прицеп 53 фута'])}</span></> : <><Truck size={17} className="flex-none max-sm:hidden" /><span className="truncate"><span className="max-md:hidden">{make} </span>{g.model} <span className="num">{s.year}</span></span></>}<ChevronDown size={15} className="flex-none max-sm:hidden" /></button>
        <button className={`btn max-sm:icon ${s.mode === 'help' ? 'on' : ''}`} aria-pressed={s.mode === 'help'} onClick={() => (s.mode === 'help' ? s.setMode('learn') : s.openIssue(null))} aria-label={t(['Common problems', 'Частые проблемы'])}><LifeBuoy size={17} className="flex-none" /><span className="max-sm:hidden">{t(['Common problems', 'Частые проблемы'])}</span></button>
      </div>
      <button className="hidden w-[166px] rounded-[5px] border-0 bg-transparent p-1 text-left xl:block" onClick={() => s.setMode('progress')} title={t(['My progress', 'Мой прогресс'])}><span className="mb-1 flex justify-between gap-2 whitespace-nowrap text-[12.5px] text-[#cfd5db]"><span>{t(['Parts learned', 'Изучено деталей'])}</span><span className="num">{c.known}/{c.total}</span></span><Bar v={c.known / c.total} color="#1fc070" /></button>
      <button className="btn !px-[10px]" onClick={() => s.set({ lang: s.lang === 'en' ? 'ru' : 'en' })} aria-label={s.lang === 'en' ? 'Переключить на русский' : 'Switch to English'} title={s.lang === 'en' ? 'Русский' : 'English'}><Languages size={17} className="max-sm:hidden" />{s.lang === 'en' ? 'EN' : 'RU'}</button>
      <div className="relative max-sm:hidden" ref={gfx.ref}><button className="btn icon" aria-expanded={gfx.open} aria-label={t(['Graphics quality', 'Качество графики'])} title={t(['Graphics quality', 'Качество графики'])} onClick={() => gfx.set(!gfx.open)}><Settings2 size={18} /></button>
        {gfx.open && <div className="pop right-0 top-[46px] w-[260px]"><h3 className="m-0 px-2 pt-1 pb-2 text-[17px]">{t(['Graphics quality', 'Качество графики'])}</h3>{(Object.keys(Q) as Quality[]).map((q) => <button key={q} className={`row ${s.quality === q ? 'on' : ''}`} onClick={() => s.set({ quality: q })}>{t(Q[q])}{q === 'auto' && s.quality === 'auto' && <span className="ml-auto text-[13px] text-[var(--mut)]">{t(Q[ov.level]).split(':')[0]}</span>}</button>)}<p className="num m-0 border-t border-[var(--line)] px-2 pt-2 pb-1 text-[13px] text-[var(--mut)]">{ov.fps ? `${ov.fps} fps ${t(['while moving', 'в движении'])}` : t(['Drawn only when something moves', 'Рисуется, только когда есть движение'])}</p></div>}</div>
      <button className="btn icon max-md:!hidden" aria-label={t(['Full screen', 'Во весь экран'])} title={t(['Full screen', 'Во весь экран'])} onClick={() => { if (full) void document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => undefined); }}><Maximize size={17} /></button>
    </header>
  );
}

const GROUPS: { name: T; modes: { id: Mode; name: T; icon: typeof Eye }[] }[] = [
  { name: ['On the job', 'В работе'], modes: [{ id: 'help', name: ['Common problems', 'Частые проблемы'], icon: LifeBuoy }, { id: 'call', name: ['Driver is calling', 'Звонит водитель'], icon: Phone }, { id: 'vin', name: ['VIN lookup', 'Поиск по VIN'], icon: ScanLine }, { id: 'estimate', name: ['Repair estimates', 'Сметы на ремонт'], icon: FileText }] },
  { name: ['Look it up', 'Справочник'], modes: [{ id: 'pretrip', name: ['Pre-trip checklist', 'Осмотр перед рейсом'], icon: ClipboardCheck }, { id: 'wear', name: ['Tire wear', 'Износ шин'], icon: Disc3 }, { id: 'specs', name: ['Numbers and service', 'Цифры и ТО'], icon: Gauge }] },
  { name: ['Practice', 'Тренировка'], modes: [{ id: 'find', name: ['Find the part', 'Найди деталь'], icon: Target }, { id: 'name', name: ['Name the part', 'Назови деталь'], icon: Tag }, { id: 'symptom', name: ['Match the symptom', 'Симптом и деталь'], icon: CircleHelp }, { id: 'vocab', name: ['Mechanic vocabulary', 'Словарь механика'], icon: Languages }] },
  { name: ['Results', 'Результаты'], modes: [{ id: 'exam', name: ['Final exam', 'Итоговый экзамен'], icon: GraduationCap }, { id: 'progress', name: ['My progress', 'Мой прогресс'], icon: Trophy }] },
  { name: ['About the trucks', 'О грузовиках'], modes: [{ id: 'fleet', name: ['Trucks by year', 'Грузовики по годам'], icon: Truck }, { id: 'accuracy', name: ['Accuracy register', 'Реестр точности'], icon: ShieldCheck }] },
];

export function LeftSidebar() {
  const t = useT(), s = useApp(), [q, setQ] = useState(''), [open, setOpen] = useState<string | null>(null), [tab, setTab] = useState<'parts' | 'train'>('parts');
  useEffect(() => { setTab(s.mode === 'learn' ? 'parts' : 'train'); }, [s.mode]);
  const isVin = /^[A-HJ-NPR-Z\d]{17}$/i.test(q.replace(/[\s-]/g, ''));
  const hits = useMemo(() => findParts(q), [q]), probs = useMemo(() => (q.trim().length > 1 ? findIssues(q).slice(0, hits.length ? 5 : 12) : []), [q, hits]);
  const go = (id: string) => { if (s.mode !== 'learn') s.setMode('learn'); useApp.getState().set({ leftOpen: false, hiw: null }); useApp.getState().select(id); };
  const item = (c: (typeof COMPONENTS)[number]) => <button key={c.id} className={`row !py-[5px] ${s.sel?.id === c.id ? 'on' : ''}`} onClick={() => go(c.id)}><span className="min-w-0 flex-1">{t(c.name)}{s.lang === 'ru' && <span className="ruen">{c.name[0]}</span>}</span>{(s.progress.rec[c.id]?.box ?? 0) > 0 && <span className="h-[7px] w-[7px] flex-none rounded-full bg-[var(--ok)]" title={t(['Answered correctly', 'Отвечено верно'])} />}</button>;
  return (
    <nav className={`left flex flex-col overflow-hidden border-r border-[var(--line)] bg-[var(--pan)] ${s.leftOpen ? 'open' : ''}`} aria-label={t(['Parts and modes', 'Детали и режимы'])}>
      <div className="p-3 pb-2"><div className="relative"><Search size={16} className="pointer-events-none absolute left-[11px] top-[11px] text-[var(--dim)]" /><input className="field !pl-[34px]" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(['Search parts and problems', 'Детали и проблемы'])} aria-label={t(['Search parts and driver problems', 'Поиск деталей и проблем'])} />{q && <button className="absolute right-[7px] top-[7px] rounded border-0 bg-transparent p-1 text-[var(--mut)]" aria-label={t(['Clear', 'Очистить'])} onClick={() => setQ('')}><X size={16} /></button>}</div>
        {!q.trim() && <Seg className="mt-2" value={tab} onChange={(v) => { if (v === 'parts' && s.mode !== 'learn') s.setMode('learn'); useApp.setState({ leftOpen: true }); setTab(v as 'parts' | 'train'); }} items={[['parts', ['Parts', 'Детали']], ['train', ['Training', 'Обучение']]]} />}</div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {isVin && <button className="row on mb-2" onClick={() => { useApp.setState({ vin: q.trim(), vinGo: true, leftOpen: false }); setQ(''); s.setMode('vin'); }}><ScanLine size={17} className="flex-none" /><span>{t(['Look up this VIN', 'Найти по VIN'])}<span className="ruen num">{q.trim().toUpperCase()}</span></span></button>}
        {q.trim() ? isVin ? null : (hits.length || probs.length ? <>{hits.length > 0 && <h3 className="mx-[9px] mt-1 mb-1 text-[15px] text-[var(--mut)]">{t(['Parts', 'Детали'])}</h3>}{hits.map(item)}{probs.length > 0 && <h3 className="mx-[9px] mt-3 mb-1 text-[15px] text-[var(--mut)]">{t(['Driver problems', 'Проблемы водителей'])}</h3>}{probs.map((x) => <button key={x.id} className="row !py-[5px]" onClick={() => { useApp.setState({ leftOpen: false }); s.openIssue(x.id); }}><LifeBuoy size={16} className="flex-none text-[var(--dim)]" /><span>{t(x.title)}</span></button>)}</> : <p className="px-2 text-[var(--mut)]">{t(['Nothing found. Try “hose”, “no power” or “брызговик”.', 'Ничего не найдено. Попробуйте «патрубок», «не тянет» или “hose”.'])}</p>) : <>
          {tab === 'train' && GROUPS.map((g) => <section key={g.name[0]} className="mb-3"><h3 className="mx-[9px] mt-2 mb-1 text-[15px] text-[var(--mut)]">{t(g.name)}</h3>{g.modes.map((m) => <button key={m.id} className={`row ${s.mode === m.id ? 'on' : ''}`} aria-current={s.mode === m.id} onClick={() => s.setMode(m.id)}><m.icon size={17} strokeWidth={1.7} className="flex-none" />{t(m.name)}</button>)}</section>)}
          {tab === 'parts' && <section className="mb-2"><h3 className="mx-[9px] mt-2 mb-1 text-[15px] text-[var(--mut)]">{t(['Guided tours', 'Туры'])}</h3>{TOURS.map((x) => <button key={x.id} className={`row ${s.tour?.id === x.id ? 'on' : ''}`} onClick={() => { useApp.setState({ leftOpen: false }); s.startTour(x.id, 0); }}><Route size={16} strokeWidth={1.7} className="flex-none" /><span className="flex-1">{t(x.name)}</span><span className="num text-[12.5px] text-[var(--dim)]">{x.stops.length}</span></button>)}<h3 className="mx-[9px] mt-3 mb-1 text-[15px] text-[var(--mut)]">{t(['Systems', 'Системы'])}</h3></section>}
          {tab === 'parts' && SYSTEMS.map((y) => { const list = COMPONENTS.filter((c) => c.sys === y.id), o = open === y.id, iso = s.isolate === 'system' && s.isolateSys === y.id; return <div key={y.id}><div className="flex items-center"><button className="row" aria-expanded={o} onClick={() => setOpen(o ? null : y.id)}>{o ? <ChevronDown size={15} /> : <ChevronRight size={15} />}<span className="flex-1">{t(y.name)}</span><span className="num text-[12.5px] text-[var(--dim)]">{list.length}</span></button><button className={`btn sm !w-[34px] flex-none !p-0 ${iso ? 'on' : '!border-transparent !bg-transparent'}`} title={t(['Show only this system', 'Показать только эту систему'])} aria-label={`${t(['Show only', 'Показать только'])}: ${t(y.name)}`} aria-pressed={iso} onClick={() => { if (s.mode !== 'learn') s.setMode('learn'); useApp.setState(iso ? { isolate: null, isolateSys: null } : { rig: y.id === 'trailer' ? 'trailer' : 'truck', isolate: 'system', isolateSys: y.id, sel: null, hiw: null, explodeScope: null, leftOpen: false }); }}><ScanEye size={16} /></button></div>{o && <div className="ml-[16px] border-l border-[var(--line)] pl-1">{list.map(item)}</div>}</div>; })}
        </>}
      </div>
      <label className="flex items-center gap-3 border-t border-[var(--line)] px-3 py-2 sm:hidden"><span className="flex-none text-[13px] text-[var(--mut)]">{t(['Graphics', 'Графика'])}</span><select className="field" value={s.quality} onChange={(e) => s.set({ quality: e.target.value as Quality })}><option value="auto">{t(['Automatic', 'Автоматически'])}</option><option value="low">{t(['Low', 'Низкая'])}</option><option value="medium">{t(['Medium', 'Средняя'])}</option><option value="high">{t(['High', 'Высокая'])}</option></select></label>
    </nav>
  );
}

interface ToolProps { hot?: string; icon: typeof Eye; name: T; on?: boolean; press: () => void; off?: boolean; exp?: boolean }
function Tool({ icon: I, name, on, press, off, exp, hot }: ToolProps) { const t = useT(); return <button className={`tool ${on ? 'on' : ''}`} title={t(name) + (hot ? ` (${hot})` : '')} aria-label={t(name)} aria-keyshortcuts={hot} aria-pressed={exp === undefined ? !!on : undefined} aria-expanded={exp} disabled={off} onClick={press}><I /><span>{t(name)}</span></button>; }

export function Toolbar() {
  const t = useT(), s = useApp(), pop = usePop(), [menu, setMenu] = useState<'view' | 'explode' | 'hiw' | 'show' | null>(null); const toggle = (m: typeof menu) => { const same = pop.open && menu === m; setMenu(m); pop.set(!same); }; const is = (m: string) => pop.open && menu === m;
  // On a narrow window the row scrolls. Arrows show that there is more, for people without a touch screen.
  const track = useRef<HTMLDivElement>(null), [more, setMore] = useState({ l: false, r: false }), slide = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const measure = useCallback(() => { const e = track.current; if (!e) return; const l = e.scrollLeft > 4, r = e.scrollLeft + e.clientWidth < e.scrollWidth - 4; setMore((m) => (m.l === l && m.r === r ? m : { l, r })); }, []);
  useEffect(() => { const e = track.current!, o = new ResizeObserver(measure), wheel = (ev: WheelEvent) => { if (e.scrollWidth > e.clientWidth + 4 && Math.abs(ev.deltaY) > Math.abs(ev.deltaX)) { ev.preventDefault(); e.scrollLeft += ev.deltaY; } }; o.observe(e); e.addEventListener('wheel', wheel, { passive: false }); return () => { o.disconnect(); e.removeEventListener('wheel', wheel); }; }, [measure]);
  useEffect(measure, [measure, s.lang, s.rightOpen, s.rig]);
  const tr = s.rig === 'trailer', busy = ['call', 'estimate', 'exam', 'find', 'name'].includes(s.mode), quiz = s.mode === 'find' || s.mode === 'name', learn = s.mode === 'learn', shut = () => pop.set(false), free = s.mode !== 'exam' && s.mode !== 'name';
  return (
    <div className={`bar ${s.rightOpen ? 'shift' : ''}`}><div ref={pop.ref} className="barbox" role="toolbar" aria-label={t(['Truck and trailer controls', 'Управление грузовиком и прицепом'])}>
      {pop.open && <div className="pop bottom-[calc(100%+8px)] left-1/2 max-h-[62vh] w-[min(420px,94vw)] -translate-x-1/2 overflow-y-auto">
        {menu === 'view' && <div className="grid grid-cols-2 gap-x-1">{viewsOf(s.rig).map((v) => <button key={v.id} className={`row ${s.view.id === v.id ? 'on' : ''}`} onClick={() => { s.goView(v.id); shut(); }}>{t(v.name)}</button>)}</div>}
        {menu === 'explode' && <><div className="grid grid-cols-2 gap-x-1">{EXPLODE.filter((e) => (e.rig ?? 'truck') === s.rig).map((e) => <button key={e.id} className={`row ${s.explodeScope === e.id ? 'on' : ''}`} onClick={() => s.set({ explodeScope: e.id, explode: s.explode || 1, isolate: null, sel: null, hiw: null, xray: false, hood: e.id === 'all' ? false : s.hood })}>{t(e.name)}</button>)}</div>{s.explodeScope && <div className="mt-1 border-t border-[var(--line)] px-2 pt-2"><button className="btn sm w-full" onClick={() => { s.set({ explodeScope: null, explode: 0 }); s.goView('start'); shut(); }}>{t(['Put it back together', 'Собрать обратно'])}</button></div>}</>}
        {menu === 'hiw' && (tr ? ['trailer', 'truck'] as const : ['truck', 'trailer'] as const).map((r) => <section key={r}><h3 className="mx-[9px] mt-2 mb-1 text-[15px] text-[var(--mut)]">{r === 'truck' ? t(['Truck', 'Тягач']) : t(['Trailer', 'Прицеп'])}</h3>{FLOWS.filter((f) => (f.rig ?? 'truck') === r).map((f) => <button key={f.id} className={`row ${s.hiw?.id === f.id ? 'on' : ''}`} onClick={() => { if (!learn) s.setMode('learn'); s.startHiw(f.id); shut(); }}><PlayCircle size={16} className="flex-none" />{t(f.name)}</button>)}</section>)}
        {menu === 'show' && ((tr ? [['hideBody', ['Hide the box', 'Скрыть кузов']]] : [['hideBody', ['Hide body panels', 'Скрыть обшивку']], ['clearCab', ['Transparent cabin', 'Прозрачная кабина']], ['doors', ['Open cab doors', 'Открыть двери']]]) as ['hideBody' | 'clearCab' | 'doors', T][]).map(([k, n]) => <button key={k} role="switch" aria-checked={s[k]} className={`row ${s[k] ? 'on' : ''}`} onClick={() => s.set({ [k]: !s[k] })}>{t(n)}</button>).concat(<button key="w" role="switch" aria-checked={!!Object.values(s.removed).some(Boolean)} className={`row ${Object.values(s.removed).some(Boolean) ? 'on' : ''}`} onClick={() => { const any = Object.values(s.removed).some(Boolean); s.set({ removed: any ? {} : Object.fromEntries((tr ? ['L1o', 'L1i', 'R1o', 'R1i', 'L2o', 'L2i', 'R2o', 'R2i'] : ['L1', 'R1', 'L2o', 'L2i', 'R2o', 'R2i', 'L3o', 'L3i', 'R3o', 'R3i']).map((k) => ['wheel-' + k, true])) }); }}>{t(['Take all wheels off', 'Снять все колёса'])}</button>, <p key="p" className="m-0 border-t border-[var(--line)] px-2 pt-2 text-[13px] text-[var(--mut)]">{t(['To take off one wheel, click it and use “Take this wheel off”.', 'Чтобы снять одно колесо, нажмите на него и выберите «Снять это колесо».'])}</p>)}
      </div>}
      {more.l && <button className="edge l" tabIndex={-1} aria-hidden onClick={() => slide(-1)}><ChevronLeft size={18} /></button>}
      <div className="track" ref={track} onScroll={measure}>
      <Tool icon={tr ? Truck : Container} name={tr ? ['Show truck', 'Тягач'] : ['Show trailer', 'Прицеп']} off={busy} press={() => { if (!learn) s.setMode('learn'); useApp.getState().setRig(tr ? 'truck' : 'trailer'); }} />
      {!tr && <Tool hot="H" icon={Wrench} name={s.hood ? ['Close hood', 'Закрыть капот'] : ['Open hood', 'Открыть капот']} on={s.hood} press={() => { const o = !s.hood; if (o && learn && !s.sel && !s.hiw) s.goView('engine'); else s.set({ hood: o, ...(o ? {} : { sel: null }) }); }} />}
      <Tool hot="X" icon={ScanEye} name={['X-Ray', 'Рентген']} on={s.xray} off={!free} press={() => s.set({ xray: !s.xray, explodeScope: null })} />
      <Tool icon={Combine} name={['Exploded view', 'Разборка']} exp={is('explode')} on={!!s.explodeScope || is('explode')} off={!learn} press={() => toggle('explode')} />
      <Tool icon={PlayCircle} name={['How it works', 'Как работает']} exp={is('hiw')} on={!!s.hiw || is('hiw')} press={() => toggle('hiw')} />
      <i className="sep" />
      <Tool icon={Video} name={['Views', 'Камеры']} exp={is('view')} on={is('view')} press={() => toggle('view')} />
      <Tool icon={ArrowDownUp} name={tr ? ['Under trailer', 'Снизу'] : ['Under truck', 'Снизу']} on={s.view.id === 'under'} press={() => s.goView(s.view.id === 'under' ? 'start' : 'under')} />
      {!tr && <><Tool hot="C" icon={DoorOpen} name={['Cabin', 'В кабину']} on={s.view.id === 'cabin'} press={() => s.goView(s.view.id === 'cabin' ? 'start' : 'cabin')} />
      <Tool icon={Footprints} name={['Walk', 'Обход']} on={s.walk} press={() => s.set({ walk: !s.walk, sel: null, explodeScope: null, isolate: null })} /></>}
      <Tool hot="R" icon={RotateCcw} name={['Reset camera', 'Сброс камеры']} press={() => s.reset()} />
      <i className="sep" />
      <Tool icon={Box} name={['Isolate', 'Отдельно']} on={s.isolate === 'part'} off={!s.sel || !free} press={() => s.set({ isolate: s.isolate === 'part' ? null : 'part', explodeScope: null })} />
      <Tool hot="L" icon={Tag} name={['Labels', 'Подписи']} on={s.labels && learn} off={!learn} press={() => s.set({ labels: !s.labels })} />
      <Tool icon={Layers} name={['Show / hide', 'Показать']} exp={is('show')} on={is('show') || s.hideBody || s.clearCab || s.doors} off={!free} press={() => toggle('show')} />
      <i className="sep" />
      <Tool icon={GraduationCap} name={['Quiz mode', 'Тест']} on={quiz} press={() => s.setMode(quiz ? 'learn' : 'find')} />
      </div>
      {more.r && <button className="edge r" tabIndex={-1} aria-hidden onClick={() => slide(1)}><ChevronRight size={18} /></button>}
    </div></div>
  );
}
