import { Trash2, X, Calendar, Clock, MapPin } from 'lucide-react';
import { t, type Language } from '../data/translations';
import { formatLkr, type SeatBookingRecord } from '../utils/bookingLogic';

interface BookingsDrawerProps {
  open: boolean;
  lang: Language;
  bookings: SeatBookingRecord[];
  onClose: () => void;
  onDeleteBooking: (id: string) => void;
}

export function BookingsDrawer({
  open,
  lang,
  bookings,
  onClose,
  onDeleteBooking,
}: BookingsDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('myBookingsTitle', lang)}
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#f4f1ee] text-[#1e1a1a] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dcd5d1] px-6 py-5">
          <div>
            <h2 className="font-display-hero text-xl font-semibold">
              {t('myBookingsTitle', lang)}
            </h2>
            <p className="text-xs text-[#6e6461]">{t('brandName', lang)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('closeModal', lang)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#cfc7c2] text-[#1e1a1a] hover:bg-[#e4dfdc]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {bookings.length === 0 ? (
            <div className="mt-16 text-center">
              <p className="font-display-hero text-lg font-semibold text-[#1e1a1a]">
                {t('noBookingsTitle', lang)}
              </p>
              <p className="mt-2 text-sm text-[#6e6461]">{t('noBookingsSub', lang)}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-[#dcd5d1] bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="tabular-nums text-xs font-bold text-[#c42a2a]">
                        {rec.refCode}
                      </p>
                      <h3 className="mt-0.5 font-semibold text-[#1e1a1a]">
                        {lang === 'si' ? rec.busNameSi : rec.busNameEn}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteBooking(rec.id)}
                      aria-label={`${t('cancelBooking', lang)} ${rec.refCode}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#8c827f] hover:bg-[#f4f1ee] hover:text-[#b91c1c]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-[#4f4845]">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#8c827f]" aria-hidden="true" />
                      <span>{lang === 'si' ? rec.routeSi : rec.routeEn}</span>
                    </p>
                    <p className="flex items-center gap-1.5 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-[#8c827f]" aria-hidden="true" />
                      <span>{rec.travelDate}</span>
                    </p>
                    <p className="flex items-center gap-1.5 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#8c827f]" aria-hidden="true" />
                      <span>
                        {rec.departureTime} → {rec.arrivalTime}
                      </span>
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#eee8e4] pt-2.5 text-xs">
                    <span className="font-medium text-[#342c2c]">
                      {rec.passengerName} · {rec.seats.join(', ')}
                    </span>
                    <span className="tabular-nums font-bold text-[#1e1a1a]">
                      {formatLkr(rec.totalFare)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
