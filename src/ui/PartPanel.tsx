import { useMemo, useState } from 'react';
import { ArrowLeft, Box, CircleDot, EyeOff, Images, LifeBuoy, PlayCircle, TriangleAlert, Volume2 } from 'lucide-react';
import { useApp } from '../store';
import { BY_ID, low, rigOf } from '../data/components';
import { FAMILIES, LAMPS, STATUS, sysName } from '../data/reference';
import { FLOWS } from '../data/flows';
import { engineNote, GEN, MAKES } from '../data/fleet';
import { ISSUES } from '../data/issues';
import { shuffle } from '../data/quiz';
import type { Component, T } from '../types';
import { CopyLink, Lamp, Option, PanelHead, Seg, U, useT } from './bits';

export const speak = (text: string) => { try { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* no voices in this browser */ } };
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

const List = ({ title, items }: { title: T; items: readonly T[] }) => { const t = useT(); return <section className="sec"><h3>{t(title)}</h3><ul className="ul">{items.map((x) => <li key={x[0]}>{t(x)}</li>)}</ul></section>; };

function Check({ c }: { c: Component }) {
  const t = useT(), answer = useApp((s) => s.answer), [pick, setPick] = useState<string | null>(null);
  const opts = useMemo(() => shuffle([c, ...shuffle(Object.values(BY_ID).filter((x) => x.sys === c.sys && x.id !== c.id)).slice(0, 2)]), [c]);
  return <section className="sec"><h3>{t(['Quick check', 'Проверьте себя'])}</h3><p className="mt-0 mb-2">{t([`What does the ${low(c.name[0])} do?`, `Для чего нужна эта деталь: ${low(c.name[1])}?`])}</p><div className="grid gap-[6px]">{opts.map((o) => <Option key={o.id} done={!!pick} st={{ picked: pick === o.id, ok: o.id === c.id }} onClick={() => { setPick(o.id); answer(c.id, o.id === c.id); }}>{t(o.purpose)}</Option>)}</div></section>;
}

type Tab = 'about' | 'fail' | 'ask';
/** The tab stays the same while the learner clicks through parts. */
let last: Tab = 'about';
export function PartPanel() {
  const t = useT(), s = useApp(), [tab, setTab] = useState<Tab>(last), c = s.sel ? BY_ID[s.sel.id] : null; if (!c) return null; const fam = FAMILIES[c.family], flow = FLOWS.find((f) => f.solid.includes(c.id) || f.internal?.includes(c.id)), st = STATUS[c.status], gen = GEN[s.gen], note = engineNote(gen, c.id, c.sys), help = ISSUES.filter((i) => i.parts.includes(c.id)).slice(0, 4);
  const inst = s.sel!.inst, tr = rigOf(c.id) === 'trailer', wheel = tr && /^trailer-(tire|wheel|lug-nut)$/.test(c.id) ? 'wheel-' + (inst ?? 'L1o').replace(/^([LR]\d)$/, '$1o') : c.sys === 'wheels' && inst ? 'wheel-' + inst.replace('steer', '').replace(/^([LR])$/, '$11') : null, grp = wheel && /^wheel-[LR]\d$/.test(wheel) && !wheel.endsWith('1') ? wheel + 'o' : wheel, off = grp ? !!s.removed[grp] : false;
  const wheelToggle = () => { if (!grp) return; const outer = grp.endsWith('i') ? grp.replace(/i$/, 'o') : null, inner = grp.endsWith('o') ? grp.replace(/o$/, 'i') : null; s.set({ removed: { ...s.removed, [grp]: !off, ...(!off && outer ? { [outer]: true } : {}), ...(off && inner ? {} : {}) } }); };
  return (
    <div>
      <PanelHead title={c.name[0]} onClose={() => s.set({ sel: null, rightOpen: false, isolate: s.isolate === 'part' ? null : s.isolate })} sub={<span className="text-[17px] text-[#dfe4e9]">{c.name[1]}</span>}><div className="mt-2 text-[13px] text-[var(--mut)]">{t(sysName(c.sys))} · {t(st.name)}{c.config && <> · {tr ? t(['varies by trailer', 'зависит от прицепа']) : t(['varies by truck', 'зависит от машины'])}</>}</div></PanelHead>
      <div className="flex flex-wrap gap-[6px] px-[18px] pb-4">
        <button className={`btn sm ${s.isolate === 'part' ? 'on' : ''}`} aria-pressed={s.isolate === 'part'} onClick={() => s.set({ isolate: s.isolate === 'part' ? null : 'part', explodeScope: null })}><Box size={15} />{s.isolate === 'part' ? (tr ? t(['Show trailer', 'Весь прицеп']) : t(['Show truck', 'Весь грузовик'])) : t(['Isolate', 'Отдельно'])}</button>
        {flow && <button className="btn sm" onClick={() => s.startHiw(flow.id)}><PlayCircle size={15} />{t(U_HIW)}</button>}
        {canSpeak && <button className="btn sm" onClick={() => speak(c.name[0].replace(/\(.*?\)/g, ''))} aria-label={t(['Say it in English', 'Произнести по-английски'])} title={t(['Say it in English', 'Произнести по-английски'])}><Volume2 size={15} /></button>}
        <button className="btn sm" title={t(['Hide this part to see behind it (Delete)', 'Убрать деталь, чтобы видеть за ней (Delete)'])} onClick={() => s.hidePart()}><EyeOff size={15} />{t(['Hide', 'Убрать'])}</button><CopyLink button what={{ part: c.id }} />
        {grp && <button className={`btn sm ${off ? 'on' : ''}`} onClick={wheelToggle}><CircleDot size={15} />{off ? t(['Put this wheel back', 'Поставить колесо']) : t(['Take this wheel off', 'Снять это колесо'])}</button>}
      </div>
      {s.tour && <button className="btn pri mx-[18px] mb-4" onClick={() => s.startTour(s.tour!.id, s.tour!.i)}><ArrowLeft size={15} />{t(['Back to the tour', 'Вернуться к туру'])}</button>}
      {note && <p className="mx-[18px] mt-0 mb-4 rounded-[6px] bg-[#1d2d40] p-3"><b className="font-[620]">{gen.model} {s.year}.</b> {t(note)}</p>}
      <div className="sticky top-0 z-10 bg-[var(--pan)] px-[18px] pb-3"><Seg value={tab} onChange={(v) => { last = v as Tab; setTab(last); }} items={[['about', ['About', 'О детали']], ['fail', ['Problems', 'Поломки']], ['ask', ['Questions', 'Вопросы']]]} /></div>
      {tab === 'about' && <>
        <section className="sec !border-t-0 !pt-1"><h3>{t(['What it does', 'Для чего нужна'])}</h3><p className="m-0">{t(c.purpose)}.</p><p className="mt-2 mb-0 text-[#d3d8de]">{t(c.how)}.</p></section>
        <section className="sec"><h3>{t(['Where it is', 'Где находится'])}</h3><p className="m-0">{t(c.location)}.</p><a className="link mt-2 inline-flex items-center gap-1" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/search?udm=2&q=${encodeURIComponent(`${tr ? 'semi trailer' : `${MAKES.find((m) => m.id === gen.make)!.name} ${gen.model}`} ${c.name[0].replace(/\(.*?\)/g, '').replace(tr ? /^trailer /i : '', '').trim()}`)}`}><Images size={15} />{t(['Real photos in Google Images', 'Настоящие фото в Google'])}</a></section>
        <section className="sec"><h3>{t(['What people call it', 'Как её называют'])}</h3><dl className="m-0 grid grid-cols-[84px_1fr] gap-y-1"><dt className="text-[var(--mut)]">{t(['Mechanic', 'Механик'])}</dt><dd className="m-0">{c.mechanic}</dd><dt className="text-[var(--mut)]">{t(['Driver', 'Водитель'])}</dt><dd className="m-0">{c.driver}</dd></dl></section>
        <section className="sec"><h3>{t(['Related parts', 'Связанные детали'])}</h3><div className="flex flex-wrap gap-[6px]">{c.related.map((r) => <button key={r} className="chip" onClick={() => s.select(r)}>{t(BY_ID[r].name)}</button>)}</div></section>
        <Check key={c.id} c={c} />
      </>}
      {tab === 'fail' && <>
        <section className="sec !border-t-0 !pt-1"><h3>{t(['When it fails', 'Если сломалась'])}</h3><p className="m-0">{t(c.fail)}.</p>{c.lamps.length > 0 && <div className="mt-3 grid gap-[6px]">{c.lamps.map((l) => <div key={l} className="flex items-start gap-2"><span className="w-[58px] flex-none"><Lamp id={l} /></span><span className="text-[#d3d8de]">{t(LAMPS[l].name)}</span></div>)}</div>}</section>
        <List title={['What the driver may notice', 'Что заметит водитель']} items={c.symptoms} /><List title={['Possible causes', 'Возможные причины']} items={c.causes} />
        <p className="mx-[18px] mt-0 mb-4 text-[13px] text-[var(--mut)]">{t(['These are leads, not a diagnosis. A technician confirms the cause.', 'Это версии, а не диагноз. Причину подтверждает механик.'])}</p>
        {help.length > 0 && <section className="sec"><h3>{t(['What to do about it', 'Что с этим делать'])}</h3><div className="grid gap-[6px]">{help.map((i) => <button key={i.id} className="opt" onClick={() => s.openIssue(i.id)}><LifeBuoy size={17} className="mt-[2px] flex-none text-[var(--blue)]" /><span>{t(i.title)}</span></button>)}</div></section>}
      </>}
      {tab === 'ask' && <><div className="[&>section:first-child]:!border-t-0 [&>section:first-child]:!pt-1"><List title={['Ask the driver', 'Спросите водителя']} items={fam.driver} /><List title={['Ask the repair shop', 'Спросите сервис']} items={fam.shop} /></div>
        <section className="sec"><h3>{t(['Repair time and cost', 'Время и цена ремонта'])}</h3><p className="m-0 text-[var(--mut)]">{t(['No verified figure yet. Ask the shop for a written estimate and compare it with our own past invoices for this part.', 'Проверенных цифр пока нет. Просите письменную смету и сравнивайте с нашими прошлыми счетами по этой детали.'])}</p></section></>}
      <section className="sec bg-[#2a2320]"><h3 className="flex items-center gap-2 text-[var(--org)]"><TriangleAlert size={17} />{t(['Safety', 'Безопасность'])}</h3><ul className="ul">{fam.safety.map((x) => <li key={x[0]}>{t(x)}</li>)}</ul></section>
      <p className="sec m-0 text-[13px] text-[var(--mut)]"><b className="font-[600] text-[var(--ink)]">{t(st.name)}.</b> {t(st.note)}{c.config && ' ' + t(tr ? ['Position or presence depends on how the trailer was ordered.', 'Место или наличие зависит от комплектации.'] : ['Position or presence depends on how the truck was ordered.', 'Место или наличие зависит от комплектации.'])}</p>
    </div>
  );
}
const U_HIW: T = ['How it works', 'Как работает']; void U;
