import { useEffect, useRef, useState, useCallback, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Timer,
  Banknote,
  Armchair,
  ArrowUpRight,
} from 'lucide-react';
import type { BusSpec } from '../data/buses';
import { t, type Language } from '../data/translations';
import type { ProcessedBusAsset } from '../utils/busImageProcessor';
import { formatLkr } from '../utils/bookingLogic';
import {
  AUTOPLAY_HOLD_MS,
  buildHeroGradient,
  CAROUSEL_DURATION_MS,
  computeSlideTransform,
  cubicBezier,
  interpolateColorAtPos,
  inverseCubicBezier,
  modIndex,
} from '../utils/carouselMath';

interface HeroCarouselProps {
  buses: BusSpec[];
  assets: Record<string, ProcessedBusAsset>;
  lang: Language;
  paused: boolean;
  onSelectBus: (bus: BusSpec) => void;
}

export function HeroCarousel({
  buses,
  assets,
  lang,
  paused,
  onSelectBus,
}: HeroCarouselProps) {
  const count = buses.length;
  const palette = buses.map((b) => b.pageColor);

  const [pos, setPos] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const posRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const animRef = useRef<{
    from: number;
    to: number;
    startTime: number;
    running: boolean;
  } | null>(null);
  const queuedStepRef = useRef<number | null>(null);
  const autoplayRef = useRef<number | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPos: number;
    active: boolean;
    interruptedTo: number | null;
    trail: Array<{ x: number; t: number }>;
  } | null>(null);

  const reducedMotionRef = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const clearAutoplay = useCallback(() => {
    if (autoplayRef.current !== null) {
      window.clearTimeout(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const applyPos = useCallback(
    (nextPos: number) => {
      posRef.current = nextPos;
      setPos(nextPos);
      const nearest = modIndex(Math.round(nextPos), count);
      setActiveIndex(nearest);
    },
    [count]
  );

  const scheduleAutoplay = useCallback(
    (delay = AUTOPLAY_HOLD_MS) => {
      clearAutoplay();
      if (reducedMotionRef.current || pausedRef.current || dragRef.current?.active) {
        return;
      }
      autoplayRef.current = window.setTimeout(() => {
        if (pausedRef.current || dragRef.current?.active || animRef.current?.running) return;
        const from = Math.round(posRef.current);
        startTransitionRef.current(from, from + 1, undefined, false);
      }, delay);
    },
    [clearAutoplay]
  );

  const startTransitionRef = useRef<
    (from: number, to: number, startTimeOverride?: number, userInitiated?: boolean) => void
  >(() => {});

  startTransitionRef.current = (
    from: number,
    to: number,
    startTimeOverride?: number,
    userInitiated = false
  ) => {
    clearAutoplay();
    stopRaf();

    if (userInitiated) {
      const targetBus = buses[modIndex(to, count)];
      setAnnouncement(`${targetBus.name[lang]} — ${targetBus.route[lang]}`);
    }

    if (reducedMotionRef.current) {
      animRef.current = null;
      applyPos(to);
      scheduleAutoplay();
      return;
    }

    const startTime = startTimeOverride ?? performance.now();
    animRef.current = { from, to, startTime, running: true };

    const tick = (now: number) => {
      const state = animRef.current;
      if (!state || !state.running) return;

      const x = Math.max(0, Math.min(1, (now - state.startTime) / CAROUSEL_DURATION_MS));
      const eased = cubicBezier(x);
      const next = state.from + (state.to - state.from) * eased;
      applyPos(next);

      if (x >= 1) {
        animRef.current = null;
        applyPos(state.to);
        if (queuedStepRef.current !== null) {
          const step = queuedStepRef.current;
          queuedStepRef.current = null;
          startTransitionRef.current(state.to, state.to + step, undefined, true);
          return;
        }
        scheduleAutoplay();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const stepBy = useCallback(
    (delta: number) => {
      if (dragRef.current?.active) return;
      if (animRef.current?.running) {
        queuedStepRef.current = delta;
        return;
      }
      const from = Math.round(posRef.current);
      startTransitionRef.current(from, from + delta, undefined, true);
    },
    []
  );

  useEffect(() => {
    if (paused) {
      clearAutoplay();
    } else if (!animRef.current?.running) {
      scheduleAutoplay(AUTOPLAY_HOLD_MS);
    }
  }, [paused, clearAutoplay, scheduleAutoplay]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) clearAutoplay();
      else if (!pausedRef.current && !animRef.current?.running) scheduleAutoplay();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      clearAutoplay();
      stopRaf();
    };
  }, [clearAutoplay, stopRaf, scheduleAutoplay]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    clearAutoplay();
    let interruptedTo: number | null = null;
    if (animRef.current?.running) {
      interruptedTo = animRef.current.to;
      animRef.current = null;
      stopRaf();
    }
    queuedStepRef.current = null;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPos: posRef.current,
      active: false,
      interruptedTo,
      trail: [{ x: e.clientX, t: performance.now() }],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.active) {
      if (Math.hypot(dx, dy) > 6 && Math.abs(dx) > Math.abs(dy)) {
        d.active = true;
      } else {
        return;
      }
    }
    const stepPx = Math.max(240, (heroRef.current?.clientWidth ?? 1200) * 0.56);
    const nextPos = d.startPos - dx / stepPx;
    applyPos(nextPos);
    const now = performance.now();
    d.trail.push({ x: e.clientX, t: now });
    while (d.trail.length > 2 && now - d.trail[0].t > 90) {
      d.trail.shift();
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>, cancelled = false) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;

    if (!d.active) {
      // It was a clean tap on the stage — if center bus wasn't moving, open it!
      if (d.interruptedTo !== null) {
        startTransitionRef.current(posRef.current, d.interruptedTo, undefined, true);
      } else {
        onSelectBus(buses[modIndex(Math.round(posRef.current), count)]);
      }
      return;
    }

    const now = performance.now();
    const recent = d.trail;
    let speed = 0;
    if (recent.length >= 2 && now - recent[recent.length - 1].t < 90) {
      const first = recent[0];
      const last = recent[recent.length - 1];
      const dt = Math.max(1, last.t - first.t);
      speed = (last.x - first.x) / dt; // px/ms
    }

    let target = Math.round(posRef.current);
    if (!cancelled && Math.abs(speed) > 0.45) {
      target = speed < 0 ? Math.ceil(posRef.current) : Math.floor(posRef.current);
    }

    const diff = target - posRef.current;
    if (Math.abs(diff) < 0.004) {
      applyPos(target);
      scheduleAutoplay();
      return;
    }

    if (reducedMotionRef.current) {
      applyPos(target);
      scheduleAutoplay();
      return;
    }

    const remaining = Math.min(1, Math.abs(diff));
    const dir = Math.sign(diff);
    const virtualFrom = target - dir;
    const progressDone = 1 - remaining;
    const elapsedVirtual = inverseCubicBezier(progressDone) * CAROUSEL_DURATION_MS;
    startTransitionRef.current(virtualFrom, target, now - elapsedVirtual, true);
  };

  // Compute dynamic 12-stop gradient matching HalvenMotos
  const currentRgb = interpolateColorAtPos(pos, palette);
  const bgGradient = buildHeroGradient(currentRgb);
  const activeBus = buses[activeIndex];

  // Visible integer window around `pos`
  const centerFloor = Math.round(pos);
  const visibleOffsets = [-2, -1, 0, 1, 2];

  return (
    <section
      id="hero"
      ref={heroRef}
      aria-roledescription="carousel"
      aria-label={t('brandName', lang)}
      data-testid="hero-carousel"
      data-active-bus={activeBus.id}
      style={{ background: bgGradient }}
      className="relative flex h-[100svh] min-h-[640px] max-h-[1080px] w-full flex-col justify-between overflow-hidden isolate select-none"
    >
      {/* Layer 0: Subtle fading dot grid */}
      <div
        aria-hidden="true"
        className="dot-grid-layer pointer-events-none absolute inset-x-0 top-0 z-0 h-[56%]"
      />

      {/* Top breathing space for fixed header */}
      <div className="h-16 sm:h-[72px] shrink-0" aria-hidden="true" />

      {/* Center Stage: Word (z-1) behind Bus Canvas/Images (z-2) + Drag Layer (z-3) + Arrows (z-5) */}
      <div className="relative flex flex-1 w-full items-center justify-center">
        {/* Layer 1: Animated Brand Lockup + Huge EXPRESS word behind the side-profile bus */}
        <div
          key={`hero-title-${lang}`}
          className="pointer-events-none absolute inset-x-0 top-[2%] z-[1] flex flex-col items-center justify-start px-3 sm:top-[1.5%]"
        >
          {/* Quiet bus livery meta line */}
          <p className="mb-2 text-center text-[10px] font-medium tracking-[0.22em] uppercase text-white/80 sm:mb-2.5 sm:text-[11px] animate-hero-reveal">
            {activeBus.paintName[lang]} · {activeBus.code} ·{' '}
            {activeBus.category === 'leyland'
              ? t('categoryLeyland', lang)
              : t('categoryLuxury', lang)}
          </p>

          {/* Animated Brand Name ("Chandana Jayalath" / "චන්දන ජයලත්") with gold-pearl sheen sweep */}
          <h1 className="flex flex-col items-center text-center">
            <span
              className={`font-display-hero inline-flex flex-wrap items-center justify-center font-semibold ${
                lang === 'si'
                  ? 'text-[clamp(1.35rem,3.6vw,3.1rem)] leading-[1.2] gap-x-2.5 mb-2 sm:mb-3'
                  : 'text-[clamp(1.25rem,3.2vw,2.75rem)] leading-[1.08] tracking-[0.2em] uppercase gap-x-3 sm:gap-x-4 mb-1.5 sm:mb-2'
              }`}
            >
              {lang === 'si' ? (
                <>
                  <span
                    className="animate-brand-shimmer inline-block"
                    style={{ animationDelay: '60ms, 400ms' }}
                  >
                    චන්දන
                  </span>
                  <span
                    className="animate-brand-shimmer inline-block"
                    style={{ animationDelay: '180ms, 520ms' }}
                  >
                    ජයලත්
                  </span>
                </>
              ) : (
                <>
                  <span
                    className="animate-brand-shimmer inline-block"
                    style={{ animationDelay: '60ms, 400ms' }}
                  >
                    CHANDANA
                  </span>
                  <span
                    className="animate-brand-shimmer inline-block"
                    style={{ animationDelay: '180ms, 520ms' }}
                  >
                    JAYALATH
                  </span>
                </>
              )}
            </span>

            {/* Crisp hairline accent rule drawing outward */}
            <span
              aria-hidden="true"
              className="animate-line-draw mb-1.5 block h-[2px] w-24 rounded-full bg-gradient-to-r from-transparent via-[#ffe100] to-transparent sm:mb-2 sm:w-44"
            />

            {/* Huge signature word directly paired right beneath it */}
            <span
              className={`font-display-hero animate-hero-word-pop block font-semibold text-white whitespace-nowrap drop-shadow-[0_4px_24px_rgba(0,0,0,0.12)] ${
                lang === 'si'
                  ? 'text-[clamp(2.55rem,8.4vw,7.4rem)] leading-[0.98] tracking-normal'
                  : 'text-[clamp(3.3rem,12.8vw,11.2rem)] leading-[0.86] tracking-[-0.03em]'
              }`}
              style={{ animationDelay: '240ms' }}
            >
              {lang === 'si' ? 'එක්ස්ප්‍රස්' : 'EXPRESS'}
            </span>
          </h1>
        </div>

        {/* Layer 2: Bus Carousel Row */}
        <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center overflow-hidden">
          {visibleOffsets.map((rel) => {
            const slideIdx = centerFloor + rel;
            const busIdx = modIndex(slideIdx, count);
            const bus = buses[busIdx];
            const asset = assets[bus.id];
            const slideOffset = slideIdx - pos;
            const tr = computeSlideTransform(slideOffset, 4.5);
            if (tr.opacity <= 0.01) return null;

            return (
              <div
                key={`${slideIdx}-${bus.id}`}
                style={{
                  transform: `translate3d(${tr.translateXPercent}%, ${tr.translateYPercent}%, 0) scale(${tr.scale})`,
                  filter: tr.blurPx > 0.08 ? `blur(${tr.blurPx.toFixed(2)}px)` : 'none',
                  opacity: tr.opacity,
                  zIndex: tr.zIndex,
                }}
                className="absolute flex w-[92vw] max-w-[880px] items-center justify-center pt-[21vh] sm:w-[74vw] sm:pt-[24vh]"
              >
                {asset ? (
                  <img
                    src={asset.url}
                    alt={`${bus.name[lang]} side profile`}
                    draggable={false}
                    className="h-auto w-full object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.22)]"
                  />
                ) : (
                  <img
                    src={bus.baseImage}
                    alt={`${bus.name[lang]} side profile`}
                    draggable={false}
                    className="h-auto w-[86%] rounded-xl object-contain mix-blend-multiply"
                    style={bus.flipHorizontal ? { transform: 'scaleX(-1)' } : undefined}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Layer 3: Interactive Drag & Tap Surface */}
        <div
          aria-hidden="true"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onLostPointerCapture={(e) => finishDrag(e, true)}
          className="absolute inset-0 z-[3] cursor-grab touch-pan-y active:cursor-grabbing"
        />

        {/* Layer 5: HalvenMotos signature #ffe100 yellow circular arrows */}
        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label={t('prevBus', lang)}
          className="absolute left-3 top-[58%] z-[5] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#ffe100] text-[#16140a] shadow-md transition-transform active:scale-95 sm:left-[6%] sm:top-[53%] sm:h-11 sm:w-11 lg:left-[12%]"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label={t('nextBus', lang)}
          className="absolute right-3 top-[58%] z-[5] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#ffe100] text-[#16140a] shadow-md transition-transform active:scale-95 sm:right-[6%] sm:top-[53%] sm:h-11 sm:w-11 lg:right-[12%]"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </button>

        {/* Quiet click hint below the active bus */}
        <div className="pointer-events-none absolute bottom-2 z-[4] hidden sm:block">
          <p className="text-xs font-medium tracking-wide text-[#1d222b]/70">
            {t('heroHint', lang)}
          </p>
        </div>
      </div>

      {/* Layer 4: Translucent Bottom Spec Panel (HalvenMotos §10) */}
      <div className="relative z-[4] mx-auto w-full max-w-[1340px] px-3 pb-3 sm:px-6 sm:pb-6 animate-hero-reveal">
        <div className="rounded-[18px] bg-[#f6f6f6]/95 px-4 py-3.5 text-[#1d222b] shadow-[0_12px_40px_rgba(0,0,0,0.16)] backdrop-blur-md sm:px-7 sm:py-4">
          {/* Panel Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1d222b]/10 sm:pb-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#4b4f57]">
                <span className="font-semibold text-[#1d222b]">{activeBus.code}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeBus.category === 'leyland'
                    ? t('categoryLeyland', lang)
                    : t('categoryLuxury', lang)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activeBus.busNumber}</span>
              </div>
              <h2 className="truncate font-display-hero text-base font-semibold leading-tight text-[#1d222b] sm:text-xl">
                {activeBus.name[lang]}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              {/* Compact slide dot indicator */}
              <div className="hidden items-center gap-1.5 md:flex" aria-label="Slide selector">
                {buses.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`${b.name[lang]}`}
                    onClick={() => {
                      const diff = i - modIndex(Math.round(posRef.current), count);
                      if (diff !== 0) {
                        const from = Math.round(posRef.current);
                        startTransitionRef.current(from, from + diff, undefined, true);
                      }
                    }}
                    className={`h-2 rounded-full transition-all ${
                      i === activeIndex
                        ? 'w-6 bg-[#1d222b]'
                        : 'w-2 bg-[#1d222b]/25 hover:bg-[#1d222b]/50'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => onSelectBus(activeBus)}
                className="flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1d222b] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90 sm:px-5 sm:text-[13px]"
              >
                <span>{t('exploreAndBook', lang)}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 6-Spec Grid (Route, Departure, Arrival, Duration, Fare, Seats) */}
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-0">
            <li className="flex items-center gap-2.5 lg:pr-4">
              <MapPin className="h-[18px] w-[18px] shrink-0 text-[#4b4f57]" strokeWidth={1.6} aria-hidden="true" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-[#4b4f57]">{t('route', lang)}</p>
                <p className="mt-0.5 truncate text-[13px] font-semibold text-[#1d222b] sm:text-sm">
                  {activeBus.route[lang]}
                </p>
              </div>
            </li>

            <li className="flex items-center gap-2.5 lg:border-l lg:border-[#1d222b]/12 lg:px-5">
              <Clock className="h-[18px] w-[18px] shrink-0 text-[#4b4f57]" strokeWidth={1.6} aria-hidden="true" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-[#4b4f57]">{t('departure', lang)}</p>
                <p className="mt-0.5 tabular-nums text-[13px] font-semibold text-[#1d222b] sm:text-sm">
                  {activeBus.departureTime}
                </p>
              </div>
            </li>

            <li className="flex items-center gap-2.5 lg:border-l lg:border-[#1d222b]/12 lg:px-5">
              <Clock className="h-[18px] w-[18px] shrink-0 text-[#4b4f57]" strokeWidth={1.6} aria-hidden="true" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-[#4b4f57]">{t('arrival', lang)}</p>
                <p className="mt-0.5 tabular-nums text-[13px] font-semibold text-[#1d222b] sm:text-sm">
                  {activeBus.arrivalTime}
                </p>
              </div>
            </li>

            <li className="flex items-center gap-2.5 lg:border-l lg:border-[#1d222b]/12 lg:px-5">
              <Timer className="h-[18px] w-[18px] shrink-0 text-[#4b4f57]" strokeWidth={1.6} aria-hidden="true" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-[#4b4f57]">{t('duration', lang)}</p>
                <p className="mt-0.5 tabular-nums text-[13px] font-semibold text-[#1d222b] sm:text-sm">
                  {activeBus.duration[lang]}
                </p>
              </div>
            </li>

            <li className="flex items-center gap-2.5 lg:border-l lg:border-[#1d222b]/12 lg:px-5">
              <Banknote className="h-[18px] w-[18px] shrink-0 text-[#4b4f57]" strokeWidth={1.6} aria-hidden="true" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-[#4b4f57]">{t('fare', lang)}</p>
                <p className="mt-0.5 tabular-nums text-[13px] font-semibold text-[#1d222b] sm:text-sm">
                  {formatLkr(activeBus.fareLkr)}
                </p>
              </div>
            </li>

            <li className="flex items-center gap-2.5 lg:border-l lg:border-[#1d222b]/12 lg:pl-5">
              <Armchair className="h-[18px] w-[18px] shrink-0 text-[#4b4f57]" strokeWidth={1.6} aria-hidden="true" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-[#4b4f57]">{t('seats', lang)}</p>
                <p className="mt-0.5 tabular-nums text-[13px] font-semibold text-[#1d222b] sm:text-sm">
                  {activeBus.seatCount}
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Accessibility live region */}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
