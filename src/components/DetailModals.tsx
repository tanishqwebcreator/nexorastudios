import { useEffect } from 'react';
import { PROJECTS, type ProjectItem } from '../data/projects.ts';
import type { ServiceId, ServiceItem } from '../data/services.ts';
import { ASSETS, COMPANY_INFO } from '../data/siteConfig.ts';

export type ActiveModal =
  | { type: 'project'; project: ProjectItem }
  | { type: 'all-projects' }
  | { type: 'service'; service: ServiceItem }
  | { type: 'legal' }
  | null;

interface DetailModalsProps {
  modal: ActiveModal;
  selectedIds: ServiceId[];
  onClose: () => void;
  onSelectProject: (proj: ProjectItem) => void;
  onToggleService: (id: ServiceId) => void;
  onNavigateContact: (prefill?: string, serviceHint?: string) => void;
}

export function DetailModals({
  modal,
  selectedIds,
  onClose,
  onSelectProject,
  onToggleService,
  onNavigateContact,
}: DetailModalsProps) {
  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, onClose]);

  if (!modal) return null;

  return (
    <div
      className="ask-modal-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ask-modal-card">
        <button
          type="button"
          className="ask-modal-close"
          aria-label="Close modal"
          onClick={onClose}
        >
          ×
        </button>

        {modal.type === 'project' && (
          <div>
            <div className="text-xs uppercase tracking-[0.14em] text-[#ff8954] font-semibold mb-2">
              {modal.project.conceptBadge} · {modal.project.category}
            </div>
            <h3 className="text-[clamp(28px,4vw,44px)] font-semibold tracking-[-0.03em] leading-[1.05] text-[#f3f1ee] mb-4">
              {modal.project.name}
            </h3>

            <div className="rounded-xl overflow-hidden border border-white/10 mb-5 bg-black">
              <img
                src={modal.project.image}
                alt={modal.project.name}
                className="w-full max-h-[340px] object-cover block"
              />
            </div>

            <p className="text-[16px] leading-[1.6] text-[#c7c2be] mb-5">{modal.project.summary}</p>

            <div className="mb-5">
              <div className="text-xs uppercase tracking-[0.12em] text-white/50 font-semibold mb-2">
                Core Deliverables
              </div>
              <ul className="space-y-2 text-[14.5px] text-[#f3f1ee]/90 list-disc pl-5">
                {modal.project.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 text-[14px] text-[#f3f1ee]/85 mb-6">
              {modal.project.outcomeFocus}
            </div>

            <button
              type="button"
              onClick={() => {
                const name = modal.project.name;
                onClose();
                onNavigateContact(`Interested in a project inspired by ${name}: `);
              }}
              className="home-button is-gradient w-inline-block border-0"
            >
              <div className="home-button_text">Discuss a Similar Project</div>
              <div className="home-button_line" />
              <img src={ASSETS.arrowWhite} alt="" className="home-button_icon" />
            </button>
          </div>
        )}

        {modal.type === 'all-projects' && (
          <div>
            <div className="text-xs uppercase tracking-[0.14em] text-[#ff8954] font-semibold mb-2">
              Nexora Studios Capabilities
            </div>
            <h3 className="text-[clamp(26px,3.6vw,40px)] font-semibold tracking-[-0.03em] leading-[1.08] text-[#f3f1ee] mb-6">
              6 Interactive{' '}
              <span className="font-['Instrument_Serif'] italic font-normal">Concept Studies</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PROJECTS.map((proj) => (
                <button
                  key={proj.slug}
                  type="button"
                  onClick={() => onSelectProject(proj)}
                  className="text-left p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] hover:border-[#ff6a1a]/50 transition cursor-pointer"
                >
                  <div className="h-32 rounded-lg overflow-hidden mb-3 bg-black/50">
                    <img
                      src={proj.image}
                      alt={proj.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.1em] text-[#ffb27a] mb-1">
                    {proj.conceptBadge} · {proj.category}
                  </div>
                  <div className="font-semibold text-[16px] text-[#f3f1ee]">{proj.name}</div>
                  <div className="text-[12.5px] text-white/55 mt-1">{proj.tags}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {modal.type === 'service' && (
          <div>
            <div className="text-xs uppercase tracking-[0.14em] text-[#ff8954] font-semibold mb-2">
              Service {modal.service.num} · {modal.service.category}
            </div>
            <h3 className="text-[clamp(28px,4vw,42px)] font-semibold tracking-[-0.03em] leading-[1.05] text-[#f3f1ee] mb-2">
              {modal.service.name}
            </h3>
            <div className="text-[18px] font-semibold text-[#ffb27a] mb-4">
              {modal.service.priceLabel}{' '}
              <span className="text-[13px] font-normal text-white/60 ml-2">
                {modal.service.terms}
              </span>
            </div>
            <p className="text-[15.5px] leading-[1.6] text-[#c7c2be] mb-5">
              {modal.service.description}
            </p>
            <div className="text-xs uppercase tracking-[0.12em] text-white/50 font-semibold mb-2">
              What’s Included
            </div>
            <ul className="space-y-2.5 text-[14.5px] text-[#f3f1ee]/90 list-disc pl-5 mb-6">
              {modal.service.scopePoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onToggleService(modal.service.id)}
                className={`home-offers_button is-ghost w-inline-block${selectedIds.includes(modal.service.id) ? ' is-added' : ''}`}
              >
                <div className="home-button_text">
                  {selectedIds.includes(modal.service.id)
                    ? '✓ Selected for Project'
                    : '+ Add to Project'}
                </div>
                <div className="home-button_line" />
                <img src={ASSETS.arrowWhite} alt="" className="home-button_icon" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const label = modal.service.name;
                  onClose();
                  onNavigateContact(`I would like a proposal for ${label}: `, label);
                }}
                className="home-offers_button is-light w-inline-block"
              >
                <div className="home-button_text">Request a Quote</div>
                <div className="home-button_line is-dark" />
                <img src={ASSETS.arrowDark} alt="" className="home-button_icon" />
              </button>
            </div>
          </div>
        )}

        {modal.type === 'legal' && (
          <div className="space-y-4 text-[14.5px] leading-[1.65] text-[#c7c2be]">
            <div className="text-xs uppercase tracking-[0.14em] text-[#ff8954] font-semibold">
              Privacy &amp; Studio Information
            </div>
            <h3 className="text-[28px] font-semibold tracking-[-0.02em] text-[#f3f1ee]">
              Privacy Policy &amp; Terms — {COMPANY_INFO.shortName}
            </h3>
            <p>
              <strong>Studio Identity:</strong> {COMPANY_INFO.name} — {COMPANY_INFO.tagline}
              <br />
              <strong>Location:</strong> {COMPANY_INFO.address}
              <br />
              <strong>Website:</strong> {COMPANY_INFO.websiteUrl}
            </p>
            <p>
              <strong>Data Usage:</strong> Details submitted through the project inquiry form (full
              name, email address, company, phone number, website URL, selected services, budget
              range, timeline, and project brief) are used strictly to evaluate your project and
              respond to your inquiry. We do not sell, rent, or distribute your contact information
              to third parties.
            </p>
            <p>
              <strong>Concept Studies &amp; Intellectual Property:</strong> All visual assets,
              custom illustrations, shaders, typography pairings, and studio concept studies
              presented on this website belong to {COMPANY_INFO.shortName}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
