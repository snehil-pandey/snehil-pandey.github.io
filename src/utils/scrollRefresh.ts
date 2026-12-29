// Coalesces multiple ScrollTrigger.refresh() requests into a single animation frame.
// Never call from per-frame or scroll listeners; call only after real layout changes.

import { ScrollTrigger } from 'gsap/ScrollTrigger';

let pendingRafId: number | null = null;

export function requestRefresh(): void {
  if (typeof window === 'undefined' || pendingRafId !== null) return;
  pendingRafId = window.requestAnimationFrame(() => {
    pendingRafId = null;
    const scroller = document.getElementById('portfolio-scroll-container');
    if (scroller) {
      const prevBehavior = scroller.style.scrollBehavior;
      scroller.style.scrollBehavior = 'auto';
      try {
        ScrollTrigger.refresh();
      } finally {
        window.requestAnimationFrame(() => {
          if (!scroller.classList.contains('orientation-restoring')) {
            scroller.style.scrollBehavior = prevBehavior;
          }
        });
      }
      return;
    }
    ScrollTrigger.refresh();
  });
}

export function cancelPendingRefresh(): void {
  if (typeof window === 'undefined' || pendingRafId === null) return;
  window.cancelAnimationFrame(pendingRafId);
  pendingRafId = null;
}
