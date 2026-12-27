import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useTheme } from '../src/hooks/useTheme';
import { waitForInitialReadiness } from '../src/utils/themeReadiness';

interface PageIntroProps {
  onComplete?: () => void;
  onIntroComplete?: () => void;
}

// Logo Path Definitions
const S_PATH_D = "M147.087341,98.699692 C164.451385,97.296051 180.613892,101.574631 196.841660,105.085030 C202.887848,106.392960 208.617172,105.353210 214.546707,103.742058 C215.945999,108.452110 215.617004,112.834450 215.731796,117.070808 C216.056488,129.051727 216.296066,141.051315 215.348541,153.027313 C215.219574,154.657333 215.531570,156.662292 213.189072,156.867050 C210.933502,157.064194 210.655945,154.999771 210.171478,153.499405 C207.917038,146.517380 205.339722,139.681274 201.923904,133.166016 C192.865173,115.887558 178.255905,106.821762 159.176559,105.254295 C146.600174,104.221077 134.143066,105.305801 123.427620,113.293945 C111.398834,122.261169 107.796097,137.607330 114.171822,151.229446 C117.984558,159.375580 124.205376,165.254196 131.098511,170.575119 C143.781799,180.365524 157.977844,187.860565 171.219025,196.804916 C185.976715,206.773682 201.198807,216.231308 213.223053,229.631836 C227.129913,245.130447 233.472305,263.191040 229.141922,283.972015 C225.517685,301.364197 214.038193,312.464905 198.243271,319.417053 C173.036728,330.511810 147.375534,329.348633 121.568642,321.786102 C114.221489,319.633087 106.953682,317.209625 99.609383,315.046295 C93.171547,313.149963 86.786049,313.805298 80.769585,316.148102 C78.775070,314.648773 78.828278,312.714417 78.762558,310.934509 C78.007217,290.476440 77.304611,270.016418 76.594620,249.556717 C76.571548,248.891953 76.565720,248.218292 76.644981,247.559998 C76.816864,246.132431 76.502411,244.327621 78.576416,244.032410 C80.888229,243.703308 81.258530,245.594009 81.702286,247.170944 C83.366173,253.083801 84.579445,259.153931 86.657097,264.914246 C93.307251,283.351837 103.338432,299.546661 120.477463,309.972900 C137.361526,320.244019 155.721313,323.621033 175.138657,318.746582 C199.371964,312.663177 207.245956,289.852783 198.471527,269.361908 C192.873856,256.289642 182.235092,247.632843 171.266510,239.369308 C157.947876,229.335327 143.098953,221.592926 129.657104,211.750549 C118.377602,203.491470 106.992378,195.352188 98.357819,184.045425 C79.597351,159.478943 83.676407,120.088089 118.644119,105.271782 C127.642998,101.458839 136.823792,98.947861 147.087341,98.699692 z";

const P_PATH_1_D = "M183.581604,166.474762 C181.139435,166.239273 179.142609,166.120438 177.157211,165.899094 C176.121063,165.783569 175.172653,165.317841 175.065079,164.130341 C174.931335,162.654327 175.953568,162.067459 177.203369,161.884216 C178.187073,161.739990 179.197052,161.702271 180.192978,161.724533 C208.189087,162.350311 236.157516,160.648453 264.145782,160.730164 C276.187225,160.765305 288.112885,161.931427 299.301422,166.772247 C319.073456,175.326797 327.637909,191.585342 329.275269,212.071518 C330.518280,227.623398 327.415436,242.286957 317.772369,254.970474 C306.377625,269.957977 290.279053,275.954620 272.291290,277.933289 C261.852783,279.081543 251.375183,279.706360 240.905350,278.115448 C239.426895,277.890778 237.918381,277.722321 236.500031,277.282135 C234.972198,276.808014 233.849731,275.707550 234.003693,273.971619 C234.184830,271.929199 235.858810,271.844574 237.377213,271.885468 C240.038406,271.957092 242.709976,272.034790 245.352737,272.329376 C254.484070,273.347229 263.332184,272.123779 271.780243,268.658783 C285.491516,263.035126 291.153961,251.440277 293.350800,237.834747 C295.729095,223.105591 295.879669,208.319717 291.520905,193.846878 C286.652283,177.681259 274.935516,168.872299 258.039459,167.932373 C252.045258,167.598923 246.067307,167.454117 240.069855,167.426270 C236.424606,167.409348 235.251022,168.759018 235.271927,172.472961 C235.419098,198.635208 235.357986,224.798721 235.324722,250.961761 C235.322098,253.021805 235.754868,255.204025 234.678879,257.056824 C232.592484,257.191040 232.556335,255.704575 232.338608,254.716202 C229.042542,239.754013 220.379715,228.115829 209.326447,218.105499 C205.178711,214.349136 203.192581,210.352875 203.533844,204.643539 C203.990387,197.005234 203.697418,189.318634 203.633804,181.653549 C203.541779,170.567108 200.317276,167.269669 189.506607,166.960617 C187.679184,166.908401 185.856537,166.690308 183.581604,166.474762 z";

const P_PATH_2_D = "M236.720215,344.004120 C239.453583,350.323090 244.382339,352.423065 250.468842,352.744659 C255.121399,352.990509 259.765808,353.389099 264.414581,353.708771 C266.424652,353.846985 268.401184,354.033905 269.770813,356.372711 C268.206482,359.443451 265.210815,359.055634 262.533478,359.060944 C238.549652,359.108307 214.565689,359.099823 190.581772,359.092896 C186.751801,359.091766 182.916473,359.122498 179.094299,358.928253 C177.332855,358.838745 174.981628,358.695557 175.036987,356.222443 C175.093338,353.704102 177.434296,353.855682 179.217117,353.779510 C182.210907,353.651581 185.218643,353.796051 188.207306,353.611694 C198.666275,352.966644 204.899780,347.618622 204.367203,337.312805 C203.833298,326.981354 206.389496,320.174927 216.004486,314.956177 C224.711227,310.230408 229.219177,301.189362 232.116531,291.663177 C232.572861,290.162750 232.182281,288.229523 234.101715,287.036163 C236.026581,288.209686 235.292877,290.195709 235.301682,291.795319 C235.370407,304.286804 235.392502,316.779114 235.323761,329.270569 C235.297119,334.110352 235.358337,338.917877 236.720215,344.004120 z";

const PageIntro: React.FC<PageIntroProps> = ({ onComplete, onIntroComplete }) => {
  const { isDark } = useTheme();
  const inkColor = isDark ? '#E9E0D4' : '#1B1C19';
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const sStrokeRef = useRef<SVGPathElement>(null);
  const pGroupRef = useRef<SVGGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [sFillOpacity, setSFillOpacity] = useState<number>(0);
  const [dismissed, setDismissed] = useState<boolean>(false);
  const hasNotifiedRef = useRef<boolean>(false);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const eraseRafRef = useRef<number>(0);

  const dismissNow = () => {
    tlRef.current?.kill();
    cancelAnimationFrame(eraseRafRef.current);
    if (!hasNotifiedRef.current) {
      hasNotifiedRef.current = true;
      onComplete?.();
      onIntroComplete?.();
    }
    setDismissed(true);
  };

  useEffect(() => {
    const notifyComplete = () => {
      if (hasNotifiedRef.current) return;
      hasNotifiedRef.current = true;
      if (onComplete) onComplete();
      if (onIntroComplete) onIntroComplete();
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      notifyComplete();
      setDismissed(true);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismissNow();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Start critical initial resource readiness check in parallel with intro choreography
    let isCancelled = false;
    const readinessPromise = waitForInitialReadiness(2500);
    let resourcesReady = false;
    readinessPromise.then(() => {
      resourcesReady = true;
    });

    const sPath = sStrokeRef.current;
    if (!sPath) return () => window.removeEventListener('keydown', onKeyDown);

    // Measure exact SVG stroke path length for pristine stroke-dash drawing
    const pathLength = sPath.getTotalLength();
    sPath.style.strokeDasharray = `${pathLength}`;
    sPath.style.strokeDashoffset = `${pathLength}`;

    // Step 1 & 2 Timeline
    const tl = gsap.timeline();
    tlRef.current = tl;

    // Step 2: Animate drawing ONLY the S outline
    // Duration: 1.3s, Ease: power2.inOut for ultra-smooth stroke drawing rhythm
    tl.to(sPath, {
      strokeDashoffset: 0,
      duration: 1.3,
      ease: 'power2.inOut'
    });

    // Step 2b: Smoothly fade in the solid S color fill (slower and softer)
    const fillState = { opacity: 0 };
    tl.to(fillState, {
      opacity: 1,
      duration: 0.7,
      ease: 'power2.out',
      onUpdate: () => {
        setSFillOpacity(fillState.opacity);
      }
    }, '-=0.25'); // Start filling slightly before stroke completely lands for seamless flow

    // Step 3: Animate the P slide-in (slower, ultra-smooth ease)
    // Slide 12px right to left (x: 12 -> 0), opacity 0 -> 1 over 0.85s, ease: power2.out
    if (pGroupRef.current) {
      tl.to(
        pGroupRef.current,
        {
          opacity: 1,
          x: 0,
          duration: 0.85,
          ease: 'power2.out'
        },
        '+=0.1'
      );
    }

    // Hold the complete logo for about 400ms
    tl.to({}, { duration: 0.4 });

    // Step 4: Canvas Organic Erasure Phase
    tl.add(() => {
      startCanvasErasure();
    });

    // Helper to run Step 4 Organic Canvas Erasure
    function startCanvasErasure() {
      const canvas = canvasRef.current;
      if (!canvas) {
        fadeAndFinish();
        return;
      }

      const width = 400;
      const height = 432;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        fadeAndFinish();
        return;
      }

      // Draw initial complete theme-matched logo onto canvas
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = document.documentElement.dataset.theme === 'dark' ? '#E9E0D4' : '#1B1C19';

      const pathS = new Path2D(S_PATH_D);
      const pathP1 = new Path2D(P_PATH_1_D);
      const pathP2 = new Path2D(P_PATH_2_D);

      ctx.fill(pathS);
      ctx.fill(pathP1);
      ctx.fill(pathP2);

      // Overlap transition: Smoothly fade out the underlying SVG over 0.3s
      if (svgRef.current) {
        gsap.to(svgRef.current, {
          opacity: 0,
          duration: 0.3,
          ease: 'power1.out'
        });
      }

      // Prepare feathered radial brush for organic wet ink sponge erasing
      const radius = 65;
      const brushCanvas = document.createElement('canvas');
      brushCanvas.width = radius * 2;
      brushCanvas.height = radius * 2;
      const bCtx = brushCanvas.getContext('2d')!;

      const grad = bCtx.createRadialGradient(radius, radius, 0, radius, radius, radius);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(0.3, 'rgba(0,0,0,0.92)');
      grad.addColorStop(0.65, 'rgba(0,0,0,0.45)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.arc(radius, radius, radius, 0, Math.PI * 2);
      bCtx.fill();

      // Configure multi-line diagonal sweep paths (top-left to bottom-right)
      const numChannels = 14;
      const startDist = -140;
      const endDist = Math.hypot(width + 140, height + 140);

      // Pre-calculate parallel channel offsets perpendicularly along diagonal
      const channelOffsets = Array.from({ length: numChannels }, (_, i) => {
        const span = 520;
        return (i - (numChannels - 1) / 2) * (span / numChannels);
      });

      // Track last positions for continuous interpolated stamping
      const lastPositions: { x: number; y: number }[] = channelOffsets.map(() => ({ x: 0, y: 0 }));
      let isFirstFrame = true;

      // Slower 1300ms organic sponge erasure sweep
      const durationMs = 1300;
      const startTime = performance.now();

      function animateErase(now: number) {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);

        // Smooth cosine ease-in-out progress for fluid motion
        const easedProgress = 0.5 - 0.5 * Math.cos(progress * Math.PI);

        // Switch canvas context to destination-out to erase logo pixels
        ctx!.globalCompositeOperation = 'destination-out';

        const currentDist = startDist + (endDist - startDist) * easedProgress;

        // Angle ~ 45 deg diagonal direction
        const angle = Math.PI / 4;
        const dirX = Math.cos(angle);
        const dirY = Math.sin(angle);
        const perpX = -Math.sin(angle);
        const perpY = Math.cos(angle);

        channelOffsets.forEach((offset, idx) => {
          const centerX = dirX * currentDist + perpX * offset;
          const centerY = dirY * currentDist + perpY * offset;

          if (isFirstFrame) {
            lastPositions[idx] = { x: centerX, y: centerY };
          }

          const lastX = lastPositions[idx].x;
          const lastY = lastPositions[idx].y;

          const dx = centerX - lastX;
          const dy = centerY - lastY;
          const dist = Math.hypot(dx, dy);

          // Interpolate and stamp every 2px to guarantee ultra-smooth feathered trail
          const stepSize = 2;
          const steps = Math.max(1, Math.ceil(dist / stepSize));

          for (let step = 0; step <= steps; step++) {
            const t = step / steps;
            const px = lastX + dx * t;
            const py = lastY + dy * t;

            // Subtle organic hand-made sponge jitter
            const jitterX = (Math.random() - 0.5) * 3;
            const jitterY = (Math.random() - 0.5) * 3;

            ctx!.drawImage(brushCanvas, px + jitterX - radius, py + jitterY - radius);
          }

          lastPositions[idx] = { x: centerX, y: centerY };
        });

        isFirstFrame = false;

        // Trigger Hero animation 0.5s before PageIntro finishes
        if (elapsed >= durationMs - 500) {
          notifyComplete();
          if (containerRef.current) {
            containerRef.current.style.pointerEvents = 'none';
          }
        }

        if (progress < 1) {
          eraseRafRef.current = requestAnimationFrame(animateErase);
        } else {
          // Final sweep pass to ensure 100% clean erase
          ctx!.clearRect(0, 0, width, height);
          fadeAndFinish();
        }
      }

      eraseRafRef.current = requestAnimationFrame(animateErase);
    }

    async function fadeAndFinish() {
      // Two-gate reveal: choreography complete AND critical initial resources ready (bounded)
      if (!resourcesReady) {
        await readinessPromise;
      }
      if (isCancelled) return;
      notifyComplete();
      if (containerRef.current) {
        gsap.to(containerRef.current, {
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          onComplete: () => {
            if (containerRef.current) {
              containerRef.current.style.display = 'none';
            }
          }
        });
      }
    }

    return () => {
      isCancelled = true;
      window.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(eraseRafRef.current);
      tl.kill();
    };
  }, [onComplete, onIntroComplete]);

  if (dismissed) return null;

  return (
    <div
      ref={containerRef}
      id="page-intro-container"
      onClick={dismissNow}
      aria-label="Skip intro"
      title="Click or press Esc to skip intro"
      className="fixed inset-0 z-[9999] bg-[var(--bg)] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer"
    >
      {/* Cotton paper grain overlay matching the portfolio canvas */}
      <div
        className="absolute inset-0 pointer-events-none select-none paper-grain"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-center w-[320px] h-[345px] sm:w-[360px] sm:h-[388px] md:w-[380px] md:h-[410px]">
        {/* SVG Logo - Isolated and animatable */}
        <svg
          ref={svgRef}
          viewBox="0 0 400 432"
          className="w-full h-full"
          style={{ color: inkColor }}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* S Stroke Path */}
          <path
            id="sStroke"
            ref={sStrokeRef}
            d={S_PATH_D}
            fill={inkColor}
            fillOpacity={sFillOpacity}
            stroke={inkColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* P Fill Path (Grouped P loop + accent tail) */}
          <g
            id="pFill"
            ref={pGroupRef}
            style={{ opacity: 0, transform: 'translateX(12px)' }}
          >
            <path d={P_PATH_1_D} fill={inkColor} />
            <path d={P_PATH_2_D} fill={inkColor} />
          </g>
        </svg>

        {/* HTML5 Canvas for Organic Sponge Erasure */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      </div>

      {/* Subtle editorial skip hint */}
      <span className="absolute bottom-8 z-10 font-label text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)] pointer-events-none">
        Click or Esc to skip
      </span>
    </div>
  );
};

export default PageIntro;
