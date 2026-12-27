// Single source of truth for responsive media queries shared across CSS/Navbar/GSAP.
// Matches Tailwind's `lg:hidden md:landscape:hidden` (hamburger) and `lg:* md:landscape:*` (desktop).

export const HAMBURGER_MQ =
  '(max-width: 1023px) and (orientation: portrait), (max-width: 767px)';

export const DESKTOP_MQ =
  '(min-width: 1024px), (min-width: 768px) and (orientation: landscape)';
