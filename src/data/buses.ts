import type { LocalizedText } from './translations';

export type BusCategory = 'leyland' | 'luxury';

export interface PaintTransform {
  /** Target hue in degrees [0..360] when recoloring saturated body panels */
  targetHue: number;
  /** Saturation multiplier relative to original body saturation */
  satScale: number;
  /** Lightness multiplier relative to original body lightness */
  lightScale: number;
  /** When true, keeps original generated studio paint untouched */
  useOriginalPaint?: boolean;
  /** Minimum pixel saturation required to be recolored (keeps chrome, tyres, glass intact) */
  minSat?: number;
}

export interface InteriorViewPreset {
  id: string;
  label: LocalizedText;
  sublabel: LocalizedText;
  image: string;
  /** Camera focal point & zoom inside the VANTA R interior circle-reveal stage */
  scale: number;
  originX: number;
  originY: number;
  /** Subtle tint filter for distinct cabin trim ambience */
  filter: string;
  swatchColor: string;
}

export interface BusSpec {
  id: string;
  code: string;
  category: BusCategory;
  name: LocalizedText;
  paintName: LocalizedText;
  /** Hero dynamic background hex (HalvenMotos) */
  pageColor: string;
  /** Dark stage background tint (VANTA R) */
  stageTone: string;
  /** Ticker dot accent */
  dotColor: string;
  /** Bus plate number */
  busNumber: string;
  /** Route & timing */
  route: LocalizedText;
  from: LocalizedText;
  to: LocalizedText;
  departureTime: string;
  arrivalTime: string;
  duration: LocalizedText;
  boardingPoint: LocalizedText;
  stops: LocalizedText[];
  /** Pricing & capacity */
  fareLkr: number;
  seatCount: number;
  /** Pre-reserved demo seat IDs so the seat picker looks realistic */
  reservedSeats: string[];
  /** Vehicle specifications */
  engine: LocalizedText;
  suspension: LocalizedText;
  braking: LocalizedText;
  wheelSet: LocalizedText;
  acSystem: LocalizedText;
  amenities: LocalizedText[];
  /** Asset processing */
  baseImage: string;
  flipHorizontal?: boolean;
  /** Original normalized wheel hub coordinates (fraction of source image BEFORE flip) */
  srcFrontHubX: number;
  srcRearHubX: number;
  srcHubY: number;
  srcGroundY: number;
  paint: PaintTransform;
  /** Interior photo & interactive slider presets */
  interiorImage: string;
  interiorViews: InteriorViewPreset[];
}

export const IMG_LEYLAND_EXPRESS = '/src/assets/images/leyland_express_side_1798544816135.jpg';
export const IMG_LEYLAND_SAPPHIRE = '/src/assets/images/leyland_sapphire_side_1798544816344.jpg';
export const IMG_LUXURY_EMERALD = '/src/assets/images/luxury_ac_emerald_side_1798544816454.jpg';
export const IMG_LUXURY_COPPER = '/src/assets/images/luxury_ac_copper_side_1798544816183.jpg';
export const IMG_INTERIOR_LUXURY = '/src/assets/images/bus_interior_luxury_1798544816862.jpg';
export const IMG_INTERIOR_LEYLAND = '/src/assets/images/bus_interior_leyland_1798544819080.jpg';

function buildLeylandInteriors(): InteriorViewPreset[] {
  return [
    {
      id: 'aisle',
      label: { en: 'Express Cabin', si: 'සම්පූර්ණ කැබිනය' },
      sublabel: { en: 'Wide aisle & high-back seats', si: 'පුළුල් ආසන පේළි' },
      image: IMG_INTERIOR_LEYLAND,
      scale: 1.0,
      originX: 50,
      originY: 50,
      filter: 'none',
      swatchColor: '#6f2438',
    },
    {
      id: 'seats',
      label: { en: 'Fabric Cushion', si: 'ආසන සැලසුම' },
      sublabel: { en: 'Headrest & legroom pitch', si: 'සුවපහසු හිස් ආධාරක' },
      image: IMG_INTERIOR_LEYLAND,
      scale: 1.62,
      originX: 24,
      originY: 66,
      filter: 'contrast(1.06) saturate(1.08)',
      swatchColor: '#8d2d45',
    },
    {
      id: 'cockpit',
      label: { en: 'Front View', si: 'ඉදිරිපස දසුන' },
      sublabel: { en: 'Panoramic road windshield', si: 'පැහැදිලි මාර්ග දසුන' },
      image: IMG_INTERIOR_LEYLAND,
      scale: 1.85,
      originX: 50,
      originY: 42,
      filter: 'brightness(1.03)',
      swatchColor: '#3f4956',
    },
    {
      id: 'roof',
      label: { en: 'LED & Luggage', si: 'ආලෝක සහ ගමන් මලු' },
      sublabel: { en: 'Overhead rails & roof LEDs', si: 'උඩු රාක්ක සහ LED ආලෝක' },
      image: IMG_INTERIOR_LEYLAND,
      scale: 1.55,
      originX: 50,
      originY: 20,
      filter: 'saturate(0.95) contrast(1.05)',
      swatchColor: '#253244',
    },
    {
      id: 'night',
      label: { en: 'Night Cruise', si: 'රාත්‍රී ගමන' },
      sublabel: { en: 'Soft dimmed cabin lighting', si: 'සිසිල් රාත්‍රී ආලෝකය' },
      image: IMG_INTERIOR_LEYLAND,
      scale: 1.32,
      originX: 68,
      originY: 56,
      filter: 'brightness(0.76) contrast(1.14) hue-rotate(-8deg)',
      swatchColor: '#1f2336',
    },
  ];
}

function buildLuxuryInteriors(): InteriorViewPreset[] {
  return [
    {
      id: 'salon',
      label: { en: 'Executive Lounge', si: 'එක්සිකියුටිව් කැබිනය' },
      sublabel: { en: 'Diamond-quilted captain seats', si: 'සුවපහසු ලෙදර් ආසන' },
      image: IMG_INTERIOR_LUXURY,
      scale: 1.0,
      originX: 50,
      originY: 50,
      filter: 'none',
      swatchColor: '#3a2d28',
    },
    {
      id: 'leather',
      label: { en: 'Leather Recline', si: 'ලෙදර් ආසන' },
      sublabel: { en: 'Red-stitched tray & footrest', si: 'මේසය සහ රෙක්ලයින් පහසුකම' },
      image: IMG_INTERIOR_LUXURY,
      scale: 1.64,
      originX: 25,
      originY: 66,
      filter: 'contrast(1.06) saturate(1.12)',
      swatchColor: '#692323',
    },
    {
      id: 'cockpit',
      label: { en: 'Highway Cockpit', si: 'අධිවේගී ඉදිරි දසුන' },
      sublabel: { en: 'Wide panoramic windshield', si: 'පුළුල් ඉදිරිපස වීදුරුව' },
      image: IMG_INTERIOR_LUXURY,
      scale: 1.9,
      originX: 50,
      originY: 46,
      filter: 'brightness(1.04) saturate(1.05)',
      swatchColor: '#3f4a52',
    },
    {
      id: 'cove',
      label: { en: 'AC & Ambient LED', si: 'AC සහ ආලෝක පද්ධතිය' },
      sublabel: { en: 'Dual-zone climate vents', si: 'ස්වාධීන වායුසමීකරණ කවුළු' },
      image: IMG_INTERIOR_LUXURY,
      scale: 1.6,
      originX: 50,
      originY: 16,
      filter: 'contrast(1.08) saturate(1.15)',
      swatchColor: '#7a542d',
    },
    {
      id: 'evening',
      label: { en: 'Sleeper Ambience', si: 'රාත්‍රී සුවපහසුව' },
      sublabel: { en: 'Privacy curtains & quiet ride', si: 'තිර රෙදි සහ නිහඬ ගමන' },
      image: IMG_INTERIOR_LUXURY,
      scale: 1.38,
      originX: 76,
      originY: 56,
      filter: 'brightness(0.8) contrast(1.12) saturate(0.9)',
      swatchColor: '#24252f',
    },
  ];
}

export const FLEET_BUSES: BusSpec[] = [
  // ======================== 5 ASHOK LEYLAND EXPRESS BUSES ========================
  {
    id: 'leyland-magenta',
    code: 'L-01',
    category: 'leyland',
    name: { en: 'Leyland Magenta Express', si: 'ලේලන්ඩ් මැජෙන්ටා එක්ස්ප්‍රස්' },
    paintName: { en: 'Magenta Satin', si: 'මැජෙන්ටා රතු' },
    pageColor: '#782956',
    stageTone: '#1b0913',
    dotColor: '#9e316d',
    busNumber: 'NB-4812',
    route: { en: 'Colombo — Kandy', si: 'කොළඹ — මහනුවර' },
    from: { en: 'Colombo', si: 'කොළඹ' },
    to: { en: 'Kandy', si: 'මහනුවර' },
    departureTime: '05:30 AM',
    arrivalTime: '08:45 AM',
    duration: { en: '3h 15m', si: 'පැය 3 මි. 15' },
    boardingPoint: { en: 'Bastian Mawatha Stand 04', si: 'බැස්ටියන් මාවත නැවතුම 04' },
    stops: [
      { en: 'Kadawatha', si: 'කඩවත' },
      { en: 'Nittambuwa', si: 'නිට්ටඹුව' },
      { en: 'Kegalle', si: 'කෑගල්ල' },
      { en: 'Peradeniya', si: 'පේරාදෙණිය' },
    ],
    fareLkr: 720,
    seatCount: 52,
    reservedSeats: ['A2', 'A3', 'B1', 'C4', 'D2', 'D3', 'E1', 'F3'],
    engine: { en: 'Hino 6-Cylinder Turbo', si: 'හිනෝ 6-සිලින්ඩර් ටර්බෝ' },
    suspension: { en: 'Heavy-Duty Leaf Spring', si: 'හෙවි-ඩියුටි ලීෆ් ස්ප්‍රින්ග්' },
    braking: { en: 'Dual-Line Air Brakes', si: 'ඩුවල් ලයින් එයාර් බ්‍රේක්' },
    wheelSet: { en: '10.00-20 Steel Express', si: '10.00-20 වානේ එක්ස්ප්‍රස් රෝද' },
    acSystem: { en: 'Forced Air Ventilation', si: 'සාමාන්‍ය වාතාශ්‍රය' },
    amenities: [
      { en: 'High-back seats', si: 'උස පිටුපස ආසන' },
      { en: 'USB charging points', si: 'USB චාජිං පහසුකම' },
      { en: 'Overhead luggage racks', si: 'ගමන් මලු රාක්ක' },
      { en: 'LED night lighting', si: 'LED රාත්‍රී ආලෝකය' },
    ],
    baseImage: IMG_LEYLAND_EXPRESS,
    srcFrontHubX: 0.228,
    srcRearHubX: 0.692,
    srcHubY: 0.742,
    srcGroundY: 0.808,
    paint: { targetHue: 342, satScale: 1, lightScale: 1, useOriginalPaint: true },
    interiorImage: IMG_INTERIOR_LEYLAND,
    interiorViews: buildLeylandInteriors(),
  },
  {
    id: 'leyland-sapphire',
    code: 'L-02',
    category: 'leyland',
    name: { en: 'Leyland Sapphire Runner', si: 'ලේලන්ඩ් සැෆයර් රනර්' },
    paintName: { en: 'Deep Sapphire', si: 'ගැඹුරු නිල්' },
    pageColor: '#0f3f7d',
    stageTone: '#081526',
    dotColor: '#1d5fb8',
    busNumber: 'ND-7290',
    route: { en: 'Colombo — Galle', si: 'කොළඹ — ගාල්ල' },
    from: { en: 'Colombo', si: 'කොළඹ' },
    to: { en: 'Galle', si: 'ගාල්ල' },
    departureTime: '06:15 AM',
    arrivalTime: '09:30 AM',
    duration: { en: '3h 15m', si: 'පැය 3 මි. 15' },
    boardingPoint: { en: 'Pettah Private Stand 02', si: 'පිටකොටුව පෞද්ගලික නැවතුම 02' },
    stops: [
      { en: 'Moratuwa', si: 'මොරටුව' },
      { en: 'Panadura', si: 'පානදුර' },
      { en: 'Kalutara', si: 'කළුතර' },
      { en: 'Ambalangoda', si: 'අම්බලන්ගොඩ' },
    ],
    fareLkr: 690,
    seatCount: 54,
    reservedSeats: ['A1', 'B3', 'B4', 'C2', 'E2', 'E3', 'G1'],
    engine: { en: 'Ashok Leyland H-Series 5.8L', si: 'අශෝක් ලේලන්ඩ් H-Series 5.8L' },
    suspension: { en: 'Reinforced Multi-Leaf', si: 'මල්ටි-ලීෆ් සස්පෙන්ෂන්' },
    braking: { en: 'Full Pneumatic Air', si: 'ෆුල් එයාර් බ්‍රේක්' },
    wheelSet: { en: '10.00-20 Alloy Disc', si: '10.00-20 ඇලෝයි ඩිස්ක් රෝද' },
    acSystem: { en: 'Panoramic Slide Windows', si: 'විවෘත කළ හැකි වීදුරු' },
    amenities: [
      { en: 'Direct coastal express', si: 'සෘජු මුහුදුබඩ එක්ස්ප්‍රස්' },
      { en: 'Onboard audio', si: 'ශ්‍රව්‍ය පද්ධතිය' },
      { en: 'Headrest covers', si: 'පිරිසිදු හිස් ආවරණ' },
      { en: 'Extra floor clearance', si: 'පුළුල් ඉඩකඩ' },
    ],
    baseImage: IMG_LEYLAND_SAPPHIRE,
    flipHorizontal: true,
    srcFrontHubX: 0.788,
    srcRearHubX: 0.315,
    srcHubY: 0.742,
    srcGroundY: 0.808,
    paint: { targetHue: 222, satScale: 1, lightScale: 1, useOriginalPaint: true },
    interiorImage: IMG_INTERIOR_LEYLAND,
    interiorViews: buildLeylandInteriors(),
  },
  {
    id: 'leyland-cocoa',
    code: 'L-03',
    category: 'leyland',
    name: { en: 'Leyland Cocoa Highland', si: 'ලේලන්ඩ් කොකෝවා හයිලන්ඩ්' },
    paintName: { en: 'Cocoa Copper', si: 'කොකෝවා තඹ' },
    pageColor: '#593429',
    stageTone: '#1b100c',
    dotColor: '#8d5342',
    busNumber: 'NC-3105',
    route: { en: 'Colombo — Nuwara Eliya', si: 'කොළඹ — නුවරඑළිය' },
    from: { en: 'Colombo', si: 'කොළඹ' },
    to: { en: 'Nuwara Eliya', si: 'නුවරඑළිය' },
    departureTime: '06:45 AM',
    arrivalTime: '12:15 PM',
    duration: { en: '5h 30m', si: 'පැය 5 මි. 30' },
    boardingPoint: { en: 'Bastian Mawatha Stand 07', si: 'බැස්ටියන් මාවත නැවතුම 07' },
    stops: [
      { en: 'Avissawella', si: 'අවිස්සාවේල්ල' },
      { en: 'Hatton', si: 'හැටන්' },
      { en: 'Talawakele', si: 'තලවකැලේ' },
      { en: 'Nanu Oya', si: 'නානුඔය' },
    ],
    fareLkr: 1150,
    seatCount: 49,
    reservedSeats: ['A4', 'C1', 'C2', 'D4', 'F2', 'G3', 'G4'],
    engine: { en: 'H-Series Hill-Torque 180hp', si: 'කඳුකර H-Series 180hp' },
    suspension: { en: 'Hill-Grade Stabilized', si: 'කඳුකර ස්ථාවර සස්පෙන්ෂන්' },
    braking: { en: 'Exhaust + Air Brakes', si: 'එක්සෝස්ට් සහ එයාර් බ්‍රේක්' },
    wheelSet: { en: 'Heavy Steel Mountain Grip', si: 'කඳුකර ග්‍රිප් වානේ රෝද' },
    acSystem: { en: 'Natural Hill Breeze', si: 'ස්වාභාවික සිසිලස' },
    amenities: [
      { en: 'Warm cabin curtains', si: 'ඝන තිර රෙදි' },
      { en: 'Wide luggage boot', si: 'විශාල ගමන් මලු කුටිය' },
      { en: 'Fog lamps equipped', si: 'මීදුම් ලාම්පු' },
      { en: 'Tea stop at Hatton', si: 'හැටන් හි තේ විවේකය' },
    ],
    baseImage: IMG_LEYLAND_EXPRESS,
    srcFrontHubX: 0.228,
    srcRearHubX: 0.692,
    srcHubY: 0.742,
    srcGroundY: 0.808,
    paint: { targetHue: 18, satScale: 0.78, lightScale: 0.9, minSat: 0.22 },
    interiorImage: IMG_INTERIOR_LEYLAND,
    interiorViews: buildLeylandInteriors(),
  },
  {
    id: 'leyland-crimson',
    code: 'L-04',
    category: 'leyland',
    name: { en: 'Leyland Crimson Arrow', si: 'ලේලන්ඩ් ක්‍රිම්සන් ඇරෝ' },
    paintName: { en: 'Amber Gold', si: 'රන්වන් කහ' },
    pageColor: '#8c5a18',
    stageTone: '#1c1207',
    dotColor: '#c98827',
    busNumber: 'NB-8841',
    route: { en: 'Colombo — Kurunegala', si: 'කොළඹ — කුරුණෑගල' },
    from: { en: 'Colombo', si: 'කොළඹ' },
    to: { en: 'Kurunegala', si: 'කුරුණෑගල' },
    departureTime: '08:00 AM',
    arrivalTime: '10:40 AM',
    duration: { en: '2h 40m', si: 'පැය 2 මි. 40' },
    boardingPoint: { en: 'Bastian Mawatha Stand 01', si: 'බැස්ටියන් මාවත නැවතුම 01' },
    stops: [
      { en: 'Peliyagoda', si: 'පෑලියගොඩ' },
      { en: 'Kadawatha', si: 'කඩවත' },
      { en: 'Mirigama', si: 'මීරිගම' },
      { en: 'Narammala', si: 'නාරම්මල' },
    ],
    fareLkr: 560,
    seatCount: 54,
    reservedSeats: ['A1', 'A2', 'B2', 'D1', 'E4', 'F1'],
    engine: { en: 'Ashok Leyland 6-Cyl Direct', si: 'අශෝක් ලේලන්ඩ් 6-සිලින්ඩර්' },
    suspension: { en: 'Balanced Express Leaf', si: 'සමබර ලීෆ් ස්ප්‍රින්ග්' },
    braking: { en: 'Dual-Circuit Air', si: 'ඩුවල් සර්කිට් එයාර් බ්‍රේක්' },
    wheelSet: { en: '10.00-20 Radial Steel', si: '10.00-20 රේඩියල් වානේ' },
    acSystem: { en: 'Ventilated Roof Hatch', si: 'වාතාශ්‍ර කවුළු' },
    amenities: [
      { en: 'Fast morning shuttle', si: 'වේගවත් උදෑසන සේවාව' },
      { en: 'Reading lights', si: 'කියවීමේ ආලෝක' },
      { en: 'Tinted UV windows', si: 'UV ආරක්ෂිත වීදුරු' },
      { en: 'USB chargers', si: 'USB චාජර්' },
    ],
    baseImage: IMG_LEYLAND_SAPPHIRE,
    flipHorizontal: true,
    srcFrontHubX: 0.788,
    srcRearHubX: 0.315,
    srcHubY: 0.742,
    srcGroundY: 0.808,
    paint: { targetHue: 36, satScale: 0.92, lightScale: 1.05, minSat: 0.25 },
    interiorImage: IMG_INTERIOR_LEYLAND,
    interiorViews: buildLeylandInteriors(),
  },
  {
    id: 'leyland-emerald',
    code: 'L-05',
    category: 'leyland',
    name: { en: 'Leyland Emerald Coast', si: 'ලේලන්ඩ් එමරල්ඩ් කෝස්ට්' },
    paintName: { en: 'Forest Emerald', si: 'වන කොළ' },
    pageColor: '#125444',
    stageTone: '#071813',
    dotColor: '#20896f',
    busNumber: 'NE-2094',
    route: { en: 'Colombo — Trincomalee', si: 'කොළඹ — ත්‍රිකුණාමලය' },
    from: { en: 'Colombo', si: 'කොළඹ' },
    to: { en: 'Trincomalee', si: 'ත්‍රිකුණාමලය' },
    departureTime: '09:30 PM',
    arrivalTime: '04:00 AM',
    duration: { en: '6h 30m', si: 'පැය 6 මි. 30' },
    boardingPoint: { en: 'Bastian Mawatha Night Bay', si: 'බැස්ටියන් මාවත රාත්‍රී නැවතුම' },
    stops: [
      { en: 'Kurunegala', si: 'කුරුණෑගල' },
      { en: 'Dambulla', si: 'දඹුල්ල' },
      { en: 'Habarana', si: 'හබරණ' },
      { en: 'Kantale', si: 'කන්තලේ' },
    ],
    fareLkr: 1420,
    seatCount: 52,
    reservedSeats: ['B1', 'B2', 'C3', 'C4', 'E1', 'E2', 'F4', 'G2'],
    engine: { en: 'Turbo Intercooler 200hp', si: 'ටර්බෝ ඉන්ටර්කූලර් 200hp' },
    suspension: { en: 'Long-Haul Comfort Leaf', si: 'දිගු දුර කම්ෆර්ට් සස්පෙන්ෂන්' },
    braking: { en: 'ABS Assisted Air', si: 'ABS සහිත එයාර් බ්‍රේක්' },
    wheelSet: { en: '10.00-20 Long-Range Steel', si: '10.00-20 දිගු දුර වානේ' },
    acSystem: { en: 'Night Airflow System', si: 'රාත්‍රී වාතාශ්‍ර පද්ධතිය' },
    amenities: [
      { en: 'Overnight express service', si: 'රාත්‍රී එක්ස්ප්‍රස් සේවාව' },
      { en: 'Dimmed LED aisle lights', si: 'මෘදු රාත්‍රී LED ආලෝක' },
      { en: 'Large under-body storage', si: 'විශාල බඩු කුටිය' },
      { en: 'GPS route tracking', si: 'GPS මාර්ග ආරක්ෂාව' },
    ],
    baseImage: IMG_LEYLAND_EXPRESS,
    srcFrontHubX: 0.228,
    srcRearHubX: 0.692,
    srcHubY: 0.742,
    srcGroundY: 0.808,
    paint: { targetHue: 158, satScale: 0.9, lightScale: 0.86, minSat: 0.22 },
    interiorImage: IMG_INTERIOR_LEYLAND,
    interiorViews: buildLeylandInteriors(),
  },

  // ======================== 5 LUXURY AC COACHES ========================
  {
    id: 'luxury-emerald',
    code: 'AC-01',
    category: 'luxury',
    name: { en: 'Emerald Highway AC', si: 'එමරල්ඩ් හයිවේ ඒසී' },
    paintName: { en: 'Teal Emerald', si: 'ටීල් එමරල්ඩ්' },
    pageColor: '#0e5b52',
    stageTone: '#071917',
    dotColor: '#199485',
    busNumber: 'ND-9901',
    route: { en: 'Colombo — Galle (Highway)', si: 'කොළඹ — ගාල්ල (අධිවේගී)' },
    from: { en: 'Makumbura', si: 'මාකුඹුර' },
    to: { en: 'Galle', si: 'ගාල්ල' },
    departureTime: '06:00 AM',
    arrivalTime: '07:40 AM',
    duration: { en: '1h 40m', si: 'පැය 1 මි. 40' },
    boardingPoint: { en: 'Makumbura Multimodal Bay 03', si: 'මාකුඹුර බහුමාදිලි මධ්‍යස්ථානය 03' },
    stops: [
      { en: 'Southern Expressway', si: 'දක්ෂිණ අධිවේගී මාර්ගය' },
      { en: 'Dodangoda Exit', si: 'දොඩංගොඩ පිවිසුම' },
      { en: 'Pinnaduwa Exit', si: 'පින්නදූව පිවිසුම' },
    ],
    fareLkr: 1350,
    seatCount: 45,
    reservedSeats: ['A1', 'A2', 'B3', 'C1', 'C2', 'D3', 'D4'],
    engine: { en: 'Euro-6 360hp Inline-6', si: 'Euro-6 360hp එන්ජිම' },
    suspension: { en: 'ECAS Electronic Air', si: 'ECAS ඉලෙක්ට්‍රොනික් එයාර්' },
    braking: { en: 'ABS + Retarder Disc', si: 'ABS සහ රිටාඩර් ඩිස්ක්' },
    wheelSet: { en: '295/80R22.5 Chrome Alloy', si: '295/80R22.5 ක්‍රෝම් ඇලෝයි' },
    acSystem: { en: 'Dual-Zone Climate AC', si: 'ද්විත්ව කලාප AC' },
    amenities: [
      { en: '3-axle ultra-smooth ride', si: 'අතිශය සුවපහසු ත්‍රි-ඇක්සල්' },
      { en: 'Reclining leather seats', si: 'ලෙදර් රෙක්ලයින් ආසන' },
      { en: 'Free onboard Wi-Fi', si: 'නොමිලේ Wi-Fi' },
      { en: 'Power outlets at every seat', si: 'සෑම ආසනයකටම චාජර්' },
    ],
    baseImage: IMG_LUXURY_EMERALD,
    srcFrontHubX: 0.264,
    srcRearHubX: 0.706,
    srcHubY: 0.728,
    srcGroundY: 0.796,
    paint: { targetHue: 168, satScale: 1, lightScale: 1, useOriginalPaint: true },
    interiorImage: IMG_INTERIOR_LUXURY,
    interiorViews: buildLuxuryInteriors(),
  },
  {
    id: 'luxury-copper',
    code: 'AC-02',
    category: 'luxury',
    name: { en: 'Copper Executive AC', si: 'කොපර් එක්සිකියුටිව් ඒසී' },
    paintName: { en: 'Burnt Copper', si: 'තඹ ලෝහමය' },
    pageColor: '#8c441c',
    stageTone: '#1b0d06',
    dotColor: '#c76128',
    busNumber: 'NC-8810',
    route: { en: 'Colombo — Jaffna (Luxury)', si: 'කොළඹ — යාපනය (ලක්සරි)' },
    from: { en: 'Colombo', si: 'කොළඹ' },
    to: { en: 'Jaffna', si: 'යාපනය' },
    departureTime: '08:30 PM',
    arrivalTime: '04:30 AM',
    duration: { en: '8h 00m', si: 'පැය 8 මි. 00' },
    boardingPoint: { en: 'Bastian Mawatha AC Gate 01', si: 'බැස්ටියන් මාවත AC ගේට්ටුව 01' },
    stops: [
      { en: 'Anuradhapura', si: 'අනුරාධපුරය' },
      { en: 'Vavuniya', si: 'වවුනියාව' },
      { en: 'Kilinochchi', si: 'කිලිනොච්චිය' },
    ],
    fareLkr: 2950,
    seatCount: 40,
    reservedSeats: ['A3', 'A4', 'B1', 'B2', 'D2', 'E3', 'F1', 'F2'],
    engine: { en: '400hp Executive Diesel', si: '400hp එක්සිකියුටිව් ඩීසල්' },
    suspension: { en: 'Adaptive Full Air', si: 'Adaptive ෆුල් එයාර්' },
    braking: { en: 'EBS Disc + Hill Assist', si: 'EBS ඩිස්ක් + හිල් ඇසිස්ට්' },
    wheelSet: { en: '295/80R22.5 Turbine Alloy', si: '295/80R22.5 ටර්බයින් ඇලෝයි' },
    acSystem: { en: 'Heated & Chilled Auto AC', si: 'ස්වයංක්‍රීය AC පද්ධතිය' },
    amenities: [
      { en: 'Captain sleeper-recline', si: 'කැප්ටන් රෙක්ලයින් ආසන' },
      { en: 'Complimentary blanket', si: 'සුවපහසු පොරෝනා' },
      { en: 'Bottled water included', si: 'නොමිලේ ජල බෝතලයක්' },
      { en: 'HD entertainment screen', si: 'HD වීඩියෝ තිරය' },
    ],
    baseImage: IMG_LUXURY_COPPER,
    srcFrontHubX: 0.281,
    srcRearHubX: 0.718,
    srcHubY: 0.726,
    srcGroundY: 0.798,
    paint: { targetHue: 22, satScale: 1, lightScale: 1, useOriginalPaint: true },
    interiorImage: IMG_INTERIOR_LUXURY,
    interiorViews: buildLuxuryInteriors(),
  },
  {
    id: 'luxury-violet',
    code: 'AC-03',
    category: 'luxury',
    name: { en: 'Royal Violet Highway AC', si: 'රෝයල් වයලට් හයිවේ ඒසී' },
    paintName: { en: 'Violet Pearl', si: 'දම් මුතු' },
    pageColor: '#5b44a7',
    stageTone: '#130e24',
    dotColor: '#7c62d4',
    busNumber: 'NE-5518',
    route: { en: 'Colombo — Matara (Highway)', si: 'කොළඹ — මාතර (අධිවේගී)' },
    from: { en: 'Makumbura', si: 'මාකුඹුර' },
    to: { en: 'Matara', si: 'මාතර' },
    departureTime: '07:15 AM',
    arrivalTime: '09:20 AM',
    duration: { en: '2h 05m', si: 'පැය 2 මි. 05' },
    boardingPoint: { en: 'Makumbura Multimodal Bay 05', si: 'මාකුඹුර බහුමාදිලි මධ්‍යස්ථානය 05' },
    stops: [
      { en: 'Southern Expressway', si: 'දක්ෂිණ අධිවේගී මාර්ගය' },
      { en: 'Imaduwa Exit', si: 'ඉමදූව පිවිසුම' },
      { en: 'Godagama Exit', si: 'ගොඩගම පිවිසුම' },
    ],
    fareLkr: 1580,
    seatCount: 45,
    reservedSeats: ['A2', 'B4', 'C3', 'D1', 'E2', 'E3'],
    engine: { en: 'Euro-6 360hp Quiet Drive', si: 'Euro-6 360hp නිහඬ එන්ජිම' },
    suspension: { en: 'Self-Leveling Air Ride', si: 'ස්වයංක්‍රීය එයාර් රයිඩ්' },
    braking: { en: 'All-Disc ABS/ESP', si: 'All-Disc ABS/ESP' },
    wheelSet: { en: '295/80R22.5 Forged Silver', si: '295/80R22.5 ෆෝජ්ඩ් ඇලෝයි' },
    acSystem: { en: 'Purified Cabin Climate', si: 'පිරිසිදු කැබින් AC' },
    amenities: [
      { en: 'USB-C fast charging', si: 'USB-C වේගවත් චාජිං' },
      { en: 'Noise-insulated glass', si: 'නිහඬ පැනොරැමික් වීදුරු' },
      { en: 'Folding tray tables', si: 'ආසන මේස පහසුකම' },
      { en: 'Free Wi-Fi hotspot', si: 'නොමිලේ Wi-Fi' },
    ],
    baseImage: IMG_LUXURY_EMERALD,
    srcFrontHubX: 0.264,
    srcRearHubX: 0.706,
    srcHubY: 0.728,
    srcGroundY: 0.796,
    paint: { targetHue: 256, satScale: 0.92, lightScale: 1.08, minSat: 0.16 },
    interiorImage: IMG_INTERIOR_LUXURY,
    interiorViews: buildLuxuryInteriors(),
  },
  {
    id: 'luxury-obsidian',
    code: 'AC-04',
    category: 'luxury',
    name: { en: 'Obsidian Kandy AC', si: 'ඔබ්සිඩියන් මහනුවර ඒසී' },
    paintName: { en: 'Midnight Sapphire', si: 'මිඩ්නයිට් නිල්' },
    pageColor: '#1f365c',
    stageTone: '#080e18',
    dotColor: '#3d63a1',
    busNumber: 'ND-6402',
    route: { en: 'Colombo — Kandy (AC)', si: 'කොළඹ — මහනුවර (ඒසී)' },
    from: { en: 'Colombo', si: 'කොළඹ' },
    to: { en: 'Kandy', si: 'මහනුවර' },
    departureTime: '10:00 AM',
    arrivalTime: '01:00 PM',
    duration: { en: '3h 00m', si: 'පැය 3 මි. 00' },
    boardingPoint: { en: 'Bastian Mawatha AC Gate 02', si: 'බැස්ටියන් මාවත AC ගේට්ටුව 02' },
    stops: [
      { en: 'Kadawatha', si: 'කඩවත' },
      { en: 'Kegalle Bypass', si: 'කෑගල්ල බයිපාස්' },
      { en: 'Peradeniya', si: 'පේරාදෙණිය' },
    ],
    fareLkr: 1450,
    seatCount: 40,
    reservedSeats: ['A1', 'A4', 'C2', 'C3', 'F3'],
    engine: { en: '380hp High-Torque Coach', si: '380hp කඳුකර කෝච් එන්ජිම' },
    suspension: { en: 'Dynamic Air Control', si: 'Dynamic එයාර් සස්පෙන්ෂන්' },
    braking: { en: 'Hydraulic Retarder + ABS', si: 'රිටාඩර් සහ ABS' },
    wheelSet: { en: '295/80R22.5 Executive Alloy', si: '295/80R22.5 එක්සිකියුටිව් ඇලෝයි' },
    acSystem: { en: 'Individual Roof Vents', si: 'පුද්ගලික AC කවුළු' },
    amenities: [
      { en: 'Executive legroom', si: 'පුළුල් පාද ඉඩකඩ' },
      { en: 'Refreshment stop', si: 'කෙටි ආහාර විවේකය' },
      { en: 'Ambient warm LED', si: 'මෘදු LED ආලෝකය' },
      { en: 'Express luggage tag', si: 'ආරක්ෂිත බඩු ටැග්' },
    ],
    baseImage: IMG_LUXURY_COPPER,
    srcFrontHubX: 0.281,
    srcRearHubX: 0.718,
    srcHubY: 0.726,
    srcGroundY: 0.798,
    paint: { targetHue: 215, satScale: 0.8, lightScale: 0.96, minSat: 0.16 },
    interiorImage: IMG_INTERIOR_LUXURY,
    interiorViews: buildLuxuryInteriors(),
  },
  {
    id: 'luxury-plum',
    code: 'AC-05',
    category: 'luxury',
    name: { en: 'Kataragama Night AC', si: 'කතරගම රාත්‍රී ඒසී' },
    paintName: { en: 'Ruby Plum', si: 'රූබි ප්ලම්' },
    pageColor: '#661d40',
    stageTone: '#190710',
    dotColor: '#a62f68',
    busNumber: 'NE-7725',
    route: { en: 'Colombo — Kataragama (Night AC)', si: 'කොළඹ — කතරගම (රාත්‍රී ඒසී)' },
    from: { en: 'Makumbura', si: 'මාකුඹුර' },
    to: { en: 'Kataragama', si: 'කතරගම' },
    departureTime: '09:00 PM',
    arrivalTime: '01:30 AM',
    duration: { en: '4h 30m', si: 'පැය 4 මි. 30' },
    boardingPoint: { en: 'Makumbura Multimodal Bay 01', si: 'මාකුඹුර බහුමාදිලි මධ්‍යස්ථානය 01' },
    stops: [
      { en: 'Southern Expressway', si: 'දක්ෂිණ අධිවේගී මාර්ගය' },
      { en: 'Hambantota', si: 'හම්බන්තොට' },
      { en: 'Tissamaharama', si: 'තිස්සමහාරාමය' },
    ],
    fareLkr: 2450,
    seatCount: 45,
    reservedSeats: ['A2', 'A3', 'B2', 'C1', 'D3', 'E1', 'E4', 'G1'],
    engine: { en: 'Euro-6 410hp Highway Spec', si: 'Euro-6 410hp හයිවේ එන්ජිම' },
    suspension: { en: 'Cloud-Soft Pneumatic', si: 'සුවපහසු එයාර් සස්පෙන්ෂන්' },
    braking: { en: 'Dual ABS + Cruise Brake', si: 'Dual ABS + කෲස් බ්‍රේක්' },
    wheelSet: { en: '295/80R22.5 Twin-Rear Alloy', si: '295/80R22.5 ට්වින් ඇලෝයි' },
    acSystem: { en: 'Night Whisper AC', si: 'නිහඬ රාත්‍රී AC' },
    amenities: [
      { en: 'Full recline night seats', si: 'රාත්‍රී සුවපහසු ආසන' },
      { en: 'Reading spot LEDs', si: 'පුද්ගලික LED ලාම්පු' },
      { en: 'USB & 230V sockets', si: 'USB සහ 230V සොකට්' },
      { en: 'Direct temple drop-off', si: 'කතරගම පූජා භූමියට සෘජුවම' },
    ],
    baseImage: IMG_LUXURY_EMERALD,
    srcFrontHubX: 0.264,
    srcRearHubX: 0.706,
    srcHubY: 0.728,
    srcGroundY: 0.796,
    paint: { targetHue: 332, satScale: 0.94, lightScale: 0.98, minSat: 0.16 },
    interiorImage: IMG_INTERIOR_LUXURY,
    interiorViews: buildLuxuryInteriors(),
  },
];

export const TOTAL_BUSES = FLEET_BUSES.length;
export const LEYLAND_COUNT = FLEET_BUSES.filter((b) => b.category === 'leyland').length;
export const LUXURY_COUNT = FLEET_BUSES.filter((b) => b.category === 'luxury').length;
