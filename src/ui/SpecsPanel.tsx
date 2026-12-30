import { useState } from 'react';
import { useApp } from '../store';
import { DUTY, NUMBERS, SERVICE, TRAILER_SERVICE } from '../data/specs';
import type { T } from '../types';
import { PanelHead, Seg, Src, showPart, useT } from './bits';

/** One line of a table. With a part it is a button that shows the part on the vehicle. */
function Line({ n, v, part }: { n: T; v: T; part?: string }) {
  const t = useT(), on = useApp((s) => !!part && s.sel?.id === part), body = <><span className="min-w-0 flex-1 text-left">{t(n)}</span><span className="num max-w-[58%] text-right font-[600] text-[var(--ink)]">{t(v)}</span></>, cls = 'flex w-full items-baseline gap-3 border-0 border-b border-[var(--line)] px-[18px] py-[9px]';
  return part ? <button className={`${cls} ${on ? 'bg-[#1d2d40]' : 'bg-transparent hover:bg-[var(--pan2)]'}`} aria-pressed={on} onClick={() => showPart(part)}>{body}</button> : <div className={cls}>{body}</div>;
}
export function SpecsPanel() {
  const t = useT(), s = useApp(), [tab, setTab] = useState<'num' | 'svc'>('num'), [duty, setDuty] = useState(2), d = DUTY[duty];
  return <><PanelHead title={t(['Numbers and service', 'Цифры и ТО'])} sub={t(['Numbers printed by the makers. Click a line to see the part.', 'Цифры производителей. Нажмите строку, чтобы увидеть деталь.'])} onClose={() => s.setMode('learn')} />
    <div className="sticky top-0 z-10 bg-[var(--pan)] px-[18px] pb-3"><Seg value={tab} onChange={(v) => setTab(v as 'num' | 'svc')} items={[['num', ['Normal numbers', 'Норма']], ['svc', ['Service by miles', 'ТО по милям']]]} /></div>
    {tab === 'num' ? NUMBERS.map((x) => <section key={x.id} className="mb-2"><h3 className="m-0 border-y border-[var(--line)] bg-[var(--pan2)] px-[18px] py-2 text-[16px]">{t(x.name)}</h3>{x.note && <p className="m-0 border-b border-[var(--line)] px-[18px] py-2 text-[13px] text-[var(--mut)]">{t(x.note)}</p>}{x.rows.map((r) => <Line key={r.n[0]} {...r} />)}</section>)
      : <><section className="sec"><h3>{t(['How is the truck used?', 'Как ездит грузовик?'])}</h3><div className="flex flex-wrap gap-[6px]" role="tablist">{DUTY.map((x, i) => <button key={x.id} role="tab" aria-selected={i === duty} className={`chip ${i === duty ? 'pick' : ''}`} onClick={() => setDuty(i)}>{t(x.name)}</button>)}</div><p className="mt-3 mb-0 text-[var(--mut)]">{t(d.what)}.</p></section>
        <section className="mb-2"><h3 className="m-0 border-y border-[var(--line)] bg-[var(--pan2)] px-[18px] py-2 text-[16px]">{t(['Truck: Detroit DD15 Gen 5 and DT12', 'Тягач: Detroit DD15 Gen 5 и DT12'])}</h3>{SERVICE.map((r) => <Line key={r.n[0]} n={r.n} part={r.part} v={(typeof r.by[0] === 'string' ? r.by : r.by[duty]) as T} />)}</section>
        <section className="mb-2"><h3 className="m-0 border-y border-[var(--line)] bg-[var(--pan2)] px-[18px] py-2 text-[16px]">{t(['Trailer: Great Dane van', 'Прицеп: фургон Great Dane'])}</h3>{TRAILER_SERVICE.map((r) => <Line key={r.n[0]} {...r} />)}</section>
        <p className="mx-[18px] my-3 text-[13px] text-[var(--mut)]">{t(['The engine numbers assume Detroit-approved oil. Other engines, other trailers and leased trucks have their own plan. Our maintenance team has the last word.', 'Цифры двигателя верны при масле с допуском Detroit. У других моторов, прицепов и лизинговых машин свой план. Последнее слово за нашим отделом ремонта.'])}</p></>}
    <Src ids={tab === 'num' ? [...new Set(NUMBERS.flatMap((x) => x.src))] : ['DD15-G5', 'DT12-TS', 'GD-MM', 'GD-OM']} /></>;
}
