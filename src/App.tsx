import { useCallback, useEffect, useState } from 'react';
import type { ProjectItem } from './data/projects.ts';
import type { ServiceId, ServiceItem } from './data/services.ts';
import {
  BRIEF_STORAGE_KEY,
  formatProjectSummary,
  sanitizeServiceIds,
  toggleServiceId,
} from './utils/brief.ts';
import { initAskDots } from './utils/askDots.ts';
import { useSmoothScroll } from './hooks/useSmoothScroll.ts';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { ClientShowcase } from './components/ClientShowcase.tsx';
import { Manifesto } from './components/Manifesto.tsx';
import { Projects } from './components/Projects.tsx';
import { Services } from './components/Services.tsx';
import { Process } from './components/Process.tsx';
import { About } from './components/About.tsx';
import { Testimonials } from './components/Testimonials.tsx';
import { Contact } from './components/Contact.tsx';
import { FinalCTA } from './components/FinalCTA.tsx';
import { Footer } from './components/Footer.tsx';
import { DetailModals, type ActiveModal } from './components/DetailModals.tsx';

function readStoredBrief(): ServiceId[] {
  try {
    const raw = JSON.parse(localStorage.getItem(BRIEF_STORAGE_KEY) || 'null');
    return sanitizeServiceIds(raw);
  } catch {
    return [];
  }
}

export default function App() {
  const { scrollToTarget } = useSmoothScroll();
  const [selectedIds, setSelectedIds] = useState<ServiceId[]>(readStoredBrief);
  const [lastToggleEvent, setLastToggleEvent] = useState<{
    id: ServiceId;
    sourceEl: HTMLElement | null;
    ts: number;
  } | null>(null);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [prefillNonce, setPrefillNonce] = useState<{
    text: string;
    serviceHint?: string;
    id: number;
  } | null>(null);

  useEffect(() => {
    const destroyDots = initAskDots();
    return () => destroyDots();
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === BRIEF_STORAGE_KEY) {
        setSelectedIds(readStoredBrief());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persistBrief = useCallback((next: ServiceId[]) => {
    setSelectedIds(next);
    try {
      localStorage.setItem(BRIEF_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const handleToggleService = useCallback(
    (id: ServiceId, sourceEl: HTMLElement | null = null) => {
      const wasAdded = selectedIds.includes(id);
      const next = toggleServiceId(selectedIds, id);
      persistBrief(next);
      if (!wasAdded && sourceEl) {
        setLastToggleEvent({ id, sourceEl, ts: Date.now() });
      }
    },
    [persistBrief, selectedIds],
  );

  const handleClearBrief = useCallback(() => {
    persistBrief([]);
  }, [persistBrief]);

  const handleDiscussBrief = useCallback(() => {
    const summary = formatProjectSummary(selectedIds);
    setPrefillNonce({ text: summary, id: Date.now() });
  }, [selectedIds]);

  const handleSelectProject = useCallback((proj: ProjectItem) => {
    setModal({ type: 'project', project: proj });
  }, []);

  const handleInspectService = useCallback((service: ServiceItem) => {
    setModal({ type: 'service', service });
  }, []);

  const handleNavigateContact = useCallback(
    (prefill?: string, serviceHint?: string) => {
      if (prefill || serviceHint) {
        setPrefillNonce({ text: prefill || '', serviceHint, id: Date.now() });
      } else {
        scrollToTarget('#contact');
      }
    },
    [scrollToTarget],
  );

  return (
    <div className="page-wrapper is-home">
      <Header
        onNavigate={(t) => scrollToTarget(t)}
        onOpenLegal={() => setModal({ type: 'legal' })}
      />

      <main className="main-wrapper">
        <Hero onNavigate={(t) => scrollToTarget(t)} />
        <ClientShowcase />
        <Manifesto />
        <Projects
          onSelectProject={handleSelectProject}
          onOpenAllProjects={() => setModal({ type: 'all-projects' })}
        />
        <Services
          selectedIds={selectedIds}
          lastToggleEvent={lastToggleEvent}
          onToggleService={handleToggleService}
          onClearAll={handleClearBrief}
          onDiscussBrief={handleDiscussBrief}
          onInspectService={handleInspectService}
          scrollToTarget={scrollToTarget}
        />
        <Process />
        <About />
        <Testimonials onStartProject={() => scrollToTarget('#contact')} />
        <Contact
          selectedIds={selectedIds}
          prefillNonce={prefillNonce}
          onToggleService={handleToggleService}
          onClearBrief={handleClearBrief}
          onOpenLegal={() => setModal({ type: 'legal' })}
        />
        <FinalCTA onNavigate={(t) => scrollToTarget(t)} />
      </main>

      <Footer
        onNavigate={(t) => scrollToTarget(t)}
        onInspectService={handleInspectService}
        onOpenAllProjects={() => setModal({ type: 'all-projects' })}
        onOpenLegal={() => setModal({ type: 'legal' })}
      />

      <DetailModals
        modal={modal}
        selectedIds={selectedIds}
        onClose={() => setModal(null)}
        onSelectProject={handleSelectProject}
        onToggleService={(id) => handleToggleService(id, null)}
        onNavigateContact={handleNavigateContact}
      />
    </div>
  );
}
