import { useApp } from './store';
import { BY_ID } from './data/components';
import { GEN } from './data/fleet';
import { ISSUES } from './data/issues';
import { TOURS } from './data/tours';

/** Links work on a normal web address. Inside a claude.ai page or a saved HTML file the address belongs to somebody else. */
export const canLink = import.meta.env.MODE !== 'hosted' && import.meta.env.MODE !== 'single';
export function linkTo(what: { part?: string; problem?: string; tour?: string }) { const s = useApp.getState(), q = new URLSearchParams({ ...what, truck: `${s.gen}.${s.year}`, lang: s.lang } as Record<string, string>); return `${location.origin}${location.pathname}#${q}`; }

/** Opens what a shared link points to: #part=turbocharger&truck=t680-ng.2023 */
export function openLink() {
  if (!canLink || location.hash.length < 3) return; const q = new URLSearchParams(location.hash.slice(1)), s = useApp.getState(), [gen, year] = (q.get('truck') ?? '').split(/\.(?=\d+$)/), part = q.get('part'), problem = q.get('problem'), tour = q.get('tour'), lang = q.get('lang');
  if (lang === 'en' || lang === 'ru') s.set({ lang }); if (GEN[gen]?.years.includes(Number(year))) s.set({ gen, year: Number(year) }); if (part || problem || tour) s.set({ welcomed: true, rightOpen: false });
  if (part && BY_ID[part]) { if (s.mode !== 'learn') s.setMode('learn'); useApp.getState().select(part); } else if (problem && ISSUES.some((x) => x.id === problem)) s.openIssue(problem); else if (tour && TOURS.some((x) => x.id === tour)) s.startTour(tour, 0);
}
