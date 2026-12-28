
import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Moon, Sun } from 'lucide-react';
import { DOODLES } from '../constants';
import { useTheme } from '../src/hooks/useTheme';
import { getThemeAsset } from '../src/data/themeAssets';
import { HAMBURGER_MQ, DESKTOP_MQ } from '../src/constants/breakpoints';

// Register ScrollTrigger
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface NavbarProps {
  isHidden?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ isHidden }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasOpenedMenu, setHasOpenedMenu] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const menuLinksRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const entranceRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const linksContainerRef = useRef<HTMLDivElement>(null);

  // GSAP Scroll Animation for Navbar
  useEffect(() => {
    const introDelay = 0;

    const mm = gsap.matchMedia();

    // Entrance Animation (All devices) on inner wrapper so GSAP never overrides <nav>'s hide opacity/transform
    mm.add("all", () => {
      if (!entranceRef.current) return;
      gsap.set(entranceRef.current, { y: -20, opacity: 0 });

      gsap.to(entranceRef.current, {
        y: 0,
        opacity: 1,
        duration: 1.0,
        ease: "power3.out",
        delay: introDelay,
        clearProps: "opacity,transform",
      });
    });

    // Desktop & Tablet Landscape Scroll Animation (Pill geometry via GSAP; theme colours purely via CSS)
    mm.add(DESKTOP_MQ, () => {
      const container = containerRef.current;
      if (!container) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "70% top",
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            container.style.setProperty('--nav-p', self.progress.toFixed(3));
          },
        }
      });

      tl.to(container, {
        width: () => `${Math.min(1080, Math.max(240, window.innerWidth - (window.innerWidth < 1024 ? 24 : 32)))}px`,
        paddingTop: () => (window.innerHeight <= 540 ? "7px" : "12px"),
        paddingBottom: () => (window.innerHeight <= 540 ? "7px" : "12px"),
        paddingLeft: () => `${window.innerWidth < 900 ? 18 : window.innerWidth < 1100 ? 24 : 36}px`,
        paddingRight: () => `${window.innerWidth < 900 ? 18 : window.innerWidth < 1100 ? 24 : 36}px`,
        borderRadius: "9999px",
        marginTop: () => (window.innerHeight <= 540 ? "8px" : "24px"),
        ease: "none"
      }, 0);

      return () => {
        container.style.removeProperty('--nav-p');
      };
    });

    // Mobile & Tablet Portrait Scroll Animation (surface colours purely via CSS)
    mm.add(HAMBURGER_MQ, () => {
      const container = containerRef.current;
      if (!container) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "70% top",
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            container.style.setProperty('--nav-p', self.progress.toFixed(3));
          },
        }
      });

      tl.to(container, {
        paddingTop: "8px",
        paddingBottom: "8px",
        paddingLeft: () => `${Math.min(24, Math.max(12, Math.round(window.innerWidth * 0.042)))}px`,
        paddingRight: () => `${Math.min(24, Math.max(12, Math.round(window.innerWidth * 0.042)))}px`,
        ease: "none"
      }, 0);

      return () => {
        container.style.removeProperty('--nav-p');
      };
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const scroller = document.getElementById('portfolio-scroll-container');
    const target: HTMLElement | Window = scroller ?? window;
    let rafId: number | null = null;
    let prevScrolled: boolean | null = null;
    let prevFooterVisible: boolean | null = null;

    const update = () => {
      rafId = null;
      const scrollTop = scroller ? scroller.scrollTop : window.scrollY;
      const nextScrolled = scrollTop > 40;
      if (nextScrolled !== prevScrolled) {
        prevScrolled = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      const footer = document.getElementById('footer');
      if (footer) {
        const rect = footer.getBoundingClientRect();
        const nextFooterVisible = rect.top < window.innerHeight * 0.78;
        if (nextFooterVisible !== prevFooterVisible) {
          prevFooterVisible = nextFooterVisible;
          setIsFooterVisible(nextFooterVisible);
        }
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(update);
    };

    target.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleScroll, { passive: true });

    const footerEl = document.getElementById('footer');
    let io: IntersectionObserver | undefined;
    if (footerEl && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        () => handleScroll(),
        {
          root: scroller ?? null,
          threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
        },
      );
      io.observe(footerEl);
    }

    update(); // Initial check
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      target.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('hashchange', handleScroll);
      io?.disconnect();
    };
  }, []);

  // Lock root scroll container when menu is open
  useEffect(() => {
    const scroller = document.getElementById('portfolio-scroll-container') ?? document.body;
    
    if (isMenuOpen) {
      scroller.style.overflowY = 'hidden';
      scroller.style.touchAction = 'none';
      
      // Animate mobile links
      const links = menuLinksRef.current?.querySelectorAll('a');
      if (links) {
        gsap.fromTo(links, 
          { opacity: 0, y: 30, rotate: -3 },
          { 
            opacity: 1, 
            y: 0, 
            rotate: 0, 
            duration: 0.6, 
            stagger: 0.08, 
            ease: 'expo.out',
            delay: 0.3
          }
        );
      }
    } else {
      scroller.style.overflowY = '';
      scroller.style.touchAction = '';
    }

    return () => {
      scroller.style.overflowY = '';
      scroller.style.touchAction = '';
    };
  }, [isMenuOpen]);

  // Close menu on resize/orientation switch into desktop nav
  useEffect(() => {
    const handleResize = () => {
      if (isMenuOpen && (window.innerWidth >= 1024 || window.matchMedia(DESKTOP_MQ).matches)) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [isMenuOpen]);

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'Featured Projects', href: '#projects' },
    { name: 'How I Build', href: '#principles' },
    { name: 'Capabilities', href: '#skills' },
    { name: 'Focus', href: '#focus' },
    { name: 'Writings', href: '#writings' },
    { name: 'Education', href: '#education' },
  ];

  const toggleMenu = () => {
    setHasOpenedMenu(true);
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <nav 
        ref={navRef}
        className={`fixed top-0 left-0 w-full z-[100] flex justify-center ${
          isHidden || (isFooterVisible && !isMenuOpen) ? 'opacity-0 -translate-y-10 pointer-events-none' : 'opacity-100 translate-y-0'
        } transition-all duration-700 ease-in-out`}
      >
        <div ref={entranceRef} className="w-full flex justify-center">
          <div 
            ref={containerRef}
            className={`flex items-center justify-between relative z-[110] min-w-0 ${
              isMenuOpen
                ? 'site-nav-inner w-full bg-transparent border-transparent shadow-none'
                : 'nav-adaptive-surface site-nav-inner w-full bg-transparent'
            }`}
          >
          <a 
            href="#hero" 
            className="group relative flex items-center gap-2.5 shrink-0 transition-all duration-500" 
            onClick={() => setIsMenuOpen(false)}
            aria-label="Home"
          >
            <DOODLES.Logo className={`${isScrolled ? 'site-nav-logo--scrolled' : 'site-nav-logo'} text-light-on-surface transition-all duration-500 group-hover:scale-110`} />
          </a>

          {/* Desktop Nav */}
          <div ref={linksContainerRef} className="hidden lg:flex md:landscape:flex items-center site-nav-links min-w-0">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href}
                className="site-nav-link font-bold uppercase text-light-on-surface-variant hover:text-light-on-surface transition-all duration-500 relative group whitespace-nowrap shrink-0"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-terracotta-accent transition-all duration-500 group-hover:w-full" />
              </a>
            ))}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={isDark}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="ml-1 inline-flex items-center justify-center w-8 h-8 rounded-full border-0 text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-300 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          </div>

          {/* Mobile/Tablet Controls: Theme toggle + Hamburger */}
          <div className="lg:hidden md:landscape:hidden flex items-center gap-2 relative z-[120]">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={isDark}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border-0 text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-300 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
            >
              {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>
            <button 
              className="flex flex-col gap-1.5 items-end p-2 group"
              onClick={toggleMenu}
              aria-label={isMenuOpen ? "Close Menu" : "Open Menu"}
              aria-expanded={isMenuOpen}
            >
              <div className={`h-[2px] bg-light-on-surface transition-all duration-[1500ms] ease-out ${isMenuOpen ? 'w-6 rotate-45 translate-y-[8px]' : (isScrolled ? 'w-5' : 'w-6')}`} />
              <div className={`h-[2px] bg-light-on-surface transition-all duration-[1500ms] ease-out ${isMenuOpen ? 'opacity-0 w-0' : (isScrolled ? 'w-3' : 'w-4')}`} />
              <div className={`h-[2px] bg-light-on-surface transition-all duration-[1500ms] ease-out ${isMenuOpen ? 'w-6 -rotate-45 -translate-y-[8px]' : (isScrolled ? 'w-4' : 'w-5')}`} />
            </button>
          </div>
          </div>
        </div>
      </nav>

      {/* Mobile/Tablet Menu Overlay - Minimalist Editorial Grid */}
      <div 
        className={`fixed inset-0 transition-all duration-700 cubic-bezier(0.16, 1, 0.3, 1) lg:hidden md:landscape:hidden z-[95] ${
          isMenuOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        {/* Atmospheric Background Layers */}
        <div className="absolute inset-0 bg-light-surface" />
        <div className="paper-grain fixed inset-0 pointer-events-none" aria-hidden="true" />
        {hasOpenedMenu && (
          <>
            <img
              src={getThemeAsset('navWarmBeigeWash', theme)}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="site-mobile-wash absolute -top-12 -right-12 h-auto object-contain opacity-45 pointer-events-none select-none mix-blend-multiply"
            />
            <img
              src={getThemeAsset('navTerracottaCloud', theme)}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="site-mobile-wash absolute -bottom-12 -left-12 h-auto object-contain opacity-35 pointer-events-none select-none mix-blend-multiply"
            />
          </>
        )}

        <div className="site-mobile-menu-inner relative h-full w-full flex flex-col justify-between backdrop-blur-sm">
          {/* Header space for the S.P. logo to stay visible */}
          <div className="site-mobile-spacer-top flex-shrink-0" />

          <div 
            ref={menuLinksRef} 
            className="flex-1 flex flex-col justify-center max-w-4xl mx-auto w-full py-2"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 max-md:landscape:grid-cols-2 gap-y-2.5 sm:gap-y-4 md:gap-y-6 gap-x-6 sm:gap-x-12">
              {navLinks.map((link, idx) => (
                <a 
                  key={link.name} 
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="group flex items-baseline gap-2.5 sm:gap-4 transition-all duration-500 min-w-0"
                >
                  <span className="text-[10px] font-bold uppercase tracking-[0.26em] text-terracotta-accent group-hover:text-light-on-surface transition-colors shrink-0">
                    0{idx + 1}
                  </span>
                  <h3 className="serif site-mobile-link italic text-light-on-surface group-hover:translate-x-2 transition-transform duration-500 relative whitespace-normal sm:whitespace-nowrap break-words">
                    {link.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-terracotta-accent transition-all duration-500 group-hover:w-full" />
                  </h3>
                </a>
              ))}
            </div>
          </div>
          
          {/* Decorative Stitch Image Accents - Positioned to balance the layout in landscape */}
          <div className="site-mobile-spacer-bottom flex-shrink-0 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 opacity-80 min-w-0">
              {hasOpenedMenu && (
                <img
                  src={getThemeAsset('markdownPage', theme)}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 object-contain pointer-events-none select-none"
                />
              )}
              <span className="font-label text-[10px] sm:text-[11px] uppercase tracking-[0.28em] sm:tracking-[0.35em] font-medium text-light-on-surface-variant truncate">Navigation</span>
            </div>
            {hasOpenedMenu && (
              <img
                src={getThemeAsset('oliveLeafSprig', theme)}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="w-16 sm:w-24 max-md:landscape:w-14 h-auto shrink-0 object-contain opacity-80 pointer-events-none select-none mix-blend-multiply"
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
