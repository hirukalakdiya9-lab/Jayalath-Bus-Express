import { useState } from 'react';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import type { BusCategory, BusSpec } from '../data/buses';
import { t, type Language } from '../data/translations';
import type { ProcessedBusAsset } from '../utils/busImageProcessor';
import { formatLkr } from '../utils/bookingLogic';

interface FleetYardProps {
  buses: BusSpec[];
  assets: Record<string, ProcessedBusAsset>;
  lang: Language;
  onSelectBus: (bus: BusSpec) => void;
}

type FilterKey = 'all' | BusCategory;

export function FleetYard({ buses, assets, lang, onSelectBus }: FleetYardProps) {
  const [filter, setFilter] = useState<FilterKey>('all');

  const visibleBuses =
    filter === 'all' ? buses : buses.filter((b) => b.category === filter);

  return (
    <>
      {/* ================= 10-BUS FLEET YARD ================= */}
      <section
        id="fleet"
        className="relative bg-[#0c0b0e] px-4 py-16 text-white sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-[1340px]">
          {/* Section Header + Interactive Filter Tabs */}
          <div className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#a89c9c]">
                {t('brandName', lang)} · {t('liveCountLabel', lang)}
              </p>
              <h2 className="mt-2 font-display-hero text-3xl font-semibold leading-tight text-white [text-wrap:balance] sm:text-5xl">
                {t('fleetHeading', lang)}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#b7b0b0] sm:text-base">
                {t('fleetSubheading', lang)}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter fleet by class"
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#1a171c] p-1 border border-white/10"
            >
              {(
                [
                  { key: 'all', label: t('filterAll', lang) },
                  { key: 'leyland', label: t('filterLeyland', lang) },
                  { key: 'luxury', label: t('filterLuxury', lang) },
                ] as const
              ).map((item) => {
                const active = filter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item.key)}
                    className={`min-h-[40px] whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? 'bg-[#f0ece9] text-[#181518]'
                        : 'text-[#bfb7b7] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bus Grid (clean single-elevation cards, livery stage floor) */}
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
            {visibleBuses.map((bus) => {
              const asset = assets[bus.id];
              return (
                <article
                  key={bus.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#151317] transition-transform duration-300 hover:-translate-y-1"
                >
                  {/* Visual Livery Stage */}
                  <button
                    type="button"
                    onClick={() => onSelectBus(bus)}
                    aria-label={`${t('viewDetails', lang)}: ${bus.name[lang]}`}
                    className="relative flex aspect-[16/8.2] w-full items-end justify-center overflow-hidden p-4 pb-3 text-left sm:p-6 sm:pb-4"
                    style={{
                      background: `radial-gradient(ellipse 85% 80% at 50% 62%, ${bus.pageColor}99 0%, ${bus.stageTone} 78%, #0d0b0f 100%)`,
                    }}
                  >
                    {/* Quiet top-left code & paint info (unboxed text, zero pill clutter) */}
                    <div className="absolute left-4 top-4 right-4 flex items-center justify-between text-xs text-white/80 sm:left-6 sm:right-6">
                      <span>
                        {bus.code} ·{' '}
                        {bus.category === 'leyland'
                          ? t('categoryLeyland', lang)
                          : t('categoryLuxury', lang)}
                      </span>
                      <span className="tabular-nums font-medium text-white/90">
                        {bus.busNumber}
                      </span>
                    </div>

                    {asset ? (
                      <img
                        src={asset.url}
                        alt={bus.name[lang]}
                        loading="lazy"
                        className="relative z-10 h-auto w-[92%] max-w-[520px] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    ) : (
                      <img
                        src={bus.baseImage}
                        alt={bus.name[lang]}
                        loading="lazy"
                        className="relative z-10 h-auto w-[86%] object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.04]"
                        style={bus.flipHorizontal ? { transform: 'scaleX(-1)' } : undefined}
                      />
                    )}
                  </button>

                  {/* Card Details & Action */}
                  <div className="flex flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-display-hero text-xl font-semibold text-white sm:text-2xl">
                            {bus.name[lang]}
                          </h3>
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-[#c4bcbc]">
                            <MapPin className="h-4 w-4 shrink-0 text-[#a89c9c]" aria-hidden="true" />
                            <span>{bus.route[lang]}</span>
                          </p>
                        </div>

                        <p className="shrink-0 tabular-nums text-lg font-semibold text-[#ffe100] sm:text-xl">
                          {formatLkr(bus.fareLkr)}
                        </p>
                      </div>

                      {/* Clean Schedule Strip */}
                      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs sm:text-sm">
                        <div>
                          <p className="text-[11px] text-[#a89c9c]">{t('departure', lang)}</p>
                          <p className="mt-0.5 flex items-center gap-1 tabular-nums font-semibold text-white">
                            <Clock className="h-3.5 w-3.5 text-[#a89c9c]" aria-hidden="true" />
                            {bus.departureTime}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#a89c9c]">{t('arrival', lang)}</p>
                          <p className="mt-0.5 tabular-nums font-semibold text-white">
                            {bus.arrivalTime}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[#a89c9c]">{t('seats', lang)}</p>
                          <p className="mt-0.5 tabular-nums font-semibold text-white">
                            {bus.seatCount} · {bus.duration[lang]}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-xs text-[#a89c9c]">
                        {bus.paintName[lang]} · {bus.boardingPoint[lang]}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectBus(bus)}
                        className="flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#f0ece9] px-5 py-2 text-xs font-semibold text-[#181518] transition-colors hover:bg-[#ffe100] sm:text-sm"
                      >
                        <span>{t('bookNow', lang)}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= DAILY TIMETABLE BOARD ================= */}
      <section
        id="timetable"
        className="bg-[#f0ece9] px-4 py-16 text-[#1e1a1a] sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-[1340px]">
          <div className="max-w-2xl">
            <h2 className="font-display-hero text-3xl font-semibold leading-tight text-[#1e1a1a] [text-wrap:balance] sm:text-4xl">
              {t('timetableHeading', lang)}
            </h2>
            <p className="mt-2.5 text-sm text-[#5c5350] sm:text-base">
              {t('timetableSubheading', lang)}
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#d6cec9] bg-[#f8f5f3]">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#d6cec9] text-xs font-medium text-[#6f6561]">
                  <th className="px-5 py-4">{t('colBus', lang)}</th>
                  <th className="px-5 py-4">{t('colRoute', lang)}</th>
                  <th className="px-5 py-4">{t('colType', lang)}</th>
                  <th className="px-5 py-4">{t('colDep', lang)}</th>
                  <th className="px-5 py-4">{t('colArr', lang)}</th>
                  <th className="px-5 py-4">{t('colFare', lang)}</th>
                  <th className="px-5 py-4 text-right">{t('colAction', lang)}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3dcd7]">
                {buses.map((bus) => (
                  <tr
                    key={bus.id}
                    className="transition-colors hover:bg-[#efeae6]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#1e1a1a]">{bus.name[lang]}</p>
                      <p className="text-xs text-[#6f6561] tabular-nums">
                        {bus.code} · {bus.busNumber}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[#2d2727]">{bus.route[lang]}</td>
                    <td className="px-5 py-4 text-[#5c5350]">
                      {bus.category === 'leyland'
                        ? t('categoryLeyland', lang)
                        : t('categoryLuxury', lang)}
                    </td>
                    <td className="px-5 py-4 tabular-nums font-semibold text-[#1e1a1a]">
                      {bus.departureTime}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-[#3f3836]">
                      {bus.arrivalTime}
                    </td>
                    <td className="px-5 py-4 tabular-nums font-semibold text-[#1e1a1a]">
                      {formatLkr(bus.fareLkr)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectBus(bus)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1e1a1a] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#c42a2a]"
                      >
                        {t('bookNow', lang)}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
