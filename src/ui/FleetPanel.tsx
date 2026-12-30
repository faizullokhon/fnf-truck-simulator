import { useState } from 'react';
import { Container } from 'lucide-react';
import { useApp } from '../store';
import { CASCADIA_UNITS, ENGINE_NOTES, GEN, GENERATIONS, MAKES } from '../data/fleet';
import { SOURCES } from '../data/reference';
import type { T } from '../types';
import { PanelHead, useT } from './bits';
import { VinBox } from './VinPanel';

const cad = Object.entries(CASCADIA_UNITS).map(([y, n]) => `${y}: ${n}`).join(', '), FLEET_LINE: T = [`Our 55 Cascadias by year. ${cad}. One more Freightliner has no model in our list.`, `Наши 55 Cascadia по годам. ${cad}. Ещё один Freightliner без модели в списке.`];

export function FleetPanel() {
  const t = useT(), s = useApp(), g = GEN[s.gen], [at, setAt] = useState(g.make), m = MAKES.find((x) => x.id === at)!;
  return <><PanelHead title={t(['Trucks by year', 'Грузовики по годам'])} sub={t(['Pick the truck your driver has and see what is different on it.', 'Выберите грузовик водителя и посмотрите, чем он отличается.'])} onClose={() => s.setMode('learn')} />
    <VinBox onPick={(m) => setAt(m as typeof at)} />
    <section className="sec"><div className="mb-3 flex flex-wrap gap-[6px]" role="tablist" aria-label={t(['Make', 'Марка'])}>{MAKES.map((x) => <button key={x.id} role="tab" aria-selected={at === x.id} className={`chip ${at === x.id ? 'pick' : ''}`} onClick={() => setAt(x.id)}>{x.name}<small className="num">{x.units}</small></button>)}</div>
      <div className="grid gap-3">{GENERATIONS.filter((x) => x.make === at).sort((x, y) => x.years[0] - y.years[0]).map((x) => <div key={x.id}><p className="m-0 mb-[6px]">{x.model !== x.name[0].split(' ')[0] && !x.name[0].includes(x.model) ? x.model + ': ' : ''}{t(x.name)}</p><div className="flex flex-wrap gap-[5px]">{x.years.map((y) => { const n = at === 'freightliner' ? CASCADIA_UNITS[y] : 0, on = s.gen === x.id && s.year === y; return <button key={y} className={`chip num !px-[9px] ${on ? 'on' : ''}`} aria-pressed={on} aria-label={n ? `${y}, ${n} ${t(['in our fleet', 'в парке'])}` : String(y)} onClick={() => s.pickTruck(x.id, y)}>{y}</button>; })}</div></div>)}</div></section>
    <div className="sec"><button className="opt" onClick={() => { s.setMode('learn'); useApp.getState().setRig('trailer'); }}><Container size={18} className="mt-[2px] flex-none text-[var(--blue)]" /><span><b className="block font-[600]">{t(['Show the 53 ft trailer', 'Показать прицеп 53 фута'])}</b><span className="text-[13px] text-[var(--mut)]">{t(['Dry van with a sliding tandem on leaf springs', 'Фургон, тандем на слайдере, листовые рессоры'])}</span></span></button></div>
    <section className="sec bg-[var(--pan2)]" aria-live="polite"><p className="m-0 text-[13px] text-[var(--mut)]">{t(['On screen now', 'Сейчас на экране'])}</p><h3 className="!mb-1 !text-[21px]">{MAKES.find((m) => m.id === g.make)!.name} {g.model} {s.year}</h3><p className="mt-0 mb-3 text-[var(--mut)]">{t(g.name)}. {t(g.engines)}.</p>
      <b className="font-[620]">{t(['How to recognize it in a photo', 'Как узнать на фото'])}</b><ul className="ul mb-3">{g.tells.map((x) => <li key={x[0]}>{t(x)}</li>)}</ul>
      <b className="font-[620]">{g.id === 'cascadia-new' ? t(['Good to know', 'Важно знать']) : t(['Different from the 2020 Cascadia', 'Отличия от Cascadia 2020'])}</b><ul className="ul">{g.differs.map((x) => <li key={x[0]}>{t(x)}</li>)}</ul>
      {ENGINE_NOTES[g.engine] && <p className="mt-3 mb-0 text-[13px] text-[var(--mut)]">{t(['Outside you see this truck. Under the hood and in the cabin you still see the 2020 Cascadia with its DD15, because that is the training model.', 'Снаружи вы видите этот грузовик. Под капотом и в кабине остаётся Cascadia 2020 с DD15: это учебная модель.'])}</p>}
      <p className="mt-2 mb-0 text-[13px] text-[var(--mut)]">{g.src.map((k, n) => { const x = SOURCES.find((y) => y.id === k)!; return <span key={k}>{n > 0 ? ', ' : `${t(['Sources', 'Источники'])}: `}<a className="link" href={x.url} target="_blank" rel="noreferrer">{x.title.split(':')[0]}</a></span>; })}</p></section>
    <section className="sec text-[13px] text-[var(--mut)]"><p className="m-0">{at === 'freightliner' ? t(FLEET_LINE) : `${m.name}: ${m.units} ${t(['in our fleet', 'в парке'])}. ${t(m.note)}.`}</p></section>
    <p className="sec m-0 text-[13px] text-[var(--mut)]">{t(['Years are model years and can overlap: some trucks of the change-over year have the old body. Bodies are our own training models without maker logos.', 'Годы модельные и могут пересекаться: в переходный год часть машин ещё в старом кузове. Кузова сделаны нами для обучения, без логотипов марок.'])}</p></>;
}
