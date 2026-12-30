import { useEffect, useState } from 'react';
import { ArrowLeft, Camera, ChevronRight, Copy, OctagonX } from 'lucide-react';
import { useApp } from '../store';
import { BY_ID } from '../data/components';
import { WEAR, type Wear } from '../data/wear';
import type { T } from '../types';
import { PanelHead, Src, showPart, useT } from './bits';

const FACE = '#59616c', TOP = '#8d97a3', GONE = '#ff8a5c';
/** A drawn tire: the tread cut across, frame side on the left. Cups and flat spots are drawn from the side. */
function Pic({ w, big }: { w: Wear; big?: boolean }) {
  const t = useT(), W = 220, H = big ? 118 : 96, base = 74, max = 40, view = w.side ? `0 0 ${W} ${H}` : `0 20 ${W} ${H - 20}`;
  if (w.side) {
    const cx = W / 2, cy = 50, R = 42, pts = Array.from({ length: 180 }, (_, i) => { const a = (i / 180) * Math.PI * 2; let r = R; if (w.side === 'cup') r -= Math.max(0, Math.cos(a * 7)) ** 3 * 5.5; const p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; if (w.side === 'flat') p[1] = Math.min(p[1], cy + R - 7); return p.map((v) => v.toFixed(1)).join(','); }).join(' ');
    return <svg viewBox={view} className="block h-auto w-full" role="img" aria-label={t(w.see)}><circle cx={cx} cy={cy} r={R} fill="none" stroke={GONE} strokeWidth="1.4" strokeDasharray="3 3" /><polygon points={pts} fill={FACE} stroke={TOP} strokeWidth="2.4" strokeLinejoin="round" /><circle cx={cx} cy={cy} r="24" fill="#1c1f24" stroke="#3b424c" strokeWidth="2" /><circle cx={cx} cy={cy} r="8" fill="#3b424c" />{big && <text x={cx} y={H - 4} textAnchor="middle" fontSize="11" fill="#a9b1bb">{t(['Seen from the side', 'Вид сбоку'])}</text>}</svg>;
  }
  const n = w.ribs!.length, gap = 5, rw = (W - 28 - gap * (n - 1)) / n;
  return <svg viewBox={view} className="block h-auto w-full" role="img" aria-label={t(w.see)}>
    <line x1="14" x2={W - 14} y1={base - max} y2={base - max} stroke={GONE} strokeWidth="1.4" strokeDasharray="3 3" />
    {w.ribs!.map((h, i) => { const x = 14 + i * (rw + gap), y = base - 4 - (max - 4) * h, y2 = w.feather ? y + 15 : y; return <g key={i}><path d={`M${x} ${base} V${y2} L${x + rw} ${y} V${base} Z`} fill={FACE} /><line x1={x} x2={x + rw} y1={y2} y2={y} stroke={h < 0.5 || w.feather ? GONE : TOP} strokeWidth="3" /></g>; })}
    <path d={`M8 ${base} H${W - 8} Q${W - 6} ${base + 16} ${W - 14} ${base + 17} H14 Q6 ${base + 16} 8 ${base} Z`} fill="#3b424c" />
    {big && <><text x="14" y={H - 8} fontSize="11" fill="#a9b1bb">{t(['Frame side', 'Сторона рамы'])}</text><text x={W - 14} y={H - 8} textAnchor="end" fontSize="11" fill="#a9b1bb">{t(['Outside', 'Наружу'])}</text></>}
  </svg>;
}

const PHOTOS: readonly T[] = [['The whole tread, straight from behind', 'Весь протектор, прямо сзади'], ['The inside edge, phone held behind the tire', 'Внутренний край, телефон за шиной'], ['A tread gauge at the inside, the middle and the outside', 'Глубиномер на внутреннем крае, в середине и снаружи'], ['The trailer number and which wheel it is', 'Номер прицепа и какое это колесо']];

function Detail({ w, back }: { w: Wear; back: () => void }) {
  const t = useT(), s = useApp(), [ok, setOk] = useState(false), sel = s.sel ? BY_ID[s.sel.id] : null;
  useEffect(() => { useApp.setState({ rig: 'trailer', glow: w.parts, sel: null }); return () => useApp.setState((x) => ({ glow: [], sel: x.mode === 'wear' ? null : x.sel })); }, [w]);
  const copy = () => { navigator.clipboard?.writeText(['Please send:', ...PHOTOS.map((x) => '- ' + x[0]), 'Please check:', ...w.ask.map((x) => '- ' + x[0])].join('\n')).then(() => { setOk(true); setTimeout(() => setOk(false), 2500); }).catch(() => undefined); };
  return <><PanelHead title={t(w.name)} onClose={() => s.setMode('learn')}><button className="link mt-2 flex items-center gap-1 border-0 bg-transparent p-0" onClick={back}><ArrowLeft size={14} />{t(['All patterns', 'Все рисунки'])}</button></PanelHead>
    <div className="mx-[18px] mb-4 rounded-[6px] bg-[#14171b] px-4 pt-3 pb-2"><div className="mx-auto max-w-[330px]"><Pic w={w} big /></div><p className="mt-1 mb-1 flex items-center gap-2 text-[13px] text-[var(--mut)]"><i className="w-[22px] border-t-2 border-dashed" style={{ borderColor: GONE }} />{t(['Where the new tread was', 'Где был новый протектор'])}</p></div>
    <section className="sec"><h3>{t(['What you see', 'Что видно'])}</h3><p className="m-0">{t(w.see)}</p></section>
    <section className="sec"><h3>{t(['What it often means', 'Что это часто значит'])}</h3><p className="mt-0 mb-3">{t(w.means)}</p><div className="flex flex-wrap gap-[6px]">{w.parts.map((p) => <button key={p} className={`chip ${s.sel?.id === p ? 'on' : ''}`} aria-pressed={s.sel?.id === p} onClick={() => (s.sel?.id === p ? s.set({ sel: null }) : showPart(p))}>{t(BY_ID[p].name)}</button>)}</div>
      {sel && <p className="mt-3 mb-0 rounded-[6px] bg-[var(--pan2)] p-3" role="status"><b className="font-[620]">{t(sel.name)}.</b> {t(sel.purpose)}. {t(sel.location)}.</p>}
      <p className="mt-3 mb-0 text-[13px] text-[var(--mut)]">{t(['A lead, not a diagnosis. The shop measures the axle and the bearing. The parts are lit up on the trailer.', 'Это версия, а не диагноз. Сервис измеряет ось и подшипник. Детали подсвечены на прицепе.'])}</p></section>
    <section className="sec"><div className="mb-2 flex items-center justify-between gap-2"><h3 className="m-0 text-[17px]">{t(['Ask for', 'Попросите'])}</h3><button className="btn sm" onClick={copy}><Copy size={14} />{ok ? t(['Copied', 'Скопировано']) : t(['Copy in English', 'Копия на EN'])}</button></div>
      <ul className="ul">{w.ask.map((x) => <li key={x[0]}>{t(x)}{s.lang === 'ru' && <span className="ruen">{x[0]}</span>}</li>)}</ul><p className="mt-3 mb-1 flex items-center gap-2 font-[620]"><Camera size={16} />{t(['Photos', 'Фото'])}</p><ul className="ul">{PHOTOS.map((x) => <li key={x[0]}>{t(x)}{s.lang === 'ru' && <span className="ruen">{x[0]}</span>}</li>)}</ul></section>
    <Stop /><Src ids={[...w.src, '49CFR393.75']} /></>;
}
function Stop() { const t = useT(); return <section className="sec bg-[#3a2224]"><h3 className="flex items-center gap-2 text-[#ff8a80]"><OctagonX size={18} />{t(['Trailer stays parked', 'Прицеп стоит'])}</h3><ul className="ul"><li>{t(['Fabric or steel cords are visible', 'Виден корд'])}</li><li>{t(['A bulge, or the tread is coming off', 'Шишка или отслаивается протектор'])}</li><li>{t(['Flat, or you can hear it leaking', 'Спущена или слышно, как травит'])}</li><li>{t(['Less than 2/32 inch in a main groove', 'Меньше 2/32 дюйма в основной канавке'])}</li></ul></section>; }

export function WearPanel() {
  const t = useT(), s = useApp(), [id, setId] = useState<string | null>(null), w = WEAR.find((x) => x.id === id);
  if (w) return <Detail key={w.id} w={w} back={() => { setId(null); s.goView('tr-tandem'); }} />;
  return <><PanelHead title={t(['Tire wear', 'Износ шин'])} sub={t(['Match the driver’s photo with a picture. See what often causes it and what to ask.', 'Сравните фото водителя с рисунком. Узнайте частые причины и что спросить.'])} onClose={() => s.setMode('learn')} />
    <ul className="m-0 list-none border-t border-[var(--line)] p-0">{WEAR.map((x) => <li key={x.id}><button className="item !items-center" onClick={() => setId(x.id)}><span className="w-[92px] flex-none rounded-[5px] bg-[#14171b] px-2 pt-1"><Pic w={x} /></span><span className="min-w-0 flex-1"><b className="block font-[600]">{t(x.name)}</b><span className="text-[13px] text-[var(--mut)]">{t(x.means).split(/[.:]/)[0]}.</span></span><ChevronRight size={17} className="flex-none text-[var(--dim)]" /></button></li>)}</ul>
    <Stop /><p className="sec m-0 text-[13px] text-[var(--mut)]">{t(['The left side of each picture is the side next to the frame. The dashed line is a new tire. The same patterns show up on the truck.', 'Левая сторона рисунка ближе к раме. Пунктир показывает новую шину. На тягаче рисунки такие же.'])}</p></>;
}
