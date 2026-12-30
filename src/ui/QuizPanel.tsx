import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Lightbulb, Volume2 } from 'lucide-react';
import { useApp } from '../store';
import { BY_ID, rigOf } from '../data/components';
import { SYSTEMS } from '../data/reference';
import { EXAM_PLAN, make, PASS, type QKind, type Question } from '../data/quiz';
import type { SystemId, T } from '../types';
import { Bar, Option, PanelHead, U, useT } from './bits';
import { canSpeak, speak } from './PartPanel';

interface Ans { ok: boolean; key: string }

/** One question of any kind. "find" is answered on the truck, the rest in the panel. */
export function Ask({ q, onDone, exam }: { q: Question; onDone: (a: Ans) => void; exam?: boolean }) {
  const t = useT(), s = useApp(), [a, setA] = useState<Ans | null>(null), [hint, setHint] = useState(false), done = useRef(false), told = useRef(onDone); told.current = onDone;
  const finish = useCallback((x: Ans) => {
    if (done.current) return; done.current = true; setA(x); const st = useApp.getState(); if (BY_ID[q.id]) st.answer(q.id, x.ok);
    if (!x.ok) { const g = q.options.find((o) => o.key === x.key)?.t ?? BY_ID[x.key]?.name ?? ['-', '-'], r = q.options.find((o) => o.ok)?.t ?? BY_ID[q.id].name; st.miss({ mode: q.kind, q: q.big ? [`${q.q[0]}: ${q.big[0]}`, `${q.q[1]}: ${q.big[1]}`] : q.q, given: g, right: r, id: BY_ID[q.id] ? q.id : undefined }); }
    if (q.kind === 'find') { st.set({ pickHandler: null, mark: { id: q.id, look: 'hi' } }); if (!exam || !x.ok) st.set({ sel: { id: q.id, inst: null }, focusN: st.focusN + 1 }); }
    told.current(x);
  }, [q, exam]);
  useEffect(() => {
    const st = useApp.getState(); done.current = false; setA(null); setHint(false);
    if (q.kind === 'find') st.set({ rig: rigOf(q.id), sel: null, mark: null, hood: false, isolate: null, isolateSys: null, xray: false, view: { id: 'start', n: st.view.n + 1 }, pickHandler: (id) => finish({ ok: id === q.id || (q.id === 'tire-tread' && /tire/.test(id)), key: id }) });
    else if (q.kind === 'name') st.set({ rig: rigOf(q.id), pickHandler: () => undefined, mark: { id: q.id, look: 'hi' }, sel: { id: q.id, inst: null }, focusN: st.focusN + 1, hood: false });
    else st.set({ pickHandler: null, mark: null, sel: null });
    return () => useApp.getState().set({ pickHandler: null, mark: null });
  }, [q, finish]);
  const c = BY_ID[q.id];
  return <div className="sec !border-t-0 !pt-0">
    <p className="mt-0 mb-2 text-[15px]">{t(q.q)}</p>
    {q.big && <div className="mb-3 flex items-start gap-2"><h2 className="m-0 flex-1 text-[25px] whitespace-pre-line">{t(q.big)}{q.kind === 'find' && s.lang === 'ru' && <span className="ruen text-[15px]">{q.big[0]}</span>}</h2>{canSpeak && (q.kind === 'symptom' || q.kind === 'find' || q.kind === 'purpose') && <button className="btn sm !w-[34px] !p-0" aria-label={t(['Say it in English', 'Произнести по-английски'])} onClick={() => speak(q.big![0].replace(/\(.*?\)/g, ''))}><Volume2 size={15} /></button>}</div>}
    {q.kind === 'find' && !a && <div className="flex flex-wrap items-center gap-2">{s.rig === 'truck' && <button className="btn sm" onClick={() => s.set({ hood: !s.hood })}>{s.hood ? t(['Close hood', 'Закрыть капот']) : t(['Open hood', 'Открыть капот'])}</button>}<button className="btn sm" onClick={() => s.goView('under')}>{t(['Look underneath', 'Посмотреть снизу'])}</button><button className="btn sm" onClick={() => s.set({ hideBody: !s.hideBody })}>{s.hideBody ? t(['Show body', 'Показать кузов']) : t(['Hide body', 'Скрыть кузов'])}</button>{!exam && <button className="btn sm" onClick={() => setHint(true)}><Lightbulb size={15} />{t(['Hint', 'Подсказка'])}</button>}{hint && <p className="m-0 w-full text-[var(--mut)]">{t(c.location)}.</p>}<button className="link border-0 bg-transparent p-0" onClick={() => finish({ ok: false, key: '-' })}>{t(['I do not know', 'Не знаю'])}</button></div>}
    {q.options.length > 0 && <div className="grid gap-[7px]">{q.options.map((o) => <Option key={o.key} done={!!a} st={{ picked: a?.key === o.key, ok: o.ok }} why={o.why && t(o.why)} onClick={() => finish({ ok: o.ok, key: o.key })}>{t(o.t)}</Option>)}</div>}
    {a && <div className="mt-3 rounded-[6px] p-3" role="status" style={{ background: a.ok ? 'rgba(67,207,134,.12)' : 'rgba(255,98,87,.12)' }}><b className="font-[620]">{a.ok ? t(U.correct) : t(U.wrong)}</b>{q.kind === 'find' && !a.ok && BY_ID[a.key] && <p className="mt-1 mb-0">{t(['You clicked', 'Вы нажали'])}: {t(BY_ID[a.key].name)}</p>}<p className="mt-1 mb-0">{t(q.why)}</p></div>}
  </div>;
}

const TITLES: Record<'find' | 'name' | 'symptom' | 'vocab', [T, T]> = {
  find: [['Find the part', 'Найди деталь'], ['Read the name, click the part. Missed parts come back sooner.', 'Прочитайте название и нажмите на деталь. Ошибки повторяются чаще.']], name: [['Name the part', 'Назови деталь'], ['The camera shows a part. Pick its name.', 'Камера показывает деталь. Выберите название.']],
  symptom: [['Match the symptom', 'Симптом и деталь'], ['Turn what a driver says into a part to check.', 'По словам водителя выберите, что проверить.']], vocab: [['Mechanic vocabulary', 'Словарь механика'], ['Parts and trucking slang, both directions.', 'Детали и сленг, в обе стороны.']],
};
export function QuizPanel({ kind }: { kind: 'find' | 'name' | 'symptom' | 'vocab' }) {
  const t = useT(), [sys, setSys] = useState<SystemId | ''>(''), last = useRef<string[]>([]), [score, setScore] = useState({ ok: 0, n: 0 }), [done, setDone] = useState(false), [turn, setTurn] = useState(0);
  const next = useCallback((y: SystemId | '') => { const q = make(kind, useApp.getState().progress, last.current, y || null); last.current = [...last.current, q.id].slice(-6); return q; }, [kind]); const [q, setQ] = useState<Question>(() => next(''));
  useEffect(() => { setScore({ ok: 0, n: 0 }); setSys(''); setQ(next('')); setDone(false); }, [kind, next]);
  return <><PanelHead title={t(TITLES[kind][0])} sub={t(TITLES[kind][1])} onClose={() => useApp.getState().setMode('learn')} />
    <div className="flex items-center gap-3 px-[18px] pb-4"><select className="field !min-h-[34px] flex-1" value={sys} aria-label={t(['System', 'Система'])} onChange={(e) => { const y = e.target.value as SystemId | ''; setSys(y); setQ(next(y)); setDone(false); }}><option value="">{t(['All systems', 'Все системы'])}</option>{SYSTEMS.filter((y) => kind !== 'find' || y.id !== 'cabin').map((y) => <option key={y.id} value={y.id}>{t(y.name)}</option>)}</select><span className="num text-[var(--mut)]">{score.ok} / {score.n}</span></div>
    <Ask key={q.id + q.kind + turn} q={q} onDone={(a) => { setDone(true); setScore((x) => ({ ok: x.ok + +a.ok, n: x.n + 1 })); }} />
    {done && <div className="px-[18px] pb-6"><button autoFocus className="btn pri w-full" onClick={() => { setTurn(turn + 1); setQ(next(sys)); setDone(false); }}>{t(['Next question', 'Следующий вопрос'])}<ArrowRight size={16} /></button></div>}</>;
}

export function ExamPanel() {
  const t = useT(), s = useApp(), [run, setRun] = useState<{ i: number; res: { ok: boolean; critical: boolean; kind: QKind }[]; t0: number } | null>(null), [q, setQ] = useState<Question | null>(null), [done, setDone] = useState(false), used = useRef<string[]>([]);
  const load = (i: number) => { const x = make(EXAM_PLAN[i], { ...useApp.getState().progress, rec: {} }, used.current, null, true); used.current.push(x.id); setQ(x); setDone(false); };
  const start = () => { used.current = []; setRun({ i: 0, res: [], t0: Date.now() }); load(0); };
  const N = EXAM_PLAN.length, over = run && run.i >= N, summary = useMemo(() => { if (!run) return null; const ok = run.res.filter((r) => r.ok).length, crit = run.res.filter((r) => r.critical).every((r) => r.ok); return { ok, score: ok / N, crit, passed: ok / N >= PASS && crit }; }, [run, N]);
  const nextQ = () => { const i = run!.i + 1; setRun({ ...run!, i }); if (i < N) load(i); else { setQ(null); const ok = run!.res.filter((r) => r.ok).length / N, crit = run!.res.filter((r) => r.critical).every((r) => r.ok); s.patchProgress((p) => ({ ...p, exams: [{ at: Date.now(), score: ok, criticalOk: crit, passed: ok >= PASS && crit, seconds: Math.round((Date.now() - run!.t0) / 1000) }, ...p.exams].slice(0, 20) })); s.set({ sel: null, mark: null, hood: false }); } };
  return <><PanelHead title={t(['Final exam', 'Итоговый экзамен'])} onClose={() => s.setMode('learn')} />
    {!run && <div className="sec !border-t-0 !pt-0"><p className="mt-0">{t([`${N} questions: finding and naming parts, what they do, symptoms, vocabulary and safety.`, `${N} вопроса: найти и назвать деталь, назначение, симптомы, словарь и безопасность.`])}</p><ul className="ul mb-4"><li>{t(['Pass mark: 85%', 'Проходной балл: 85%'])}</li><li>{t(['Every safety question must be right, whatever the score', 'Все вопросы по безопасности должны быть верны при любом балле'])}</li><li>{t(['About 15 minutes, no hints', 'Около 15 минут, без подсказок'])}</li></ul><button className="btn pri w-full" onClick={start}>{t(['Start the exam', 'Начать экзамен'])}</button></div>}
    {run && !over && q && <><div className="px-[18px] pb-4"><div className="num mb-[6px] flex justify-between text-[13px] text-[var(--mut)]"><span>{t(['Question', 'Вопрос'])} {run.i + 1} / {N}</span>{q.critical && <span className="text-[var(--org)]">{t(['Safety: must be right', 'Безопасность: обязательно'])}</span>}</div><Bar v={run.i / N} /></div><Ask key={run.i} q={q} exam onDone={(a) => { setDone(true); setRun((r) => r && { ...r, res: [...r.res, { ok: a.ok, critical: !!q.critical, kind: q.kind }] }); }} />{done && <div className="px-[18px] pb-6"><button autoFocus className="btn pri w-full" onClick={nextQ}>{run.i + 1 === N ? t(['See the result', 'Показать результат']) : t(['Next question', 'Следующий вопрос'])}<ArrowRight size={16} /></button></div>}</>}
    {over && summary && <div className="sec !border-t-0 !pt-0"><p className="h num m-0 text-[58px]" style={{ color: summary.passed ? 'var(--ok)' : 'var(--bad)' }}>{Math.round(summary.score * 100)}%</p><h3 className="mt-0 text-[21px]">{summary.passed ? t(['Passed', 'Экзамен сдан']) : t(['Not passed yet', 'Пока не сдан'])}</h3><p>{summary.passed ? t(['Your certificate is ready in My progress.', 'Сертификат готов в разделе «Мой прогресс».']) : !summary.crit ? t(['At least one safety question was wrong. Safety answers must all be right. Review them and try again.', 'Есть ошибка в вопросе по безопасности. Они должны быть верны все. Повторите и попробуйте снова.']) : t(['You need 85%. Your wrong answers are saved in My progress.', 'Нужно 85%. Ошибки сохранены в разделе «Мой прогресс».'])}</p><div className="flex gap-2"><button className="btn pri" onClick={() => s.setMode('progress')}>{t(['My progress', 'Мой прогресс'])}</button><button className="btn" onClick={start}>{t(['Take it again', 'Пройти снова'])}</button></div></div>}</>;
}
