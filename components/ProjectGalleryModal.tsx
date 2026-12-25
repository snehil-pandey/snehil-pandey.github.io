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

      requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });

      return () => {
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
        className="fixed inset-0 z-[999999] bg-dark-surface/95 backdrop-blur-md flex flex-col justify-between items-center select-none"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100vw',
          height: '100vh',
          margin: 0,
          padding: 0
        }}
      >
        <span className="sr-only" aria-live="polite">
          Showing {projectName} snapshot {activeIndex + 1} of {images.length}
        </span>

        {/* Top Header Bar */}
        <header 
          onClick={(e) => e.stopPropagation()} 
          className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between text-dark-on-surface shrink-0 z-[1000000]"
        >
          <div className="flex items-center gap-3">
            <span className="font-headline italic text-2xl sm:text-3xl font-medium text-dark-on-surface">
              {projectName}
            </span>
            <span className="text-xs font-label uppercase tracking-wider bg-dark-surface-container px-3 py-1 rounded-full text-terracotta-dark-highlight border border-dark-outline-variant">
              {activeIndex + 1} / {images.length}
            </span>
          </div>

          {/* Close Button X */}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-2.5 rounded-full bg-dark-surface-container hover:bg-dark-outline-variant/60 text-dark-on-surface transition-all border border-dark-outline-variant cursor-pointer shadow-lg hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-dark-highlight"
            aria-label="Close Gallery"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Center Viewing Stage */}
        <div 
          onClick={(e) => e.stopPropagation()} 
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          className="relative w-full max-w-6xl flex-1 flex items-center justify-center px-4 sm:px-8 py-2 min-h-0"
        >
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl border border-dark-outline-variant bg-dark-surface-container shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeIndex}
                src={images[activeIndex]}
                alt={`${projectName} snapshot ${activeIndex + 1}`}
                initial={{ opacity: 0.6, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.6, scale: 0.98 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="w-full h-full object-contain pointer-events-auto"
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
                className="absolute left-3 sm:left-4 p-3 rounded-full bg-dark-surface/85 hover:bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant backdrop-blur-sm transition-all hover:scale-110 active:scale-95 cursor-pointer shadow-2xl z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-dark-highlight"
                aria-label="Previous Snapshot"
              >
                <ChevronLeft className="w-6 h-6" />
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
                className="absolute right-3 sm:right-4 p-3 rounded-full bg-dark-surface/85 hover:bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant backdrop-blur-sm transition-all hover:scale-110 active:scale-95 cursor-pointer shadow-2xl z-20 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-dark-highlight"
                aria-label="Next Snapshot"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Thumbnail Strip */}
        {images.length > 1 && (
          <footer 
            onClick={(e) => e.stopPropagation()} 
            className="w-full max-w-4xl mx-auto px-4 py-3 shrink-0 flex items-center justify-center gap-2.5 overflow-x-auto z-[1000000]"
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
                className={`relative shrink-0 rounded-lg overflow-hidden border-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-dark-highlight ${
                  idx === activeIndex
                    ? 'border-terracotta-dark-highlight scale-105 shadow-xl ring-2 ring-terracotta-dark-highlight/30'
                    : 'border-dark-outline-variant opacity-50 hover:opacity-100 hover:border-warm-stone'
                }`}
              >
                <img
                  src={imgSrc}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-16 h-10 sm:w-20 sm:h-12 object-cover"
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
