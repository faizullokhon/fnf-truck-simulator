import { useEffect, useRef, useState } from 'react';
import { Check, Copy, LoaderCircle, ScanLine, Search, TriangleAlert, Truck } from 'lucide-react';
import { useApp } from '../store';
import { MAKES, readVin } from '../data/fleet';
import { canLookUp, findRecalls, lookUpVin, VinError, type Recall, type VinInfo } from '../data/vin';
import type { T } from '../types';
import { PanelHead, useT } from './bits';

type Found = { info: VinInfo; recalls: Recall[] | 'wait' | 'fail' };
const NOTE: Record<VinError['kind'], T> = { offline: ['The NHTSA database did not answer. Check the internet and try again.', 'База NHTSA не ответила. Проверьте интернет и попробуйте ещё раз.'], unknown: ['NHTSA has no data for this VIN. Compare every character with a photo of the door label.', 'В базе NHTSA нет данных по этому VIN. Сверьте каждый символ с фото наклейки на двери.'] };

function Facts({ info: i }: { info: VinInfo }) {
  const t = useT(), [ok, setOk] = useState(false), title = [i.year, i.make, i.model].filter(Boolean).join(' ');
  const rows: [T, string][] = ([[['Type', 'Тип'], i.kind], [['Model code', 'Код модели'], i.code], [/cab|sleeper/i.test(i.trim) ? ['Cab', 'Кабина'] : ['Version', 'Версия'], i.trim], [['Engine', 'Двигатель'], i.engine], [['Fuel', 'Топливо'], i.fuel], [['Drive', 'Привод'], i.drive], [['Weight class', 'Класс'], i.weight], [['Built in', 'Собран'], i.plant], [['Built by', 'Производитель'], i.builder]] as [T, string][]).filter(([, v]) => v);
  const copy = () => { void navigator.clipboard?.writeText([title, `VIN ${i.vin}`, ...rows.map(([n, v]) => `${n[0]}: ${v}`)].join('\n')).then(() => { setOk(true); setTimeout(() => setOk(false), 2500); }).catch(() => undefined); };
  return <section className="sec"><h3 className="!mb-0 !text-[24px]">{title}</h3><p className="num mt-0 mb-3 text-[13px] text-[var(--mut)]">{i.vin}</p>
    <dl className="m-0 grid grid-cols-[104px_1fr] gap-x-3 gap-y-[6px]">{rows.map(([n, v]) => <div key={n[0]} className="contents"><dt className="text-[var(--mut)]">{t(n)}</dt><dd className="m-0 min-w-0 break-words">{v}</dd></div>)}</dl>
    <button className="btn sm mt-3" onClick={copy}>{ok ? <Check size={15} /> : <Copy size={15} />}{ok ? t(['Copied', 'Скопировано']) : t(['Copy for the shop', 'Скопировать для сервиса'])}</button></section>;
}

function Recalls({ r, info }: { r: Found['recalls']; info: VinInfo }) {
  const t = useT(), [all, setAll] = useState(false); if (info.trailer) return null;
  return <section className="sec"><h3>{t(['Recalls for this model and year', 'Отзывы для этой модели и года'])}{Array.isArray(r) && r.length > 0 && <span className="num text-[var(--mut)]"> {r.length}</span>}</h3>
    {r === 'wait' && <p className="m-0 flex items-center gap-2 text-[var(--mut)]"><LoaderCircle size={16} className="spin" />{t(['Checking', 'Проверяем'])}</p>}
    {r === 'fail' && <p className="m-0 text-[var(--mut)]">{t(['The recall list did not load. The truck data above is complete.', 'Список отзывов не загрузился. Данные о грузовике выше полные.'])}</p>}
    {Array.isArray(r) && r.length === 0 && <p className="m-0 text-[var(--mut)]">{t(['NHTSA lists none under this name. A dealer can check the VIN itself.', 'У NHTSA по этому названию ничего нет. Дилер может проверить сам VIN.'])}</p>}
    {Array.isArray(r) && r.length > 0 && <><p className="mt-0 mb-3 text-[13px] text-[#ffb27a]">{t(['This list is for the model, not for this one truck. Ask a dealer with the VIN which recalls are open. Recall repairs are normally free.', 'Список для модели, а не для этого грузовика. Спросите дилера по VIN, какие отзывы открыты. Ремонт по отзыву обычно бесплатный.'])}</p>
      <div className="grid gap-[6px]">{(all ? r : r.slice(0, 5)).map((x) => <details key={x.id} className="recall"><summary><span className="min-w-0 flex-1">{x.park && <b className="text-[var(--bad)]">{t(['Do not drive. ', 'Не ехать. '])}</b>}{x.part}</span><span className="num flex-none text-[13px] text-[var(--mut)]">{x.year}</span></summary><div className="grid gap-2 px-3 pb-3 text-[14px] text-[#d3d8de]" lang="en"><p className="m-0">{x.summary}</p>{x.risk && <p className="m-0"><b className="font-[600] text-[var(--ink)]">Risk. </b>{x.risk}</p>}{x.fix && <p className="m-0"><b className="font-[600] text-[var(--ink)]">Repair. </b>{x.fix}</p>}<p className="num m-0 text-[13px] text-[var(--mut)]">NHTSA {x.id}</p></div></details>)}</div>
      {r.length > 5 && <button className="btn sm mt-3" onClick={() => setAll(!all)}>{all ? t(['Show fewer', 'Показать меньше']) : `${t(['Show all', 'Показать все'])} ${r.length}`}</button>}</>}</section>;
}

/** One field for any truck or trailer. Make and year appear while typing, the rest comes from the NHTSA database on request. */
export function VinBox({ onPick }: { onPick?: (make: string) => void }) {
  const t = useT(), s = useApp(), vin = s.vin, [found, setFound] = useState<Found | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState<T | null>(null), run = useRef(0);
  const bare = vin.replace(/[\s-]/g, ''), r = bare.length >= 11 || /[ioq]/i.test(bare) ? readVin(vin) : null, make = r?.make && MAKES.find((m) => m.id === r.make)!, full = bare.length === 17 && !/[ioq]/i.test(bare), gens = found ? found.info.gens : r?.gens ?? [], year = found?.info.year ?? r?.year;
  const go = async () => {
    const id = ++run.current; setBusy(true); setErr(null); setFound(null);
    try { const info = await lookUpVin(vin); if (id !== run.current) return; setFound({ info, recalls: 'wait' }); setBusy(false); let list: Found['recalls']; try { list = await findRecalls(info); } catch { list = 'fail'; } if (id === run.current) setFound({ info, recalls: list }); }
    catch (e) { if (id === run.current) { setErr(NOTE[e instanceof VinError ? e.kind : 'offline']); setBusy(false); } }
  };
  // A VIN typed in the main search lands here and is looked up at once, also when this panel is already open.
  useEffect(() => { if (!s.vinGo) return; useApp.setState({ vinGo: false }); if (full && canLookUp) void go(); }, [s.vinGo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { run.current++; }, []);
  return <><section className="px-[18px] pb-4"><form onSubmit={(e) => { e.preventDefault(); if (full && canLookUp && !busy) void go(); }}><label className="mb-1 block font-[570]" htmlFor="vin">{t(['VIN of the truck or trailer', 'VIN грузовика или прицепа'])}</label><div className="relative"><ScanLine size={17} className="pointer-events-none absolute left-[12px] top-[12px] text-[var(--dim)]" /><input id="vin" className="field num !min-h-[42px] !pl-[38px] uppercase placeholder:normal-case" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={24} value={vin} onChange={(e) => { run.current++; setFound(null); setErr(null); setBusy(false); s.set({ vin: e.target.value }); }} placeholder={t(['17 characters', '17 символов'])} aria-describedby="vin-out" /></div>
      <div id="vin-out" role="status" className="mt-2 text-[13px]">{!r ? <span className="text-[var(--mut)]">{t(['On the driver door label, the title and the registration.', 'На наклейке водительской двери, в title и регистрации.'])}</span> : <>{r.problem && <p className="m-0 text-[#ffb27a]">{t(r.problem)}</p>}{!found && (r.year || make) && <p className="m-0 mt-1">{make ? make.name : t(['Make not in our fleet', 'Марки нет в нашем парке'])}{r.year ? `, ${r.year}` : ''}{r.ok && '.'}</p>}</>}{err && <p className="mt-1 mb-0 text-[#ffb27a]">{t(err)}</p>}</div>
      {canLookUp ? !found && <button type="submit" className="btn pri mt-3 w-full" disabled={!full || busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <Search size={16} />}{busy ? t(['Looking it up', 'Ищем']) : t(['Look up this VIN', 'Найти по VIN'])}</button> : <p className="mt-3 mb-0 text-[13px] text-[var(--mut)]">{t(['Engine, plant and recalls load on the website, not in this preview.', 'Двигатель, завод и отзывы загружаются на сайте, а не в этом просмотре.'])}</p>}</form>
      {gens.length > 0 && year && <div className="mt-3 flex flex-wrap gap-[6px]">{gens.map((x) => <button key={x.id} className="btn sm" onClick={() => { onPick?.(x.make); s.pickTruck(x.id, year); }}><Truck size={15} />{t(['Show', 'Показать'])} {x.model} {year}{gens.filter((y) => y.model === x.model).length > 1 && `: ${t(x.name)}`}</button>)}</div>}</section>
    {found && <><Facts info={found.info} />{found.info.engineName && !/DD15/i.test(found.info.engineName) && <p className="mx-[18px] mt-0 mb-4 flex gap-2 rounded-[6px] bg-[#1d2d40] p-3"><TriangleAlert size={17} className="mt-[2px] flex-none text-[var(--blue)]" /><span>{t([`This truck has a ${found.info.engineName}. The 3D model shows a Detroit DD15, so parts can sit in other places.`, `В этом грузовике ${found.info.engineName}. На модели Detroit DD15, поэтому детали могут стоять иначе.`])}</span></p>}<Recalls r={found.recalls} info={found.info} /></>}</>;
}

export function VinPanel() {
  const t = useT(), s = useApp();
  return <><PanelHead title={t(['VIN lookup', 'Поиск по VIN'])} sub={t(['Year, make, model, engine and recalls for any US truck or trailer.', 'Год, марка, модель, двигатель и отзывы для любого грузовика или прицепа из США.'])} onClose={() => s.setMode('learn')} /><VinBox />
    <p className="sec m-0 text-[13px] text-[var(--mut)]">{t(['Data comes from NHTSA, the US government vehicle database. The VIN is sent there when you press the button and is not saved here. A VIN does not show mileage, owner, repairs or accidents.', 'Данные из NHTSA, государственной базы США. VIN отправляется туда по нажатию кнопки и здесь не сохраняется. VIN не показывает пробег, владельца, ремонты и аварии.'])}</p></>;
}
