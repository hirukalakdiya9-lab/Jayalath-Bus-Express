import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
  Phone,
  Calendar,
} from 'lucide-react';
import type { BusSpec } from '../data/buses';
import { t, type Language } from '../data/translations';
import type { ProcessedBusAsset } from '../utils/busImageProcessor';
import {
  calculateTotalFare,
  formatLkr,
  generateRefCode,
  getTodayIsoDate,
  validateBookingInput,
  type BookingValidationErrors,
  type SeatBookingRecord,
} from '../utils/bookingLogic';

export type ConfiguratorStep = 'exterior' | 'wheels' | 'interior' | 'book';

const STEPS: ConfiguratorStep[] = ['exterior', 'wheels', 'interior', 'book'];

interface BusConfiguratorModalProps {
  initialBus: BusSpec;
  buses: BusSpec[];
  assets: Record<string, ProcessedBusAsset>;
  lang: Language;
  initialStep?: ConfiguratorStep;
  existingBookings: SeatBookingRecord[];
  onClose: () => void;
  onSaveBooking: (booking: SeatBookingRecord) => void;
  onOpenBookings: () => void;
}

function generateSeatRows(totalSeats: number): Array<[string, string, string, string]> {
  const rowLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const rowCount = Math.min(rowLabels.length, Math.max(6, Math.ceil(totalSeats / 4 / 2) + 3));
  // Show a crisp representative 7-row (28-seat interactive deck) or 6-row section
  const rows: Array<[string, string, string, string]> = [];
  for (let r = 0; r < Math.min(7, rowCount); r++) {
    const ch = rowLabels[r];
    rows.push([`${ch}1`, `${ch}2`, `${ch}3`, `${ch}4`]);
  }
  return rows;
}

export function BusConfiguratorModal({
  initialBus,
  buses,
  assets,
  lang,
  initialStep = 'exterior',
  existingBookings,
  onClose,
  onSaveBooking,
  onOpenBookings,
}: BusConfiguratorModalProps) {
  const [step, setStep] = useState<ConfiguratorStep>(initialStep);
  const [activeBusId, setActiveBusId] = useState(initialBus.id);
  const [prevBusId, setPrevBusId] = useState<string | null>(null);
  const [busRevealKey, setBusRevealKey] = useState(0);
  const [busRevealing, setBusRevealing] = useState(false);

  const [wheelCardIdx, setWheelCardIdx] = useState(0);
  const [wheelSpinKey, setWheelSpinKey] = useState(0);

  const [interiorIdx, setInteriorIdx] = useState(0);
  const [prevInteriorIdx, setPrevInteriorIdx] = useState<number | null>(null);
  const [interiorDotReveal, setInteriorDotReveal] = useState(false);
  const [interiorOpening, setInteriorOpening] = useState(false);

  // Booking form state
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengerName, setPassengerName] = useState('');
  const [phone, setPhone] = useState('');
  const [travelDate, setTravelDate] = useState(getTodayIsoDate);
  const [errors, setErrors] = useState<BookingValidationErrors>({});
  const [confirmedBooking, setConfirmedBooking] = useState<SeatBookingRecord | null>(null);

  const tickerContainerRef = useRef<HTMLDivElement | null>(null);

  const activeBus = useMemo(
    () => buses.find((b) => b.id === activeBusId) ?? initialBus,
    [buses, activeBusId, initialBus]
  );
  const prevBus = useMemo(
    () => (prevBusId ? buses.find((b) => b.id === prevBusId) ?? null : null),
    [buses, prevBusId]
  );

  const activeAsset = assets[activeBus.id];
  const prevAsset = prevBus ? assets[prevBus.id] : undefined;

  const frontHubX = activeAsset?.frontHubPctX ?? 26;
  const frontHubY = activeAsset?.frontHubPctY ?? 74;

  // Already booked seats for this bus + date (preset reserved + user saved bookings)
  const bookedSeatSet = useMemo(() => {
    const s = new Set<string>(activeBus.reservedSeats);
    for (const rec of existingBookings) {
      if (rec.busId === activeBus.id && rec.travelDate === travelDate) {
        for (const seat of rec.seats) s.add(seat);
      }
    }
    return s;
  }, [activeBus, existingBookings, travelDate]);

  const seatRows = useMemo(() => generateSeatRows(activeBus.seatCount), [activeBus.seatCount]);

  // Body scroll lock & keyboard escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  // Trigger wheel landing spin when entering wheels step
  useEffect(() => {
    if (step === 'wheels') {
      setWheelSpinKey((k) => k + 1);
    }
  }, [step]);

  // Scroll active bus into view in bottom ticker
  useEffect(() => {
    const el = tickerContainerRef.current?.querySelector<HTMLButtonElement>(
      `[data-bus-id="${activeBusId}"]`
    );
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeBusId, step]);

  const handleSelectBusLivery = (targetBus: BusSpec) => {
    if (targetBus.id === activeBusId) return;
    setPrevBusId(activeBusId);
    setActiveBusId(targetBus.id);
    setSelectedSeats([]);
    setConfirmedBooking(null);
    setErrors({});
    setInteriorIdx(0);
    setPrevInteriorIdx(null);
    setBusRevealKey((k) => k + 1);
    setBusRevealing(true);
    window.setTimeout(() => {
      setBusRevealing(false);
      setPrevBusId(null);
    }, 640);
  };

  const handleChangeStep = (next: ConfiguratorStep) => {
    if (next === step) return;
    if (next === 'interior') {
      setInteriorOpening(true);
      setStep('interior');
      window.setTimeout(() => setInteriorOpening(false), 820);
      return;
    }
    setStep(next);
  };

  const handleNextStep = () => {
    const idx = STEPS.indexOf(step);
    if (idx < STEPS.length - 1) {
      handleChangeStep(STEPS[idx + 1]);
    }
  };

  const handleSelectInterior = (idx: number) => {
    if (idx === interiorIdx) return;
    setPrevInteriorIdx(interiorIdx);
    setInteriorIdx(idx);
    setInteriorDotReveal(true);
    window.setTimeout(() => {
      setInteriorDotReveal(false);
      setPrevInteriorIdx(null);
    }, 680);
  };

  const handleToggleSeat = (seatId: string) => {
    if (bookedSeatSet.has(seatId)) return;
    setErrors((prev) => ({ ...prev, seats: undefined }));
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId].sort()
    );
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateBookingInput({
      passengerName,
      phone,
      travelDate,
      seats: selectedSeats,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const totalFare = calculateTotalFare(selectedSeats.length, activeBus.fareLkr);
    const record: SeatBookingRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      refCode: generateRefCode(activeBus.busNumber, selectedSeats.length),
      busId: activeBus.id,
      busNameEn: activeBus.name.en,
      busNameSi: activeBus.name.si,
      busNumber: activeBus.busNumber,
      routeEn: activeBus.route.en,
      routeSi: activeBus.route.si,
      departureTime: activeBus.departureTime,
      arrivalTime: activeBus.arrivalTime,
      boardingPointEn: activeBus.boardingPoint.en,
      boardingPointSi: activeBus.boardingPoint.si,
      travelDate,
      seats: selectedSeats,
      passengerName: passengerName.trim(),
      phone: phone.trim(),
      farePerSeat: activeBus.fareLkr,
      totalFare,
      createdAt: new Date().toISOString(),
    };
    onSaveBooking(record);
    setConfirmedBooking(record);
    setSelectedSeats([]);
  };

  const stepIndex = STEPS.indexOf(step);
  const isLight = step === 'book';
  const totalFare = calculateTotalFare(selectedSeats.length, activeBus.fareLkr);
  const activeInterior = activeBus.interiorViews[interiorIdx] ?? activeBus.interiorViews[0];
  const prevInterior =
    prevInteriorIdx !== null ? activeBus.interiorViews[prevInteriorIdx] : null;

  const wheelCards = [
    {
      num: '01',
      title: t('wheelSpecSet', lang),
      value: activeBus.wheelSet[lang],
      sub: activeBus.category === 'luxury' ? 'All-Aluminum Touring Alloy' : 'Heavy-Duty Intercity Steel',
    },
    {
      num: '02',
      title: t('suspensionSpec', lang),
      value: activeBus.suspension[lang],
      sub: activeBus.acSystem[lang],
    },
    {
      num: '03',
      title: t('brakingSpec', lang),
      value: activeBus.braking[lang],
      sub: activeBus.engine[lang],
    },
  ];

  // Camera zoom for Step 1 (1x) vs Step 2 (2.15x locked on front wheel hub) vs Step 3 push
  const cameraScale = step === 'wheels' ? 2.15 : step === 'interior' ? 2.38 : 1;
  const cameraOrigin =
    step === 'wheels' || step === 'interior'
      ? `${frontHubX}% ${frontHubY}%`
      : '50% 55%';
  const cameraTranslateX =
    step === 'wheels'
      ? '8%'
      : step === 'interior'
      ? '4%'
      : '0%';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeBus.name[lang]} — ${t('specPanelTitle', lang)}`}
      data-testid="bus-configurator-modal"
      data-step={step}
      className="fixed inset-0 z-50 overflow-hidden bg-[#070505] text-white animate-modal-reveal"
    >
      {/* ==================== TOP HEADER (VANTA R Sliding Pill Bar) ==================== */}
      <header
        className={`absolute inset-x-0 top-0 z-[45] transition-colors duration-500 ${
          isLight
            ? 'bg-[#f0ece9]/98 text-[#342c2c] border-b border-[#dcd5d1]'
            : 'bg-gradient-to-b from-[#070505]/95 via-[#070505]/65 to-transparent text-white'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:h-[82px] sm:flex-nowrap sm:gap-5 sm:px-8">
          {/* Brand + Active Bus Name */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label={t('closeModal', lang)}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                isLight
                  ? 'border-[#cfc7c2] text-[#342c2c] hover:bg-[#e4dfdc]'
                  : 'border-white/20 text-white hover:bg-white/10'
              }`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display-hero text-sm font-semibold tracking-wide sm:text-base">
                {activeBus.name[lang]}
              </p>
              <p
                className={`hidden truncate text-[11px] sm:block ${
                  isLight ? 'text-[#6e6461]' : 'text-[#a89c9c]'
                }`}
              >
                {activeBus.route[lang]} · {activeBus.departureTime} → {activeBus.arrivalTime}
              </p>
            </div>
          </div>

          {/* 4-Step Sliding Pill Tab Bar */}
          <nav
            aria-label="Bus configurator steps"
            className={`relative hidden h-11 w-[460px] max-w-[46vw] items-center rounded-sm p-0.5 lg:flex ${
              isLight ? 'bg-[#e4dfdc]' : 'bg-[#2a2525]'
            }`}
          >
            {/* Sliding active pill */}
            <div
              aria-hidden="true"
              className={`absolute top-0.5 bottom-0.5 left-0.5 rounded-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isLight ? 'bg-[#121010]' : 'bg-[#f0ece9]'
              }`}
              style={{
                width: 'calc(25% - 1px)',
                transform: `translateX(${stepIndex * 100}%)`,
              }}
            />
            {STEPS.map((s) => {
              const active = step === s;
              const labelKey =
                s === 'exterior'
                  ? 'tabOverview'
                  : s === 'wheels'
                  ? 'tabWheels'
                  : s === 'interior'
                  ? 'tabInterior'
                  : 'tabFinish';
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleChangeStep(s)}
                  className={`relative z-10 h-full flex-1 whitespace-nowrap px-2 text-[11px] font-medium transition-colors duration-300 ${
                    active
                      ? isLight
                        ? 'text-white'
                        : 'text-[#1c1717]'
                      : isLight
                      ? 'text-[#6e6461] hover:text-[#121010]'
                      : 'text-[#d8d1ce] hover:text-white'
                  }`}
                >
                  {t(labelKey, lang)}
                </button>
              );
            })}
          </nav>

          {/* Fare & Next Step Action */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <span className="tabular-nums text-sm font-semibold sm:text-lg">
              {formatLkr(activeBus.fareLkr)}
            </span>

            {step !== 'book' ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex min-h-[38px] items-center gap-1.5 whitespace-nowrap border border-[#c42a2a] px-4 py-1.5 text-xs font-semibold text-[#e65555] transition-colors hover:bg-[#c42a2a] hover:text-white sm:px-6 sm:h-11"
              >
                <span>{t('nextStep', lang)}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <a
                href="#booking-form"
                className="hidden min-h-[40px] items-center gap-1.5 whitespace-nowrap bg-[#c42a2a] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:inline-flex"
              >
                <span>{t('bookNow', lang)}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Mobile/Tablet compact 4-step tab row */}
        <div
          className={`flex h-10 w-full items-center border-t lg:hidden ${
            isLight
              ? 'border-[#dcd5d1] bg-[#e4dfdc]'
              : 'border-white/10 bg-[#1a1617]'
          }`}
        >
          {STEPS.map((s) => {
            const active = step === s;
            const labelKey =
              s === 'exterior'
                ? 'tabOverview'
                : s === 'wheels'
                ? 'tabWheels'
                : s === 'interior'
                ? 'tabInterior'
                : 'tabFinish';
            return (
              <button
                key={s}
                type="button"
                onClick={() => handleChangeStep(s)}
                className={`h-full flex-1 whitespace-nowrap px-1 text-[10px] font-semibold transition-colors sm:text-xs ${
                  active
                    ? isLight
                      ? 'bg-[#121010] text-white'
                      : 'bg-[#f0ece9] text-[#1c1717]'
                    : isLight
                    ? 'text-[#6e6461]'
                    : 'text-[#bfb7b7]'
                }`}
              >
                {t(labelKey, lang)}
              </button>
            );
          })}
        </div>
      </header>

      {/* ==================== DARK SCENE: EXTERIOR, WHEELS & INTERIOR ==================== */}
      <div
        className="relative h-full w-full overflow-hidden transition-colors duration-700"
        style={{ backgroundColor: activeBus.stageTone }}
      >
        {/* Subtle studio radial glow tinted to the bus's paint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse 72% 56% at 50% 48%, ${activeBus.pageColor}55 0%, ${activeBus.stageTone} 65%, #060404 100%)`,
          }}
        />

        {/* CAMERA LAYER (VANTA R #world: zooms 2.15× smoothly onto front wheel!) */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-transform duration-[1100ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
          style={{
            transform: `translateX(${cameraTranslateX}) scale(${cameraScale})`,
            transformOrigin: cameraOrigin,
          }}
        >
          {/* Previous bus layer (shown underneath during circle-reveal transition) */}
          {busRevealing && prevBus && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 pb-16 sm:px-10">
              <div className="relative w-full max-w-[920px] -translate-y-4 sm:-translate-y-6">
                {prevAsset ? (
                  <img
                    src={prevAsset.url}
                    alt=""
                    aria-hidden="true"
                    className="h-auto w-full object-contain"
                  />
                ) : (
                  <img
                    src={prevBus.baseImage}
                    alt=""
                    aria-hidden="true"
                    className="h-auto w-full object-contain"
                  />
                )}
              </div>
            </div>
          )}

          {/* Active bus layer with signature VANTA R circle-reveal expansion */}
          <div
            key={busRevealKey}
            className="relative flex w-full items-center justify-center px-4 pb-16 sm:px-10"
            style={{
              clipPath: busRevealing ? 'circle(125% at 50% 52%)' : 'none',
              animation: busRevealing ? 'circleRevealExpand 580ms cubic-bezier(0.22, 1, 0.36, 1) forwards' : undefined,
            }}
          >
            <div className="relative w-full max-w-[920px] -translate-y-4 sm:-translate-y-6">
              {activeAsset ? (
                <img
                  src={activeAsset.url}
                  alt={activeBus.name[lang]}
                  className="h-auto w-full object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.6)]"
                />
              ) : (
                <img
                  src={activeBus.baseImage}
                  alt={activeBus.name[lang]}
                  className="h-auto w-full rounded-xl object-contain"
                  style={activeBus.flipHorizontal ? { transform: 'scaleX(-1)' } : undefined}
                />
              )}

              {/* Subtle Wheel Spin Kinetic Ring overlay on the EXACT front wheel hub during Step 2 */}
              {step === 'wheels' && (
                <div
                  key={wheelSpinKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${frontHubX}%`,
                    top: `${frontHubY}%`,
                    width: '13%',
                    aspectRatio: '1 / 1',
                  }}
                >
                  <div className="animate-wheel-spin h-full w-full rounded-full border-2 border-dashed border-white/60 shadow-[0_0_24px_rgba(255,225,0,0.28)]" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ---- STEP 1 OVERLAY: Prominent Schedule Strip + 10-Bus Livery Ticker ---- */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 transition-all duration-500 ${
            step === 'exterior'
              ? 'opacity-100 translate-y-0 pointer-events-auto visible'
              : 'opacity-0 translate-y-6 pointer-events-none invisible'
          }`}
        >
          {/* Floating Departure & Arrival Info Strip */}
          <div className="mx-auto mb-4 max-w-[1100px] px-4 sm:mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-black/65 px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
                <div>
                  <p className="text-[11px] text-[#a89c9c]">{t('departure', lang)}</p>
                  <p className="tabular-nums text-base font-bold text-[#ffe100] sm:text-lg">
                    {activeBus.departureTime}
                  </p>
                </div>
                <div className="hidden h-8 w-px bg-white/15 sm:block" />
                <div>
                  <p className="text-[11px] text-[#a89c9c]">{t('arrival', lang)}</p>
                  <p className="tabular-nums text-base font-bold text-white sm:text-lg">
                    {activeBus.arrivalTime}
                  </p>
                </div>
                <div className="hidden h-8 w-px bg-white/15 sm:block" />
                <div>
                  <p className="text-[11px] text-[#a89c9c]">{t('route', lang)}</p>
                  <p className="font-semibold text-white">{activeBus.route[lang]}</p>
                </div>
                <div className="hidden h-8 w-px bg-white/15 md:block" />
                <div className="hidden md:block">
                  <p className="text-[11px] text-[#a89c9c]">{t('boardingPoint', lang)}</p>
                  <p className="text-white/90">{activeBus.boardingPoint[lang]}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleChangeStep('book')}
                className="flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full bg-[#c42a2a] px-5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:text-sm"
              >
                <span>{t('bookNow', lang)}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom Livery Ticker Row (all 10 buses) */}
          <div className="border-t border-white/10 bg-[#070505]/75 backdrop-blur-md">
            <div
              ref={tickerContainerRef}
              className="no-scrollbar flex items-center gap-3 overflow-x-auto px-4 py-3.5 sm:px-8 sm:py-4"
            >
              {buses.map((b, i) => {
                const selected = b.id === activeBus.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    data-bus-id={b.id}
                    onClick={() => handleSelectBusLivery(b)}
                    className={`flex shrink-0 flex-col items-start gap-1 rounded-lg px-4 py-2 text-left transition-all duration-300 ${
                      selected
                        ? 'bg-white/10 opacity-100 scale-100'
                        : 'opacity-55 hover:opacity-90 scale-95'
                    }`}
                  >
                    <span className="tabular-nums text-[10px] text-[#a89c9c]">
                      {String(i + 1).padStart(2, '0')} · {b.code}
                    </span>
                    <span className="flex items-center gap-2 whitespace-nowrap text-sm font-medium text-white">
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: b.dotColor }}
                      />
                      {b.paintName[lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ---- STEP 2 OVERLAY: Right-Hand Wheel & Chassis Spec Cards ---- */}
        <div
          className={`absolute inset-x-4 bottom-5 z-20 flex flex-row gap-2.5 overflow-x-auto no-scrollbar transition-all duration-500 lg:inset-x-auto lg:right-10 lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 lg:flex-col lg:gap-3.5 ${
            step === 'wheels'
              ? 'opacity-100 translate-y-0 lg:-translate-y-1/2 pointer-events-auto'
              : 'opacity-0 translate-y-8 lg:translate-x-10 pointer-events-none'
          }`}
        >
          {wheelCards.map((card, i) => {
            const active = wheelCardIdx === i;
            return (
              <button
                key={card.num}
                type="button"
                onClick={() => {
                  setWheelCardIdx(i);
                  setWheelSpinKey((k) => k + 1);
                }}
                className={`min-w-[230px] shrink-0 rounded-sm p-4 text-left transition-all duration-300 sm:min-w-[260px] lg:w-[340px] lg:p-5 ${
                  active
                    ? 'bg-[#f0ece9] text-[#c42a2a] shadow-xl'
                    : 'bg-[#342c2c]/95 text-white hover:brightness-110'
                }`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span
                    className={`tabular-nums text-xs font-light ${
                      active ? 'text-[#c42a2a]' : 'text-[#a89c9c]'
                    }`}
                  >
                    {card.num}
                  </span>
                  <span className="text-sm font-semibold sm:text-base">{card.title}</span>
                </div>
                <p
                  className={`mt-1.5 text-sm font-medium ${
                    active ? 'text-[#2b2222]' : 'text-white/95'
                  }`}
                >
                  {card.value}
                </p>
                <p
                  className={`mt-1 text-xs ${
                    active ? 'text-[#7c706c]' : 'text-[#a89c9c]'
                  }`}
                >
                  {card.sub}
                </p>
              </button>
            );
          })}
        </div>

        {/* ---- STEP 3: VANTA R INTERIOR CIRCLE-REVEAL PORTAL + 5 SLIDER CARDS ---- */}
        <div
          className="absolute inset-0 z-30 overflow-hidden bg-[#0b0a0a] transition-[clip-path,opacity] duration-[760ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            clipPath:
              step === 'interior'
                ? 'circle(150% at 32% 64%)'
                : 'circle(0% at 32% 64%)',
            opacity: step === 'interior' ? 1 : 0,
            pointerEvents: step === 'interior' ? 'auto' : 'none',
          }}
        >
          {/* Previous interior shot (for dot-expansion cross reveal) */}
          {interiorDotReveal && prevInterior && (
            <img
              src={prevInterior.image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                transform: `scale(${prevInterior.scale})`,
                transformOrigin: `${prevInterior.originX}% ${prevInterior.originY}%`,
                filter: prevInterior.filter,
              }}
            />
          )}

          {/* Active interior cabin photo with smooth zoom settle */}
          <img
            key={`${activeBus.id}-${activeInterior.id}`}
            src={activeInterior.image}
            alt={`${activeBus.name[lang]} — ${activeInterior.label[lang]}`}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: `scale(${interiorOpening ? 2.1 : activeInterior.scale})`,
              transformOrigin: `${activeInterior.originX}% ${activeInterior.originY}%`,
              filter: activeInterior.filter,
              animation: interiorDotReveal
                ? 'circleRevealExpand 640ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                : undefined,
            }}
          />

          {/* Top and bottom contrast scrims so header & cards stay sharply legible */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-60 bg-gradient-to-b from-black/75 via-black/38 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/85 via-black/45 to-transparent"
          />

          {/* Interior caption */}
          <div className="absolute left-4 top-28 z-10 sm:left-8 sm:top-28 lg:top-28">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-white/80">
              {activeBus.code} · {t('tabInterior', lang)}
            </p>
            <h3 className="mt-1 font-display-hero text-2xl font-semibold text-white drop-shadow-md sm:text-4xl">
              {activeInterior.label[lang]}
            </h3>
            <p className="mt-1 text-sm text-white/85 drop-shadow">
              {activeInterior.sublabel[lang]}
            </p>
          </div>

          {/* 5 Interior Material / Zone Slider Cards (VANTA R §4) */}
          <div className="absolute inset-x-0 bottom-4 z-20 px-4 sm:bottom-6 sm:px-8">
            <div className="no-scrollbar mx-auto flex max-w-[1340px] items-stretch gap-3 overflow-x-auto pb-1">
              {activeBus.interiorViews.map((view, idx) => {
                const selected = idx === interiorIdx;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => handleSelectInterior(idx)}
                    className={`flex min-w-[168px] flex-1 flex-col justify-between rounded-sm p-3.5 text-left transition-all duration-300 sm:min-w-[196px] sm:p-4 ${
                      selected
                        ? 'bg-[#f0ece9] text-[#c42a2a] shadow-2xl'
                        : 'bg-[#342c2c]/92 text-white backdrop-blur-sm hover:brightness-110'
                    }`}
                  >
                    <div>
                      <p
                        className={`tabular-nums text-[10px] ${
                          selected ? 'text-[#c42a2a]' : 'text-[#a89c9c]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold leading-snug sm:text-sm">
                        {view.label[lang]}
                      </p>
                    </div>

                    {/* Split dual-crop swatch strip matching VANTA R */}
                    <div className="mt-3 flex h-12 w-full overflow-hidden rounded-[2px]">
                      <div
                        className="h-full w-1/2 bg-cover bg-center"
                        style={{
                          backgroundImage: `url(${view.image})`,
                          backgroundPosition: `${view.originX}% ${view.originY}%`,
                          backgroundSize: '210%',
                          filter: view.filter,
                        }}
                      />
                      <div
                        className="h-full w-1/2"
                        style={{
                          backgroundColor: view.swatchColor,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== STEP 4: PALE #f0ece9 SCHEDULE & BOOK NOW PANEL (Right Wipe!) ==================== */}
      <div
        className={`absolute inset-0 z-[35] overflow-y-auto bg-[#f0ece9] pt-28 pb-12 text-[#342c2c] transition-[clip-path] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:pt-24 lg:pt-24 ${
          step === 'book' ? 'visible' : 'invisible'
        }`}
        style={{
          clipPath: step === 'book' ? 'inset(0 0 0 0)' : 'inset(0 0 0 100%)',
          pointerEvents: step === 'book' ? 'auto' : 'none',
        }}
      >
        <div className="mx-auto max-w-[1340px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* LEFT COLUMN: Bus preview + full departure/arrival schedule */}
            <div className="lg:col-span-6">
              <div
                className="relative flex aspect-[16/8] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#dcd5d1] p-6"
                style={{
                  background: `radial-gradient(ellipse 80% 75% at 50% 60%, ${activeBus.pageColor}22 0%, #f6f3f1 75%)`,
                }}
              >
                {activeAsset ? (
                  <img
                    src={activeAsset.url}
                    alt={activeBus.name[lang]}
                    className="h-auto w-[92%] object-contain"
                  />
                ) : (
                  <img
                    src={activeBus.baseImage}
                    alt={activeBus.name[lang]}
                    className="h-auto w-[88%] object-contain mix-blend-multiply"
                  />
                )}
              </div>

              {/* VANTA R Spec Cards Grid */}
              <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-4">
                <div className="rounded-sm border border-[#dcd5d1] bg-[#f6f3f1] p-4 sm:p-5">
                  <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8c827f]">
                    {t('departure', lang)}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 tabular-nums text-lg font-semibold text-[#1e1a1a] sm:text-xl">
                    <Clock className="h-4 w-4 text-[#c42a2a]" aria-hidden="true" />
                    {activeBus.departureTime}
                  </p>
                </div>

                <div className="rounded-sm border border-[#dcd5d1] bg-[#f6f3f1] p-4 sm:p-5">
                  <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8c827f]">
                    {t('arrival', lang)}
                  </p>
                  <p className="mt-1.5 tabular-nums text-lg font-semibold text-[#1e1a1a] sm:text-xl">
                    {activeBus.arrivalTime}
                  </p>
                </div>

                <div className="rounded-sm border border-[#dcd5d1] bg-[#f6f3f1] p-4 sm:p-5">
                  <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8c827f]">
                    {t('route', lang)}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[#1e1a1a] sm:text-base">
                    {activeBus.route[lang]}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6e6461]">{activeBus.duration[lang]}</p>
                </div>

                <div className="rounded-sm border border-[#dcd5d1] bg-[#f6f3f1] p-4 sm:p-5">
                  <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8c827f]">
                    {t('busNumber', lang)}
                  </p>
                  <p className="mt-1.5 tabular-nums text-sm font-semibold text-[#1e1a1a] sm:text-base">
                    {activeBus.busNumber}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6e6461]">{activeBus.paintName[lang]}</p>
                </div>

                {/* Boarding & Stops full width card */}
                <div className="col-span-2 rounded-sm border border-[#dcd5d1] bg-[#f6f3f1] p-4 sm:p-5">
                  <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8c827f]">
                    {t('boardingPoint', lang)} · {t('intermediateStops', lang)}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#1e1a1a]">
                    <MapPin className="h-4 w-4 text-[#c42a2a]" aria-hidden="true" />
                    {activeBus.boardingPoint[lang]}
                  </p>
                  <p className="mt-2 text-xs text-[#5c5350]">
                    {activeBus.from[lang]} →{' '}
                    {activeBus.stops.map((st) => st[lang]).join(' → ')} →{' '}
                    {activeBus.to[lang]}
                  </p>
                </div>

                {/* Amenities card */}
                <div className="col-span-2 rounded-sm border border-[#dcd5d1] bg-[#f6f3f1] p-4 sm:p-5">
                  <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#8c827f]">
                    {t('amenities', lang)}
                  </p>
                  <ul className="mt-2.5 grid grid-cols-2 gap-2 text-xs text-[#342c2c] sm:text-sm">
                    {activeBus.amenities.map((am, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#c42a2a]" aria-hidden="true" />
                        <span>{am[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Interactive Seat Picker + Booking Form */}
            <div
              id="booking-form"
              className="rounded-2xl border border-[#dcd5d1] bg-[#f8f5f3] p-5 shadow-sm sm:p-7 lg:col-span-6"
            >
              {confirmedBooking ? (
                <div className="py-8 text-center">
                  <CheckCircle2
                    className="mx-auto h-14 w-14 text-[#16794f]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display-hero text-2xl font-semibold text-[#1e1a1a]">
                    {t('bookingSuccessTitle', lang)}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#5c5350]">
                    {t('bookingSuccessSub', lang)}
                  </p>

                  <div className="mx-auto mt-6 max-w-sm rounded-xl border border-[#dcd5d1] bg-white p-5 text-left text-sm">
                    <div className="flex items-center justify-between border-b border-[#ece6e2] pb-3">
                      <span className="text-xs text-[#6e6461]">{t('bookingRef', lang)}</span>
                      <span className="tabular-nums font-bold text-[#c42a2a]">
                        {confirmedBooking.refCode}
                      </span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#6e6461]">{t('passengerName', lang)}</span>
                        <span className="font-medium text-[#1e1a1a]">
                          {confirmedBooking.passengerName}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6e6461]">{t('travelDate', lang)}</span>
                        <span className="tabular-nums font-medium text-[#1e1a1a]">
                          {confirmedBooking.travelDate}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6e6461]">{t('selectedSeatsLabel', lang)}</span>
                        <span className="tabular-nums font-medium text-[#1e1a1a]">
                          {confirmedBooking.seats.join(', ')}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-[#ece6e2] pt-2.5">
                        <span className="font-semibold text-[#1e1a1a]">
                          {t('totalFare', lang)}
                        </span>
                        <span className="tabular-nums font-bold text-[#1e1a1a]">
                          {formatLkr(confirmedBooking.totalFare)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="min-h-[44px] rounded-full border border-[#1e1a1a] px-6 py-2 text-xs font-semibold text-[#1e1a1a] transition-colors hover:bg-[#e4dfdc]"
                    >
                      {t('bookAnother', lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBookings();
                      }}
                      className="min-h-[44px] rounded-full bg-[#c42a2a] px-6 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                    >
                      {t('viewMyBookings', lang)}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitBooking} noValidate>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display-hero text-xl font-semibold text-[#1e1a1a] sm:text-2xl">
                      {t('seatMapTitle', lang)}
                    </h3>
                    <span className="text-xs font-medium text-[#6e6461]">
                      {formatLkr(activeBus.fareLkr)} / {t('seats', lang)}
                    </span>
                  </div>

                  {/* Seat Legend */}
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#5c5350]">
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded border border-[#bfb5af] bg-white" />
                      {t('seatAvailable', lang)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded bg-[#c42a2a]" />
                      {t('seatSelected', lang)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded bg-[#d5cdc8]" />
                      {t('seatBooked', lang)}
                    </span>
                  </div>

                  {/* Interactive Coach Seat Grid */}
                  <div className="mt-4 rounded-xl border border-[#dcd5d1] bg-white p-4">
                    <div className="mb-3 flex justify-end border-b border-dashed border-[#e4dfdc] pb-2 text-[11px] font-medium text-[#6e6461]">
                      {t('driverSeat', lang)}
                    </div>
                    <div className="space-y-2">
                      {seatRows.map(([s1, s2, s3, s4], rIdx) => (
                        <div
                          key={rIdx}
                          className="grid grid-cols-[1fr_1fr_24px_1fr_1fr] items-center gap-2"
                        >
                          {[s1, s2].map((seatId) => {
                            const booked = bookedSeatSet.has(seatId);
                            const sel = selectedSeats.includes(seatId);
                            return (
                              <button
                                key={seatId}
                                type="button"
                                disabled={booked}
                                aria-label={`Seat ${seatId}`}
                                aria-pressed={sel}
                                onClick={() => handleToggleSeat(seatId)}
                                className={`h-9 rounded-md border text-xs font-semibold tabular-nums transition-colors ${
                                  booked
                                    ? 'cursor-not-allowed border-[#dcd5d1] bg-[#e2dbd6] text-[#9b908b]'
                                    : sel
                                    ? 'border-[#c42a2a] bg-[#c42a2a] text-white'
                                    : 'border-[#c9c0ba] bg-[#faf8f6] text-[#1e1a1a] hover:border-[#1e1a1a]'
                                }`}
                              >
                                {seatId}
                              </button>
                            );
                          })}
                          <span aria-hidden="true" />
                          {[s3, s4].map((seatId) => {
                            const booked = bookedSeatSet.has(seatId);
                            const sel = selectedSeats.includes(seatId);
                            return (
                              <button
                                key={seatId}
                                type="button"
                                disabled={booked}
                                aria-label={`Seat ${seatId}`}
                                aria-pressed={sel}
                                onClick={() => handleToggleSeat(seatId)}
                                className={`h-9 rounded-md border text-xs font-semibold tabular-nums transition-colors ${
                                  booked
                                    ? 'cursor-not-allowed border-[#dcd5d1] bg-[#e2dbd6] text-[#9b908b]'
                                    : sel
                                    ? 'border-[#c42a2a] bg-[#c42a2a] text-white'
                                    : 'border-[#c9c0ba] bg-[#faf8f6] text-[#1e1a1a] hover:border-[#1e1a1a]'
                                }`}
                              >
                                {seatId}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                  {errors.seats && (
                    <p role="alert" className="mt-2 text-xs font-medium text-[#b91c1c]">
                      {t(errors.seats, lang)}
                    </p>
                  )}

                  {/* Passenger Details */}
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-semibold text-[#342c2c]"
                      >
                        {t('passengerName', lang)}
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        value={passengerName}
                        onChange={(e) => {
                          setPassengerName(e.target.value);
                          setErrors((prev) => ({ ...prev, passengerName: undefined }));
                        }}
                        placeholder={t('passengerNamePlaceholder', lang)}
                        className="mt-1.5 h-11 w-full rounded-md border border-[#cfc7c2] bg-white px-3.5 text-sm text-[#1e1a1a] placeholder:text-[#9c918c]"
                      />
                      {errors.passengerName && (
                        <p role="alert" className="mt-1 text-xs font-medium text-[#b91c1c]">
                          {t(errors.passengerName, lang)}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="flex items-center gap-1 text-xs font-semibold text-[#342c2c]"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('phoneNumber', lang)}
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder={t('phonePlaceholder', lang)}
                        className="mt-1.5 h-11 w-full rounded-md border border-[#cfc7c2] bg-white px-3.5 text-sm text-[#1e1a1a] placeholder:text-[#9c918c]"
                      />
                      {errors.phone && (
                        <p role="alert" className="mt-1 text-xs font-medium text-[#b91c1c]">
                          {t(errors.phone, lang)}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-date"
                        className="flex items-center gap-1 text-xs font-semibold text-[#342c2c]"
                      >
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {t('travelDate', lang)}
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        min={getTodayIsoDate()}
                        value={travelDate}
                        onChange={(e) => {
                          setTravelDate(e.target.value);
                          setSelectedSeats([]);
                          setErrors((prev) => ({ ...prev, travelDate: undefined }));
                        }}
                        className="mt-1.5 h-11 w-full rounded-md border border-[#cfc7c2] bg-white px-3.5 text-sm text-[#1e1a1a]"
                      />
                      {errors.travelDate && (
                        <p role="alert" className="mt-1 text-xs font-medium text-[#b91c1c]">
                          {t(errors.travelDate, lang)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Live Fare Summary & Submit */}
                  <div className="mt-5 flex items-center justify-between border-t border-[#dcd5d1] pt-4 text-sm">
                    <div>
                      <p className="text-xs text-[#6e6461]">{t('selectedSeatsLabel', lang)}</p>
                      <p className="font-semibold tabular-nums text-[#1e1a1a]">
                        {selectedSeats.length > 0
                          ? selectedSeats.join(', ')
                          : t('noneSelected', lang)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[#6e6461]">{t('totalFare', lang)}</p>
                      <p className="tabular-nums text-xl font-bold text-[#1e1a1a]">
                        {formatLkr(totalFare)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c42a2a] px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{t('confirmBooking', lang)}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Inline keyframe for crisp VANTA R circle reveal */}
      <style>{`
        @keyframes circleRevealExpand {
          from { clip-path: circle(2% at 50% 52%); }
          to { clip-path: circle(135% at 50% 52%); }
        }
      `}</style>
    </div>
  );
}
