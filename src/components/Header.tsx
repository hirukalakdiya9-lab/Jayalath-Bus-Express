import { Ticket } from 'lucide-react';
import { t, type Language } from '../data/translations';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  bookingCount: number;
  onOpenBookings: () => void;
  scrolled: boolean;
}

export function Header({
  lang,
  onChangeLang,
  bookingCount,
  onOpenBookings,
  scrolled,
}: HeaderProps) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#0e0c10]/90 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/30 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-[72px] sm:gap-4 sm:px-8">
        {/* Zone 1: Brand wordmark (single line, compact on narrow mobile) */}
        <a
          href="#hero"
          className="font-display-hero shrink-0 whitespace-nowrap text-sm font-medium tracking-wide text-white sm:text-xl"
        >
          <span className="sm:hidden">{t('brandShort', lang)}</span>
          <span className="hidden sm:inline">{t('brandName', lang)}</span>
        </a>

        {/* Zone 2: Minimal nav links on desktop */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-white/85 lg:flex"
        >
          <a
            href="#fleet"
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            {t('navFleet', lang)}
          </a>
          <a
            href="#timetable"
            className="whitespace-nowrap transition-colors hover:text-white"
          >
            {t('navSchedule', lang)}
          </a>
        </nav>

        {/* Zone 3: Two separate Sinhala & English buttons + Bookings button */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <div
            role="group"
            aria-label="Language selection"
            className="flex items-center gap-0.5 rounded-full bg-black/25 p-0.5 backdrop-blur-sm border border-white/15 sm:gap-1"
          >
            <button
              type="button"
              onClick={() => onChangeLang('si')}
              aria-pressed={lang === 'si'}
              className={`min-h-[32px] whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors sm:min-h-[34px] sm:px-3.5 sm:text-xs ${
                lang === 'si'
                  ? 'bg-white text-[#16140a]'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              සිංහල
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              className={`min-h-[32px] whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors sm:min-h-[34px] sm:px-3.5 sm:text-xs ${
                lang === 'en'
                  ? 'bg-white text-[#16140a]'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              English
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenBookings}
            aria-label={t('navBookings', lang)}
            className="flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 py-1.5 text-xs font-semibold text-[#16140a] transition-opacity hover:opacity-90 sm:min-h-[36px] sm:px-4"
          >
            <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t('navBookings', lang)}</span>
            {bookingCount > 0 && (
              <span className="tabular-nums font-bold">({bookingCount})</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
