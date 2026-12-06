import { useEffect, useRef, useState } from 'react';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/projects.ts';
import { ASSETS } from '../data/siteConfig.ts';
import { ProjectLens } from './ProjectLens.tsx';

interface ProjectsProps {
  onSelectProject: (project: ProjectItem) => void;
  onOpenAllProjects: () => void;
}

export function Projects({ onSelectProject, onOpenAllProjects }: ProjectsProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const eyeRef = useRef<HTMLDivElement | null>(null);
  const irisRef = useRef<HTMLDivElement | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [hoveredImg, setHoveredImg] = useState<string | null>(null);
  const [hoveredPointer, setHoveredPointer] = useState<{ x: number; y: number } | null>(null);

  const visibleProjects =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    const eye = eyeRef.current;
    const iris = irisRef.current;
    const finePointer =
      window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (eye && iris && finePointer && !reduced) {
      const onPointerMove = (e: PointerEvent) => {
        const rect = eye.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const maxOffset = Math.min(14, dist / 30);
        iris.style.transform = `translate(${((dx / dist) * maxOffset).toFixed(2)}px,${((dy / dist) * maxOffset).toFixed(2)}px)`;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      return () => window.removeEventListener('pointermove', onPointerMove);
    }
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        PROJECTS.forEach((proj) => {
          const preload = new Image();
          preload.src = proj.image;
        });
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(list);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 992) {
        setHoveredImg(null);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleRowClick = (e: React.MouseEvent, project: ProjectItem) => {
    e.preventDefault();
    onSelectProject(project);
  };

  return (
    <section id="work" className="home-projects_component">
      <div className="home-container">
        <div className="home-projects_header">
          <h2 className="home-projects_title">
            Selected <span className="home-projects_title-em">Work.</span>
          </h2>
          <div className="home-projects_aside">
            <div ref={eyeRef} className="home-projects_eye" aria-hidden="true">
              <div ref={irisRef} className="home-projects_iris">
                <div className="home-projects_pupil" />
                <div className="home-projects_glint" />
              </div>
            </div>
            <p className="home-projects_lead">
              Curated studio concept studies across websites, e-commerce, branding, apps, and 3D
              experiences. Select any study to view deliverables.
            </p>
          </div>
        </div>

        <div
          className="nx-filter-bar"
          role="tablist"
          aria-label="Filter concept studies by discipline"
        >
          {PROJECT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => {
                setActiveCategory(category);
                setHoveredImg(null);
              }}
              className={`nx-filter-btn${activeCategory === category ? ' is-active' : ''}`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="w-dyn-list">
          <div
            ref={listRef}
            role="list"
            className="home-projects_list w-dyn-items"
            onPointerLeave={() => setHoveredImg(null)}
          >
            {visibleProjects.map((project) => {
              const globalIndex = PROJECTS.findIndex((p) => p.slug === project.slug);
              const displayNum = String((globalIndex >= 0 ? globalIndex : 0) + 1).padStart(2, '0');
              return (
                <div key={project.slug} role="listitem" className="w-dyn-item">
                  <button
                    type="button"
                    data-slug={project.slug}
                    onClick={(e) => handleRowClick(e, project)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse' && window.innerWidth >= 992) {
                        setHoveredPointer({ x: e.clientX, y: e.clientY });
                        setHoveredImg(project.image);
                      }
                    }}
                    className="home-projects_row home-projects_row-btn w-inline-block w-full bg-transparent border-0 text-left"
                  >
                    <div className="home-projects_num">{displayNum}</div>

                    <div className="nx-project-thumb">
                      <img
                        src={project.image}
                        loading="lazy"
                        alt={`${project.name} — ${project.category}`}
                        className="nx-project-thumb-img"
                      />
                    </div>

                    <div className="nx-project-mobile-meta">
                      <span className="nx-project-mobile-num">{displayNum}</span>
                      <span aria-hidden="true">·</span>
                      <span className="nx-project-mobile-cat">{project.category}</span>
                    </div>

                    <h3 className="home-projects_name">
                      {project.name}
                      <span className="nx-concept-tag">{project.conceptBadge}</span>
                    </h3>

                    <p className="home-projects_desc">{project.summary}</p>
                    <p className="home-projects_tags">{project.tags}</p>
                    <p className="home-projects_year">{project.category}</p>

                    <div className="nx-project-cue">
                      <span className="nx-project-cue-text">Explore Study</span>
                      <img
                        src={ASSETS.arrowWhite20}
                        loading="lazy"
                        alt=""
                        className="home-projects_arrow"
                      />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="home-projects_footer">
          <p className="home-projects_more">
            Explore all 6 interactive capability showcases and project deliverables.
          </p>
          <button
            type="button"
            onClick={onOpenAllProjects}
            className="home-button is-light w-inline-block"
          >
            <div className="home-button_text">View All Concept Studies</div>
            <div className="home-button_line is-dark" />
            <img src={ASSETS.arrowDark} loading="lazy" alt="" className="home-button_icon" />
          </button>
        </div>
      </div>

      <ProjectLens activeImage={hoveredImg} pointerPos={hoveredPointer} listRef={listRef} />
    </section>
  );
}
