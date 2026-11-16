
import React, { useEffect, useLayoutEffect, useRef, useState, lazy, Suspense } from 'react';
import { gsap } from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { DOODLES } from '../constants';
import { WritingLink } from '../writingLinks';

// Lazy-load modal to avoid mounting full-screen portal and gesture handlers in initial render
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
  link: string; // for article modal or README
  isLiveAvail?: boolean;
  statusBadge?: string;
  statusHoverText?: string;
  primaryActionLabel?: string;
  slideshowIntervalMs?: number;
  enableGallery?: boolean;
}

interface SectionProjectsProps {
  onOpenProject: (project: WritingLink) => void;
}

interface ProjectCardProps {
  project: FeaturedProject;
  idx: number;
  layoutVariant?: 'hero' | 'wide' | 'compact' | 'standard';
  onOpenProject: (project: WritingLink) => void;
  onOpenGallery?: (images: string[], initialIndex: number, projectName: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ 
  project, 
  idx, 
  layoutVariant = 'standard',
  onOpenProject, 
  onOpenGallery 
}) => {
  const images = (project.snapshots && project.snapshots.length > 0)
    ? project.snapshots
    : [project.image];
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileActive, setIsMobileActive] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const projectStarDoodles = [DOODLES.WobbleStar, DOODLES.BurstStar, DOODLES.SparkleStar, DOODLES.Star];
  const StarIcon = projectStarDoodles[idx % projectStarDoodles.length];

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

  // GSAP Smooth Slide Animation on Image Change
  useEffect(() => {
    if (trackRef.current) {
      gsap.to(trackRef.current, {
        xPercent: -currentImageIndex * 100,
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    }
  }, [currentImageIndex]);

  const handleCardClick = (e: React.MouseEvent) => {
    // If click originated from interactive elements (buttons, links, or image container), don't toggle mobile slideshow
    if ((e.target as HTMLElement).closest('button, a, [data-prevent-card-toggle]')) {
      return;
    }

    // Toggle active slideshow mode for mobile / touch devices
    if ('ontouchstart' in window || window.matchMedia('(pointer: coarse)').matches) {
      setIsMobileActive((prev) => !prev);
    }
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    // If gallery is disabled for this project, just toggle mobile slideshow if touch
    if (!isGalleryEnabled) {
      if ('ontouchstart' in window || window.matchMedia('(pointer: coarse)').matches) {
        setIsMobileActive((prev) => !prev);
      }
      return;
    }

    // Condition: Open gallery ONLY for laptop or tablet (min-width: 768px), not mobile phones
    // Regardless of landscape or portrait orientation on phones.
    const isMobileDevice = window.matchMedia('(max-width: 767px)').matches;
    if (isMobileDevice) {
      // On mobile, just toggle timed slideshow playback on tap
      setIsMobileActive((prev) => !prev);
      return;
    }

    // On laptop or tablet, open the manual gallery modal without caching previous slides
    if (onOpenGallery) {
      onOpenGallery(images, currentImageIndex, project.name);
    }
  };

  // Determine grid column spans based on layoutVariant
  const isHeroLayout = layoutVariant === 'hero';

  // For all cards after the 1st hero card (e.g. Park Here and Root Analyser),
  // they display as equal 6-col width (equal width & height) with stacked preview & details.
  const imageColSpan = isHeroLayout ? 'lg:col-span-7' : 'col-span-12';
  const detailsColSpan = isHeroLayout ? 'lg:col-span-5' : 'col-span-12';

  return (
    <motion.div
      initial={idx >= 3 ? { height: 0, opacity: 0, marginTop: 0 } : false}
      animate={{ 
        height: 'auto', 
        opacity: 1, 
        marginTop: 0 
      }}
      exit={{ height: 0, opacity: 0, marginTop: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={`pt-4 overflow-hidden flex flex-col ${
        isHeroLayout 
          ? 'col-span-12' 
          : 'col-span-12 lg:col-span-6'
      }`}
    >
      <div 
        onClick={handleCardClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group bg-white border-2 border-dashed border-zinc-200/90 hover:border-zinc-800 transition-colors duration-500 rounded-2xl shadow-xs hover:shadow-md grid grid-cols-1 ${
          isHeroLayout ? 'lg:grid-cols-12' : 'grid-cols-1'
        } gap-6 sm:gap-8 md:gap-10 items-stretch relative cursor-pointer h-full ${
          isHeroLayout 
            ? 'p-6 sm:p-8 md:p-12 border-zinc-300' 
            : 'p-6 sm:p-8 flex flex-col justify-between'
        }`}
      >
        {/* Doodle Pin Accent */}
        <div className="absolute -top-3 left-8 sm:left-12 bg-white px-2 py-0.5 rounded-full border border-zinc-200 flex items-center gap-1.5 z-20">
          <DOODLES.Pin className="w-3.5 h-3.5 text-zinc-800" />
          <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold tracking-widest">
            {isHeroLayout ? 'PRIMARY SHOWCASE · 01' : `CASE NO. 0${idx + 1}`}
          </span>
        </div>

        {/* Image Preview Column with GSAP Slide Effect */}
        <div className={`${imageColSpan} w-full flex flex-col justify-center`}>
          <div 
            ref={containerRef} 
            data-prevent-card-toggle="true"
            onClick={handleImageClick}
            className={`relative overflow-hidden rounded-xl bg-zinc-100 border border-zinc-200/80 aspect-[16/10] select-none ${
              isGalleryEnabled ? 'cursor-pointer group/image transition-all hover:border-zinc-400' : ''
            }`}
            title={isGalleryEnabled ? "Click to view full gallery (Laptop & Tablet only)" : undefined}
          >
            {/* GSAP Sliding Track */}
            <div ref={trackRef} className="flex h-full w-full">
              {images.map((imgSrc, imgIdx) => (
                <div key={imgIdx} className="w-full h-full min-w-full shrink-0 overflow-hidden flex items-center justify-center bg-zinc-100">
                  <img 
                    src={imgSrc} 
                    alt={`${project.name} preview ${imgIdx + 1}`}
                    loading={idx === 0 && imgIdx === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-auto max-w-none object-contain grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105 transform-gpu"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))}
            </div>

            <div className="absolute top-3 left-3 bg-zinc-900/90 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full backdrop-blur-sm flex items-center gap-1.5 z-10">
              <StarIcon className="w-3.5 h-3.5 text-zinc-300" />
              <span>{isPlaying ? `Snap ${currentImageIndex + 1} / ${images.length}` : `${images.length} Snaps`}</span>
            </div>

            {/* Click to expand badge on hover for tablet/desktop */}
            {isGalleryEnabled && images.length > 1 && (
              <div className="hidden md:flex absolute top-3 right-3 bg-zinc-900/70 hover:bg-zinc-900 text-white text-[9px] uppercase tracking-wider font-mono px-2.5 py-1 rounded-full backdrop-blur-sm items-center gap-1 opacity-0 group-hover/image:opacity-100 transition-opacity z-10 border border-white/20">
                <span>View Gallery</span>
              </div>
            )}

            {/* Slideshow Progress Bar & Dots - Only visible during active slideshow */}
            {isPlaying && images.length > 1 && (
              <div className="absolute bottom-3 left-3 right-3 flex justify-center items-center gap-1.5 z-10 bg-zinc-900/60 backdrop-blur-md py-1.5 px-3 rounded-full w-max mx-auto transition-opacity duration-300">
                {images.map((_, dotIdx) => (
                  <div 
                    key={dotIdx} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      dotIdx === currentImageIndex 
                        ? 'w-4 bg-white' 
                        : 'w-1.5 bg-white/40'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Details Column */}
        <div className={`${detailsColSpan} flex flex-col justify-between h-full`}>
          <div>
            {/* Title & Tagline */}
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200/60 pb-4 mb-4">
              <div className="relative inline-grid grid-cols-1 grid-rows-1">
                <h3 className="serif text-3xl sm:text-4xl text-zinc-900 font-normal leading-tight invisible italic col-start-1 row-start-1 select-none pointer-events-none" aria-hidden="true">
                  {project.name}
                </h3>
                <h3 className="serif text-3xl sm:text-4xl text-zinc-900 font-normal leading-tight col-start-1 row-start-1 transition-all duration-300 group-hover:italic">
                  {project.name}
                </h3>
              </div>
              <span className="text-xs italic text-zinc-500 font-serif">
                {project.tagline}
              </span>
            </div>

            {/* Problem Statement */}
            <div className="mb-5">
              <h4 className="text-[11px] uppercase tracking-widest text-zinc-400 font-bold mb-1.5 flex items-center gap-2">
                <span>The Operational Problem</span>
                <DOODLES.Wave className="w-8 h-2 text-zinc-300" />
              </h4>
              <p className="text-zinc-700 text-sm sm:text-base leading-relaxed">
                {project.problem}
              </p>
            </div>

            {/* What Was Built */}
            <div className="mb-6">
              <h4 className="text-[11px] uppercase tracking-widest text-zinc-400 font-bold mb-2">
                Key Features & Engineering
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-zinc-600">
                {project.built.map((item, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2">
                    <span className="text-zinc-400 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tech Stack Badges */}
            <div className="mb-8 flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold mr-2">
                Stack:
              </span>
              {project.stack.map((tech, sIdx) => (
                <span 
                  key={sIdx}
                  className="px-2.5 py-1 bg-zinc-50 text-zinc-800 text-[11px] font-medium rounded-md border border-dashed border-zinc-300 font-mono"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-zinc-200/60">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenProject({
                  name: project.name,
                  description: project.problem,
                  date: "2024",
                  link: project.link,
                  repoLink: project.repoLink,
                  projectUrl: project.projectUrl,
                  isMD: true,
                  isLiveAvail: project.isLiveAvail,
                  type: 'project',
                  image: project.image
                });
              }}
              className="px-5 py-2.5 bg-zinc-900 text-white rounded-full text-xs font-bold uppercase tracking-wider hover:bg-zinc-800 transition-colors flex items-center gap-2 group/btn cursor-pointer z-10"
            >
              <span>{project.primaryActionLabel || "Read Architectural Notes"}</span>
              <DOODLES.Wave className="w-8 h-2 text-zinc-400 transition-transform duration-300 group-hover/btn:translate-x-1 hidden sm:inline-block" />
            </button>

            {project.statusBadge ? (
              <div 
                className="group/badge relative px-4 py-2 bg-zinc-100 text-zinc-700 border border-dashed border-zinc-300 rounded-full text-xs font-mono font-medium flex items-center gap-1.5 z-10 select-none cursor-default"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 animate-pulse shrink-0" />
                <span className="text-zinc-600">
                  {project.statusBadge}
                </span>

                {/* Floating Tooltip Bubble on Hover (Does not resize or shift the badge content) */}
                {project.statusHoverText && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/badge:flex flex-col items-center z-50 whitespace-nowrap">
                    <div className="bg-zinc-900 text-white text-[11px] font-sans font-normal py-1.5 px-3 rounded-lg shadow-xl border border-zinc-700/60 leading-tight">
                      {project.statusHoverText}
                    </div>
                    {/* Tooltip caret / arrow */}
                    <div className="w-2 h-2 bg-zinc-900 rotate-45 -mt-1 border-r border-b border-zinc-700/60" />
                  </div>
                )}
              </div>
            ) : project.projectUrl ? (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="px-5 py-2.5 bg-zinc-100 text-zinc-800 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-zinc-200 transition-colors border border-zinc-200 z-10"
              >
                Live Demo ↗
              </a>
            ) : null}

            {project.repoLink && (
              <a
                href={project.repoLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-zinc-500 hover:text-zinc-900 font-medium underline underline-offset-4 ml-auto z-10"
              >
                Source Code
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SectionProjects: React.FC<SectionProjectsProps> = ({ onOpenProject }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const prevExpanded = useRef(false);
  const [showAllProjects, setShowAllProjects] = useState(false);

  useLayoutEffect(() => {
    // Only scroll if we were expanded and now we are not
    if (prevExpanded.current && !showAllProjects && buttonContainerRef.current) {
      // Dynamic scroll tracking to follow the button as it moves up
      const targetOffset = window.innerHeight * 0.8;
      
      gsap.to({}, {
        duration: 0.8,
        ease: 'expo.out',
        onUpdate: function() {
          if (buttonContainerRef.current) {
            const rect = buttonContainerRef.current.getBoundingClientRect();
            const absoluteY = window.scrollY + rect.top;
            window.scrollTo({
              top: absoluteY - targetOffset,
              behavior: 'auto'
            });
          }
        }
      });
    }
    prevExpanded.current = showAllProjects;
  }, [showAllProjects]);

  const featuredProjects: FeaturedProject[] = [
    {
      id: "hisab-pro",
      name: "HisabPro",
      tagline: "Offline-First Enterprise ERP & POS Desktop Engine",
      problem: "Small-to-medium retail and wholesale merchants require instantaneous point-of-sale checkout, GST-compliant invoicing, and inventory tracking without cloud reliance, subscription costs, or internet latency.",
      built: [
        "Offline-first SQLite local engine running in WAL mode with <15ms atomic commits",
        "Authoritative 28-precision fixed Decimal financial engine for zero tax & discount rounding errors",
        "Statutory Indian GST compliance engine generating automated GSTR-1, GSTR-3B, & HSN registers",
        "Declarative JSON invoice designer with live preview and hardware thermal receipt spooling"
      ],
      stack: ["Python", "PyQt6", "SQLite", "SQLAlchemy 2.0", "FastAPI"],
      image: "/projects/hisab-pro/main.png",
      snapshots: [
        "/projects/hisab-pro/main.png",
        "/projects/hisab-pro/checkout_invoice.gif",
        "/projects/hisab-pro/inventory_management.gif",
        "/projects/hisab-pro/money_ledger.gif",
        "/projects/hisab-pro/invoice_designer.gif",
        "/projects/hisab-pro/gst_report.gif"
      ],
      link: "/docs/hisab-pro-architecture.md",
      isLiveAvail: false,
      statusBadge: "On-demand project",
      statusHoverText: "Public app will be available soon"
    },
    {
      id: "park-here",
      name: "Park Here",
      tagline: "Smart Parking Occupancy & Routing System",
      problem: "Drivers in congested institutional and urban campuses circle endlessly for open slots without real-time sensor occupancy maps, space reservation, or live navigation.",
      built: [
        "Distributed IoT camera & hardware sensor occupancy detection with sub-100ms sync",
        "Interactive live spot routing engine with geospatial maps and automatic bay reservations",
        "Cross-platform Flutter application with real-time Firebase & local offline fallback cache",
        "Automated gate ticketing with time-elapsed fare calculations and QR pass generation"
      ],
      stack: ["Flutter", "Dart", "Python", "OpenCV", "Firebase", "FastAPI"],
      image: "/projects/park-here/hardware_sensor_setup.png",
      snapshots: [
        "/projects/park-here/hardware_sensor_setup.png",
        "/projects/park-here/occupancy_flow_2.jpg",
        "/projects/park-here/occupancy_flow_1.jpg",
        "/projects/park-here/stream_overview.jpg"
      ],
      link: "/docs/park-here-architecture.md",
      repoLink: "https://github.com/snehil-pandey",
      isLiveAvail: false,
      statusBadge: "Verified System",
      statusHoverText: "Full engineering report available"
    },
    {
      id: "root-analyser",
      name: "Root Analyser",
      tagline: "Interactive Numerical Methods Visualization Engine",
      problem: "Engineering and math students struggle to build spatial intuition about root-finding convergence rates, bracket errors, and asymptotic behavior across classic numerical algorithms.",
      built: [
        "Interactive comparison of Bisection, Regula-Falsi, Newton-Raphson, and Secant methods",
        "Dynamic function visualization with real-time iteration step-by-step plotting",
        "Adjustable numeric precision limits and divergence detection",
        "Zero external computation dependencies running entirely in-browser"
      ],
      stack: ["React", "TypeScript", "Recharts", "Vite", "TailwindCSS"],
      image: "/projects/root-analyser/preview.png",
      snapshots: [
        "/projects/root-analyser/preview.png",
        "/projects/root-analyser/snap_1.jpg",
        "/projects/root-analyser/snap_2.jpg"
      ],
      projectUrl: "https://root-analyser.vercel.app/",
      repoLink: "https://github.com/snehil-pandey/root-analyser",
      link: "/docs/root-analyser-doc.md",
      isLiveAvail: true
    },
    {
      id: "md-renderer",
      name: "Declarative MD Engine",
      tagline: "Dynamic Theme-Driven Markdown Reader Service",
      problem: "Technical writers and storytellers need a zero-bundle markdown rendering pipeline that converts raw text into themed, interactive reading layouts with KaTeX, Mermaid, and custom typographic schemas.",
      built: [
        "Custom JSON-driven theme engine (poem, story, scientific-doc, ancient-script)",
        "Unified server-side and client-side AST pipeline supporting GFM and mathematical syntax",
        "Dynamic layout generation with zero client overhead and hot-reload theme switching",
        "Integrated diagram compiler for automated Mermaid flowchart & sequence generation"
      ],
      stack: ["Node.js", "Express", "Markdown-it", "Highlight.js", "KaTeX"],
      image: "/projects/hisab-pro/invoice_designer.gif",
      snapshots: [
        "/projects/hisab-pro/invoice_designer.gif",
        "/projects/hisab-pro/main.png",
        "/projects/hisab-pro/checkout_invoice.gif"
      ],
      link: "/docs/md-renderer-doc.md",
      repoLink: "https://github.com/snehil-pandey",
      isLiveAvail: false
    },
    {
      id: "thermal-print-engine",
      name: "Declo Thermal Print Engine",
      tagline: "Declarative Receipt Printing Engine for ESC/POS Printers",
      problem: "Legacy thermal POS printers crash or produce garbled receipts when handling custom fonts, dynamic GST tables, or multi-language invoices.",
      built: [
        "JSON-to-ESC/POS byte stream compiler for 58mm & 80mm thermal printers",
        "Declarative layout syntax with auto-wrapping tables & alignment grids",
        "Hardware fallback mode for low-memory POS micro-controllers",
        "Pixel-perfect PDF preview renderer matching thermal paper dimensions"
      ],
      stack: ["Python", "FastAPI", "SQLite", "ESC/POS", "Flutter"],
      image: "https://picsum.photos/seed/thermalprint1/800/500",
      snapshots: [
        "https://picsum.photos/seed/thermalprint1/800/500",
        "https://picsum.photos/seed/thermalprint2/800/500",
        "https://picsum.photos/seed/thermalprint3/800/500"
      ],
      projectUrl: "https://react.dev",
      repoLink: "https://github.com",
      link: "https://raw.githubusercontent.com/facebook/react/main/README.md",
      isLiveAvail: true
    },
    {
      id: "delta-sync-engine",
      name: "Relay Sync Protocol",
      tagline: "Bandwidth-Aware SQLite Local Replication Engine",
      problem: "Field workers in remote areas encounter patchy 2G/3G connections, causing data loss or duplicate entries during cloud database sync.",
      built: [
        "Conflict-free replicated data types (CRDT) for offline local state merge",
        "Bandwidth-aware delta compression reducing sync payload by up to 80%",
        "Automatic retry queue with exponential backoff & battery preservation",
        "SQLite trigger-based change-log tracker requiring zero app overhead"
      ],
      stack: ["SQLite", "C++", "Python", "FastAPI", "Node.js"],
      image: "https://picsum.photos/seed/deltasync1/800/500",
      snapshots: [
        "https://picsum.photos/seed/deltasync1/800/500",
        "https://picsum.photos/seed/deltasync2/800/500",
        "https://picsum.photos/seed/deltasync3/800/500"
      ],
      projectUrl: "https://framer.com/motion",
      repoLink: "https://github.com",
      link: "https://raw.githubusercontent.com/framer/motion/main/README.md",
      isLiveAvail: true
    }
  ];

  const visibleProjects = showAllProjects ? featuredProjects : featuredProjects.slice(0, 3);

  const handleToggleProjects = () => {
    setShowAllProjects(!showAllProjects);
  };

  const [galleryState, setGalleryState] = useState<{
    isOpen: boolean;
    images: string[];
    initialIndex: number;
    projectName: string;
  }>({
    isOpen: false,
    images: [],
    initialIndex: 0,
    projectName: ''
  });

  const handleOpenGallery = (images: string[], initialIndex: number, projectName: string) => {
    setGalleryState({
      isOpen: true,
      images,
      initialIndex,
      projectName
    });
  };

  const handleCloseGallery = () => {
    setGalleryState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <section id="projects" ref={sectionRef} className="py-20 md:py-28 px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 bg-[#fafafa] relative overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Header */}
        <div className="mb-14 md:mb-20 text-center md:text-left max-md:landscape:text-center">
          <div className="flex items-center justify-center md:justify-start max-md:landscape:justify-center gap-3 text-zinc-400 mb-3">
            <span className="text-xs font-bold tracking-[0.25em] uppercase">Built for reality</span>
            <DOODLES.Wave className="w-10 h-3" />
          </div>
          <h2 className="serif text-4xl sm:text-5xl md:text-6xl italic text-zinc-900">Featured Projects.</h2>
          <p className="mt-3 text-zinc-500 text-sm md:text-base max-w-xl mx-auto md:mx-0 max-md:landscape:mx-auto">
            Real software built to solve actual workflow friction, low-hardware limits, and offline requirements.
          </p>
        </div>

        {/* Project Showcase Grid: Full 12-col Hero Showcase for HisabPro + Asymmetric 7/5 for Vyxen & Root Analyser */}
        <div className="grid grid-cols-12 gap-y-12 sm:gap-y-16 lg:gap-x-10 items-stretch">
          <AnimatePresence initial={false}>
            {visibleProjects.map((project, idx) => {
              // Asymmetric Layout Variant logic:
              // Index 0: Full width 12-col Hero Showcase
              // Index 1: 7-col Wide
              // Index 2: 5-col Compact
              // Subsequent: Standard or 7/5 alternating
              const layoutVariant = idx === 0 
                ? 'hero' 
                : idx === 1 
                ? 'wide' 
                : idx === 2 
                ? 'compact' 
                : idx % 2 === 1 
                ? 'wide' 
                : 'compact';

              return (
                <ProjectCard 
                  key={project.id} 
                  project={project} 
                  idx={idx} 
                  layoutVariant={layoutVariant}
                  onOpenProject={onOpenProject} 
                  onOpenGallery={handleOpenGallery}
                />
              );
            })}
          </AnimatePresence>
        </div>

        {/* See More Projects Toggle Button */}
        {featuredProjects.length > 3 && (
          <div ref={buttonContainerRef} className="flex justify-center mt-20">
            <button 
              onClick={handleToggleProjects}
              className="group flex flex-col items-center gap-4 transition-all duration-500 cursor-pointer"
            >
              <div className="relative overflow-hidden px-8 py-4 border border-zinc-200 bg-white rounded-full hover:border-zinc-800 transition-colors duration-500">
                <span className="serif text-xl italic text-zinc-900 relative z-10">
                  {showAllProjects ? 'See Less' : 'See More'}
                </span>
                <div className="absolute inset-0 bg-zinc-50 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
              </div>
              
              <div className={`transition-transform duration-500 ${showAllProjects ? 'rotate-180' : ''} hidden sm:block`}>
                <DOODLES.Wave className="w-12 text-zinc-300 group-hover:text-zinc-800 transition-colors" />
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Decorative Elements */}
      <DOODLES.DotCluster className="absolute top-1/2 -left-12 w-32 text-zinc-100 opacity-50 z-0" />

      {/* Manual Sliding Image Gallery Modal (Desktop & Tablet only - lazy loaded on open) */}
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
