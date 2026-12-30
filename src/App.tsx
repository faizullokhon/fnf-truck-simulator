import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from './store';
import Viewer from './scene/Viewer';
import { LeftSidebar, Toolbar, TopBar } from './ui/Chrome';
import { ExplodeSlider, HiwPlayer, HiddenParts, Labels, Loading, Notice, WalkPad } from './ui/Overlays';
import { PartPanel } from './ui/PartPanel';
import { ExamPanel, QuizPanel } from './ui/QuizPanel';
import { CallPanel } from './ui/CallPanel';
import { EstimatePanel } from './ui/EstimatePanel';
import { AccuracyPanel, ProgressPanel } from './ui/ProgressPanel';
import { HelpPanel } from './ui/HelpPanel';
import { FleetPanel } from './ui/FleetPanel';
import { VinPanel } from './ui/VinPanel';
import { WearPanel } from './ui/WearPanel';
import { PretripPanel } from './ui/PretripPanel';
import { SpecsPanel } from './ui/SpecsPanel';
import { StartPanel } from './ui/StartPanel';
import { TourPanel } from './ui/TourPanel';
import { TOURS } from './data/tours';
import { openLink } from './link';
import { FLOWS } from './data/flows';
import { PanelHead, useT } from './ui/bits';

export default function App() {
  const t = useT(), mode = useApp((s) => s.mode), sel = useApp((s) => s.sel), hiw = useApp((s) => s.hiw), right = useApp((s) => s.rightOpen), lang = useApp((s) => s.lang), set = useApp((s) => s.set), start = useApp((s) => !s.welcomed), ready = useApp((s) => s.ready), [tall, setTall] = useState(false);
  const onTour = useApp((s) => { const k = s.tour && TOURS.find((x) => x.id === s.tour!.id)!.stops[s.tour.i]; return !!k && s.sel?.id === k.part; });
  const learn = mode === 'learn', any = !!sel || !!hiw || start, show = learn ? right && any : true;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => { if (learn && right && !any) set({ rightOpen: false }); }, [learn, right, any, set]);
  useEffect(() => { if (!ready) return; openLink(); window.addEventListener('hashchange', openLink); return () => window.removeEventListener('hashchange', openLink); }, [ready]);
  // One-key shortcuts, shown in the button tooltips. Letters go by position, so they also work with a Russian keyboard layout.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const s = useApp.getState(), el = document.activeElement; if (e.ctrlKey || e.metaKey || e.altKey || !s.ready || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName ?? '')) return; const learn = s.mode === 'learn', free = s.mode !== 'exam' && s.mode !== 'name';
      if (e.key === 'Escape' && learn) { if (s.tour) s.startTour(null); else if (s.hiw) s.startHiw(null); else if (s.sel) s.select(null); return; }
      if (e.key === '/') { e.preventDefault(); s.set({ leftOpen: true }); document.querySelector<HTMLInputElement>('nav.left input')?.focus(); return; } if (s.walk) return;
      if (s.tour && e.key === 'ArrowRight') { const n = TOURS.find((x) => x.id === s.tour!.id)!.stops.length; if (s.tour.i < n - 1) s.startTour(s.tour.id, s.tour.i + 1); return; } if (s.tour && e.key === 'ArrowLeft') { if (s.tour.i > 0) s.startTour(s.tour.id, s.tour.i - 1); return; }
      if (e.key === 'Delete' && learn) s.hidePart(); else if (e.code === 'KeyH') { if (s.rig === 'truck') s.set({ hood: !s.hood }); } else if (e.code === 'KeyX' && free) s.set({ xray: !s.xray, explodeScope: null }); else if (e.code === 'KeyL' && learn) s.set({ labels: !s.labels }); else if (e.code === 'KeyR') s.reset(); else if (e.code === 'KeyC' && s.rig === 'truck') s.goView(s.view.id === 'cabin' ? 'start' : 'cabin');
    }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, []);
  return (
    <div className="shell">
      <TopBar /><LeftSidebar />
      <main className="main">
        <Viewer /><Labels /><ExplodeSlider /><HiddenParts /><WalkPad /><Toolbar />
        {show && <aside className={`right ${tall ? 'tall' : ''}`} aria-live="off" key={learn ? (hiw ? 'hiw' : onTour ? 'tour' : sel?.id ?? 'start') : mode}>
          <button className="grip" aria-label={tall ? t(['Make the panel smaller', 'Уменьшить панель']) : t(['Make the panel bigger', 'Увеличить панель'])} onClick={() => setTall(!tall)}>{tall ? <ChevronDown size={18} /> : <ChevronUp size={18} />}</button>
          {learn && hiw && <><PanelHead title={t(FLOWS.find((f) => f.id === hiw.id)!.name)} onClose={() => useApp.getState().startHiw(null)} /><HiwPlayer /></>}
          {learn && !hiw && sel && (onTour ? <TourPanel /> : <PartPanel />)}{learn && !hiw && !sel && start && <StartPanel />}{mode === 'help' && <HelpPanel />}{mode === 'fleet' && <FleetPanel />}{mode === 'vin' && <VinPanel />}{mode === 'wear' && <WearPanel />}{mode === 'pretrip' && <PretripPanel />}{mode === 'specs' && <SpecsPanel />}
          {(mode === 'find' || mode === 'name' || mode === 'symptom' || mode === 'vocab') && <QuizPanel kind={mode} />}
          {mode === 'exam' && <ExamPanel />}{mode === 'call' && <CallPanel />}{mode === 'estimate' && <EstimatePanel />}{mode === 'progress' && <ProgressPanel />}{mode === 'accuracy' && <AccuracyPanel />}
        </aside>}
        <Notice /><Loading />
      </main>
    </div>
  );
}
