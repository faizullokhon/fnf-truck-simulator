import { ArrowRight, LifeBuoy, Phone, Route, Truck, Wrench } from 'lucide-react';
import { useApp } from '../store';
import type { T } from '../types';
import { PanelHead, useT } from './bits';

/** First screen for a new employee: five real first steps, no tour to click through. */
export function StartPanel() {
  const t = useT(), s = useApp(), done = () => useApp.setState({ welcomed: true });
  const steps: { icon: typeof Truck; name: T; text: T; go: () => void }[] = [
    { icon: Route, name: ['Take the 10-part tour', 'Пройти тур по 10 деталям'], text: ['The words you will hear in the first week. 3 minutes.', 'Слова первой недели. 3 минуты.'], go: () => { done(); s.startTour('first', 0); } },
    { icon: Wrench, name: ['Open the hood', 'Открыть капот'], text: ['Click any part to read what it does.', 'Нажмите на любую деталь, чтобы узнать о ней.'], go: () => { done(); s.goView('engine'); } },
    { icon: Truck, name: ['Pick your driver’s truck', 'Выбрать грузовик водителя'], text: ['Cascadia, Volvo, International, Kenworth, Peterbilt by year.', 'Cascadia, Volvo, International, Kenworth, Peterbilt по годам.'], go: () => { done(); s.setMode('fleet'); } },
    { icon: LifeBuoy, name: ['Look up a problem', 'Найти проблему'], text: ['First steps for what drivers report most.', 'Первые шаги по самым частым жалобам.'], go: () => { done(); s.openIssue(null); } },
    { icon: Phone, name: ['Take a practice call', 'Принять учебный звонок'], text: ['A driver calls. You decide what to do.', 'Водитель звонит. Решаете вы.'], go: () => { done(); s.setMode('call'); } },
  ];
  return <><PanelHead title={t(['Learn the truck. Understand the problem.', 'Изучи грузовик. Пойми проблему.'])} sub={t(['For people who help drivers from far away and have never stood next to a US semi.', 'Для тех, кто помогает водителям издалека и никогда не стоял рядом с американским тягачом.'])} onClose={done} />
    <ul className="m-0 list-none border-t border-[var(--line)] p-0">{steps.map((x) => <li key={x.name[0]}><button className="item !py-[14px]" onClick={x.go}><x.icon size={21} strokeWidth={1.7} className="mt-[1px] flex-none text-[var(--blue)]" /><span className="min-w-0 flex-1"><b className="block text-[15.5px] font-[600]">{t(x.name)}</b><span className="text-[var(--mut)]">{t(x.text)}</span></span><ArrowRight size={17} className="mt-[3px] flex-none text-[var(--dim)]" /></button></li>)}</ul>
    <section className="sec !border-t-0"><h3>{t(['Moving around', 'Управление'])}</h3><dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1"><dt className="text-[var(--mut)]">{t(['Turn', 'Вращать'])}</dt><dd className="m-0">{t(['Drag with one finger or the left button', 'Один палец или левая кнопка мыши'])}</dd><dt className="text-[var(--mut)]">{t(['Zoom', 'Ближе'])}</dt><dd className="m-0">{t(['Scroll or pinch', 'Колесо или два пальца'])}</dd><dt className="text-[var(--mut)]">{t(['Slide', 'Сдвинуть'])}</dt><dd className="m-0">{t(['Right button or two fingers', 'Правая кнопка или два пальца'])}</dd></dl></section></>;
}
