import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check as Tick, OctagonX, RotateCcw } from 'lucide-react';
import { useApp } from '../store';
import { BY_ID, rigOf } from '../data/components';
import { CHECKS, PRETRIP } from '../data/pretrip';
import { Bar, PanelHead, Src, showPart, useT } from './bits';

const ZONE_OF = Object.fromEntries(PRETRIP.flatMap((z) => z.items.map((i) => [i.id, z.id])));
export function PretripPanel() {
  const t = useT(), s = useApp(), [at, setAt] = useState<string | null>(null), [done, setDone] = useState<Record<string, boolean>>({}), row = useRef<HTMLLIElement>(null), n = CHECKS.filter((c) => done[c.id]).length, all = n === CHECKS.length;
  const go = (id: string | null) => { setAt(id); const c = CHECKS.find((x) => x.id === id); if (!c) return s.goView('start'); showPart(c.part, c.inst, { hood: ZONE_OF[c.id] === 'engine' }); };
  const next = (id: string) => { setDone((d) => ({ ...d, [id]: true })); const i = CHECKS.findIndex((x) => x.id === id), rest = [...CHECKS.slice(i + 1), ...CHECKS.slice(0, i)].find((x) => !done[x.id]); go(rest?.id ?? null); };
  useEffect(() => { row.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [at]);
  return <><PanelHead title={t(['Pre-trip checklist', 'Осмотр перед рейсом'])} sub={t(['What a driver checks every day before leaving. Click a line to see the part.', 'Что водитель проверяет каждый день перед выездом. Нажмите строку, чтобы увидеть деталь.'])} onClose={() => s.setMode('learn')} />
    <div className="sticky top-0 z-10 border-b border-[var(--line)] bg-[var(--pan)] px-[18px] pb-3"><div className="mb-[6px] flex items-center justify-between gap-2"><span className="num">{t(['Checked', 'Проверено'])} {n} / {CHECKS.length}</span>{n > 0 && <button className="link flex items-center gap-1 border-0 bg-transparent p-0" onClick={() => { setDone({}); go(null); }}><RotateCcw size={14} />{t(['Start over', 'Сначала'])}</button>}</div><Bar v={n / CHECKS.length} color="#1fc070" />
      {all ? <p className="mt-3 mb-0" role="status">{t(['All checked. On the road the driver writes this in the inspection report and signs it.', 'Всё проверено. В рейсе водитель записывает это в отчёт об осмотре и подписывает.'])}</p> : !at && <button className="btn pri mt-3 w-full" onClick={() => go(CHECKS.find((c) => !done[c.id])!.id)}>{n ? t(['Continue', 'Продолжить']) : t(['Start at the hood', 'Начать с капота'])}<ArrowRight size={16} /></button>}</div>
    {PRETRIP.map((z) => { const k = z.items.filter((i) => done[i.id]).length; return <section key={z.id}><h3 className="m-0 flex items-baseline justify-between bg-[var(--pan2)] px-[18px] py-2 text-[16px]">{t(z.name)}<span className="num text-[13px] font-[500] text-[var(--mut)]">{k} / {z.items.length}</span></h3>
      <ul className="m-0 list-none p-0">{z.items.map((i) => { const o = at === i.id, ok = !!done[i.id]; return <li key={i.id} ref={o ? row : undefined} className={`scroll-mt-[96px] scroll-mb-4 border-b border-[var(--line)] ${o ? 'bg-[#1d2d40]' : ''}`}><div className="flex items-start">
        <button role="checkbox" aria-checked={ok} aria-label={t(i.name)} className={`flex-none border-0 bg-transparent py-[11px] pr-[10px] pl-[18px] ${ok ? 'sel' : ''}`} onClick={() => setDone({ ...done, [i.id]: !ok })}><span className="box !mt-0">{ok && <Tick size={13} strokeWidth={3} />}</span></button>
        <button className="min-w-0 flex-1 border-0 bg-transparent py-[9px] pr-[18px] text-left" aria-expanded={o} onClick={() => go(o ? null : i.id)}><span className={o ? 'font-[620]' : ok ? 'text-[var(--mut)]' : ''}>{t(i.name)}</span>{s.lang === 'ru' && <span className="ruen">{i.name[0]}</span>}</button></div>
        {o && <div className="pr-[18px] pb-4 pl-[46px]"><p className="m-0">{t(i.look)}</p>{i.stop && <p className="mt-2 mb-0 flex gap-2 text-[#ffb3ab]"><OctagonX size={17} className="mt-[2px] flex-none" /><span><b className="font-[620]">{t(['Stays parked', 'Не выезжает'])}:</b> {t(i.stop)}</span></p>}
          <div className="mt-3 flex flex-wrap gap-2"><button className="btn sm pri" onClick={() => next(i.id)}><Tick size={15} />{t(['Good, next', 'Хорошо, дальше'])}</button><button className="btn sm" onClick={() => { s.setMode('learn'); useApp.getState().select(i.part, i.inst ?? null); }}>{t(['About the part', 'О детали'])}</button></div>{rigOf(i.part) !== s.rig && <span className="sr-only">{t(BY_ID[i.part].name)}</span>}</div>}</li>; })}</ul></section>; })}
    <p className="sec m-0 !border-t-0 text-[13px] text-[var(--mut)]">{t(['A short version for learning. It does not replace the driver’s own inspection, the full list in the manual or your company’s rules.', 'Краткая версия для обучения. Не заменяет осмотр водителем, полный список из руководства и правила компании.'])}</p>
    <Src ids={[...new Set(PRETRIP.flatMap((z) => z.src))]} /></>;
}
