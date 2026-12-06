import { useEffect, useRef, useState } from 'react';
import { Check, Clock, Globe, MapPin, ShieldCheck } from 'lucide-react';
import { SERVICES, type ServiceId } from '../data/services.ts';
import { ASSETS, COMPANY_INFO } from '../data/siteConfig.ts';
import { BRIEF_SERVICES, formatProjectSummary } from '../utils/brief.ts';
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
  validateContactForm,
  type ContactValidationResult,
} from '../utils/validation.ts';
import { setupPushCards, setupReveal } from '../hooks/useGSAPAnimations.ts';

interface ContactProps {
  selectedIds: ServiceId[];
  prefillNonce: { text: string; serviceHint?: string; id: number } | null;
  onToggleService: (id: ServiceId, sourceEl: HTMLElement | null) => void;
  onClearBrief: () => void;
  onOpenLegal: () => void;
}

export function Contact({
  selectedIds,
  prefillNonce,
  onToggleService,
  onClearBrief,
  onOpenLegal,
}: ContactProps) {
  const secRef = useRef<HTMLElement | null>(null);
  const offersViewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const nudgeFnRef = useRef<((dir: 1 | -1) => void) | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [service, setService] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [projectDetails, setProjectDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<ContactValidationResult['errors']>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitState, setSubmitState] = useState<{
    status: 'idle' | 'success' | 'integration_required' | 'error';
    message?: string;
  }>({ status: 'idle' });

  const briefSummary = formatProjectSummary(selectedIds);

  useEffect(() => {
    if (selectedIds.length === 1) {
      setService(BRIEF_SERVICES[selectedIds[0]].label);
    } else if (selectedIds.length > 1) {
      setService('Multiple Services / Full Scope');
    }
  }, [selectedIds]);

  const focusFormWithText = (textToPrepend: string, serviceHint?: string) => {
    const targetCard = formCardRef.current;
    const ta = textareaRef.current;
    if (serviceHint) {
      setService(serviceHint);
    }
    if (textToPrepend) {
      setProjectDetails((prev) => {
        const trimmed = prev.trim();
        if (trimmed.includes(textToPrepend)) return prev;
        return textToPrepend + (trimmed ? `\n\n${trimmed}` : '\n');
      });
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (targetCard) {
      const top = targetCard.getBoundingClientRect().top + window.scrollY - 110;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }
    window.setTimeout(
      () => {
        if (!ta) return;
        try {
          ta.focus({ preventScroll: true });
          const len = ta.value.length;
          ta.setSelectionRange(len, len);
        } catch {
          // ignore selection errors
        }
      },
      reduced ? 0 : 650,
    );
  };

  useEffect(() => {
    if (prefillNonce) {
      focusFormWithText(prefillNonce.text, prefillNonce.serviceHint);
    }
  }, [prefillNonce]);

  useEffect(() => {
    const sec = secRef.current;
    const viewport = offersViewportRef.current;
    const track = trackRef.current;
    if (!sec) return;

    const cleanupReveal = setupReveal([
      sec.querySelector<HTMLElement>('.home-contact_title'),
      sec.querySelector<HTMLElement>('.home-contact_text'),
      sec.querySelector<HTMLElement>('.home-contact_offers'),
      sec.querySelector<HTMLElement>('.home-contact_bar'),
      ...Array.from(sec.querySelectorAll<HTMLElement>('.home-contact_card')),
      sec.querySelector<HTMLElement>('.home-contact_ref'),
    ]);

    const cardsAndRef = [
      ...Array.from(sec.querySelectorAll<HTMLElement>('.home-contact_card')),
      ...Array.from(sec.querySelectorAll<HTMLElement>('.home-contact_ref')),
    ];
    const cleanupCardPush = setupPushCards(
      sec,
      cardsAndRef,
      '.home-contact_card-inner, .home-contact_ref-inner',
      0.1,
    );

    if (!viewport || !track) {
      return () => {
        cleanupReveal();
        cleanupCardPush();
      };
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const tiles = Array.from(track.querySelectorAll<HTMLElement>('.home-contact_tile'));
    const origCount = SERVICES.length;
    const cleanupTilePush = setupPushCards(viewport, tiles, '.home-contact_tile-inner', 0.15);

    const getStepWidth = () =>
      tiles.length > 1 ? tiles[1].offsetLeft - tiles[0].offsetLeft : tiles[0]?.offsetWidth + 16 || 260;

    const baseSpeed = reduced ? 0 : 24;
    let pos = 0;
    let vel = 0;
    let hovered = false;
    let pausedUntil = 0;
    let anim: { from: number; to: number; t0: number; dur: number } | null = null;
    let drag: { x: number; p: number; id: number; moved: boolean } | null = null;
    let inView = false;
    let lastShift: number | null = null;

    nudgeFnRef.current = (dir: 1 | -1) => {
      const step = getStepWidth();
      const target =
        dir > 0 ? (Math.floor(pos / step + 0.02) + 1) * step : (Math.ceil(pos / step - 0.02) - 1) * step;
      anim = { from: pos, to: target, t0: performance.now(), dur: reduced ? 1 : 700 };
      pausedUntil = performance.now() + 4000;
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(viewport);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovered = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovered = false;
    };
    const onFocusIn = () => {
      hovered = true;
    };
    const onFocusOut = () => {
      hovered = false;
    };
    const swallowClick = (e: MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      viewport.removeEventListener('click', swallowClick, true);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement | null)?.closest('button')) return;
      drag = { x: e.clientX, p: pos, id: e.pointerId, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        viewport.classList.add('is-drag');
      }
      if (drag.moved) {
        pos = drag.p - dx;
        anim = null;
      }
    };
    const onEnd = () => {
      if (!drag) return;
      if (drag.moved) {
        pausedUntil = performance.now() + 3000;
        viewport.addEventListener('click', swallowClick, true);
        window.setTimeout(() => viewport.removeEventListener('click', swallowClick, true), 0);
      }
      drag = null;
      viewport.classList.remove('is-drag');
    };

    viewport.addEventListener('pointerenter', onEnter);
    viewport.addEventListener('pointerleave', onLeave);
    viewport.addEventListener('focusin', onFocusIn);
    viewport.addEventListener('focusout', onFocusOut);
    viewport.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);

    let prevTime = performance.now();
    let rafId = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - prevTime) / 1000));
      prevTime = now;
      if (inView || anim) {
        if (anim) {
          const p = Math.min(1, (now - anim.t0) / anim.dur);
          const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          pos = anim.from + (anim.to - anim.from) * eased;
          if (p >= 1) anim = null;
          vel = 0;
        } else if (!drag) {
          const targetVel = hovered || now < pausedUntil || document.hidden ? 0 : baseSpeed;
          vel += (targetVel - vel) * Math.min(1, 2.5 * dt);
          pos += vel * dt;
        }
        const loopW = getStepWidth() * origCount;
        const wrapped = loopW ? ((pos % loopW) + loopW) % loopW : 0;
        if (wrapped !== lastShift) {
          track.style.transform = `translate3d(${(-wrapped).toFixed(2)}px,0,0)`;
          lastShift = wrapped;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      viewport.removeEventListener('pointerenter', onEnter);
      viewport.removeEventListener('pointerleave', onLeave);
      viewport.removeEventListener('focusin', onFocusIn);
      viewport.removeEventListener('focusout', onFocusOut);
      viewport.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      nudgeFnRef.current = null;
      cleanupTilePush();
      cleanupCardPush();
      cleanupReveal();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({
      fullName,
      email,
      company,
      phone,
      websiteUrl,
      service,
      budget,
      timeline,
      projectDetails,
      briefSummary,
      _gotcha: honeypot,
    });

    setFieldErrors(validation.errors);
    if (!validation.valid) {
      setSubmitState({
        status: 'error',
        message: 'Please review and complete the highlighted fields below.',
      });
      return;
    }

    setSubmitting(true);
    setSubmitState({ status: 'idle' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          company: company.trim(),
          phone: phone.trim(),
          websiteUrl: websiteUrl.trim(),
          service: service.trim(),
          budget: budget.trim(),
          timeline: timeline.trim(),
          projectDetails: projectDetails.trim(),
          briefSummary,
          _gotcha: honeypot,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: 'delivered' | 'integration_required';
        message?: string;
        errors?: ContactValidationResult['errors'];
      };

      if (!res.ok || !data.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setSubmitState({
          status: 'error',
          message: data.message || 'Unable to submit your inquiry right now. Please try again.',
        });
        return;
      }

      if (data.mode === 'integration_required') {
        setSubmitState({
          status: 'integration_required',
          message: data.message,
        });
      } else {
        setSubmitState({
          status: 'success',
          message: data.message,
        });
        setFullName('');
        setEmail('');
        setCompany('');
        setPhone('');
        setWebsiteUrl('');
        setService('');
        setBudget('');
        setTimeline('');
        setProjectDetails('');
      }
    } catch {
      setSubmitState({
        status: 'error',
        message: 'Unable to submit your inquiry right now. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderTiles = (clone: boolean) =>
    SERVICES.map((item) => {
      const isAdded = selectedIds.includes(item.id);
      return (
        <div
          key={`${clone ? 'clone-' : ''}${item.id}`}
          data-offer={item.id}
          aria-hidden={clone || undefined}
          className={`home-contact_tile${clone ? ' is-clone' : ''}${isAdded ? ' is-added' : ''}`}
        >
          <div className="home-contact_tile-inner">
            <div className={`home-contact_cat${item.categoryClass ? ` ${item.categoryClass}` : ''}`}>
              {item.category}
            </div>
            <div className="home-contact_tile-name">{item.name}</div>
            <div className="home-contact_from">Scope</div>
            <div className="home-contact_price">{item.priceLabel}</div>
            <div className="home-contact_meta">{item.terms}</div>
            <button
              type="button"
              tabIndex={clone ? -1 : 0}
              aria-pressed={isAdded}
              aria-label={isAdded ? `Remove ${item.name} from brief` : `Add ${item.name} to brief`}
              onClick={(e) => onToggleService(item.id, clone ? null : e.currentTarget)}
              className="home-contact_add p-0"
            >
              {isAdded ? (
                <Check size={16} color="#ff6a1a" aria-hidden="true" />
              ) : (
                <img src={ASSETS.plusIcon} loading="lazy" alt="" className="home-contact_add-icon" />
              )}
            </button>
          </div>
        </div>
      );
    });

  return (
    <section ref={secRef} id="contact" className="home-contact_component">
      <div className="home-contact_head">
        <h2 className="home-contact_title">
          <span className="home-contact_title-line">Let’s Build</span>
          <span className="home-contact_title-line is-two">
            Something <span className="home-contact_title-em">Great.</span>
          </span>
        </h2>
        <p className="home-contact_text">
          Share your goals, select your required services, and tell us about your project timeline.
        </p>
      </div>

      <div ref={offersViewportRef} className="home-contact_offers">
        <div ref={trackRef} className="home-contact_track">
          {renderTiles(false)}
          {renderTiles(true)}
        </div>
        <div className="home-contact_fade" />
      </div>

      <div className="home-contact_bar">
        <button
          type="button"
          data-brief-compose=""
          onClick={() => focusFormWithText(briefSummary)}
          className="home-button is-gradient w-inline-block border-0"
        >
          <div className="home-button_text">Start Project Inquiry</div>
          <div className="home-button_line" />
          <img src={ASSETS.arrowWhite} loading="lazy" alt="" className="home-button_icon" />
        </button>

        <div className="home-contact_arrows">
          <button
            type="button"
            aria-label="Previous service"
            onClick={() => nudgeFnRef.current?.(-1)}
            className="home-contact_arrow is-prev p-0"
          >
            <img src={ASSETS.arrowLeft} loading="lazy" alt="" className="home-contact_arrow-icon" />
          </button>
          <button
            type="button"
            aria-label="Next service"
            onClick={() => nudgeFnRef.current?.(1)}
            className="home-contact_arrow is-next p-0"
          >
            <img src={ASSETS.arrowRightDark} loading="lazy" alt="" className="home-contact_arrow-icon" />
          </button>
        </div>
      </div>

      <div className="home-contact_cards">
        <div className="home-contact_card">
          <div className="home-contact_card-inner nx-studio-panel">
            <div>
              <div className="text-xs uppercase tracking-[0.14em] text-[#ff8954] font-semibold mb-2">
                {COMPANY_INFO.tagline}
              </div>
              <h3 className="text-[clamp(24px,2.4vw,32px)] font-medium tracking-[-0.02em] text-[#f3f1ee] mb-3">
                {COMPANY_INFO.shortName}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#9a9896]">
                Tell us what you are building and what success looks like. Every inquiry is reviewed
                directly so we can respond with relevant scope guidance.
              </p>
            </div>

            <div className="nx-studio-meta">
              <div className="nx-studio-row">
                <div className="nx-studio-label flex items-center gap-1.5">
                  <MapPin size={13} aria-hidden="true" />
                  <span>Studio Location</span>
                </div>
                <p className="nx-studio-value">{COMPANY_INFO.address}</p>
              </div>

              <div className="nx-studio-row">
                <div className="nx-studio-label flex items-center gap-1.5">
                  <Globe size={13} aria-hidden="true" />
                  <span>Website</span>
                </div>
                <p className="nx-studio-value">
                  <a href={COMPANY_INFO.websiteUrl} target="_blank" rel="noopener noreferrer">
                    {COMPANY_INFO.websiteUrl}
                  </a>
                </p>
              </div>

              <div className="nx-studio-row">
                <div className="nx-studio-label flex items-center gap-1.5">
                  <Clock size={13} aria-hidden="true" />
                  <span>What Happens Next</span>
                </div>
                <p className="nx-studio-value text-[#b4b2b7]">
                  We review your scope requirements, assess technical feasibility, and propose clear
                  milestones tailored to your goals.
                </p>
              </div>

              <div className="nx-studio-row">
                <div className="nx-studio-label flex items-center gap-1.5">
                  <ShieldCheck size={13} aria-hidden="true" />
                  <span>Zero Obligation</span>
                </div>
                <p className="nx-studio-value text-[#b4b2b7]">
                  No automated spam or generic templates — just honest project scoping.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div ref={formCardRef} className="home-contact_card is-form">
          <div className="home-contact_card-inner">
            <div className="home-contact_form w-form">
              {submitState.status === 'success' || submitState.status === 'integration_required' ? (
                <div className="w-form-done" style={{ display: 'block' }} role="status">
                  <div className="home-contact_msg">
                    {submitState.status === 'integration_required'
                      ? submitState.message
                      : 'Thank you — your project inquiry has been received. Our team will follow up shortly.'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitState({ status: 'idle' })}
                    className="home-contact_cal-action is-secondary mt-4"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form id="nexora-contact-form" onSubmit={handleSubmit} noValidate>
                  {briefSummary && (
                    <div className="home-contact_brief-pill">
                      <span>{briefSummary}</span>
                      <button
                        type="button"
                        onClick={onClearBrief}
                        className="home-contact_brief-clear"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  <div className="nx-honeypot" aria-hidden="true">
                    <label htmlFor="nx-company-hp">Leave this field blank</label>
                    <input
                      id="nx-company-hp"
                      type="text"
                      name="_gotcha"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="home-contact_fields">
                    <div className="home-contact_field">
                      <label htmlFor="nx-fullname" className="home-contact_label">
                        Full Name *
                      </label>
                      <input
                        className={`home-contact_input w-input${fieldErrors.fullName ? ' is-invalid' : ''}`}
                        autoComplete="name"
                        maxLength={256}
                        name="fullName"
                        type="text"
                        id="nx-fullname"
                        placeholder="Your full name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }));
                        }}
                        required
                      />
                      {fieldErrors.fullName && (
                        <p className="home-contact_field-error">{fieldErrors.fullName}</p>
                      )}
                    </div>

                    <div className="home-contact_field">
                      <label htmlFor="nx-email" className="home-contact_label">
                        Email Address *
                      </label>
                      <input
                        className={`home-contact_input w-input${fieldErrors.email ? ' is-invalid' : ''}`}
                        autoComplete="email"
                        maxLength={256}
                        name="email"
                        type="email"
                        id="nx-email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                        }}
                        required
                      />
                      {fieldErrors.email && (
                        <p className="home-contact_field-error">{fieldErrors.email}</p>
                      )}
                    </div>

                    <div className="home-contact_field">
                      <label htmlFor="nx-company" className="home-contact_label">
                        Company Name
                      </label>
                      <input
                        className="home-contact_input w-input"
                        autoComplete="organization"
                        maxLength={256}
                        name="company"
                        type="text"
                        id="nx-company"
                        placeholder="Your business or brand"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>

                    <div className="home-contact_field">
                      <label htmlFor="nx-phone" className="home-contact_label">
                        Phone Number
                      </label>
                      <input
                        className={`home-contact_input w-input${fieldErrors.phone ? ' is-invalid' : ''}`}
                        autoComplete="tel"
                        maxLength={64}
                        name="phone"
                        type="tel"
                        id="nx-phone"
                        placeholder="+91 ..."
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
                        }}
                      />
                      {fieldErrors.phone && (
                        <p className="home-contact_field-error">{fieldErrors.phone}</p>
                      )}
                    </div>

                    <div className="home-contact_field">
                      <label htmlFor="nx-website" className="home-contact_label">
                        Website URL (Optional)
                      </label>
                      <input
                        className={`home-contact_input w-input${fieldErrors.websiteUrl ? ' is-invalid' : ''}`}
                        autoComplete="url"
                        maxLength={256}
                        name="websiteUrl"
                        type="url"
                        id="nx-website"
                        placeholder="https://example.com"
                        value={websiteUrl}
                        onChange={(e) => {
                          setWebsiteUrl(e.target.value);
                          if (fieldErrors.websiteUrl)
                            setFieldErrors((p) => ({ ...p, websiteUrl: undefined }));
                        }}
                      />
                      {fieldErrors.websiteUrl && (
                        <p className="home-contact_field-error">{fieldErrors.websiteUrl}</p>
                      )}
                    </div>

                    <div className="home-contact_field">
                      <label htmlFor="nx-service" className="home-contact_label">
                        Services Required *
                      </label>
                      <select
                        id="nx-service"
                        name="service"
                        value={service}
                        onChange={(e) => {
                          setService(e.target.value);
                          if (fieldErrors.service) setFieldErrors((p) => ({ ...p, service: undefined }));
                        }}
                        className={`home-contact_input w-input${fieldErrors.service ? ' is-invalid' : ''}`}
                        required
                      >
                        <option value="">Select primary service</option>
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.service && (
                        <p className="home-contact_field-error">{fieldErrors.service}</p>
                      )}
                    </div>

                    <div className="home-contact_field">
                      <label htmlFor="nx-budget" className="home-contact_label">
                        Project Budget *
                      </label>
                      <select
                        id="nx-budget"
                        name="budget"
                        value={budget}
                        onChange={(e) => {
                          setBudget(e.target.value);
                          if (fieldErrors.budget) setFieldErrors((p) => ({ ...p, budget: undefined }));
                        }}
                        className={`home-contact_input w-input${fieldErrors.budget ? ' is-invalid' : ''}`}
                        required
                      >
                        <option value="">Select budget range</option>
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.budget && (
                        <p className="home-contact_field-error">{fieldErrors.budget}</p>
                      )}
                    </div>

                    <div className="home-contact_field">
                      <label htmlFor="nx-timeline" className="home-contact_label">
                        Project Timeline *
                      </label>
                      <select
                        id="nx-timeline"
                        name="timeline"
                        value={timeline}
                        onChange={(e) => {
                          setTimeline(e.target.value);
                          if (fieldErrors.timeline) setFieldErrors((p) => ({ ...p, timeline: undefined }));
                        }}
                        className={`home-contact_input w-input${fieldErrors.timeline ? ' is-invalid' : ''}`}
                        required
                      >
                        <option value="">Select target timeline</option>
                        {TIMELINE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.timeline && (
                        <p className="home-contact_field-error">{fieldErrors.timeline}</p>
                      )}
                    </div>

                    <div className="home-contact_field is-full">
                      <label htmlFor="nx-details" className="home-contact_label">
                        Tell Us About Your Project *
                      </label>
                      <textarea
                        placeholder="Describe what you want to build, your goals, key features, and any reference links..."
                        maxLength={5000}
                        id="nx-details"
                        name="projectDetails"
                        ref={textareaRef}
                        value={projectDetails}
                        onChange={(e) => {
                          setProjectDetails(e.target.value);
                          if (fieldErrors.projectDetails)
                            setFieldErrors((p) => ({ ...p, projectDetails: undefined }));
                        }}
                        className={`home-contact_input is-area w-input${fieldErrors.projectDetails ? ' is-invalid' : ''}`}
                        required
                      />
                      {fieldErrors.projectDetails && (
                        <p className="home-contact_field-error">{fieldErrors.projectDetails}</p>
                      )}
                    </div>
                  </div>

                  <div className="home-contact_form-foot">
                    <p className="home-contact_legal">
                      By submitting this form, you agree to our{' '}
                      <button
                        type="button"
                        onClick={onOpenLegal}
                        className="home-contact_legal-link bg-transparent border-0 p-0 cursor-pointer"
                      >
                        Privacy Policy &amp; Terms
                      </button>
                      . Your details are used only to respond to your project inquiry.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="home-contact_submit w-button"
                    >
                      {submitting ? 'Sending...' : 'Send Project Inquiry'}
                    </button>
                  </div>

                  {submitState.status === 'error' && (
                    <div className="w-form-fail" style={{ display: 'block' }} role="alert">
                      <div className="home-contact_msg">
                        {submitState.message ||
                          'Unable to submit your inquiry right now. Please try again.'}
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="home-contact_ref">
        <div className="home-contact_ref-inner">
          <div className="home-contact_ref-text">
            <p className="home-contact_ref-title">
              Know a Business That Needs a Better{' '}
              <span className="home-contact_ref-em">Digital Presence?</span>
            </p>
            <p className="home-contact_ref-sub">
              Connect us with founders, startups, or teams ready to modernize their website or app.
            </p>
          </div>

          <button
            type="button"
            data-referral=""
            onClick={() =>
              focusFormWithText(
                'Business Introduction — I would like to connect Nexora Studios with: ',
              )
            }
            className="home-contact_ref-btn w-inline-block"
          >
            <div className="home-button_text">Introduce a Business</div>
            <div className="home-button_line" />
            <img src={ASSETS.arrowWhite} loading="lazy" alt="" className="home-button_icon" />
          </button>
        </div>
      </div>
    </section>
  );
}
