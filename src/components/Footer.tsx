import { t, type Language } from '../data/translations';

interface FooterProps {
  lang: Language;
}

export function Footer({ lang }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#0b0a0d] px-4 py-12 text-[#b8b0b0] sm:px-8">
      <div className="mx-auto flex max-w-[1340px] flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display-hero text-xl font-semibold text-white">
            {t('brandName', lang)}
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#a89c9c]">
            {t('footerTagline', lang)}
          </p>
          <p className="mt-3 text-xs text-[#9c9292]">{t('footerDepot', lang)}</p>
        </div>

        <div className="flex flex-col gap-3 text-xs md:items-end">
          <div className="flex items-center gap-6 font-medium text-white/85">
            <a href="#hero" className="hover:text-white">
              {t('brandShort', lang)}
            </a>
            <a href="#fleet" className="hover:text-white">
              {t('navFleet', lang)}
            </a>
            <a href="#timetable" className="hover:text-white">
              {t('navSchedule', lang)}
            </a>
          </div>
          <p className="text-[#857d7d]">{t('footerCopyright', lang)}</p>
        </div>
      </div>
    </footer>
  );
}
