export type Language = 'si' | 'en';

export interface LocalizedText {
  en: string;
  si: string;
}

export const UI_COPY = {
  brandName: {
    en: 'Chandana Jayalath Express',
    si: 'චන්දන ජයලත් එක්ස්ප්‍රස්',
  },
  brandShort: {
    en: 'CJE',
    si: 'චන්දන එක්ස්ප්‍රස්',
  },
  heroWord: {
    en: 'RIDE EXPRESS',
    si: 'සුවපහසු ගමනක්',
  },
  heroHint: {
    en: 'Click any bus to explore interior & schedule',
    si: 'බස් රථයේ ඇතුළත සහ වේලාවන් බැලීමට ක්ලික් කරන්න',
  },
  navFleet: {
    en: 'Fleet Yard',
    si: 'බස් යාඩ් එක',
  },
  navSchedule: {
    en: 'Timetable',
    si: 'කාලසටහන',
  },
  navBookings: {
    en: 'Bookings',
    si: 'වෙන්කිරීම්',
  },
  prevBus: {
    en: 'Previous bus',
    si: 'පෙර බස් රථය',
  },
  nextBus: {
    en: 'Next bus',
    si: 'ඊළඟ බස් රථය',
  },
  specPanelTitle: {
    en: 'Coach Details',
    si: 'බස් රථයේ විස්තර',
  },
  exploreAndBook: {
    en: 'Inspect & Book',
    si: 'විස්තර / වෙන්කරන්න',
  },
  bookNow: {
    en: 'Book Now',
    si: 'දැන් වෙන්කරන්න',
  },
  departure: {
    en: 'Departure',
    si: 'පිටත්වීම',
  },
  arrival: {
    en: 'Arrival',
    si: 'ළඟා වීම',
  },
  route: {
    en: 'Route',
    si: 'මාර්ගය',
  },
  duration: {
    en: 'Duration',
    si: 'ගමන් කාලය',
  },
  fare: {
    en: 'Fare / Seat',
    si: 'ගාස්තුව',
  },
  seats: {
    en: 'Seats',
    si: 'ආසන',
  },
  fleetHeading: {
    en: 'The Complete Bus Yard',
    si: 'චන්දන ජයලත් බස් සමූහය',
  },
  fleetSubheading: {
    en: 'Five dependable Ashok Leyland express buses and five high-deck Luxury AC coaches operating daily across Sri Lanka.',
    si: 'දිවයින පුරා දිනපතා ධාවනය වන අශෝක් ලේලන්ඩ් එක්ස්ප්‍රස් බස් 5ක් සහ ලක්සරි ඒසී බස් 5ක්.',
  },
  filterAll: {
    en: 'All Buses (10)',
    si: 'සියලුම බස් (10)',
  },
  filterLeyland: {
    en: 'Leyland Express (5)',
    si: 'ලේලන්ඩ් බස් (5)',
  },
  filterLuxury: {
    en: 'Luxury AC (5)',
    si: 'ලක්සරි ඒසී (5)',
  },
  categoryLeyland: {
    en: 'Ashok Leyland Express',
    si: 'අශෝක් ලේලන්ඩ් එක්ස්ප්‍රස්',
  },
  categoryLuxury: {
    en: 'Luxury AC Coach',
    si: 'ලක්සරි ඒසී කෝච්',
  },
  viewDetails: {
    en: 'Open Showcase',
    si: 'විස්තර බලන්න',
  },
  timetableHeading: {
    en: 'Daily Departure Board',
    si: 'දෛනික පිටත්වීමේ කාලසටහන',
  },
  timetableSubheading: {
    en: 'Select any service below to launch the interactive cabin tour and reserve your seat.',
    si: 'ඕනෑම බස් සේවාවක් තෝරා ඇතුළත පෙනුම බලා ආසනය වෙන්කරගන්න.',
  },
  colBus: {
    en: 'Bus / Service',
    si: 'බස් රථය',
  },
  colRoute: {
    en: 'Route',
    si: 'මාර්ගය',
  },
  colType: {
    en: 'Class',
    si: 'වර්ගය',
  },
  colDep: {
    en: 'Departs',
    si: 'පිටත්වීම',
  },
  colArr: {
    en: 'Arrives',
    si: 'ළඟා වීම',
  },
  colFare: {
    en: 'Fare',
    si: 'ගාස්තුව',
  },
  colAction: {
    en: 'Action',
    si: 'වෙන්කිරීම',
  },
  // Configurator modal tabs
  tabOverview: {
    en: 'Exterior',
    si: 'බාහිර පෙනුම',
  },
  tabWheels: {
    en: 'Wheels',
    si: 'රෝද / චැසිය',
  },
  tabInterior: {
    en: 'Interior',
    si: 'ඇතුළත පෙනුම',
  },
  tabFinish: {
    en: 'Schedule & Book',
    si: 'කාලසටහන / වෙන්කිරීම',
  },
  nextStep: {
    en: 'Next step',
    si: 'ඊළඟ පියවර',
  },
  closeModal: {
    en: 'Close',
    si: 'වසන්න',
  },
  selectAnotherBus: {
    en: 'Switch bus livery',
    si: 'වෙනත් බස් රථයක් තෝරන්න',
  },
  wheelsTitle: {
    en: 'Suspension & Wheel Architecture',
    si: 'රෝද, තිරිංග සහ සස්පෙන්ෂන්',
  },
  wheelSpecSet: {
    en: 'Wheel Set',
    si: 'රෝද වර්ගය',
  },
  engineSpec: {
    en: 'Engine',
    si: 'එන්ජිම',
  },
  suspensionSpec: {
    en: 'Suspension',
    si: 'සස්පෙන්ෂන්',
  },
  brakingSpec: {
    en: 'Braking',
    si: 'තිරිංග පද්ධතිය',
  },
  interiorHint: {
    en: 'Select a cabin zone to zoom into details',
    si: 'විස්තර බැලීමට කැබින් කොටසක් තෝරන්න',
  },
  boardingPoint: {
    en: 'Boarding Point',
    si: 'නැගීමේ ස්ථානය',
  },
  intermediateStops: {
    en: 'Major Stops',
    si: 'ප්‍රධාන නැවතුම්',
  },
  amenities: {
    en: 'Onboard Comfort',
    si: 'පහසුකම්',
  },
  busNumber: {
    en: 'Bus No.',
    si: 'බස් අංකය',
  },
  driverHotLine: {
    en: 'Depot Hotline',
    si: 'යාඩ් දුරකථන',
  },
  seatMapTitle: {
    en: 'Select Your Seats',
    si: 'ඔබේ ආසන තෝරන්න',
  },
  seatAvailable: {
    en: 'Available',
    si: 'ලබාගත හැක',
  },
  seatSelected: {
    en: 'Selected',
    si: 'තෝරාගත්',
  },
  seatBooked: {
    en: 'Reserved',
    si: 'වෙන්කර ඇත',
  },
  driverSeat: {
    en: 'Driver',
    si: 'රියදුරු',
  },
  passengerName: {
    en: 'Passenger Name',
    si: 'මගියාගේ නම',
  },
  passengerNamePlaceholder: {
    en: 'e.g. Nimal Perera',
    si: 'උදා: නිමල් පෙරේරා',
  },
  phoneNumber: {
    en: 'Mobile Number',
    si: 'දුරකථන අංකය',
  },
  phonePlaceholder: {
    en: '077 123 4567',
    si: '077 123 4567',
  },
  travelDate: {
    en: 'Travel Date',
    si: 'ගමන් දිනය',
  },
  selectedSeatsLabel: {
    en: 'Selected Seats',
    si: 'තෝරාගත් ආසන',
  },
  noneSelected: {
    en: 'None selected',
    si: 'තෝරා නැත',
  },
  totalFare: {
    en: 'Total Fare',
    si: 'මුළු ගාස්තුව',
  },
  confirmBooking: {
    en: 'Confirm Seat Booking',
    si: 'ආසන වෙන්කිරීම තහවුරු කරන්න',
  },
  bookingSuccessTitle: {
    en: 'Booking Saved!',
    si: 'වෙන්කිරීම සාර්ථකයි!',
  },
  bookingSuccessSub: {
    en: 'Show this reference number at the boarding counter 15 minutes before departure.',
    si: 'පිටත්වීමට මිනිත්තු 15කට පෙර මෙම යොමු අංකය කවුන්ටරයට පෙන්වන්න.',
  },
  bookingRef: {
    en: 'Reference',
    si: 'යොමු අංකය',
  },
  bookAnother: {
    en: 'Book another seat',
    si: 'තවත් ආසනයක් වෙන්කරන්න',
  },
  viewMyBookings: {
    en: 'View My Bookings',
    si: 'මගේ වෙන්කිරීම් බලන්න',
  },
  myBookingsTitle: {
    en: 'Saved Bookings',
    si: 'මගේ වෙන්කිරීම්',
  },
  noBookingsTitle: {
    en: 'No bookings yet',
    si: 'තවමත් වෙන්කිරීම් නැත',
  },
  noBookingsSub: {
    en: 'Choose any bus from the hero or fleet yard to reserve your seat.',
    si: 'ඕනෑම බස් රථයක් තෝරා ඔබේ ආසනය වෙන්කරගන්න.',
  },
  cancelBooking: {
    en: 'Cancel',
    si: 'අවලංගු කරන්න',
  },
  errName: {
    en: 'Please enter the passenger name.',
    si: 'කරුණාකර මගියාගේ නම ඇතුළත් කරන්න.',
  },
  errPhone: {
    en: 'Enter a valid Sri Lankan mobile number (e.g. 0771234567).',
    si: 'නිවැරදි දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567).',
  },
  errSeats: {
    en: 'Please select at least 1 seat.',
    si: 'කරුණාකර අවම වශයෙන් ආසනයක් තෝරන්න.',
  },
  errDate: {
    en: 'Please choose a travel date.',
    si: 'කරුණාකර ගමන් දිනයක් තෝරන්න.',
  },
  footerTagline: {
    en: 'Safe, punctual intercity transport connecting Sri Lanka every day.',
    si: 'දිවයින පුරා ආරක්ෂිත සහ වේලාවට ධාවනය වන අන්තර් නගර බස් සේවාව.',
  },
  footerDepot: {
    en: 'Main Yard: Bastian Mawatha, Colombo 11',
    si: 'ප්‍රධාන බස් යාඩ් එක: බැස්ටියන් මාවත, කොළඹ 11',
  },
  footerCopyright: {
    en: '© 2026 Chandana Jayalath Express. All rights reserved.',
    si: '© 2026 චන්දන ජයලත් එක්ස්ප්‍රස්. සියලුම හිමිකම් ඇවිරිණි.',
  },
  liveCountLabel: {
    en: '10 Active Coaches',
    si: 'බස් රථ 10ක් සේවයේ',
  },
  chassisPreview: {
    en: 'Wheel & Chassis Inspection',
    si: 'රෝද සහ චැසි පරීක්ෂාව',
  },
} as const;

export function t(key: keyof typeof UI_COPY, lang: Language): string {
  return UI_COPY[key][lang];
}
