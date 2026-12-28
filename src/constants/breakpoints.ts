// Single source of truth for responsive media queries shared across CSS/Navbar/GSAP.
// Matches Tailwind's `lg:hidden md:landscape:hidden` (hamburger) and `lg:* md:landscape:*` (desktop).

export const HAMBURGER_MQ =
  '(max-width: 1023px) and (orientation: portrait), (max-width: 767px)';

export const DESKTOP_MQ =
  '(min-width: 1024px), (min-width: 768px) and (orientation: landscape)';

// Hero composition modes: switches to side-by-side whenever width + landscape
// geometry supports two columns comfortably (including phone landscape >= 480px wide
// and short landscape viewports <= 540px tall).
export const HERO_SIDE_BY_SIDE_MQ =
  '(min-width: 1024px), (min-width: 768px) and (orientation: landscape), (min-width: 480px) and (max-height: 540px) and (orientation: landscape)';

export const HERO_STACKED_MQ =
  '(max-width: 1023px) and (orientation: portrait), (max-width: 479px), (max-width: 767px) and (min-height: 541px)';

