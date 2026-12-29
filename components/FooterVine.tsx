import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DESKTOP_MQ } from '../src/constants/breakpoints';
import { isPageVisible, subscribeVisibility } from '../src/utils/visibility';
import { loadImageCached } from '../src/utils/imageCache';
import {
  registerSurfaceTarget,
  updateSurfaceTarget,
  unregisterSurfaceTarget,
} from '../src/utils/readinessCoordinator';

gsap.registerPlugin(ScrollTrigger);

const THEMES = {
  light: {
    dir: '/assets/vine/',
    ext: '.png',
    tendril: 'rgba(233, 220, 196, 0.72)',
    twin: 'rgba(168, 164, 155, 0.68)',
    stem: '#d6c9af',
    berry: '#e3a982',
  },
  dark: {
    dir: '/assets/dark/vine/',
    ext: '.webp',
    tendril: 'rgba(160, 167, 138, 0.74)',
    twin: 'rgba(169, 138, 203, 0.64)',
    stem: '#849477',
    berry: '#D69BAA',
  },
};

const NAMES = ['leaf-1', 'leaf-2', 'leaf-3', 'leaf-4', 'flower-terracotta', 'flower-blue', 'bud'] as const;
type Sprites = Record<(typeof NAMES)[number], HTMLImageElement>;
type Pt = { x: number; y: number; a: number; s: number };

type Knot = {
  x: number;
  y: number;
  /** Outgoing tangent angle in visual screen coords (0 = right, +pi/2 = down, pi = left, -pi/2 = up). */
  angle: number;
  hIn?: number;
  hOut?: number;
};

type Props = {
  footerRef: RefObject<HTMLElement | null>;
  imageRef: RefObject<HTMLImageElement | null>;
  imageOpacity?: number;
  theme?: keyof typeof THEMES;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const clampRange = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const pop = (t: number) => (t <= 0 ? 0 : 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2);
const noise = (n: number) => Math.abs(Math.sin(n * 91.7) * 43758.5453) % 1;

/** Builds exact C1-continuous cubic Bézier segments through knots in visual coordinates, flipped to raw canvas coords. */
function buildCurvesFromKnots(knots: Knot[], W: number, H: number): number[][] {
  const toRaw = (vx: number, vy: number): [number, number] => [W - vx, H - vy];
  const curves: number[][] = [];
  for (let i = 0; i < knots.length - 1; i++) {
    const a = knots[i];
    const b = knots[i + 1];
    const chord = Math.hypot(b.x - a.x, b.y - a.y);
    const hOut = a.hOut ?? chord * 0.36;
    const hIn = b.hIn ?? chord * 0.36;
    const c1x = a.x + Math.cos(a.angle) * hOut;
    const c1y = a.y + Math.sin(a.angle) * hOut;
    const c2x = b.x - Math.cos(b.angle) * hIn;
    const c2y = b.y - Math.sin(b.angle) * hIn;
    curves.push([...toRaw(c1x, c1y), ...toRaw(c2x, c2y), ...toRaw(b.x, b.y)]);
  }
  return curves;
}

/** Turns a chain of cubic curves into sampled points with arc length `s` and raw tangent angle `a`. */
function sample(start: [number, number], curves: number[][]): Pt[] {
  const out: Pt[] = [];
  let [x0, y0] = start;
  let s = 0;
  for (const [x1, y1, x2, y2, x3, y3] of curves) {
    const chord = Math.hypot(x3 - x0, y3 - y0);
    const ctrlLen = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
    const segLen = Math.max(chord, ctrlLen * 0.72);
    const steps = Math.max(36, Math.min(110, Math.round(segLen / 4)));
    for (let i = out.length ? 1 : 0; i <= steps; i++) {
      const t = i / steps;
      const m = 1 - t;
      const x = m ** 3 * x0 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t ** 3 * x3;
      const y = m ** 3 * y0 + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t ** 3 * y3;
      const prev = out[out.length - 1];
      if (prev) s += Math.hypot(x - prev.x, y - prev.y);
      out.push({ x, y, s, a: prev ? Math.atan2(y - prev.y, x - prev.x) : 0 });
    }
    [x0, y0] = [x3, y3];
  }
  if (out.length > 1) out[0].a = out[1].a;
  return out;
}

const spriteCache = new Map<keyof typeof THEMES, Promise<Sprites>>();

function loadSprites(theme: keyof typeof THEMES): Promise<Sprites> {
  const cached = spriteCache.get(theme);
  if (cached) return cached;
  const { dir, ext } = THEMES[theme];
  const promise = Promise.all(
    NAMES.map((n) =>
      loadImageCached(`${dir}${n}${ext}`, { timeoutMs: 6000 }).then((res) => {
        if (!res.ok || !res.img) {
          throw new Error(`Missing ${dir}${n}${ext} (${res.status})`);
        }
        return [n, res.img] as [string, HTMLImageElement];
      }),
    ),
  )
    .then((list) => Object.fromEntries(list) as Sprites)
    .catch((err) => {
      spriteCache.delete(theme);
      throw err;
    });
  spriteCache.set(theme, promise);
  return promise;
}

export default function FooterVine({ footerRef, imageRef, imageOpacity = 0.75, theme = 'light' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const look = THEMES[theme];
    const footer = footerRef.current;
    const art = imageRef.current;
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    if (!footer || !art || !canvas || !g) return;

    registerSurfaceTarget('footer-vine', canvas, theme);

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopMedia = window.matchMedia(DESKTOP_MQ);
    let sprites: Sprites | undefined;
    let ctx: gsap.Context | undefined;
    let frame = 0;
    let resizeTimer = 0;
    let alive = true;
    let lastW = 0;
    let lastH = 0;
    let savedProgress = motion.matches ? 1 : 0;

    const build = () => {
      ctx?.revert();
      if (!desktopMedia.matches) {
        g.clearRect(0, 0, canvas.width, canvas.height);
        art.style.opacity = String(imageOpacity * 0.75);
        art.style.transform = 'scale(1)';
        updateSurfaceTarget('footer-vine', theme, true, false);
        return;
      }
      if (!sprites || !art.naturalWidth) return;
      const img = sprites;

      const W = footer.clientWidth;
      const H = footer.clientHeight;
      if (W <= 0 || H <= 0) return;

      // Keep crisp resolution while bounding canvas memory on 4K/5K ultrawides
      const pixelBudgetDpr = Math.sqrt(4_500_000 / Math.max(1, W * H));
      const dpr = Math.max(0.75, Math.min(window.devicePixelRatio || 1, 1.5, pixelBudgetDpr));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      const style = getComputedStyle(footer);
      const padB = parseFloat(style.paddingBottom) || 32;
      const compact = W < 960 || H < 560;
      const sizeScale = clampRange(Math.min(W / 1280, H / 720), 0.44, 1.12);

      // Measure actual footer layout once during build() so the vine stays organically framed with zero collisions
      const fRect = footer.getBoundingClientRect();
      const h2El = footer.querySelector('.footer-h2') as HTMLElement | null;
      const ctaEl = footer.querySelector('.footer-cta-btn') as HTMLElement | null;
      const bottomEl = footer.querySelector('.footer-bottom') as HTMLElement | null;
      const signOffEl = bottomEl?.querySelector('span:last-child') as HTMLElement | null;

      const h2Top = h2El ? h2El.getBoundingClientRect().top - fRect.top : H * 0.34;
      const ctaRight = ctaEl ? ctaEl.getBoundingClientRect().right - fRect.left : W * 0.85;
      const ctaBottom = ctaEl ? ctaEl.getBoundingClientRect().bottom - fRect.top : H * 0.62;
      const bottomBarTop = bottomEl ? bottomEl.getBoundingClientRect().top - fRect.top : H - Math.max(56, padB + 42);
      const signOffRect = signOffEl && signOffEl.offsetParent !== null ? signOffEl.getBoundingClientRect() : null;
      const signOffLeft = signOffRect ? signOffRect.left - fRect.left : W - 260;

      // Safe visual anchor measurements (canvas uses CSS scale(-1, -1))
      // Start near the top-left corner, shifted just a tiny bit inward to the right.
      const leftEdge = clampRange(W * 0.032, 22, 54);
      const rightInset = clampRange(W * 0.044, 30, 68);
      const rightGutterWidth = Math.max(58, W - ctaRight);
      // Allow the right descent to drift gracefully inward slightly on wide screens without crowding the CTA
      const rightTrackBase = Math.min(W - rightInset, Math.max(ctaRight + clampRange(rightGutterWidth * 0.56, 36, 98), W - Math.min(rightGutterWidth * 0.48, 170)));
      const rightX = clampRange(rightTrackBase, ctaRight + 28, W - rightInset);

      // Keep the top vine anchored gently near the upper edge while allowing natural downward swells
      // into the generous upper breathing space without crowding the heading.
      const baseTopAnchor = clampRange(H * 0.04, 18, 38);
      const upperSpace = Math.max(54, h2Top - baseTopAnchor - 26);
      const topY = baseTopAnchor + Math.min(18, upperSpace * 0.07);
      const maxCurveDip = clampRange(upperSpace * 0.48, 20, Math.min(96, H * 0.125));

      const cornerR = clampRange(Math.min(W * 0.075, H * 0.155), 38, 108);
      const topBand = Math.max(topY + maxCurveDip * 0.78, topY + 62);
      const rightGut = Math.max(66, Math.min(220, rightGutterWidth * 0.92));

      // Terminal flower dimensions (measured by height so bud & open bloom stay matched cleanly)
      const tipFlowerH = clampRange(Math.min(102 * sizeScale, rightGut * 0.92, H * 0.14), 42, 106);

      // Elongated, lazy sweeping end curve: descend cleanly, glide generously leftward with a broad arc,
      // then lift slowly and diagonally back toward the top-left corner where the vine started.
      const desiredBendLeft = clampRange(Math.min(rightGut * 0.92, W * 0.095), 72, 168);
      const maxSafeBendLeft = Math.max(48, Math.min(desiredBendLeft, rightX - signOffLeft + 24));
      const hasRoomAboveBar = bottomBarTop - ctaBottom > tipFlowerH * 1.15;

      const bendLeft = hasRoomAboveBar
        ? clampRange(desiredBendLeft, 72, 168)
        : clampRange(maxSafeBendLeft, 48, 112);
      const endX = clampRange(rightX - bendLeft, W * 0.62, W - rightInset - 44);
      const bottomY = hasRoomAboveBar
        ? clampRange(bottomBarTop + Math.min(34, Math.max(16, (H - bottomBarTop) * 0.52)), ctaBottom + 48, H - Math.max(18, padB * 0.42))
        : clampRange(H - Math.max(18, padB * 0.42), topY + cornerR + 54, H - 16);
      const curlRise = clampRange(Math.min(tipFlowerH * 0.54, (bottomY - ctaBottom) * 0.42), 26, 62);
      const endY = bottomY - curlRise;

      const topSpanEndX = Math.max(leftEdge + 60, rightX - cornerR);
      const topSpan = topSpanEndX - leftEdge;
      const shoulderY = Math.min(endY - 52, topY + cornerR);

      // Construct a flowing, curve-only botanical path (zero self-crossing loops) starting just right of the top-left corner
      const riseCap = Math.min(16, Math.max(6, topY - 12));
      const startY = Math.max(12, topY - (compact ? 6 : 12));
      const knots: Knot[] = [
        {
          x: leftEdge,
          y: startY,
          angle: 0.16,
          hOut: clampRange(topSpan * 0.11, 28, 96),
        },
      ];

      if (topSpan < 680) {
        // Compact / narrow landscape: gentle asymmetrical S-drape across the top edge
        knots.push(
          { x: leftEdge + topSpan * 0.3, y: topY + maxCurveDip * 0.62, angle: 0.02 },
          { x: leftEdge + topSpan * 0.68, y: topY - riseCap * 0.38, angle: 0.04 },
        );
      } else if (topSpan < 1180) {
        // Medium desktop / tablet landscape: relaxed sweeping curves with varied depths and spacing
        knots.push(
          { x: leftEdge + topSpan * 0.19, y: topY + maxCurveDip * 0.88, angle: 0.04 },
          { x: leftEdge + topSpan * 0.45, y: topY - riseCap * 0.55, angle: -0.02 },
          { x: leftEdge + topSpan * 0.74, y: topY + maxCurveDip * 0.52, angle: 0.05 },
        );
      } else if (topSpan < 1850) {
        // Wide desktop (1440px - 1920px): natural asymmetrical undulating waves across the upper span
        knots.push(
          { x: leftEdge + topSpan * 0.14, y: topY + maxCurveDip * 0.94, angle: 0.06 },
          { x: leftEdge + topSpan * 0.33, y: topY - riseCap * 0.45, angle: -0.03 },
          { x: leftEdge + topSpan * 0.52, y: topY + maxCurveDip * 0.36, angle: 0.02 },
          { x: leftEdge + topSpan * 0.69, y: topY - riseCap * 0.7, angle: -0.01 },
          { x: leftEdge + topSpan * 0.86, y: topY + maxCurveDip * 0.68, angle: 0.08 },
        );
      } else {
        // Ultrawide (>= 1920px): broad, varied organic curves with differing amplitudes & spans (no rigid sine feel)
        knots.push(
          { x: leftEdge + topSpan * 0.11, y: topY + maxCurveDip * 0.98, angle: 0.07 },
          { x: leftEdge + topSpan * 0.24, y: topY - riseCap * 0.5, angle: -0.04 },
          { x: leftEdge + topSpan * 0.38, y: topY + maxCurveDip * 0.58, angle: 0.03 },
          { x: leftEdge + topSpan * 0.53, y: topY - riseCap * 0.78, angle: 0.01 },
          { x: leftEdge + topSpan * 0.67, y: topY + maxCurveDip * 0.42, angle: -0.02 },
          { x: leftEdge + topSpan * 0.81, y: topY + maxCurveDip * 0.86, angle: 0.05 },
          { x: leftEdge + topSpan * 0.91, y: topY - riseCap * 0.3, angle: 0.04 },
        );
      }

      // Soft, organic rounded top-right shoulder curve entering the right gutter
      knots.push(
        {
          x: topSpanEndX,
          y: topY + Math.min(10, cornerR * 0.08),
          angle: 0.04,
          hOut: cornerR * 0.58,
        },
        {
          x: rightX,
          y: shoulderY,
          angle: Math.PI * 0.5 + 0.05,
          hIn: cornerR * 0.58,
        },
      );

      // Gentle wandering organic descent along the right margin (never a ruler-straight drop)
      const sideSway = clampRange(rightGut * 0.14, 6, 26);
      const dropStart = shoulderY;
      const bendEntryY = Math.max(dropStart + 36, bottomY - clampRange(H * 0.19, 68, 176));
      const dropSpan = bendEntryY - dropStart;
      if (dropSpan > 110) {
        knots.push(
          {
            x: rightX + sideSway * 0.48,
            y: dropStart + dropSpan * 0.34,
            angle: Math.PI * 0.5 + 0.09,
          },
          {
            x: rightX - sideSway * 0.85,
            y: dropStart + dropSpan * 0.72,
            angle: Math.PI * 0.5 - 0.11,
          },
        );
      } else if (dropSpan > 48) {
        knots.push({
          x: rightX - sideSway * 0.42,
          y: dropStart + dropSpan * 0.5,
          angle: Math.PI * 0.5 - 0.06,
        });
      }

      // Elongated, slow upward sweep: broad arc down-and-left, gentle low belly,
      // then a long unhurried diagonal lift back toward the top-left starting corner.
      const dropLead = Math.max(46, bottomY - bendEntryY);
      const spanLeft = Math.max(48, rightX - endX);
      const diagToOrigin = clampRange(Math.atan2(endY - startY, endX - leftEdge), 0.42, 0.68);
      knots.push(
        {
          x: rightX,
          y: bendEntryY,
          angle: Math.PI * 0.5 + 0.05,
          hOut: dropLead * 0.62,
        },
        {
          x: rightX - spanLeft * 0.44,
          y: bottomY,
          // Broad, relaxed horizontal-left belly so the bend never whips tightly
          angle: Math.PI,
          hIn: spanLeft * 0.34,
          hOut: spanLeft * 0.36,
        },
        {
          x: endX,
          y: endY,
          // Slow diagonal opening back toward the starting top-left corner
          angle: Math.PI + diagToOrigin,
          hIn: Math.hypot(spanLeft * 0.56, curlRise) * 0.54,
        },
      );

      // Clamp any accidental overshoot of control points safely inside the canvas
      const startPt: [number, number] = [W - knots[0].x, H - knots[0].y];
      const curves = buildCurvesFromKnots(knots, W, H);
      const pts = sample(startPt, curves);
      const L = pts[pts.length - 1].s;

      const at = (s: number): Pt => {
        let lo = 0;
        let hi = pts.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (pts[mid].s < s) lo = mid + 1;
          else hi = mid;
        }
        return pts[lo] ?? pts[pts.length - 1];
      };

      const thick = Math.max(2.4, 5.6 * sizeScale);
      const gap = Math.max(24, (compact ? 38 : 48) * sizeScale);
      const nodes = Array.from({ length: Math.max(1, Math.floor((L - 52) / gap)) }, (_, i) => ({
        s: 36 + i * gap + noise(i * 1.3) * gap * 0.36,
        side: i % 2 ? 1 : -1,
        kind: i % 4,
        r: noise(i + 7.4),
      }));

      // Keep foliage & tendrils cleanly tucked inside footer bounds & clear of content
      const room = (p: Pt, angle: number, want: number) => {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        let max = want;
        // Raw coords: visual top is y ≈ H, visual right is x ≈ 0, visual bottom is y ≈ 0, visual left is x ≈ W
        if (p.y < H - topBand) {
          if (cos < -0.05) max = Math.min(max, (p.x + 2) / -cos);
          if (cos > 0.05) max = Math.min(max, (rightGut + 24 - p.x) / cos);
        } else {
          if (sin > 0.05) max = Math.min(max, (H - p.y + 4) / sin);
          if (sin < -0.05) max = Math.min(max, (p.y - (H - topBand - 16)) / -sin);
        }
        if (sin < -0.05) max = Math.min(max, (p.y - 10) / -sin);
        return Math.max(0, max);
      };

      const sprite = (
        im: HTMLImageElement,
        x: number,
        y: number,
        len: number,
        angle: number,
        ax: number,
        ay: number,
        alpha = 1,
        scaleX = 1,
      ) => {
        if (len < 1 || alpha <= 0.005) return;
        const h = (len * im.naturalHeight) / im.naturalWidth;
        g.save();
        g.globalAlpha = clamp(alpha);
        g.translate(x, y);
        g.rotate(angle);
        if (scaleX !== 1) g.scale(scaleX, 1);
        g.drawImage(im, -len * ax, -h * ay, len, h);
        g.restore();
      };

      /**
       * Draws a blossom by height with a genuine gradual bud-to-bloom crossfade:
       * closed `bud` swells first, then softly parts & crossfades into the opening `flower` sprite.
       */
      const drawBlossom = (
        flowerIm: HTMLImageElement,
        x: number,
        y: number,
        targetHeight: number,
        angle: number,
        bloomT: number,
        isTerminal = false,
      ) => {
        const t = clamp(bloomT);
        const budAspect = img.bud.naturalWidth / img.bud.naturalHeight;
        const flwAspect = flowerIm.naturalWidth / flowerIm.naturalHeight;

        if (isTerminal) {
          // Terminal sequence: always visibly present (even at t = 0 as a small bud),
          // parting gently around mid-scroll and completing its full lush bloom right at t = 1.
          const budAlpha = t < 0.34 ? 0.88 + 0.12 * (t / 0.34) : 1 - smoothstep(clamp((t - 0.34) / 0.48));
          const budH = targetHeight * (0.28 + 0.28 * easeOut(clamp(t / 0.64)));
          if (budAlpha > 0.01) {
            sprite(img.bud, x, y, budH * budAspect, angle, 0.5, 0.96, budAlpha, 0.88 + 0.16 * clamp(t / 0.6));
          }
          const flowerFade = smoothstep(clamp((t - 0.26) / 0.54));
          const openRaw = clamp((t - 0.22) / 0.78);
          // Balanced S-curve opening so petals continue visibly unfurling through p = 0.78 -> 1.00
          const openEase = openRaw * 0.45 + smoothstep(openRaw) * 0.55;
          if (flowerFade > 0.01) {
            const h = targetHeight * (0.38 + 0.62 * openEase);
            const spread = 0.56 + 0.44 * openEase;
            sprite(flowerIm, x, y, h * flwAspect, angle, 0.5, 0.96, flowerFade, spread);
          }
          return;
        }

        // Mid-vine & origin blossoms share the exact same smooth bud-to-bloom crossfade
        if (t <= 0.01) return;
        const budAlpha = t < 0.28 ? clamp(t / 0.22) : 1 - smoothstep(clamp((t - 0.28) / 0.38));
        if (budAlpha > 0.01) {
          const budH = targetHeight * (0.28 + 0.24 * easeOut(clamp(t / 0.5)));
          sprite(img.bud, x, y, budH * budAspect, angle, 0.5, 0.95, budAlpha, 0.9 + 0.12 * clamp(t / 0.45));
        }
        const openT = clamp((t - 0.22) / 0.78);
        if (openT > 0.01) {
          const flowerAlpha = smoothstep(clamp(openT / 0.42));
          const h = targetHeight * (0.36 + 0.64 * pop(openT));
          const spread = 0.6 + 0.4 * easeOut(openT);
          sprite(flowerIm, x, y, Math.max(1, h * flwAspect), angle, 0.5, 0.96, flowerAlpha, spread);
        }
      };

      /** Tapered organic stem stroke narrowing softly toward the growing tip. */
      const stroke = (line: { x: number; y: number; w: number }[], color: string) => {
        if (line.length < 2) return;
        g.strokeStyle = color;
        g.lineCap = 'round';
        for (let i = 4; i < line.length + 3; i += 4) {
          const from = line[i - 4];
          const to = line[Math.min(i, line.length - 1)];
          g.lineWidth = to.w;
          g.beginPath();
          for (let j = i - 4; j <= Math.min(i, line.length - 1); j++) {
            g.lineTo(line[j].x, line[j].y);
          }
          if (from !== to) g.stroke();
        }
      };

      // Choose mid-vine blossoms positioned harmoniously outside the strict center nav text
      const blossomStops =
        topSpan >= 1180 ? [0.006, 0.21, 0.54, 0.72, 0.87] : [0.006, 0.28, 0.68, 0.86];

      const draw = (progress: number) => {
        const pNorm = clamp(progress);
        // Stem finishes its organic path & leftward bend at p = 0.90; gentle ease-in keeps
        // the wide horizontal top run calm and watchable on 4K/ultrawide screens.
        const rawStem = clamp(pNorm / 0.9);
        const stemProgress = 0.56 * rawStem + 0.44 * rawStem * rawStem;
        const tip = stemProgress * L;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);

        // Even at initial state (p = 0), draw a subtle origin bud so the vine feels planted and alive
        if (tip <= 1.5) {
          const origin = pts[0];
          const originAngle = origin.a + Math.PI * 0.5;
          drawBlossom(img['flower-blue'], origin.x, origin.y, tipFlowerH, originAngle, 0.02, true);
          return;
        }

        const grown = pts.filter((p) => p.s <= tip);
        const width = (s: number) => (0.9 + thick * 0.8 * clamp((tip - s) / (L * 0.52))) * (1 - (0.4 * s) / L);

        // Delicate curling tendrils
        nodes.forEach((n, i) => {
          if (i % 3 !== 1) return;
          const t = clamp((tip - n.s - 28) / 165);
          if (!t) return;
          const p = at(n.s);
          let a = p.a - n.side * (1.35 + n.r * 0.35);
          const reach = room(p, a, (34 + n.r * 14) * sizeScale);
          if (reach < 6) return;
          let x = p.x;
          let y = p.y;
          g.beginPath();
          g.moveTo(x, y);
          for (let step = 1; step <= 32 * t; step++) {
            a += n.side * (0.032 + step * 0.0115);
            x += Math.cos(a) * reach * 0.072 * (1 - step / 44);
            y += Math.sin(a) * reach * 0.072 * (1 - step / 44);
            g.lineTo(x, y);
          }
          g.strokeStyle = look.tendril;
          g.lineWidth = Math.max(0.6, 0.85 * sizeScale);
          g.stroke();
        });

        // Subtle secondary twining stem wrapping around the main vine
        const twin = grown
          .filter((p) => p.s <= tip - 38)
          .map((p) => {
            const off = Math.sin(p.s / Math.max(30, 56 * sizeScale)) * thick * 1.65;
            return { x: p.x - Math.sin(p.a) * off, y: p.y + Math.cos(p.a) * off, a: p.a, w: width(p.s) * 0.44 };
          });
        stroke(twin, look.twin);
        stroke(grown.map((p) => ({ ...p, w: width(p.s) })), look.stem);

        // Small scattered berry clusters
        nodes.forEach((n, i) => {
          if (i % 5 !== 3) return;
          const t = pop(clamp((tip - n.s - 38) / 130));
          if (!t) return;
          const p = at(n.s);
          const angle = p.a + n.side * 1.25;
          const reach = room(p, angle, 30 * sizeScale);
          if (reach < 6) return;
          g.fillStyle = look.berry;
          for (let kDot = 0; kDot < 5; kDot++) {
            const bx = p.x + Math.cos(angle) * reach * (0.42 + noise(i + kDot) * 0.52) + (noise(kDot * 3 + i) - 0.5) * 11 * sizeScale;
            const by = p.y + Math.sin(angle) * reach * (0.42 + noise(i + kDot) * 0.52) + (noise(kDot * 5 + i) - 0.5) * 11 * sizeScale;
            g.beginPath();
            g.arc(bx, by, Math.max(0, (1.1 + noise(kDot + i * 2) * 1.4) * sizeScale * t), 0, Math.PI * 2);
            g.fill();
          }
        });

        // Leaves unfurl smoothly as the growing tip passes each node
        nodes.forEach((n, i) => {
          const t = easeOut(clamp((tip - n.s) / 185));
          if (!t) return;
          const p = at(n.s);
          const angle = p.a + n.side * (0.22 + (0.72 + n.r * 0.38) * t);
          const want = 70 * sizeScale * (0.72 + n.r * 0.44) * (1 - (0.2 * n.s) / L);
          const len = room(p, angle, want) * t;
          const leaf = img[`leaf-${(n.kind + 1) as 1 | 2 | 3 | 4}`];
          sprite(leaf, p.x + Math.cos(angle) * 3.5 * sizeScale, p.y + Math.sin(angle) * 3.5 * sizeScale, len, angle, 0, 0.5);
          if (i % 2 === 0) {
            const other = p.a - n.side * (0.28 + 0.58 * t);
            sprite(img[`leaf-${((n.kind + 2) % 4 + 1) as 1 | 2 | 3 | 4}`], p.x, p.y, room(p, other, want * 0.54) * t, other, 0, 0.5);
          }
        });

        // Origin & mid-vine blossoms: gradual bud-to-bloom crossfade
        blossomStops.forEach((f, i) => {
          const p = at(L * f);
          if (i > 0 && tip < p.s) return;
          const t = i === 0 ? clamp(0.18 + stemProgress * 0.85) : clamp((tip - p.s) / 195);
          const maxH = p.y < H - topBand ? Math.min(82 * sizeScale, rightGut * 0.72) : Math.min(72 * sizeScale, topBand * 0.68);
          const targetH = maxH * (i === 0 ? 0.82 : 0.96 - i * 0.04);
          // Point blossom gracefully along the local stem curvature + natural slight nod
          const stemFacing = p.a + Math.PI * 0.5;
          const nod = (i % 2 === 0 ? 0.16 : -0.14) + (noise(i * 4.1) - 0.5) * 0.18;
          const flw = img[i % 2 ? 'flower-blue' : 'flower-terracotta'];
          drawBlossom(flw, p.x, p.y, targetH, stemFacing + nod, t, false);
        });

        // Terminal blossom strictly attached to the live growing tip (and welded to endPt when complete).
        // Follows the subtle leftward bend so petals cradle gracefully inward-left within the footer.
        const atEnd = tip >= L * 0.992;
        const head = atEnd ? at(L) : at(tip);
        const headAngle = head.a + Math.PI * 0.5;
        // Keep bloom progressing smoothly all the way through p = 1.00 as the vine completes its bend
        const terminalBloom = pNorm;
        drawBlossom(img['flower-blue'], head.x, head.y, tipFlowerH, headAngle, terminalBloom, true);
      };

      const paintArt = (p: number) => {
        const t = easeOut(clamp((p - 0.8) / 0.2));
        art.style.opacity = String(imageOpacity * t);
        art.style.transformOrigin = '4.4% 97.1%';
        art.style.transform = `scale(${0.75 + 0.25 * t})`;
      };

      const state = { p: savedProgress };
      let lastDrawnP = -1;
      const render = (force = false) => {
        if (!force && !isPageVisible()) return;
        if (!force && Math.abs(state.p - lastDrawnP) < 0.0012 && state.p !== 0 && state.p !== 1) return;
        savedProgress = state.p;
        lastDrawnP = state.p;
        draw(state.p);
        paintArt(state.p);
      };

      ctx = gsap.context(() => {
        if (!motion.matches) {
          gsap.to(state, {
            p: 1,
            ease: 'none',
            onUpdate: () => render(false),
            scrollTrigger: {
              trigger: footer,
              // Wait until half the footer is clearly in view before starting so the top-left
              // origin and horizontal run are always seen unfolding (especially on 4K screens).
              start: 'top 50%',
              end: 'bottom 100%',
              scrub: 0.75,
              invalidateOnRefresh: true,
            },
          });
        }
      }, footer);

      canvas.style.opacity = String(imageOpacity);
      lastW = W;
      lastH = H;
      render(true);
      updateSurfaceTarget('footer-vine', theme, true, false);
    };

    const schedule = (force = false) => {
      if (!force && lastW > 0) {
        const w = footer.clientWidth;
        const h = footer.clientHeight;
        if (w === lastW && Math.abs(h - lastH) <= 12) return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };

    const onResizeDebounced = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => schedule(false), 150);
    };

    let spritesLoading = false;
    const ensureSprites = () => {
      if (sprites || spritesLoading || !desktopMedia.matches) return;
      spritesLoading = true;
      loadSprites(theme)
        .then((loaded) => {
          spritesLoading = false;
          if (!alive) return;
          sprites = loaded;
          schedule(true);
        })
        .catch((err) => {
          spritesLoading = false;
          console.error(err);
          updateSurfaceTarget('footer-vine', theme, false, true);
          if (alive && art) {
            art.style.opacity = String(imageOpacity);
            art.style.transform = 'scale(1)';
          }
        });
    };

    const onMediaChange = () => {
      if (desktopMedia.matches && !sprites) {
        ensureSprites();
      } else {
        schedule(true);
      }
    };

    const observer = new ResizeObserver(onResizeDebounced);
    observer.observe(footer);
    observer.observe(art);
    art.addEventListener('load', onMediaChange);
    motion.addEventListener('change', onMediaChange);
    desktopMedia.addEventListener('change', onMediaChange);
    const unsubVis = subscribeVisibility((vis) => {
      if (vis) schedule(false);
    });
    ensureSprites();

    return () => {
      alive = false;
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(frame);
      observer.disconnect();
      unsubVis();
      art.removeEventListener('load', onMediaChange);
      motion.removeEventListener('change', onMediaChange);
      desktopMedia.removeEventListener('change', onMediaChange);
      ctx?.revert();
      g.clearRect(0, 0, canvas.width, canvas.height);
      unregisterSurfaceTarget('footer-vine');
    };
  }, [footerRef, imageRef, imageOpacity, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ transform: 'scale(-1, -1)' }}
      className="hidden lg:block md:landscape:block absolute inset-0 w-full h-full pointer-events-none select-none z-[1]"
    />
  );
}
