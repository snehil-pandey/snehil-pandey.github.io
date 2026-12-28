import React, { useEffect, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export interface ProjectGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  initialIndex?: number;
  projectName: string;
}

export const ProjectGalleryModal: React.FC<ProjectGalleryModalProps> = ({
  isOpen,
  onClose,
  images,
  initialIndex = 0,
  projectName
}) => {
  // Always reset directly from initialIndex without caching previous slide
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [mounted, setMounted] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // When modal opens or initialIndex changes, always force to initialIndex (no sticky cache)
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex);
    }
  }, [isOpen, initialIndex]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrev, handleNext, onClose]);

  // Touch gesture support: distinguishes horizontal swipe from vertical scroll/diagonal gestures, supports touch cancellation
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 1) {
      // Ignore multi-touch gestures (pinch-zoom, multi-finger taps)
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      return;
    }
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaX = touchStartXRef.current - touchEndX;
    const deltaY = touchStartYRef.current - touchEndY;

    // Enforce horizontal intent: horizontal delta must exceed vertical delta and pass threshold (50px)
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      if (deltaX > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const handleTouchCancel = () => {
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  // Lock scroll completely on body & html when open, and manage focus restoration
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      const focusRafId = requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });

      return () => {
        cancelAnimationFrame(focusRafId);
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        previousFocusRef.current?.focus?.();
      };
    }
  }, [isOpen]);

  if (!mounted || !isOpen || images.length === 0) return null;

  // Safe index clamping
  const activeIndex = Math.min(Math.max(0, currentIndex), images.length - 1);

  const modalContent = (
    <AnimatePresence>
      <motion.div
        key="gallery-modal-overlay"
        role="dialog"
        aria-modal="true"
        aria-label={`${projectName} image gallery`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="fixed inset-0 z-[999999] backdrop-blur-sm flex flex-col justify-between items-center select-none"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: '100dvh',
          margin: 0,
          padding: 0,
          backgroundColor: 'var(--bg)',
        }}
      >
        {/* Subtle cotton paper grain overlay */}
        <div
          className="absolute inset-0 pointer-events-none select-none paper-grain"
          aria-hidden="true"
        />

        <span className="sr-only" aria-live="polite">
          Showing {projectName} snapshot {activeIndex + 1} of {images.length}
        </span>

        {/* Top Header Bar */}
        <header 
          onClick={(e) => e.stopPropagation()} 
          className="gallery-header relative w-full max-w-7xl mx-auto flex items-center justify-between gap-2 text-light-on-surface border-b border-light-outline-variant shrink-0 z-[1000000]"
        >
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <span className="gallery-title font-headline italic font-medium text-light-on-surface truncate">
              {projectName}
            </span>
            <span className="highlighter-chip font-label type-label-sm uppercase tracking-[0.16em] shrink-0">
              {activeIndex + 1} / {images.length}
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <span className="hidden sm:inline-block font-label text-xs uppercase tracking-[0.2em] text-light-outline">
              ← / → · Esc
            </span>

            {/* Close Button X */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="p-2 sm:p-2.5 rounded-full bg-light-surface-container-low hover:bg-light-secondary-container text-light-on-surface transition-all border border-warm-stone cursor-pointer shadow-sm hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
              aria-label="Close Gallery"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </header>

        {/* Center Viewing Stage — Editorial archival print frame */}
        <div 
          onClick={(e) => e.stopPropagation()} 
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          className="gallery-stage relative w-full max-w-6xl flex-1 flex items-center justify-center min-h-0 z-10"
        >
          <div className="gallery-frame relative w-full h-full flex items-center justify-center overflow-hidden rounded-[2px] ink-dashed-frame bg-light-surface-container-lowest shadow-[0_12px_40px_rgba(0,0,0,0.08)]">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeIndex}
                src={images[activeIndex]}
                alt={`${projectName} snapshot ${activeIndex + 1}`}
                decoding="async"
                initial={{ opacity: 0.55, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.55, scale: 0.985 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="project-shot w-full h-full object-contain pointer-events-auto"
              />
            </AnimatePresence>

            {/* Left Previous Button */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                className="absolute left-2 sm:left-5 p-2 sm:p-3 rounded-full bg-light-surface-container-high hover:bg-light-secondary-container text-light-on-surface border border-warm-stone backdrop-blur-sm transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
                aria-label="Previous Snapshot"
              >
                <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
              </button>
            )}

            {/* Right Next Button */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                className="absolute right-2 sm:right-5 p-2 sm:p-3 rounded-full bg-light-surface-container-high hover:bg-light-secondary-container text-light-on-surface border border-warm-stone backdrop-blur-sm transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-md z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent"
                aria-label="Next Snapshot"
              >
                <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Contact-Sheet Thumbnail Strip */}
        {images.length > 1 && (
          <footer 
            onClick={(e) => e.stopPropagation()} 
            className="gallery-footer relative w-full max-w-5xl mx-auto shrink-0 border-t border-light-outline-variant flex items-center justify-start sm:justify-center gap-2 sm:gap-3 overflow-x-auto z-[1000000]"
          >
            {images.map((imgSrc, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`View snapshot ${idx + 1} of ${images.length}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(idx);
                }}
                className={`relative shrink-0 rounded-[2px] overflow-hidden bg-light-surface-container-lowest p-0.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-accent ${
                  idx === activeIndex
                    ? 'border-2 border-terracotta-accent scale-105 shadow-md opacity-100'
                    : 'border border-warm-stone opacity-55 hover:opacity-95 hover:border-terracotta-accent/60'
                }`}
              >
                <img
                  src={imgSrc}
                  alt={`Thumbnail ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="gallery-thumb project-shot object-cover"
                />
              </button>
            ))}
          </footer>
        )}
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
};

export default ProjectGalleryModal;
