import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Ban, ChevronRight, Copy, MessageCircleQuestion, OctagonX, Phone, Search, TriangleAlert, Wrench } from 'lucide-react';
import { useApp } from '../store';
import { BY_ID } from '../data/components';
import { FAQ, ISSUES, type Issue, type Urgency } from '../data/issues';
import { findFaq, findIssues } from '../data/search';
import { PROVIDERS } from '../data/scenarios';
import { SOURCES } from '../data/reference';
import type { T } from '../types';
import { CopyLink, PanelHead, Seg, useT } from './bits';

const LEVEL: Record<Urgency, { t: T; c: string; bg: string; icon: typeof Ban }> = {
  stop: { t: ['Truck stays parked', 'Грузовик стоит'], c: '#ff8a80', bg: '#3a2224', icon: OctagonX }, call: { t: ['Park safely, call a technician first', 'Встать безопасно, сначала звонок механику'], c: '#ffb27a', bg: '#372a20', icon: TriangleAlert }, plan: { t: ['No emergency, book the repair', 'Не срочно, записать на ремонт'], c: '#8cc6ff', bg: '#1d2d40', icon: Wrench },
};

function Detail({ i }: { i: Issue }) {
  const t = useT(), s = useApp(), L = LEVEL[i.urgency], [copied, setCopied] = useState(false), sel = s.sel ? BY_ID[s.sel.id] : null;
  useEffect(() => { useApp.setState({ glow: i.parts, sel: null }); return () => useApp.setState((x) => ({ glow: [], sel: x.mode === 'help' ? null : x.sel })); }, [i]); // when another section opens it has already chosen its own part
  const ask = () => { navigator.clipboard?.writeText([...i.ask.map((x) => '- ' + x[0]), '- Your location: highway, mile marker, direction', '- Photos, please'].join('\n')).then(() => setCopied(true)).catch(() => undefined); };
  return <><PanelHead title={t(i.title)} onClose={() => s.setMode('learn')}><div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 whitespace-nowrap"><button className="link flex items-center gap-1 border-0 bg-transparent p-0" onClick={() => s.openIssue(null)}><ArrowLeft size={14} />{t(['All problems', 'Все проблемы'])}</button><CopyLink what={{ problem: i.id }} /></div></PanelHead>
    <div className="mx-[18px] mb-4 rounded-[6px] p-3" style={{ background: L.bg }}><b className="flex items-center gap-2 text-[15.5px] font-[620]" style={{ color: L.c }}><L.icon size={18} className="flex-none" />{t(L.t)}</b><p className="mt-1 mb-0">{t(i.urgent)}</p></div>
    <section className="sec"><h3>{t(['What the driver does now', 'Что водителю делать сейчас'])}</h3><ol className="ol">{i.now.map((x) => <li key={x[0]}>{t(x)}</li>)}</ol>{i.never && <p className="mt-3 mb-0 flex gap-2 text-[#ffb3ab]"><Ban size={17} className="mt-[2px] flex-none" /><span>{t(i.never)}</span></p>}</section>
    <section className="sec"><div className="mb-2 flex items-center justify-between gap-2"><h3 className="m-0 text-[17px]">{t(['Ask the driver', 'Спросите водителя'])}</h3><button className="btn sm" onClick={ask}><Copy size={14} />{copied ? t(['Copied', 'Скопировано']) : t(['Copy in English', 'Копия на EN'])}</button></div><ul className="ul">{i.ask.map((x) => <li key={x[0]}>{t(x)}{s.lang === 'ru' && <span className="ruen">{x[0]}</span>}</li>)}</ul></section>
    <section className="sec"><h3>{t(['What it could be', 'Что это может быть'])}</h3><p className="mt-0 mb-3">{t(i.could)}</p><div className="flex flex-wrap gap-[6px]">{i.parts.map((p) => <button key={p} className={`chip ${s.sel?.id === p ? 'on' : ''}`} aria-pressed={s.sel?.id === p} onClick={() => s.set({ sel: s.sel?.id === p ? null : { id: p, inst: null }, focusN: s.focusN + 1 })}>{t(BY_ID[p].name)}</button>)}</div>
      {sel && <p className="mt-3 mb-0 rounded-[6px] bg-[var(--pan2)] p-3" role="status"><b className="font-[620]">{t(sel.name)}.</b> {t(sel.purpose)}. {t(sel.location)}.<button className="link mt-1 block border-0 bg-transparent p-0" onClick={() => { const id = sel.id; s.setMode('learn'); useApp.getState().select(id); }}>{t(['Read the full page', 'Читать подробно'])}</button></p>}
      <p className="mt-3 mb-0 text-[13px] text-[var(--mut)]">{t(['Leads, not a diagnosis. A technician finds the cause. The parts are lit up on the truck.', 'Это версии, а не диагноз. Причину находит механик. Детали подсвечены на грузовике.'])}</p></section>
    <section className="sec"><h3>{t(['Who to send first', 'Кого отправить первым'])}</h3><p className="m-0"><b className="font-[620]">{t(PROVIDERS[i.send])}.</b> {t(i.sendWhy)}</p></section>
    {i.call && <div className="sec"><button className="btn pri w-full" onClick={() => { useApp.setState({ practice: i.call! }); s.setMode('call'); }}><Phone size={16} />{t(['Practice this call', 'Потренировать этот звонок'])}</button></div>}
    <section className="sec text-[13px] text-[var(--mut)]"><b className="font-[600] text-[var(--ink)]">{t(['Based on', 'На основе'])}:</b> {i.src.map((k, n) => { const x = SOURCES.find((y) => y.id === k)!; return <span key={k}>{n > 0 && '; '}<a className="link" href={x.url} target="_blank" rel="noreferrer">{x.title}</a></span>; })}. {t(['A qualified technician should review this list before you use it with drivers.', 'Перед работой с водителями список должен проверить квалифицированный механик.'])}</section></>;
}

export function HelpPanel() {
  const t = useT(), s = useApp(), [q, setQ] = useState(''), [tab, setTab] = useState<'issues' | 'faq'>('issues'), [open, setOpen] = useState<number | null>(null), i = ISSUES.find((x) => x.id === s.issue);
  const issues = useMemo(() => findIssues(q), [q]), faqs = useMemo(() => findFaq(q), [q]);
  if (i) return <Detail key={i.id} i={i} />;
  const empty = tab === 'issues' ? !issues.length : !faqs.length, other = tab === 'issues' ? faqs.length : issues.length;
  return <><PanelHead title={t(['Common problems', 'Частые проблемы'])} sub={t(['Type what the driver says. Get the first steps, the questions and who to send.', 'Введите слова водителя. Получите первые шаги, вопросы и кого отправить.'])} onClose={() => s.setMode('learn')} />
    <div className="px-[18px] pb-3"><div className="relative"><Search size={17} className="pointer-events-none absolute left-[12px] top-[12px] text-[var(--dim)]" /><input className="field !min-h-[42px] !pl-[38px]" type="search" autoFocus={window.innerWidth > 1000} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(['“no power”, “losing air”, “won’t start”', '«не тянет», «уходит воздух», “won’t start”'])} aria-label={t(['Search problems and questions', 'Поиск проблем и вопросов'])} /></div>
      <Seg className="mt-3" value={tab} onChange={(v) => setTab(v as 'issues' | 'faq')} items={[['issues', [`Problems ${issues.length}`, `Проблемы ${issues.length}`]], ['faq', [`Questions ${faqs.length}`, `Вопросы ${faqs.length}`]]]} /></div>
    {tab === 'issues' ? <ul className="m-0 list-none border-t border-[var(--line)] p-0">{issues.map((x) => { const L = LEVEL[x.urgency]; return <li key={x.id}><button className="item" onClick={() => s.openIssue(x.id)}><L.icon size={18} className="mt-[2px] flex-none" style={{ color: L.c }} aria-label={t(L.t)} /><span className="min-w-0 flex-1"><b className="block font-[570]">{t(x.title)}</b><span className="text-[13px] text-[var(--mut)]">“{x.say[0][0]}”</span></span><ChevronRight size={17} className="mt-[2px] flex-none text-[var(--dim)]" /></button></li>; })}</ul>
      : <ul className="m-0 list-none border-t border-[var(--line)] p-0">{faqs.map((f) => { const k = FAQ.indexOf(f), o = open === k; return <li key={k}><button className="item" aria-expanded={o} onClick={() => setOpen(o ? null : k)}><MessageCircleQuestion size={18} className="mt-[2px] flex-none text-[var(--blue)]" /><span className="min-w-0 flex-1 font-[570]">{t(f.q)}</span><ChevronRight size={17} className={`mt-[2px] flex-none text-[var(--dim)] transition-transform ${o ? 'rotate-90' : ''}`} /></button>{o && <p className="m-0 border-b border-[var(--line)] bg-[var(--pan2)] px-[18px] py-3 pl-[46px]">{t(f.a)}</p>}</li>; })}</ul>}
    {empty && <div className="px-[18px] py-4"><p className="mt-0">{t(['Nothing matches these words.', 'Ничего не найдено.'])} {other > 0 ? t([`There are ${other} results in the other tab.`, `Во второй вкладке есть результаты: ${other}.`]) : t(['Try fewer words, for example “air” or “light”.', 'Попробуйте одно слово, например «воздух» или «лампа».'])}</p><button className="btn sm" onClick={() => setQ('')}>{t(['Show everything', 'Показать всё'])}</button></div>}
    {tab === 'issues' && !empty && <div className="grid gap-1 px-[18px] py-4 text-[13px] text-[var(--mut)]">{(Object.keys(LEVEL) as Urgency[]).map((k) => { const L = LEVEL[k]; return <span key={k} className="flex items-center gap-2"><L.icon size={15} style={{ color: L.c }} />{t(L.t)}</span>; })}</div>}</>;
}
