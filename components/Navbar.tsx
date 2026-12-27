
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
  const { theme, isDark, isSwitching, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasOpenedMenu, setHasOpenedMenu] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);
  const menuLinksRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const linksContainerRef = useRef<HTMLDivElement>(null);

  // GSAP Scroll Animation for Navbar
  useEffect(() => {
    const introDelay = 0;

    const mm = gsap.matchMedia();

    // Entrance Animation (All devices)
    mm.add("(all)", () => {
      gsap.set(navRef.current, { y: -20, opacity: 0 });

      gsap.to(navRef.current, 
        { y: 0, opacity: 1, duration: 1.0, ease: "power3.out", delay: introDelay }
      );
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
          onUpdate: (self) => {
            container.style.setProperty('--nav-p', self.progress.toFixed(3));
          },
        }
      });

      container.classList.add('nav-pill-surface');
      tl.to(container, {
        width: "1080px",
        padding: "12px 36px",
        borderRadius: "9999px",
        marginTop: "24px",
        ease: "none"
      }, 0);

      return () => {
        container.classList.remove('nav-pill-surface');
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
          onUpdate: (self) => {
            container.style.setProperty('--nav-p', self.progress.toFixed(3));
          },
        }
      });

      container.classList.add('nav-bar-surface');
      tl.to(container, {
        padding: "8px 24px",
        ease: "none"
      }, 0);

      return () => {
        container.classList.remove('nav-bar-surface');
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
        const nextFooterVisible = rect.top < window.innerHeight * 0.7;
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
    update(); // Initial check
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      target.removeEventListener('scroll', handleScroll);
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

  // Close menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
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
        <div 
          ref={containerRef}
          className={`flex items-center justify-between relative z-[110] ${
            isMenuOpen
              ? 'w-full px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-2 bg-transparent border-transparent shadow-none'
              : 'w-full px-6 sm:px-8 md:px-12 lg:px-24 xl:px-32 py-2 sm:py-2.5 lg:py-3 max-lg:landscape:py-1 bg-transparent'
          }`}
        >
          <a 
            href="#hero" 
            className="group relative flex items-center gap-2.5 transition-all duration-500" 
            onClick={() => setIsMenuOpen(false)}
            aria-label="Home"
          >
            <DOODLES.Logo className={`${isScrolled ? 'w-8 h-8 lg:w-9 lg:h-9' : 'w-10 h-10 lg:w-12 lg:h-12'} text-light-on-surface transition-all duration-500 group-hover:scale-110`} />
          </a>

          {/* Desktop Nav */}
          <div ref={linksContainerRef} className="hidden lg:flex md:landscape:flex items-center gap-3 xl:gap-6 2xl:gap-8">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href}
                className="text-[9px] xl:text-[10px] font-bold uppercase tracking-[0.16em] xl:tracking-[0.25em] text-light-on-surface-variant hover:text-light-on-surface transition-all duration-500 relative group whitespace-nowrap"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-terracotta-accent transition-all duration-500 group-hover:w-full" />
              </a>
            ))}
            <button
              type="button"
              onClick={toggleTheme}
              disabled={isSwitching}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={isDark}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="ml-1 inline-flex items-center justify-center w-8 h-8 rounded-full border-0 text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-wait shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
            >
              {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
          </div>

          {/* Mobile/Tablet Controls: Theme toggle + Hamburger */}
          <div className="lg:hidden md:landscape:hidden flex items-center gap-2 relative z-[120]">
            <button
              type="button"
              onClick={toggleTheme}
              disabled={isSwitching}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-pressed={isDark}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border-0 text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-wait shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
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
              className="absolute -top-16 -right-16 w-80 sm:w-96 h-auto object-contain opacity-45 pointer-events-none select-none mix-blend-multiply"
            />
            <img
              src={getThemeAsset('navTerracottaCloud', theme)}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute -bottom-16 -left-16 w-80 sm:w-96 h-auto object-contain opacity-35 pointer-events-none select-none mix-blend-multiply"
            />
          </>
        )}

        <div className="relative h-full w-full flex flex-col justify-center px-8 sm:px-12 backdrop-blur-sm">
          {/* Header space for the S.P. logo to stay visible */}
          <div className="h-24 flex-shrink-0" />

          <div 
            ref={menuLinksRef} 
            className="flex-1 flex flex-col justify-center max-w-4xl mx-auto w-full"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 max-md:landscape:grid-cols-2 gap-y-3 sm:gap-y-4 md:gap-y-6 gap-x-6 sm:gap-x-12">
              {navLinks.map((link, idx) => (
                <a 
                  key={link.name} 
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="group flex items-baseline gap-3 sm:gap-4 transition-all duration-500"
                >
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-terracotta-accent group-hover:text-light-on-surface transition-colors shrink-0">
                    0{idx + 1}
                  </span>
                  <h3 className="serif text-2xl sm:text-3xl md:text-4xl italic text-light-on-surface group-hover:translate-x-3 transition-transform duration-500 relative whitespace-nowrap">
                    {link.name}
                    <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-terracotta-accent transition-all duration-500 group-hover:w-full" />
                  </h3>
                </a>
              ))}
            </div>
          </div>
          
          {/* Decorative Stitch Image Accents - Positioned to balance the layout in landscape */}
          <div className="h-32 flex-shrink-0 flex items-center justify-between max-md:landscape:h-20">
            <div className="flex items-center gap-3 opacity-80">
              {hasOpenedMenu && (
                <img
                  src={getThemeAsset('markdownPage', theme)}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  className="w-6 h-6 object-contain pointer-events-none select-none"
                />
              )}
              <span className="font-label text-[9px] uppercase tracking-[0.4em] font-medium text-light-on-surface-variant">Navigation</span>
            </div>
            {hasOpenedMenu && (
              <img
                src={getThemeAsset('oliveLeafSprig', theme)}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="w-20 sm:w-24 max-md:landscape:w-16 h-auto object-contain opacity-80 pointer-events-none select-none mix-blend-multiply"
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
