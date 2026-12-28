import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface MarkdownImageViewerProps {
  src: string | null;
  alt: string;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;
const ZOOM_STEP = 0.5;

const MarkdownImageViewer: React.FC<MarkdownImageViewerProps> = ({ src, alt, onClose }) => {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, originX: 0, originY: 0 });
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const reset = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setScale((s) => Math.min(MAX_ZOOM, Math.round((s + ZOOM_STEP) * 10) / 10));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((s) => {
      const next = Math.max(MIN_ZOOM, Math.round((s - ZOOM_STEP) * 10) / 10);
      if (next <= MIN_ZOOM) setOffset({ x: 0, y: 0 });
      return next;
    });
  }, []);

  useEffect(() => {
    if (!src) return;
    setScale(1);
    setOffset({ x: 0, y: 0 });
    const raf = requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
      } else if (e.key === '-') {
        e.preventDefault();
        zoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        reset();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [src, onClose, zoomIn, zoomOut, reset]);

  if (!src) return null;

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
    setScale((s) => {
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((s + delta) * 10) / 10));
      if (next <= MIN_ZOOM) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scale <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || scale <= 1) return;
    setOffset({
      x: dragStartRef.current.originX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.originY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      setIsDragging(false);
    }
  };

  const handleDoubleClick = () => {
    if (scale > 1) {
      reset();
    } else {
      setScale(2.5);
      setOffset({ x: 0, y: 0 });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt ? `Image viewer: ${alt}` : 'Image viewer'}
      className="fixed inset-0 z-[260] flex flex-col select-none"
      style={{ backgroundColor: 'rgba(16, 15, 14, 0.92)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top toolbar */}
      <div
        className="flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-white/10 bg-[#181715]/90 text-[#E9E0D4] shrink-0"
        style={{
          paddingTop: 'max(0.6rem, env(safe-area-inset-top, 0px))',
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))',
        }}
      >
        <span className="font-label text-xs uppercase tracking-wider text-[#BDB1A2] truncate min-w-0">
          {alt || 'Image preview'}
        </span>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={zoomOut}
            disabled={scale <= MIN_ZOOM}
            aria-label="Zoom out"
            className="p-2 rounded-full border border-white/15 hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D99A76]"
          >
            <ZoomOut size={16} />
          </button>

          <span className="hidden min-[340px]:inline-block font-label text-xs tabular-nums w-10 sm:w-12 text-center text-[#E9E0D4]">
            {Math.round(scale * 100)}%
          </span>

          <button
            type="button"
            onClick={zoomIn}
            disabled={scale >= MAX_ZOOM}
            aria-label="Zoom in"
            className="p-2 rounded-full border border-white/15 hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D99A76]"
          >
            <ZoomIn size={16} />
          </button>

          <button
            type="button"
            onClick={reset}
            aria-label="Reset zoom and position"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 hover:bg-white/10 font-label text-xs uppercase tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D99A76]"
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="p-2 ml-1 rounded-full border border-white/15 hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D99A76]"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Pan / zoom canvas */}
      <div
        className={`flex-1 overflow-hidden flex items-center justify-center p-4 ${
          scale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
        style={{ touchAction: 'none' }}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onClick={(e) => {
          if (e.target === e.currentTarget && scale <= 1) onClose();
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          decoding="async"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 160ms ease-out',
            maxWidth: '94vw',
            maxHeight: '78dvh',
          }}
          className="object-contain rounded-sm shadow-2xl pointer-events-none"
        />
      </div>

      {/* Subtle hint bar */}
      <div
        className="px-3 sm:px-4 py-2 text-center font-label text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest text-[#92877B] border-t border-white/10 bg-[#181715]/90 shrink-0"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))' }}
      >
        Scroll or +/- to zoom · Drag to pan · Double-click to toggle · Esc to close
      </div>
    </div>
  );
};

export default MarkdownImageViewer;
