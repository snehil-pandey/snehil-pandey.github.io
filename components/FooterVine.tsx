import { useEffect, useRef, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DESKTOP_MQ } from '../src/constants/breakpoints';
import { isPageVisible, subscribeVisibility } from '../src/utils/visibility';

gsap.registerPlugin(ScrollTrigger);

const THEMES = {
  light: {
    dir: '/assets/vine/',
    ext: '.png',
    tendril: 'rgba(233, 220, 196, 0.7)',
    twin: 'rgba(168, 164, 155, 0.7)',
    stem: '#d6c9af',
    berry: '#e3a982',
  },
  dark: {
    dir: '/assets/dark/vine/',
    ext: '.webp',
    tendril: 'rgba(160, 167, 138, 0.72)',
    twin: 'rgba(169, 138, 203, 0.65)',
    stem: '#849477',
    berry: '#D69BAA',
  },
};
const NAMES = ['leaf-1', 'leaf-2', 'leaf-3', 'leaf-4', 'flower-terracotta', 'flower-blue', 'bud', 'lotus'] as const;
type Sprites = Record<(typeof NAMES)[number], HTMLImageElement>;
type Pt = { x: number; y: number; a: number; s: number };

type Props = {
  footerRef: RefObject<HTMLElement | null>;
  imageRef: RefObject<HTMLImageElement | null>;
  imageOpacity?: number;
  theme?: keyof typeof THEMES;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const pop = (t: number) => (t <= 0 ? 0 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const noise = (n: number) => Math.abs(Math.sin(n * 91.7) * 43758.5453) % 1;

/** Turns a chain of cubic curves into evenly described points. */
function sample(start: number[], curves: number[][]): Pt[] {
  const out: Pt[] = [];
  let [x0, y0] = start;
  let s = 0;
  for (const [x1, y1, x2, y2, x3, y3] of curves) {
    for (let i = out.length ? 1 : 0; i <= 90; i++) {
      const t = i / 90;
      const m = 1 - t;
      const x = m ** 3 * x0 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t ** 3 * x3;
      const y = m ** 3 * y0 + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t ** 3 * y3;
      const prev = out[out.length - 1];
      if (prev) s += Math.hypot(x - prev.x, y - prev.y);
      out.push({ x, y, s, a: prev ? Math.atan2(y - prev.y, x - prev.x) : 0 });
    }
    [x0, y0] = [x3, y3];
  }
  out[0].a = out[1].a;
  return out;
}

const spriteCache = new Map<keyof typeof THEMES, Promise<Sprites>>();

function loadSprites(theme: keyof typeof THEMES): Promise<Sprites> {
  const cached = spriteCache.get(theme);
  if (cached) return cached;
  const { dir, ext } = THEMES[theme];
  const promise = Promise.all(
    NAMES.map(
      (n) =>
        new Promise<[string, HTMLImageElement]>((resolve, reject) => {
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => resolve([n, img]);
          img.onerror = () => reject(new Error(`Missing ${dir}${n}${ext}`));
          img.src = `${dir}${n}${ext}`;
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

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Match Navbar hamburger breakpoint: show vine only where desktop/landscape nav is active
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
        return;
      }
      if (!sprites || !art.naturalWidth) return;
      const img = sprites;

      const W = footer.clientWidth;
      const H = footer.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = W * dpr;
      canvas.height = H * dpr;

      const style = getComputedStyle(footer);
      const gut = parseFloat(style.paddingRight);
      const band = parseFloat(style.paddingBottom);
      const small = W < 768;
      const gx = (k: number) => W - gut * k;

      // Exact path & corner/direction from b028782: with scale(-1, -1) it starts top-left, sweeps across the top, and descends down the right gutter
      const lg = parseFloat(style.paddingLeft);
      const lx = (k: number) => lg * k;
      const pts = sample(
        [gx(0.25), H - 10],
        [
          [gx(0.8), H - band * 0.42, W * 0.72, H - band * 0.14, W * 0.5, H - band * 0.34],
          [W * 0.28, H - band * 0.54, lx(1.1), H - band * 0.16, lx(0.55), H - band * 0.9],
          [lx(0.22), H * 0.64, lx(0.9), H * 0.38, lx(0.45), H * 0.08],
        ],
      );
      const L = pts[pts.length - 1].s;
      // Binary search lookup by arc length instead of O(n) scan per leaf/berry per frame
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

      const thick = small ? 3.8 : 6.2;
      const gap = small ? 30 : 46;
      const nodes = Array.from({ length: Math.floor((L - 60) / gap) }, (_, i) => ({
        s: 40 + i * gap + noise(i) * gap * 0.35,
        side: i % 2 ? 1 : -1,
        kind: i % 4,
        r: noise(i + 7),
      }));

      /** Longest a leaf or flower may be at this spot without covering text. */
      const room = (p: Pt, angle: number, want: number) => {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        let max = want;
        if (p.y < H - band) {
          if (p.x < W * 0.5) {
            if (cos < -0.05) max = Math.min(max, (p.x + 8) / -cos);
            if (cos > 0.05) max = Math.min(max, (lg - p.x + 4) / cos);
          } else {
            if (cos < -0.05) max = Math.min(max, (p.x - (W - gut) + 4) / -cos);
            if (cos > 0.05) max = Math.min(max, (W - p.x + 8) / cos);
          }
        } else if (sin < -0.05) {
          max = Math.min(max, (p.y - (H - band) + 24) / -sin);
        }
        if (sin > 0.05) max = Math.min(max, (H - p.y - 3) / sin);
        return Math.max(0, max);
      };

      const sprite = (im: HTMLImageElement, x: number, y: number, len: number, angle: number, ax: number, ay: number) => {
        if (len < 1) return;
        const h = (len * im.naturalHeight) / im.naturalWidth;
        g.save();
        g.translate(x, y);
        g.rotate(angle);
        g.drawImage(im, -len * ax, -h * ay, len, h);
        g.restore();
      };

      /** A fine ink line that narrows towards the growing tip. */
      const stroke = (line: { x: number; y: number; w: number }[], color: string) => {
        g.strokeStyle = color;
        g.lineCap = 'round';
        for (let i = 4; i < line.length + 3; i += 4) {
          const from = line[i - 4];
          const to = line[Math.min(i, line.length - 1)];
          g.lineWidth = to.w;
          g.beginPath();
          line.slice(i - 4, i + 1).forEach((p) => g.lineTo(p.x, p.y));
          if (from !== to) g.stroke();
        }
      };

      const draw = (progress: number) => {
        // Stem finishes growing at progress = 0.88 so the tip flower can finish blooming cleanly with zero branch growing afterward
        const stemProgress = clamp(progress / 0.88);
        const tip = stemProgress * L;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        if (tip <= 1) return;

        const grown = pts.filter((p) => p.s <= tip);
        // Thick sturdy wood at the base, tapering gracefully to a fine growing tip
        const width = (s: number) => (0.9 + thick * 0.85 * clamp((tip - s) / (L * 0.55))) * (1 - (0.45 * s) / L);

        // Tendrils
        nodes.forEach((n, i) => {
          if (i % 3 !== 1) return;
          const t = clamp((tip - n.s - 30) / 160);
          if (!t) return;
          const p = at(n.s);
          let a = p.a - n.side * 1.5;
          const reach = room(p, a, small ? 14 : 40);
          let x = p.x;
          let y = p.y;
          g.beginPath();
          g.moveTo(x, y);
          for (let k = 1; k <= 34 * t; k++) {
            a += n.side * (0.03 + k * 0.011);
            x += Math.cos(a) * reach * 0.075 * (1 - k / 45);
            y += Math.sin(a) * reach * 0.075 * (1 - k / 45);
            g.lineTo(x, y);
          }
          g.strokeStyle = look.tendril;
          g.lineWidth = 0.8;
          g.stroke();
        });

        // Two stems twisting round each other
        const twin = grown
          .filter((p) => p.s <= tip - 50)
          .map((p) => {
            const off = Math.sin(p.s / 55) * thick * 2.4;
            return { x: p.x - Math.sin(p.a) * off, y: p.y + Math.cos(p.a) * off, a: p.a, w: width(p.s) * 0.45 };
          });
        stroke(twin, look.twin);
        stroke(grown.map((p) => ({ ...p, w: width(p.s) })), look.stem);

        // Small clusters of peach berries, as in the footer painting
        nodes.forEach((n, i) => {
          if (i % 5 !== 3) return;
          const t = pop(clamp((tip - n.s - 40) / 120));
          if (!t) return;
          const p = at(n.s);
          const angle = p.a + n.side * 1.3;
          const reach = room(p, angle, small ? 12 : 34);
          g.fillStyle = look.berry;
          for (let k = 0; k < 6; k++) {
            const x = p.x + Math.cos(angle) * reach * (0.45 + noise(i + k) * 0.55) + (noise(k * 3 + i) - 0.5) * 12;
            const y = p.y + Math.sin(angle) * reach * (0.45 + noise(i + k) * 0.55) + (noise(k * 5 + i) - 0.5) * 12;
            g.beginPath();
            g.arc(x, y, Math.max(0, (1.1 + noise(k + i * 2) * 1.5) * t), 0, Math.PI * 2);
            g.fill();
          }
        });

        // Leaves unfurl as the tip passes each node
        nodes.forEach((n, i) => {
          const t = easeOut(clamp((tip - n.s) / 190));
          if (!t) return;
          const p = at(n.s);
          const angle = p.a + n.side * (0.2 + (0.75 + n.r * 0.4) * t);
          const want = (small ? 30 : 78) * (0.72 + n.r * 0.45) * (1 - (0.25 * n.s) / L);
          const len = room(p, angle, want) * t;
          const leaf = img[`leaf-${(n.kind + 1) as 1 | 2 | 3 | 4}`];
          sprite(leaf, p.x + Math.cos(angle) * 4, p.y + Math.sin(angle) * 4, len, angle, 0, 0.5);
          // A small companion leaf on the other side
          if (i % 2 === 0) {
            const other = p.a - n.side * (0.3 + 0.6 * t);
            sprite(img[`leaf-${((n.kind + 2) % 4 + 1) as 1 | 2 | 3 | 4}`], p.x, p.y, room(p, other, want * 0.55) * t, other, 0, 0.5);
          }
        });

        // The lotus opens in the clear space below the text
        const seat = pts.reduce((a, p) => (Math.abs(p.x - W * 0.74) + (p.y < H - band ? W : 0) < Math.abs(a.x - W * 0.74) + (a.y < H - band ? W : 0) ? p : a));
        const lotusW = Math.max(0, Math.min(small ? 110 : 230, (seat.y - (H - band) - 6) / 0.46));
        sprite(img.lotus, seat.x, seat.y + 4, lotusW * pop(clamp((tip - seat.s) / (L * 0.12))), 0, 0.5, 0.96);

        // Blossoms: bud first, then open — strictly after the stem reaches each position; tip flower blooms once the stem finishes
        const tipFrac = 0.945;
        const tipAnchor = at(L * tipFrac);
        [0.015, 0.2, 0.42, 0.7, 0.86, tipFrac].forEach((f, i) => {
          const p = at(L * f);
          const isTip = i === 5;
          if (tip < p.s) return;
          // For tip flower, start blooming the exact moment the stem arrives (tip >= tipAnchor.s) and reach 100% at progress = 1.0
          const tipStart = 0.88 * tipFrac;
          const t = isTip
            ? easeOut(clamp((progress - tipStart) / (1 - tipStart)))
            : clamp((tip - p.s) / (i === 0 ? 110 : 180));
          const big = i === 0 ? 1.25 : i === 1 ? 1.22 : isTip ? 1.3 : 1.07 - i * 0.04;
          const inGutter = p.y < H - band;
          const size = Math.min(small ? 60 : 170, inGutter ? gut * 1.45 : band * 0.85) * big;
          const x = p.x;
          const y = p.y;
          if (t < 0.45) sprite(img.bud, x, y, size * 0.44 * clamp(t * 6), 0, 0.5, 0.95);
          const open = pop(clamp((t - (isTip ? 0.2 : 0.3)) / (isTip ? 0.8 : 0.7)));
          sprite(img[i % 2 ? 'flower-blue' : 'flower-terracotta'], x, y, size * open, (i % 3 - 1) * 0.22, 0.5, 0.96);
        });

        // A closed bud rides the growing tip until it reaches the tip blossom anchor
        const head = at(tip);
        if (tip < tipAnchor.s) sprite(img.bud, head.x, head.y, small ? 8 : 15, head.a + 1.57, 0.5, 0.92);
      };

      const paintArt = (p: number) => {
        const t = easeOut(clamp((p - 0.8) / 0.2));
        art.style.opacity = String(imageOpacity * t);
        art.style.transformOrigin = '4.4% 97.1%';
        art.style.transform = `scale(${0.75 + 0.25 * t})`;
      };

      const state = { p: savedProgress };
      let lastDrawnTip = -1;
      const render = (force = false) => {
        if (!force && !isPageVisible()) return;
        const tip = clamp(state.p / 0.88) * L;
        if (!force && Math.abs(tip - lastDrawnTip) < 0.5 && state.p < 0.88) return;
        savedProgress = state.p;
        lastDrawnTip = tip;
        draw(state.p);
        paintArt(state.p);
      };

      ctx = gsap.context(() => {
        if (!motion.matches) {
          gsap.to(state, {
            p: 1,
            ease: 'none',
            onUpdate: () => render(false),
            scrollTrigger: { trigger: footer, start: 'top 75%', end: 'bottom 98%', scrub: 0.6 },
          });
        }
      }, footer);
      canvas.style.opacity = String(imageOpacity);
      lastW = W;
      lastH = H;
      render(true);
    };

    const schedule = (force = false) => {
      if (!force && lastW > 0) {
        const w = footer.clientWidth;
        const h = footer.clientHeight;
        if (w === lastW && Math.abs(h - lastH) <= 48) return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };
    const onResizeDebounced = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => schedule(false), 150);
    };
    const onMediaChange = () => schedule(true);
    const observer = new ResizeObserver(onResizeDebounced);
    observer.observe(footer);
    observer.observe(art);
    art.addEventListener('load', onMediaChange);
    motion.addEventListener('change', onMediaChange);
    desktopMedia.addEventListener('change', onMediaChange);
    const unsubVis = subscribeVisibility((vis) => {
      if (vis) schedule(false);
    });
    loadSprites(theme)
      .then((loaded) => {
        if (!alive) return;
        sprites = loaded;
        schedule(true);
      })
      .catch((err) => {
        console.error(err);
        // Leave static botanical artwork visible if sprite loading fails
        if (alive && art) {
          art.style.opacity = String(imageOpacity);
          art.style.transform = 'scale(1)';
        }
      });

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
