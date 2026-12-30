import { ArrowLeft, ArrowRight, BookOpen, Check } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../store';
import { BY_ID } from '../data/components';
import { TOURS } from '../data/tours';
import { Bar, CopyLink, PanelHead, useT } from './bits';

/** One stop at a time: name, one sentence, Next. The full page is one click away and the route stays visible. */
export function TourPanel() {
  const t = useT(), s = useApp(), tour = TOURS.find((x) => x.id === s.tour!.id)!, i = s.tour!.i, stop = tour.stops[i], c = BY_ID[stop.part], n = tour.stops.length, [more, setMore] = useState(false), go = (k: number) => { setMore(false); s.startTour(tour.id, k); };
  return <><PanelHead title={t(tour.name)} sub={i === 0 ? t(tour.about) : undefined} onClose={() => s.startTour(null)} />
    <div className="px-[18px] pb-4"><div className="num mb-[6px] flex justify-between text-[13px] text-[var(--mut)]"><span>{t(['Stop', 'Точка'])} {i + 1} / {n}</span><CopyLink what={{ tour: tour.id }} /></div><Bar v={(i + 1) / n} /></div>
    <section className="sec" aria-live="polite"><h3 className="!text-[24px]">{c.name[0]}</h3><p className="mt-0 mb-2 text-[16px] text-[var(--mut)]">{c.name[1]}</p><p className="m-0 text-[15.5px]">{t(stop.say)}</p>{more ? <div className="mt-3 rounded-[6px] bg-[var(--pan2)] p-3"><p className="m-0">{t(c.how)}. {t(c.location)}.</p></div> : <button className="link mt-3 flex items-center gap-1 border-0 bg-transparent p-0" onClick={() => setMore(true)}><BookOpen size={15} />{t(['How it works and where it sits', 'Как работает и где стоит'])}</button>}
      <div className="mt-4 flex gap-2"><button className="btn" disabled={i === 0} onClick={() => go(i - 1)}><ArrowLeft size={16} />{t(['Back', 'Назад'])}</button>{i < n - 1 ? <button className="btn pri flex-1" onClick={() => go(i + 1)}>{t(['Next', 'Дальше'])}: {t(BY_ID[tour.stops[i + 1].part].name)}<ArrowRight size={16} className="flex-none" /></button> : <button className="btn pri flex-1" onClick={() => { s.startTour(null); s.setMode('find'); }}>{t(['Done. Test yourself', 'Готово. Проверить себя'])}<Check size={16} /></button>}</div></section>
    <ol className="m-0 list-none border-t border-[var(--line)] p-2">{tour.stops.map((x, k) => <li key={x.part + k}><button className={`row ${k === i ? 'on' : ''}`} aria-current={k === i ? 'step' : undefined} onClick={() => go(k)}><span className="num w-[20px] flex-none text-[var(--dim)]">{k + 1}</span>{t(BY_ID[x.part].name)}</button></li>)}</ol></>;
}
