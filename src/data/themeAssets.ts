export type ThemeMode = 'light' | 'dark';

export interface ThemeAssetEntry {
  light: string;
  dark: string;
  darkGlow?: string;
}

/**
 * Single typed map of theme-dependent visual assets.
 * Shared unchanged assets (portraits, About campus photo, project screenshots,
 * writing covers, favicons) stay directly at their existing paths.
 */
export const THEME_ASSETS = {
  // Washes
  warmBeigeWash: {
    light: '/assets/washes/warm-beige-wash.webp',
    dark: '/assets/dark/watercolor/beige/warm-beige-wash.webp',
  },
  fadedTerracottaWash: {
    light: '/assets/washes/faded-terracotta-wash.webp',
    dark: '/assets/dark/watercolor/terracotta/faded-terracotta-cloud.webp',
    darkGlow: '/assets/dark/glow-layers/watercolor/terracotta/faded-terracotta-cloud.glow.webp',
  },
  mutedOliveWash: {
    light: '/assets/washes/muted-olive-wash.webp',
    dark: '/assets/dark/watercolor/olive/muted-olive-wash.webp',
    darkGlow: '/assets/dark/glow-layers/watercolor/olive/muted-olive-wash.glow.webp',
  },
  heroLightBlueWash: {
    light: '/assets/washes/hero-light-blue-wash.webp',
    dark: '/assets/dark/washes/cloud-hero-right.webp',
    darkGlow: '/assets/dark/glow-layers/washes/cloud-hero-right.glow.webp',
  },
  cornerTopRightWash: {
    light: '/assets/washes/corner-top-right.webp',
    dark: '/assets/dark/watercolor/edges/corner-top-right.webp',
  },
  cornerBottomRightWash: {
    light: '/assets/washes/corner-bottom-right.webp',
    dark: '/assets/dark/watercolor/edges/corner-bottom-right.webp',
  },
  dustyBlueCloud: {
    light: '/assets/washes/dusty-blue-cloud.webp',
    dark: '/assets/dark/watercolor/blue/dusty-blue-cloud.webp',
    darkGlow: '/assets/dark/glow-layers/watercolor/blue/dusty-blue-cloud.glow.webp',
  },
  edgeWashLeft: {
    light: '/assets/washes/edge-wash-left.webp',
    dark: '/assets/dark/watercolor/edges/edge-wash-left.webp',
  },
  edgeWashRight: {
    light: '/assets/washes/edge-wash-right.webp',
    dark: '/assets/dark/watercolor/edges/edge-wash-right.webp',
  },
  blueTerracottaOverlap: {
    light: '/assets/washes/blue-terracotta-overlap.webp',
    dark: '/assets/dark/watercolor/mixed/blue-terracotta-overlap.webp',
    darkGlow: '/assets/dark/glow-layers/watercolor/mixed/blue-terracotta-overlap.glow.webp',
  },
  sectionBackgroundWash: {
    light: '/assets/washes/section-background-wash.webp',
    dark: '/assets/dark/watercolor/mixed/section-background-wash.webp',
  },
  darkTerracottaCloud: {
    light: '/assets/washes/dark-terracotta-cloud.webp',
    dark: '/assets/dark/dark/pigment-terracotta.webp',
  },
  navWarmBeigeWash: {
    light: '/assets/washes/nav-warm-beige-wash.webp',
    dark: '/assets/dark/watercolor/beige/warm-beige-wash.webp',
  },
  navTerracottaCloud: {
    light: '/assets/washes/nav-terracotta-cloud.webp',
    dark: '/assets/dark/watercolor/terracotta/faded-terracotta-cloud.webp',
    darkGlow: '/assets/dark/glow-layers/watercolor/terracotta/faded-terracotta-cloud.glow.webp',
  },

  // Hero & editorial illustrations
  buildCreateExplore: {
    light: '/assets/hero/build-create-explore.png',
    dark: '/assets/dark/hero/build-create-explore.webp',
  },
  renderBeyondLimits: {
    light: '/assets/illustrations/render-beyond-limits.png',
    dark: '/assets/dark/hero/render-beyond-limits.webp',
  },
  beigeLeafBranch: {
    light: '/assets/illustrations/beige-leaf-branch.png',
    dark: '/assets/dark/botanical/curved-sprig.webp',
  },
  oliveLeafSprig: {
    light: '/assets/illustrations/olive-leaf-sprig.png',
    dark: '/assets/dark/botanical/leaf-cluster-round.webp',
  },
  footerTallLeaf: {
    light: '/assets/illustrations/footer-tall-leaf.png',
    dark: '/assets/dark/botanical/long-vertical-branch.webp',
  },
  blueBotanicalFlower: {
    light: '/assets/illustrations/blue-botanical-flower.png',
    dark: '/assets/dark/projects/vyxen/flower-bud.webp',
    darkGlow: '/assets/dark/glow-layers/projects/vyxen/flower-bud.glow.webp',
  },
  footerBotanicalDark: {
    light: '/assets/illustrations/footer-botanical-dark.png',
    dark: '/assets/dark/footer/footer-botanical-dark.webp',
  },
  vyxenBotanicalDark: {
    light: '/assets/illustrations/vyxen-botanical-dark.png',
    dark: '/assets/dark/dark/large-flower.webp',
    darkGlow: '/assets/dark/glow-layers/dark/large-flower.glow.webp',
  },
  mapPinRoute: {
    light: '/assets/illustrations/map-pin-route-sm.png',
    dark: '/assets/dark/projects/park-here/marker-and-route.webp',
  },
  markdownPage: {
    light: '/assets/illustrations/markdown-page.png',
    dark: '/assets/dark/projects/md-engine/document-typography.webp',
  },
  notebookPencil: {
    light: '/assets/illustrations/notebook-pencil.png',
    dark: '/assets/dark/objects/notebook.webp',
  },
  openLedger: {
    light: '/assets/illustrations/open-ledger-sm.png',
    dark: '/assets/dark/projects/hisabpro/open-ledger.webp',
  },

  // Doodles
  sparkleClusterThree: {
    light: '/assets/doodles/sparkle-cluster-three.svg',
    dark: '/assets/dark/doodles/sparkle-cluster-three.svg',
  },
  sparkleClusterBurst: {
    light: '/assets/doodles/sparkle-cluster-burst.svg',
    dark: '/assets/dark/doodles/sparkle-cluster-burst.svg',
  },

  // Textures
  ivoryPaperGrain: {
    light: '/assets/textures/ivory-paper-grain.png',
    dark: '/assets/dark/textures/light/ivory-grain.webp',
  },
  charcoalPaperGrain: {
    light: '/assets/textures/charcoal-paper-grain.png',
    dark: '/assets/dark/textures/dark/charcoal-paper.webp',
  },

  // Line-art dark counterparts for inline base64 illustrations (light keeps exact original inline SVG/PNG)
  starOutlineDark: {
    light: '',
    dark: '/assets/dark/hero/star-outline.webp',
  },
  starburstDark: {
    light: '',
    dark: '/assets/dark/hero/starburst.webp',
  },
  calculatorDark: {
    light: '',
    dark: '/assets/dark/illustrations/calculator.webp',
  },
  mountainAndSunDark: {
    light: '',
    dark: '/assets/dark/illustrations/mountain-and-sun.webp',
  },
  laptopDark: {
    light: '',
    dark: '/assets/dark/illustrations/laptop.webp',
  },
  headphonesDark: {
    light: '',
    dark: '/assets/dark/illustrations/headphones.webp',
  },
  bookStackDark: {
    light: '',
    dark: '/assets/dark/illustrations/book-stack.webp',
  },
  leafEducationDark: {
    light: '',
    dark: '/assets/dark/illustrations/leaf-education.webp',
  },
  leafSmallDark: {
    light: '',
    dark: '/assets/dark/illustrations/leaf-small.webp',
  },
  leafSprigDark: {
    light: '',
    dark: '/assets/dark/illustrations/leaf-sprig.webp',
  },
  rootFunctionCurveDark: {
    light: '',
    dark: '/assets/dark/projects/root-analyser/function-curve.webp',
  },
} as const satisfies Record<string, ThemeAssetEntry>;

export type ThemeAssetKey = keyof typeof THEME_ASSETS;

export function getThemeAsset(key: ThemeAssetKey, theme: ThemeMode): string {
  return THEME_ASSETS[key][theme];
}

export function getThemeGlow(key: ThemeAssetKey, theme: ThemeMode): string | undefined {
  if (theme !== 'dark') return undefined;
  const entry: ThemeAssetEntry = THEME_ASSETS[key];
  return entry.darkGlow;
}
