import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { gsap } from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Maximize2 } from 'lucide-react';
import { WritingLink } from '../writingLinks';

const ProjectGalleryModal = lazy(() => import('./ProjectGalleryModal'));

export interface FeaturedProject {
  id: string;
  name: string;
  tagline: string;
  problem: string;
  built: string[];
  stack: string[];
  image: string;
  snapshots?: string[];
  projectUrl?: string;
  repoLink?: string;
  link: string;
  isLiveAvail?: boolean;
  statusBadge?: string;
  statusHoverText?: string;
  primaryActionLabel?: string;
  slideshowIntervalMs?: number;
  enableGallery?: boolean;
  illustration?: string;
}

interface SectionProjectsProps {
  onOpenProject: (project: WritingLink) => void;
}

interface ProjectCardProps {
  project: FeaturedProject;
  idx: number;
  isHero?: boolean;
  onOpenProject: (project: WritingLink) => void;
  onOpenGallery: (images: string[], initialIndex: number, projectName: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  idx,
  isHero = false,
  onOpenProject,
  onOpenGallery,
}) => {
  const images =
    project.snapshots && project.snapshots.length > 0 ? project.snapshots : [project.image];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileActive, setIsMobileActive] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const isPlaying = (isHovered || isMobileActive) && images.length > 1;
  const slideDuration = project.slideshowIntervalMs ?? 1800;
  const isGalleryEnabled = project.enableGallery !== false;

  useEffect(() => {
    if (!isPlaying) {
      setCurrentImageIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, slideDuration);
    return () => clearInterval(timer);
  }, [isPlaying, images.length, slideDuration]);

  useEffect(() => {
    if (trackRef.current) {
      gsap.to(trackRef.current, {
        xPercent: -currentImageIndex * 100,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [currentImageIndex]);

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a, [data-prevent-card-toggle]')) return;
    if ('ontouchstart' in window || window.matchMedia('(pointer: coarse)').matches) {
      setIsMobileActive((prev) => !prev);
    }
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isGalleryEnabled) {
      if ('ontouchstart' in window || window.matchMedia('(pointer: coarse)').matches) {
        setIsMobileActive((prev) => !prev);
      }
      return;
    }
    const isMobileDevice = window.matchMedia('(max-width: 767px)').matches;
    if (isMobileDevice) {
      setIsMobileActive((prev) => !prev);
      return;
    }
    onOpenGallery(images, currentImageIndex, project.name);
  };

  const openCaseStudy = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpenProject({
      image: project.image,
      date: '',
      name: project.name,
      description: project.tagline,
      link: project.link,
      repoLink: project.repoLink,
      projectUrl: project.projectUrl,
      isLiveAvail: project.isLiveAvail,
      type: 'project',
      isMD: true,
    });
  };

  return (
    <motion.div
      initial={idx >= 3 ? { height: 0, opacity: 0 } : false}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={isHero ? 'col-span-12 relative' : 'col-span-12 lg:col-span-6 flex'}
    >
      {isHero && (
        <>
          <img
            src="/assets/stitch/images/image_6.png"
            alt=""
            aria-hidden="true"
            className="hidden md:block absolute -top-12 -right-14 w-80 h-auto object-contain opacity-65 pointer-events-none select-none mix-blend-multiply z-0"
          />
          <img
            src="/assets/stitch/projects/calculator.svg"
            alt=""
            aria-hidden="true"
            className="hidden xl:block absolute -left-24 top-10 w-28 h-auto object-contain opacity-80 pointer-events-none select-none z-0"
          />
        </>
      )}

      <article
        onClick={handleCardClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative z-10 w-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 md:p-8 flex flex-col justify-between gap-6 transition-colors duration-300 hover:border-light-primary ${
          isHero ? 'lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center' : ''
        }`}
      >
        {isHero && (
          <img
            src="/assets/stitch/textures/masking-tape-beige.png"
            alt=""
            aria-hidden="true"
            className="hidden md:block absolute -top-3.5 left-12 w-24 h-auto pointer-events-none select-none opacity-85 z-20"
          />
        )}

        {/* Media Slideshow */}
        <div
          data-prevent-card-toggle
          onClick={handleImageClick}
          className={`relative overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container-low cursor-pointer ${
            isHero ? 'lg:col-span-7 aspect-[16/10]' : 'aspect-[16/10]'
          }`}
        >
          <div ref={trackRef} className="flex w-full h-full">
            {images.map((src, sIdx) => (
              <div key={sIdx} className="w-full h-full shrink-0 flex items-center justify-center bg-light-surface-container-low">
                <img
                  src={src}
                  alt={`${project.name} preview ${sIdx + 1}`}
                  loading={idx === 0 && sIdx === 0 ? 'eager' : 'lazy'}
                  className="w-full h-full object-contain photo-warm-mono"
                />
              </div>
            ))}
          </div>

          {images.length > 1 && (
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 bg-light-surface/90 backdrop-blur-xs px-2.5 py-1 rounded-full border border-light-outline-variant/80">
              {images.map((_, dIdx) => (
                <span
                  key={dIdx}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    dIdx === currentImageIndex ? 'bg-light-tertiary' : 'bg-light-outline-variant'
                  }`}
                />
              ))}
              {isGalleryEnabled && (
                <Maximize2 className="w-3 h-3 ml-1 text-light-on-surface-variant hidden md:inline" />
              )}
            </div>
          )}
        </div>

        {/* Project Details */}
        <div className={`flex flex-col justify-between gap-4 ${isHero ? 'lg:col-span-5' : 'flex-1'}`}>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="font-title text-title-lg text-light-on-surface">
                  {project.name}
                </h3>
                {project.illustration && !isHero && (
                  <img
                    src={project.illustration}
                    alt=""
                    aria-hidden="true"
                    className="w-8 h-auto object-contain opacity-85 pointer-events-none select-none"
                  />
                )}
              </div>

              {project.statusBadge && (
                <div className="relative group/badge">
                  <span className="font-label text-label-sm uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant">
                    {project.statusBadge}
                  </span>
                  {project.statusHoverText && (
                    <span className="pointer-events-none opacity-0 group-hover/badge:opacity-100 transition-opacity absolute right-0 -top-8 whitespace-nowrap px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-[11px] shadow-sm z-30">
                      {project.statusHoverText}
                    </span>
                  )}
                </div>
              )}
            </div>

            <span className="font-label text-label-sm text-light-tertiary">
              {project.tagline}
            </span>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                The Context &amp; The Problem
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
                {project.problem}
              </p>
            </div>

            <ul className="flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant">
              {project.built.map((item, bIdx) => (
                <li key={bIdx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-light-tertiary mt-2 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {project.stack.map((tech, tIdx) => (
                <span key={tIdx} className="highlighter-chip font-label text-label-sm">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <footer className="flex flex-wrap items-center gap-3 pt-2 border-t border-light-outline-variant/60">
            <button
              type="button"
              onClick={openCaseStudy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm uppercase tracking-wider transition-colors hover:bg-light-primary-container cursor-pointer"
            >
              <span>{project.primaryActionLabel ?? 'Read Architecture'}</span>
            </button>

            {project.isLiveAvail && project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary transition-colors"
              >
                <span>Live App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            {project.repoLink && (
              <a
                href={project.repoLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface transition-colors ml-auto"
              >
                <span>Source Code</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </footer>
        </div>
      </article>
    </motion.div>
  );
};

const SectionProjects: React.FC<SectionProjectsProps> = ({ onOpenProject }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [showAllProjects, setShowAllProjects] = useState(false);

  const featuredProjects: FeaturedProject[] = [
    {
      id: 'hisab-pro',
      name: 'HisabPro',
      tagline: 'Offline-First Enterprise ERP & POS Desktop Engine',
      problem:
        'Small-to-medium retail and wholesale merchants require instantaneous point-of-sale checkout, GST-compliant invoicing, and inventory tracking without cloud reliance, subscription costs, or internet latency.',
      built: [
        'Offline-first SQLite local engine running in WAL mode with <15ms atomic commits',
        'Authoritative 28-precision fixed Decimal financial engine for zero tax & discount rounding errors',
        'Statutory Indian GST compliance engine generating automated GSTR-1, GSTR-3B, & HSN registers',
        'Declarative JSON invoice designer with live preview and hardware thermal receipt spooling',
      ],
      stack: ['Python', 'PyQt6', 'SQLite', 'SQLAlchemy 2.0', 'FastAPI'],
      image: '/projects/hisab-pro/main.png',
      snapshots: [
        '/projects/hisab-pro/main.png',
        '/projects/hisab-pro/checkout_invoice.gif',
        '/projects/hisab-pro/inventory_management.gif',
        '/projects/hisab-pro/money_ledger.gif',
        '/projects/hisab-pro/invoice_designer.gif',
        '/projects/hisab-pro/gst_report.gif',
      ],
      link: '/docs/hisab-pro-architecture.md',
      isLiveAvail: false,
      statusBadge: 'On-demand project',
      statusHoverText: 'Public app will be available soon',
      illustration: '/assets/stitch/images/image_8.png',
    },
    {
      id: 'park-here',
      name: 'Park Here',
      tagline: 'Smart Parking Occupancy & Routing System',
      problem:
        'Drivers in congested institutional and urban campuses circle endlessly for open slots without real-time sensor occupancy maps, space reservation, or live navigation.',
      built: [
        'Distributed IoT camera & hardware sensor occupancy detection with sub-100ms sync',
        'Interactive live spot routing engine with geospatial maps and automatic bay reservations',
        'Cross-platform Flutter application with real-time Firebase & local offline fallback cache',
        'Automated gate ticketing with time-elapsed fare calculations and QR pass generation',
      ],
      stack: ['Flutter', 'Dart', 'Python', 'OpenCV', 'Firebase', 'FastAPI'],
      image: '/projects/park-here/hardware_sensor_setup.png',
      snapshots: [
        '/projects/park-here/hardware_sensor_setup.png',
        '/projects/park-here/occupancy_flow_2.jpg',
        '/projects/park-here/occupancy_flow_1.jpg',
        '/projects/park-here/stream_overview.jpg',
      ],
      link: '/docs/park-here-architecture.md',
      repoLink: 'https://github.com/snehil-pandey',
      isLiveAvail: false,
      statusBadge: 'Verified System',
      statusHoverText: 'Full engineering report available',
      illustration: '/assets/stitch/images/image_10.png',
    },
    {
      id: 'root-analyser',
      name: 'Root Analyser',
      tagline: 'Interactive Numerical Methods Visualization Engine',
      problem:
        'Engineering and math students struggle to build spatial intuition about root-finding convergence rates, bracket errors, and asymptotic behavior across classic numerical algorithms.',
      built: [
        'Interactive comparison of Bisection, Regula-Falsi, Newton-Raphson, and Secant methods',
        'Dynamic function visualization with real-time iteration step-by-step plotting',
        'Adjustable numeric precision limits and divergence detection',
        'Zero external computation dependencies running entirely in-browser',
      ],
      stack: ['React', 'TypeScript', 'Recharts', 'Vite', 'TailwindCSS'],
      image: '/projects/root-analyser/preview.png',
      snapshots: [
        '/projects/root-analyser/preview.png',
        '/projects/root-analyser/snap_1.jpg',
        '/projects/root-analyser/snap_2.jpg',
      ],
      projectUrl: 'https://root-analyser.vercel.app/',
      repoLink: 'https://github.com/snehil-pandey/root-analyser',
      link: '/docs/root-analyser-doc.md',
      isLiveAvail: true,
      illustration: '/assets/stitch/projects/function-curve.svg',
    },
    {
      id: 'md-renderer',
      name: 'Declarative MD Engine',
      tagline: 'Dynamic Theme-Driven Markdown Reader Service',
      problem:
        'Technical writers and storytellers need a zero-bundle markdown rendering pipeline that converts raw text into themed, interactive reading layouts with KaTeX, Mermaid, and custom typographic schemas.',
      built: [
        'Custom JSON-driven theme engine (poem, story, scientific-doc, ancient-script)',
        'Unified server-side and client-side AST pipeline supporting GFM and mathematical syntax',
        'Dynamic layout generation with zero client overhead and hot-reload theme switching',
        'Integrated diagram compiler for automated Mermaid flowchart & sequence generation',
      ],
      stack: ['Node.js', 'Express', 'Markdown-it', 'Highlight.js', 'KaTeX'],
      image: '/projects/hisab-pro/invoice_designer.gif',
      snapshots: [
        '/projects/hisab-pro/invoice_designer.gif',
        '/projects/hisab-pro/main.png',
        '/projects/hisab-pro/checkout_invoice.gif',
      ],
      link: '/docs/md-renderer-doc.md',
      repoLink: 'https://github.com/snehil-pandey',
      isLiveAvail: false,
      illustration: '/assets/stitch/projects/document-typography.svg',
    },
  ];

  const visibleProjects = showAllProjects ? featuredProjects : featuredProjects.slice(0, 3);

  const [galleryState, setGalleryState] = useState<{
    isOpen: boolean;
    images: string[];
    initialIndex: number;
    projectName: string;
  }>({
    isOpen: false,
    images: [],
    initialIndex: 0,
    projectName: '',
  });

  const handleOpenGallery = (images: string[], initialIndex: number, projectName: string) => {
    setGalleryState({ isOpen: true, images, initialIndex, projectName });
  };

  const handleCloseGallery = () => {
    setGalleryState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <section id="projects" ref={sectionRef} className="relative py-20 md:py-28 px-page-margin scroll-mt-20 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col gap-12 relative border-t border-light-outline-variant/80 pt-10">
        {/* Section Header */}
        <header className="flex flex-col gap-2.5">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            Built For Reality
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface italic">
            Featured Projects.
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Real software built to solve actual workflow friction, low-hardware limits, and offline requirements.
          </p>
        </header>

        {/* Project Grid */}
        <div className="grid grid-cols-12 gap-y-8 lg:gap-8 items-stretch">
          <AnimatePresence initial={false}>
            {visibleProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                idx={idx}
                isHero={idx === 0}
                onOpenProject={onOpenProject}
                onOpenGallery={handleOpenGallery}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* See More Toggle */}
        {featuredProjects.length > 3 && (
          <div className="flex justify-center pt-4">
            <button
              type="button"
              onClick={() => setShowAllProjects((prev) => !prev)}
              className="px-7 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-headline italic text-title-lg text-light-on-surface hover:border-light-primary transition-colors cursor-pointer"
            >
              {showAllProjects ? 'Show Less' : 'See More Projects'}
            </button>
          </div>
        )}
      </div>

      {galleryState.isOpen && (
        <Suspense fallback={null}>
          <ProjectGalleryModal
            isOpen={galleryState.isOpen}
            onClose={handleCloseGallery}
            images={galleryState.images}
            initialIndex={galleryState.initialIndex}
            projectName={galleryState.projectName}
          />
        </Suspense>
      )}
    </section>
  );
};

export default SectionProjects;
