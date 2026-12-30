import { useState, type ReactNode } from 'react';
import { Check, Link2, X } from 'lucide-react';
import { canLink, linkTo } from '../link';
import { useApp, type State } from '../store';
import { rigOf } from '../data/components';
import { LAMPS, SOURCES } from '../data/reference';
import type { LampId, T } from '../types';

export const useT = () => { const lang = useApp((s) => s.lang); return (x: T) => x[lang === 'ru' ? 1 : 0]; };
/** Interface words. American mechanical terms stay in English in both languages. */
export const U = {
  close: ['Close', 'Закрыть'], next: ['Next', 'Дальше'], back: ['Back', 'Назад'], check: ['Check answer', 'Проверить'], again: ['Again', 'Ещё раз'], correct: ['Correct', 'Верно'], wrong: ['Not this one', 'Неверно'], start: ['Start', 'Начать'], stop: ['Finish', 'Закончить'],
} satisfies Record<string, T>;

export function Lamp({ id }: { id: LampId }) { const t = useT(), l = LAMPS[id]; return <span className="lamp" title={t(l.meaning)} style={{ background: l.color === 'red' ? '#ff5b50' : '#ffb535' }}>{l.label}</span>; }
export function Bar({ v, color = 'var(--blue)' }: { v: number; color?: string }) { return <span className="block h-[6px] w-full overflow-hidden rounded-full bg-[#30353d]"><span className="block h-full rounded-full" style={{ width: `${Math.round(Math.min(1, v) * 100)}%`, background: color }} /></span>; }

export interface OptState { picked: boolean; ok: boolean }
/** One answer row. Before checking it shows the pick, after checking it shows right or wrong and the reason. */
export function Option({ children, st, done, multi, why, onClick }: { children: ReactNode; st: OptState; done: boolean; multi?: boolean; why?: string; onClick: () => void }) {
  const cls = !done ? (st.picked ? 'sel' : '') : st.ok ? 'good' : st.picked ? 'wrong' : 'faded';
  return <button type="button" className={`opt ${cls}`} disabled={done} aria-pressed={st.picked} onClick={onClick}><span className={`box ${multi ? '' : 'r'}`}>{done ? (st.ok ? <Check size={13} strokeWidth={3} /> : st.picked ? <X size={13} strokeWidth={3} /> : null) : st.picked ? <Check size={13} strokeWidth={3} /> : null}</span><span className="min-w-0 flex-1"><span className="whitespace-pre-line">{children}</span>{done && why && (st.picked || st.ok) && <span className="mt-1 block text-[13px] text-[var(--mut)]">{why}</span>}</span></button>;
}
export function PanelHead({ title, sub, onClose, children }: { title: string; sub?: ReactNode; onClose?: () => void; children?: ReactNode }) {
  const t = useT(); return <header className="flex items-start gap-3 px-[18px] pt-4 pb-3"><div className="min-w-0 flex-1"><h2 className="m-0 text-[25px]">{title}</h2>{sub && <div className="mt-1 text-[var(--mut)]">{sub}</div>}{children}</div>{onClose && <button className="btn sm !min-h-[34px] !w-[34px] !p-0" aria-label={t(U.close)} title={t(U.close)} onClick={onClose}><X size={17} /></button>}</header>;
}
export const mins = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : `${Math.floor(s / 60)} min`);
/** Two or three choices that switch what is shown below. */
export function Seg({ items, value, onChange, className = '' }: { items: readonly (readonly [string, T])[]; value: string; onChange: (v: string) => void; className?: string }) {
  const t = useT(); return <div className={`seg ${className}`} role="tablist">{items.map(([k, n]) => <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)}>{t(n)}</button>)}</div>;
}
/** Shows a part from a reference page. The page stays open, and the truck or the trailer rolls in by itself. */
export const showPart = (id: string, inst?: string, more: Partial<State> = {}) => useApp.setState((s) => ({ rig: rigOf(id), sel: { id, inst: inst ?? null }, focusN: s.focusN + 1, ...more }));
/** Linked list of the documents a page is based on. */
export function Src({ ids }: { ids: readonly string[] }) {
  const t = useT(); return <section className="sec text-[13px] text-[var(--mut)]"><b className="font-[600] text-[var(--ink)]">{t(['Based on', 'На основе'])}:</b> {ids.map((k, n) => { const x = SOURCES.find((y) => y.id === k)!; return <span key={k}>{n > 0 && '; '}<a className="link" href={x.url} target="_blank" rel="noreferrer">{x.title}</a></span>; })}. {t(['A qualified technician should review this page before you use it with drivers.', 'Перед работой с водителями страницу должен проверить квалифицированный механик.'])}</section>;
}
/** Copies an address that opens this part, problem or tour on the same truck. */
export function CopyLink({ what, button }: { what: Parameters<typeof linkTo>[0]; button?: boolean }) {
  const t = useT(), [ok, setOk] = useState(false); if (!canLink) return null; const name = ok ? t(['Link copied', 'Ссылка скопирована']) : t(['Copy link', 'Скопировать ссылку']);
  return <button className={button ? 'btn sm' : 'link flex items-center gap-1 border-0 bg-transparent p-0'} title={name} aria-label={name} onClick={() => { navigator.clipboard?.writeText(linkTo(what)).then(() => { setOk(true); setTimeout(() => setOk(false), 2500); }).catch(() => undefined); }}>{ok ? <Check size={15} /> : <Link2 size={15} />}{!button && name}</button>;
}
