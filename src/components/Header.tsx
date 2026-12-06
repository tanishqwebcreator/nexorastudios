import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import SplitType from 'split-type';
import { ASSETS, COMPANY_INFO } from '../data/siteConfig.ts';
import { HEADER_CTA, HEADER_NAV_LINKS } from '../data/navigation.ts';

interface HeaderProps {
  onNavigate: (target: string) => void;
  onOpenLegal: () => void;
}

export function Header({ onNavigate, onOpenLegal }: HeaderProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const [isSolid, setIsSolid] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateSolid = () => {
      const hero = document.getElementById('home');
      const navH = navRef.current?.offsetHeight ?? 80;
      const solid = !hero || hero.getBoundingClientRect().bottom - navH <= 0;
      setIsSolid(solid);
    };

    window.addEventListener('scroll', updateSolid, { passive: true });
    window.addEventListener('resize', updateSolid);
    updateSolid();

    return () => {
      window.removeEventListener('scroll', updateSolid);
      window.removeEventListener('resize', updateSolid);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('nav-open', menuOpen);
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const links = Array.from(document.querySelectorAll<HTMLElement>('.home-nav_menu .home-nav_link'));
    if (reduced || !links.length) return;

    const cleanups: Array<() => void> = [];
    const splits = new Map<HTMLElement, SplitType>();

    links.forEach((el) => {
      const getChars = () => {
        let sp = splits.get(el);
        if (!sp) {
          sp = new SplitType(el, { types: 'chars' });
          splits.set(el, sp);
        }
        return sp.chars || [];
      };
      const onEnter = () => {
        const chars = getChars();
        if (!chars.length) return;
        gsap.to(chars, {
          y: 22,
          opacity: 0,
          duration: 0.14,
          ease: 'power1.in',
          onComplete: () => {
            gsap.set(chars, { y: -22, opacity: 0 });
            gsap.to(chars, { y: 0, opacity: 1, duration: 0.16, ease: 'power1.out' });
          },
        });
      };
      const onLeave = () => {
        const chars = getChars();
        if (!chars.length) return;
        gsap.to(chars, {
          y: -22,
          opacity: 0,
          duration: 0.14,
          ease: 'power1.in',
          onComplete: () => {
            gsap.set(chars, { y: 22, opacity: 0 });
            gsap.to(chars, { y: 0, opacity: 1, duration: 0.16, ease: 'power1.out' });
          },
        });
      };
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('mouseleave', onLeave);
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
      splits.forEach((sp) => sp.revert());
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(target);
  };

  const setHeroNavOver = (over: boolean) => {
    const heroApi = (window as unknown as { NexoraHero?: { navOver: boolean } }).NexoraHero;
    if (heroApi) heroApi.navOver = over;
  };

  return (
    <nav
      ref={navRef}
      aria-label="Primary Navigation"
      className={`home-nav_component${isSolid ? ' is-solid' : ''}${menuOpen ? ' is-open' : ''}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setHeroNavOver(true);
      }}
      onPointerLeave={() => setHeroNavOver(false)}
    >
      <a
        aria-label={`${COMPANY_INFO.shortName}, Home`}
        href="#home"
        onClick={(e) => handleLinkClick(e, '#home')}
        className="home-nav_logo-link w-inline-block w--current"
      >
        <img src={ASSETS.logo} alt={COMPANY_INFO.name} className="home-nav_logo" />
      </a>

      <div className="home-nav_menu">
        {HEADER_NAV_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={(e) => handleLinkClick(e, link.href)}
            className="home-nav_link"
          >
            {link.label}
          </a>
        ))}
      </div>

      <a
        href={HEADER_CTA.href}
        onClick={(e) => handleLinkClick(e, HEADER_CTA.href)}
        className="home-nav_button w-inline-block"
      >
        <div className="home-button_text">{HEADER_CTA.label}</div>
        <div className="home-button_line" />
        <img src={ASSETS.arrowWhite} alt="" className="home-button_icon" />
      </a>

      <button
        type="button"
        aria-controls="nav-panel"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        className="nav-burger"
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className="nav-burger_line" />
        <span className="nav-burger_line" />
      </button>

      <div id="nav-panel" className="nav-panel" aria-hidden={!menuOpen}>
        <div className="nav-panel_inner">
          <div className="nav-panel_links">
            {HEADER_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="nav-panel_link"
              >
                <span className="nav-panel_text">{link.label}</span>
              </a>
            ))}
          </div>
          <div className="nav-panel_foot">
            <a
              href={HEADER_CTA.href}
              onClick={(e) => handleLinkClick(e, HEADER_CTA.href)}
              className="nav-panel_cta"
            >
              Ready to build something great?{' '}
              <span className="nav-panel_em">{HEADER_CTA.label}.</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenLegal();
              }}
              className="nav-panel_legal bg-transparent border-0 p-0 text-left cursor-pointer"
            >
              Privacy Policy &amp; Terms
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
