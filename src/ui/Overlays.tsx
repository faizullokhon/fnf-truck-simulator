import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw, SkipBack, SkipForward, Turtle, Undo2 } from 'lucide-react';
import { useApp } from '../store';
import { BY_ID } from '../data/components';
import { EXPLODE } from '../data/trucks';
import { FLOWS, FLOW_HEX } from '../data/flows';
import { useOverlay, walkKeys } from '../scene/Viewer';
import { useT } from './bits';

export function Labels() {
  const t = useT(), { labels, moving, hover } = useOverlay(), lang = useApp((s) => s.lang), select = useApp((s) => s.select); const h = hover && BY_ID[hover.id];
  return <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
    {!moving && labels.map((l) => <button key={l.id} className="lbl" tabIndex={-1} style={l.left ? { right: `calc(100% - ${l.x}px)`, top: l.y, flexDirection: 'row-reverse' } : { left: l.x - 3, top: l.y }} onClick={() => select(l.id)}><i /><span>{t(BY_ID[l.id].name)}{lang === 'ru' && <small>{BY_ID[l.id].name[0]}</small>}</span></button>)}
    {h && <div className="absolute rounded-[4px] bg-[#0d1014]/95 px-[9px] py-[5px] text-[13px] leading-tight" style={{ left: Math.min(hover.x + 15, window.innerWidth - 500), top: hover.y + 17 }}><b className="font-[600]">{h.name[0]}</b><span className="ruen">{h.name[1]}</span></div>}
  </div>;
}

export function Loading() {
  const t = useT(), { ready, loadPct, error } = useApp(); const [gone, setGone] = useState(false); useEffect(() => { if (ready) { const k = setTimeout(() => setGone(true), 500); return () => clearTimeout(k); } }, [ready]); if (gone) return null;
  return <div className="absolute inset-0 z-30 grid place-items-center bg-[var(--bg)] transition-opacity duration-500" style={{ opacity: ready ? 0 : 1 }}><div className="w-[min(340px,80vw)] text-center">{error ? <><h2 className="text-[24px]">{t(['The truck model did not load', 'Модель грузовика не загрузилась'])}</h2><p className="text-[var(--mut)]">{error}</p><button className="btn pri" onClick={() => location.reload()}>{t(['Try again', 'Попробовать ещё раз'])}</button></> : <><h2 className="m-0 mb-3 text-[26px]">{t(['Rolling the truck in', 'Загоняем грузовик'])}</h2><span className="block h-[5px] overflow-hidden rounded-full bg-[#2b3037]"><span className="block h-full bg-[var(--blue)] transition-[width]" style={{ width: `${Math.max(3, loadPct * 100)}%` }} /></span><p className="num mt-2 text-[var(--mut)]">{loadPct >= 1 ? t(['Putting the parts together', 'Собираем детали']) : `${Math.round(loadPct * 100)}%`}</p></>}</div></div>;
}

/** Parts the learner took off to see behind them. */
export function HiddenParts() {
  const t = useT(), gone = useApp((s) => s.gone), top = useApp((s) => !!s.explodeScope || s.walk); if (!gone.length) return null; const last = gone[gone.length - 1];
  return <div role="status" className={`absolute left-3 z-15 flex items-center gap-2 rounded-[7px] border border-[var(--line)] bg-[var(--pan)] py-1 pr-1 pl-3 ${top ? 'top-[120px]' : 'top-3'}`}><span className="text-[13px]"><span className="num">{gone.length}</span> {t(['hidden', 'убрано'])}: {t(BY_ID[last.id].name)}</span><button className="btn sm" onClick={() => useApp.setState({ gone: gone.slice(0, -1) })}><Undo2 size={15} />{t(['Undo', 'Вернуть'])}</button>{gone.length > 1 && <button className="btn sm" onClick={() => useApp.setState({ gone: [] })}>{t(['Show all', 'Вернуть все'])}</button>}</div>;
}

/** Short messages about something that went wrong or is still loading. */
export function Notice() {
  const t = useT(), notice = useApp((s) => s.notice), swapping = useApp((s) => s.swapping); useEffect(() => { if (!notice) return; const k = setTimeout(() => useApp.setState({ notice: null }), 8000); return () => clearTimeout(k); }, [notice]);
  if (!notice && !swapping) return null; return <p role="status" className="absolute left-1/2 top-3 z-15 m-0 w-max max-w-[90%] -translate-x-1/2 rounded-[6px] bg-[#0d1014]/90 px-4 py-2">{notice ? t(notice) : t(['Bringing that truck in', 'Загоняем этот грузовик'])}</p>;
}

export function ExplodeSlider() {
  const t = useT(), s = useApp(), e = EXPLODE.find((x) => x.id === s.explodeScope); if (!e) return null;
  return <div className="absolute left-3 top-3 z-15 w-[min(330px,calc(100%-24px))] rounded-[7px] border border-[var(--line)] bg-[var(--pan)]/95 px-4 pt-3 pb-2"><div className="flex items-baseline justify-between"><h3 className="m-0 text-[18px]">{t(e.name)}</h3><span className="num text-[var(--mut)]">{Math.round(s.explode * 100)}%</span></div><input type="range" min={0} max={100} value={Math.round(s.explode * 100)} aria-label={t(['Separation', 'Разнос деталей'])} onChange={(x) => s.set({ explode: Number(x.target.value) / 100 })} /><p className="m-0 text-[13px] text-[var(--mut)]">{t(['Click any part to read about it.', 'Нажмите на деталь, чтобы прочитать о ней.'])}</p></div>;
}

export function WalkPad() {
  const t = useT(), on = useApp((s) => s.walk), cabin = useApp((s) => s.view.id === 'cabin' && !s.sel && !s.walk && !s.hiw); if (cabin) return <p className="absolute left-1/2 top-3 z-15 m-0 -translate-x-1/2 rounded-[5px] bg-[#0d1014]/85 px-3 py-[6px] text-[13px]">{t(['You are in the driver’s seat. Drag to look around, click a control to learn it.', 'Вы на месте водителя. Ведите мышью, чтобы осмотреться, нажмите на прибор, чтобы узнать о нём.'])}</p>; if (!on) return null;
  const K = ({ k, i: I, n }: { k: string; i: typeof ArrowUp; n: string }) => <button className="btn !h-[46px] !w-[46px] !p-0" aria-label={n} onPointerDown={(e) => { e.preventDefault(); walkKeys.add(k); useApp.setState({}); useOverlay.setState({ moving: true }); useApp.setState((s) => ({ focusN: s.focusN })); }} onPointerUp={() => walkKeys.delete(k)} onPointerLeave={() => walkKeys.delete(k)}><I size={19} /></button>;
  return <div className="absolute left-4 top-4 z-15 rounded-[7px] border border-[var(--line)] bg-[var(--pan)]/95 p-3"><div className="grid w-fit grid-cols-3 gap-1"><span /><K k="KeyW" i={ArrowUp} n={t(['Forward', 'Вперёд'])} /><span /><K k="ArrowLeft" i={ArrowLeft} n={t(['Turn left', 'Влево'])} /><K k="KeyS" i={ArrowDown} n={t(['Back', 'Назад'])} /><K k="ArrowRight" i={ArrowRight} n={t(['Turn right', 'Вправо'])} /></div><p className="mt-2 mb-0 max-w-[185px] text-[13px] text-[var(--mut)]">{t(['W A S D or arrows to walk, drag to look.', 'W A S D или стрелки: идти. Ведите мышью: смотреть.'])}</p></div>;
}

export function HiwPlayer() {
  const t = useT(), s = useApp(), h = s.hiw, f = FLOWS.find((x) => x.id === h?.id);
  useEffect(() => { if (f && !useApp.getState().progress.hiw.includes(f.id)) s.patchProgress((p) => ({ ...p, hiw: [...p.hiw, f.id] })); }, [f]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!h || !f) return null; const up = (p: Partial<typeof h>) => s.set({ hiw: { ...h, ...p } }), n = f.steps.length, i = h.step, st = i === null ? null : f.steps[i];
  return <><div className="sec !border-t-0 !pt-0"><div className="grid gap-[6px]">{f.legend.map((l) => <div key={l.c} className="flex items-center gap-[10px]"><span className="h-[9px] w-[26px] rounded-full" style={{ background: FLOW_HEX[l.c] }} />{t(l.t)}</div>)}</div></div>
    <div className="sec"><div className="flex flex-wrap gap-[6px]"><button className="btn sm pri" onClick={() => up({ playing: !h.playing })}>{h.playing ? <Pause size={15} /> : <Play size={15} />}{h.playing ? t(['Pause', 'Пауза']) : t(['Play', 'Пуск'])}</button><button className={`btn sm ${h.speed < 1 ? 'on' : ''}`} aria-pressed={h.speed < 1} onClick={() => up({ speed: h.speed < 1 ? 1 : 0.3 })}><Turtle size={16} />{t(['Slow motion', 'Медленно'])}</button><button className="btn sm" onClick={() => up({ step: null, playing: true, speed: 1, n: Date.now() })}><RotateCcw size={15} />{t(['Replay', 'Сначала'])}</button></div></div>
    <div className="sec"><div className="mb-2 flex items-center justify-between"><h3 className="m-0 text-[17px]">{i === null ? t(['Step by step', 'По шагам']) : <span className="num">{t(['Step', 'Шаг'])} {i + 1} / {n}</span>}</h3><div className="flex gap-1"><button className="btn sm !w-[36px] !p-0" aria-label={t(['Previous step', 'Предыдущий шаг'])} disabled={i === null} onClick={() => up({ step: i === 0 ? null : i! - 1 })}><SkipBack size={15} /></button><button className="btn sm !w-[36px] !p-0" aria-label={t(['Next step', 'Следующий шаг'])} disabled={i === n - 1} onClick={() => up({ step: i === null ? 0 : i + 1, playing: true })}><SkipForward size={15} /></button></div></div>
      {st && <div className="mb-3 rounded-[6px] bg-[var(--pan2)] p-3"><b className="font-[620]">{t(st.t)}</b><p className="mt-1 mb-0">{t(st.d)}</p></div>}
      {f.steps.map((x, k) => <button key={k} className={`row ${k === i ? 'on' : ''}`} onClick={() => up({ step: k, playing: true })}><span className="num w-[16px] text-[var(--dim)]">{k + 1}</span>{t(x.t)}</button>)}</div>
    <div className="sec"><h3>{t(['Parts in this system', 'Детали этой системы'])}</h3><div className="flex flex-wrap gap-x-3 gap-y-1">{[...f.solid, ...(f.internal ?? [])].filter((x) => BY_ID[x]).map((x) => <button key={x} className="link border-0 bg-transparent p-0 text-left" onClick={() => { useApp.setState({ hiw: null, labels: true }); s.select(x); }}>{t(BY_ID[x].name)}</button>)}</div></div></>;
}
