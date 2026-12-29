import { useEffect, useState } from 'react';
import { FLEET_BUSES, type BusSpec } from './data/buses';
import type { Language } from './data/translations';
import {
  processAllFleetAssets,
  type ProcessedBusAsset,
} from './utils/busImageProcessor';
import {
  loadSavedBookings,
  saveBookings,
  type SeatBookingRecord,
} from './utils/bookingLogic';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { FleetYard } from './components/FleetYard';
import { BusConfiguratorModal } from './components/BusConfiguratorModal';
import { BookingsDrawer } from './components/BookingsDrawer';
import { Footer } from './components/Footer';

export default function App() {
  const [lang, setLang] = useState<Language>('si');
  const [assets, setAssets] = useState<Record<string, ProcessedBusAsset>>({});
  const [selectedBus, setSelectedBus] = useState<BusSpec | null>(null);
  const [bookings, setBookings] = useState<SeatBookingRecord[]>(() =>
    loadSavedBookings()
  );
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Sync html lang attribute for proper Sinhala/English font rendering
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Subtle header surface on scroll past top fold
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Process all 10 side-profile bus liveries (transparent cutout + metallic recoloring + ground shadows)
  useEffect(() => {
    let active = true;
    processAllFleetAssets(FLEET_BUSES, (busId, asset) => {
      if (!active) return;
      setAssets((prev) => (prev[busId] ? prev : { ...prev, [busId]: asset }));
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveBooking = (record: SeatBookingRecord) => {
    setBookings((prev) => {
      const next = [record, ...prev];
      saveBookings(next);
      return next;
    });
  };

  const handleDeleteBooking = (id: string) => {
    setBookings((prev) => {
      const next = prev.filter((b) => b.id !== id);
      saveBookings(next);
      return next;
    });
  };

  return (
    <div className="min-h-screen w-full bg-[#0c0b0e]">
      <Header
        lang={lang}
        onChangeLang={setLang}
        bookingCount={bookings.length}
        onOpenBookings={() => setBookingsOpen(true)}
        scrolled={scrolled}
      />

      <main>
        <HeroCarousel
          buses={FLEET_BUSES}
          assets={assets}
          lang={lang}
          paused={selectedBus !== null || bookingsOpen}
          onSelectBus={(bus) => setSelectedBus(bus)}
        />

        <FleetYard
          buses={FLEET_BUSES}
          assets={assets}
          lang={lang}
          onSelectBus={(bus) => setSelectedBus(bus)}
        />
      </main>

      <Footer lang={lang} />

      {selectedBus && (
        <BusConfiguratorModal
          initialBus={selectedBus}
          buses={FLEET_BUSES}
          assets={assets}
          lang={lang}
          existingBookings={bookings}
          onClose={() => setSelectedBus(null)}
          onSaveBooking={handleSaveBooking}
          onOpenBookings={() => setBookingsOpen(true)}
        />
      )}

      <BookingsDrawer
        open={bookingsOpen}
        lang={lang}
        bookings={bookings}
        onClose={() => setBookingsOpen(false)}
        onDeleteBooking={handleDeleteBooking}
      />
    </div>
  );
}
