// Indian Railways Station Mapping, Curated Major Train Schedules & Crowd-Aware Seat Estimator
// Schedules are representative reference timetables; live berth status must always be verified on IRCTC.

import { predictCrowdForDate } from '../engines/crowd-predictor.js';
import { ORIGIN_CITIES, TEMPLE_MAP } from './temples.js';

export const IRCTC_BOOKING_URL = 'https://www.irctc.co.in/nget/train-search';

export const ORIGIN_STATIONS = {
  hyderabad: { code: 'SC', name: 'Secunderabad Jn / Hyderabad', cityLabel: 'Hyderabad' },
  bengaluru: { code: 'SBC', name: 'KSR Bengaluru City Jn', cityLabel: 'Bengaluru' },
  chennai: { code: 'MAS', name: 'MGR Chennai Central', cityLabel: 'Chennai' },
  vijayawada: { code: 'BZA', name: 'Vijayawada Jn', cityLabel: 'Vijayawada' },
  mumbai: { code: 'CSMT', name: 'Mumbai CSMT / LTT / Dadar', cityLabel: 'Mumbai' },
  delhi: { code: 'NDLS', name: 'New Delhi / Hazrat Nizamuddin', cityLabel: 'New Delhi' },
  kolkata: { code: 'HWH', name: 'Howrah Jn / Shalimar', cityLabel: 'Kolkata' },
  pune: { code: 'PUNE', name: 'Pune Jn', cityLabel: 'Pune' }
};

export const TEMPLE_STATIONS = {
  ttd: { code: 'TPTY', name: 'Tirupati Main', distanceKm: 24, altCode: 'RU (Renigunta — 15 km from town)', transferNote: 'Frequent APSRTC buses & cabs from TPTY / RU up Alipiri Ghat to Tirumala (45–60 mins).' },
  sabarimala: { code: 'CNGR', name: 'Chengannur', distanceKm: 86, altCode: 'KTYM (Kottayam — 96 km)', transferNote: 'KSRTC Sabarimala specials run round-the-clock from CNGR/KTYM to Pamba base (2.5–3 hrs).' },
  vaishnodevi: { code: 'SVDK', name: 'Shri Mata Vaishno Devi Katra', distanceKm: 2, altCode: 'JAT (Jammu Tawi — 48 km)', transferNote: 'Auto/e-rickshaw from SVDK station directly to Banganga checkpost (10 mins).' },
  kashi: { code: 'BSB', name: 'Varanasi Junction', distanceKm: 4.5, altCode: 'BSBS (Banaras — 5 km)', transferNote: 'E-rickshaw / auto to Godowlia or Maidagin gate; walk final 400m corridor lane.' },
  shirdi: { code: 'SNSI', name: 'Sainagar Shirdi', distanceKm: 3, altCode: 'KPG (Kopargaon — 16 km)', transferNote: 'Saibaba Sansthan free shuttle buses & autos from SNSI station (10 mins).' },
  hrce_madurai: { code: 'MDU', name: 'Madurai Junction', distanceKm: 1.5, altCode: '', transferNote: 'Walkable or 5-min auto from MDU East exit to West/East Gopuram towers.' },
  hrce_rameswaram: { code: 'RMM', name: 'Rameswaram', distanceKm: 1.5, altCode: 'MNM (Manamadurai Jn)', transferNote: 'Short auto or 15-min walk from RMM station to Agni Theertham & East Gate.' },
  hrce_palani: { code: 'PLNI', name: 'Palani', distanceKm: 2, altCode: 'DG (Dindigul — 58 km)', transferNote: 'Auto to Adipadaram foothills, then Winch/Rope Car/Steps to hilltop shrine.' },
  srisailam: { code: 'MRK', name: 'Markapur Road', distanceKm: 84, altCode: 'KRNT (Kurnool City — 180 km)', transferNote: 'APSRTC/TGSRTC buses from MRK/KRNT via Nallamala Ghat (2.5–4.5 hrs; daylight preferred).' },
  yadadri: { code: 'YDD', name: 'Yadadri (Raigir)', distanceKm: 6, altCode: 'SC (Secunderabad — 60 km)', transferNote: 'MMTS/Express to Raigir/Bhongir, then electric auto or TGSRTC hill shuttle.' },
  kanaka_durga: { code: 'BZA', name: 'Vijayawada Junction', distanceKm: 2.5, altCode: '', transferNote: 'City bus/auto to Canal Road base, then free Devasthanam ghat shuttle uphill.' },
  bhadrachalam: { code: 'BDCR', name: 'Bhadrachalam Road (Kothagudem)', distanceKm: 40, altCode: 'KMT (Khammam — 115 km)', transferNote: 'Frequent TGSRTC Express/Palle Velugu buses from BDCR to Bhadrachalam (1 hr).' },
  simhachalam: { code: 'VSKP', name: 'Visakhapatnam Junction', distanceKm: 16, altCode: 'SCM (Simhachalam — 5 km)', transferNote: 'City bus 28/300C or cab from VSKP to Simhachalam Foothills + ghat bus.' },
  puri_jagannath: { code: 'PURI', name: 'Puri', distanceKm: 2.5, altCode: 'KUR (Khurda Road — 44 km)', transferNote: 'E-rickshaw along Grand Road directly to Singhadwara (Lion Gate) in 10 mins.' },
  somnath: { code: 'SMNH', name: 'Somnath', distanceKm: 2, altCode: 'VRL (Veraval Jn — 6 km)', transferNote: 'Auto/e-rickshaw from SMNH (5 mins) or VRL (15 mins) to Somnath Trust gate.' },
  ujjain_mahakal: { code: 'UJN', name: 'Ujjain Junction', distanceKm: 2, altCode: 'INDB (Indore — 55 km)', transferNote: 'Auto/e-rickshaw from UJN to Mahakal Lok corridor entry (10 mins).' },
  kedarnath: { code: 'YNRK', name: 'Yog Nagari Rishikesh', distanceKm: 216, altCode: 'HW (Haridwar — 240 km)', transferNote: 'Road journey via Rudraprayag to Sonprayag (~8–10 hrs), shuttle to Gaurikund, then 16 km trek/heli.' },
  siddhivinayak: { code: 'DR', name: 'Dadar (CR/WR)', distanceKm: 1.8, altCode: 'DDR (Dadar Western)', transferNote: '5–10 min taxi/BEST bus from Dadar West to Prabhadevi temple gate.' }
};

export const TRAIN_QUOTAS = [
  { id: 'GN', label: 'GN — General Quota', shortLabel: 'GN', advanceDays: 60 },
  { id: 'TQ', label: 'TQ — Tatkal Quota (opens 1 day prior)', shortLabel: 'TQ', advanceDays: 1 },
  { id: 'SS', label: 'SS — Senior Citizen / Lower Berth', shortLabel: 'SS', advanceDays: 60 }
];

const DAILY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Representative major train services mapped across ORIGIN_CITIES -> 18 temples
export const TRAIN_SCHEDULES = [
  // Tirupati (TPTY)
  { number: '12734', name: 'Narayanadri SF Express', originId: 'hyderabad', templeId: 'ttd', fromCode: 'SC', toCode: 'TPTY', departure: '18:05', arrival: '06:00', duration: '11h 55m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 385, '3A': 1020, '2A': 1445 }, note: 'Popular overnight family train to Tirupati' },
  { number: '12797', name: 'Venkatadri SF Express', originId: 'hyderabad', templeId: 'ttd', fromCode: 'KCG', toCode: 'TPTY', departure: '20:05', arrival: '07:40', duration: '11h 35m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 390, '3A': 1045, '2A': 1480 }, note: 'Morning arrival suits 10 AM SED slots' },
  { number: '20701', name: 'Vande Bharat Express (SC–TPTY)', originId: 'hyderabad', templeId: 'ttd', fromCode: 'SC', toCode: 'TPTY', departure: '06:10', arrival: '14:40', duration: '8h 30m', days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], classes: ['CC'], fareHint: { CC: 1680 }, note: 'Fastest daytime seating train (Tue off)' },
  { number: '16057', name: 'Saptagiri Express', originId: 'chennai', templeId: 'ttd', fromCode: 'MAS', toCode: 'TPTY', departure: '06:25', arrival: '10:00', duration: '3h 35m', days: DAILY, classes: ['CC'], fareHint: { CC: 315 }, note: 'Quick morning intercity from Chennai' },
  { number: '16203', name: 'Garudadri Express', originId: 'chennai', templeId: 'ttd', fromCode: 'MAS', toCode: 'TPTY', departure: '16:35', arrival: '20:10', duration: '3h 35m', days: DAILY, classes: ['CC'], fareHint: { CC: 315 }, note: 'Evening arrival ideal for next-morning darshan' },
  { number: '17406', name: 'Krishna Express', originId: 'vijayawada', templeId: 'ttd', fromCode: 'BZA', toCode: 'TPTY', departure: '12:55', arrival: '21:15', duration: '8h 20m', days: DAILY, classes: ['SL', '3A', 'CC'], fareHint: { SL: 255, '3A': 680, CC: 540 }, note: 'Convenient daytime service via Nellore' },
  { number: '12734', name: 'Narayanadri SF Express', originId: 'vijayawada', templeId: 'ttd', fromCode: 'BZA', toCode: 'TPTY', departure: '23:15', arrival: '06:00', duration: '6h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 265, '3A': 710, '2A': 1020 }, note: 'Direct overnight run from Vijayawada' },
  { number: '07414', name: 'SMVB–TPTY Special / Seshadri Exp', originId: 'bengaluru', templeId: 'ttd', fromCode: 'SBC', toCode: 'TPTY', departure: '12:20', arrival: '18:55', duration: '6h 35m', days: DAILY, classes: ['SL', '3A', 'CC'], fareHint: { SL: 235, '3A': 625, CC: 495 }, note: 'Via Katpadi / Chittoor' },
  { number: '22159', name: 'CSMT–Chennai SF (change RU)', originId: 'mumbai', templeId: 'ttd', fromCode: 'CSMT', toCode: 'RU', departure: '12:45', arrival: '08:30', duration: '19h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 530, '3A': 1420, '2A': 2050 }, note: 'Alight Renigunta (RU), 15 km cab to TPTY' },
  { number: '12626', name: 'Kerala Express (to RU)', originId: 'delhi', templeId: 'ttd', fromCode: 'NDLS', toCode: 'RU', departure: '20:10', arrival: '04:05', duration: '31h 55m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 790, '3A': 2090, '2A': 3020 }, note: 'Daily superfast via Renigunta' },
  { number: '12863', name: 'HWH–SMVB SF (to RU)', originId: 'kolkata', templeId: 'ttd', fromCode: 'HWH', toCode: 'RU', departure: '22:45', arrival: '00:25', duration: '25h 40m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 685, '3A': 1810, '2A': 2610 }, note: 'Daily East Coast route via Vizag & Renigunta' },
  { number: '11013', name: 'LTT–Coimbatore / Udyan (to RU)', originId: 'pune', templeId: 'ttd', fromCode: 'PUNE', toCode: 'RU', departure: '01:50', arrival: '19:40', duration: '17h 50m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 495, '3A': 1315, '2A': 1890 }, note: 'Via Solapur & Cuddapah' },

  // Sabarimala (CNGR)
  { number: '17230', name: 'Sabari Express', originId: 'hyderabad', templeId: 'sabarimala', fromCode: 'SC', toCode: 'CNGR', departure: '12:20', arrival: '14:40', duration: '26h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 640, '3A': 1680, '2A': 2410 }, note: 'Classic pilgrimage express from Telangana/AP' },
  { number: '17230', name: 'Sabari Express', originId: 'vijayawada', templeId: 'sabarimala', fromCode: 'BZA', toCode: 'CNGR', departure: '18:35', arrival: '14:40', duration: '20h 05m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 525, '3A': 1390, '2A': 1995 }, note: 'Direct boarding from Vijayawada Jn' },
  { number: '12623', name: 'Trivandrum Mail', originId: 'chennai', templeId: 'sabarimala', fromCode: 'MAS', toCode: 'CNGR', departure: '19:45', arrival: '08:28', duration: '12h 43m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 425, '3A': 1120, '2A': 1615 }, note: 'Reaches CNGR in morning for KSRTC Pamba shuttle' },
  { number: '16315', name: 'KSR Bengaluru–Kochuveli Exp', originId: 'bengaluru', templeId: 'sabarimala', fromCode: 'SBC', toCode: 'CNGR', departure: '17:00', arrival: '05:45', duration: '12h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 410, '3A': 1085, '2A': 1550 }, note: 'Overnight train directly to Chengannur' },
  { number: '16345', name: 'Netravati Express', originId: 'mumbai', templeId: 'sabarimala', fromCode: 'LTT', toCode: 'CNGR', departure: '11:40', arrival: '14:55', duration: '27h 15m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 680, '3A': 1795, '2A': 2590 }, note: 'Scenic Konkan Railway route' },
  { number: '12626', name: 'Kerala Express', originId: 'delhi', templeId: 'sabarimala', fromCode: 'NDLS', toCode: 'CNGR', departure: '20:10', arrival: '18:30', duration: '46h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 960, '3A': 2540, '2A': 3680 }, note: 'Direct through-train to Chengannur' },

  // Vaishno Devi (SVDK)
  { number: '22439', name: 'Vande Bharat Express (NDLS–SVDK)', originId: 'delhi', templeId: 'vaishnodevi', fromCode: 'NDLS', toCode: 'SVDK', departure: '06:00', arrival: '14:00', duration: '8h 00m', days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat', 'Sun'], classes: ['CC'], fareHint: { CC: 1620 }, note: 'Fastest daytime express (Wed off)' },
  { number: '12445', name: 'Uttar Sampark Kranti', originId: 'delhi', templeId: 'vaishnodevi', fromCode: 'NDLS', toCode: 'SVDK', departure: '20:50', arrival: '07:55', duration: '11h 05m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 380, '3A': 995, '2A': 1420 }, note: 'Most popular overnight pilgrim train' },
  { number: '12471', name: 'Swaraj Express', originId: 'mumbai', templeId: 'vaishnodevi', fromCode: 'BDTS', toCode: 'SVDK', departure: '11:00', arrival: '16:15', duration: '29h 15m', days: ['Sun', 'Mon', 'Thu', 'Fri'], classes: ['SL', '3A', '2A'], fareHint: { SL: 750, '3A': 1975, '2A': 2850 }, note: 'Direct Mumbai to Katra via NDLS' },
  { number: '12919', name: 'Malwa SF Express', originId: 'delhi', templeId: 'vaishnodevi', fromCode: 'NDLS', toCode: 'SVDK', departure: '04:30', arrival: '16:35', duration: '12h 05m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 375, '3A': 990, '2A': 1410 }, note: 'Daytime option from New Delhi' },
  { number: '12751', name: 'NED–JAT Humsafar (via SC)', originId: 'hyderabad', templeId: 'vaishnodevi', fromCode: 'SC', toCode: 'JAT', departure: '11:30', arrival: '02:05', duration: '38h 35m', days: ['Fri'], classes: ['3A'], fareHint: { '3A': 2410 }, note: 'Weekly direct option; alight Jammu Tawi + bus' },

  // Kashi Vishwanath (BSB)
  { number: '12559', name: 'Shiv Ganga SF Express', originId: 'delhi', templeId: 'kashi', fromCode: 'NDLS', toCode: 'BSBS', departure: '20:05', arrival: '06:25', duration: '10h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 425, '3A': 1120, '2A': 1615 }, note: 'Direct overnight run to Banaras station' },
  { number: '22436', name: 'Vande Bharat Express (NDLS–BSB)', originId: 'delhi', templeId: 'kashi', fromCode: 'NDLS', toCode: 'BSB', departure: '06:00', arrival: '14:00', duration: '8h 00m', days: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat', 'Sun'], classes: ['CC'], fareHint: { CC: 1750 }, note: 'Flagship fast train (Thu off)' },
  { number: '12791', name: 'Secunderabad–Danapur SF', originId: 'hyderabad', templeId: 'kashi', fromCode: 'SC', toCode: 'BSB', departure: '09:25', arrival: '15:00', duration: '29h 35m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 695, '3A': 1840, '2A': 2650 }, note: 'Direct daily connection from Secunderabad' },
  { number: '12321', name: 'Mumbai Mail (via Prayagraj)', originId: 'mumbai', templeId: 'kashi', fromCode: 'CSMT', toCode: 'DDU', departure: '22:15', arrival: '22:45', duration: '24h 30m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 640, '3A': 1690, '2A': 2430 }, note: 'Alight DDU (18 km cab/auto to Kashi)' },
  { number: '12167', name: 'LTT–Banaras SF Express', originId: 'mumbai', templeId: 'kashi', fromCode: 'LTT', toCode: 'BSBS', departure: '22:45', arrival: '01:25', duration: '26h 40m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 650, '3A': 1720, '2A': 2480 }, note: 'Daily direct Mumbai to Varanasi/Banaras' },
  { number: '13009', name: 'Doon Express / Vibhuti (HWH–BSB)', originId: 'kolkata', templeId: 'kashi', fromCode: 'HWH', toCode: 'BSB', departure: '20:00', arrival: '07:45', duration: '11h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 405, '3A': 1075, '2A': 1540 }, note: 'Overnight Kolkata to Varanasi Jn' },
  { number: '12295', name: 'Sanghamitra SF Express', originId: 'bengaluru', templeId: 'kashi', fromCode: 'SBC', toCode: 'DDU', departure: '09:15', arrival: '04:05', duration: '42h 50m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 880, '3A': 2310, '2A': 3320 }, note: 'Via Chennai/Vijayawada; alight Pt. DDU Jn' },
  { number: '12295', name: 'Sanghamitra SF Express', originId: 'chennai', templeId: 'kashi', fromCode: 'MAS', toCode: 'DDU', departure: '15:35', arrival: '04:05', duration: '36h 30m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 790, '3A': 2090, '2A': 3010 }, note: 'Direct through-train via Vijayawada' },

  // Shirdi Sai Baba (SNSI)
  { number: '22223', name: 'Vande Bharat Express (CSMT–SNSI)', originId: 'mumbai', templeId: 'shirdi', fromCode: 'CSMT', toCode: 'SNSI', departure: '06:20', arrival: '11:40', duration: '5h 20m', days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], classes: ['CC'], fareHint: { CC: 975 }, note: 'Fast morning express (Tue off)' },
  { number: '17002', name: 'Secunderabad–SNSI Express', originId: 'hyderabad', templeId: 'shirdi', fromCode: 'SC', toCode: 'SNSI', departure: '16:45', arrival: '09:10', duration: '16h 25m', days: ['Fri', 'Sun'], classes: ['SL', '3A', '2A'], fareHint: { SL: 460, '3A': 1220, '2A': 1760 }, note: 'Direct overnight run to Sainagar Shirdi' },
  { number: '22601', name: 'MAS–SNSI SF Express', originId: 'chennai', templeId: 'shirdi', fromCode: 'MAS', toCode: 'SNSI', departure: '10:20', arrival: '11:30', duration: '25h 10m', days: ['Wed'], classes: ['SL', '3A', '2A'], fareHint: { SL: 620, '3A': 1640, '2A': 2360 }, note: 'Weekly direct express from Chennai' },
  { number: '16217', name: 'Mysuru–SNSI Weekly Exp', originId: 'bengaluru', templeId: 'shirdi', fromCode: 'SBC', toCode: 'SNSI', departure: '08:30', arrival: '11:30', duration: '27h 00m', days: ['Mon'], classes: ['SL', '3A', '2A'], fareHint: { SL: 590, '3A': 1560, '2A': 2240 }, note: 'Direct sleeper/AC option to Shirdi' },
  { number: '11041', name: 'Pune–SNSI / Dadar–SNSI Exp', originId: 'pune', templeId: 'shirdi', fromCode: 'PUNE', toCode: 'KPG', departure: '17:50', arrival: '23:25', duration: '5h 35m', days: DAILY, classes: ['SL', '3A', 'CC'], fareHint: { SL: 215, '3A': 560, CC: 440 }, note: 'Alight Kopargaon (16 km shuttle to Shirdi)' },
  { number: '12627', name: 'Karnataka Exp (to KPG)', originId: 'delhi', templeId: 'shirdi', fromCode: 'NDLS', toCode: 'KPG', departure: '20:20', arrival: '14:40', duration: '18h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 560, '3A': 1480, '2A': 2130 }, note: 'Daily run to Kopargaon' },

  // Madurai Meenakshi (MDU)
  { number: '12637', name: 'Pandian SF Express', originId: 'chennai', templeId: 'hrce_madurai', fromCode: 'MS', toCode: 'MDU', departure: '21:40', arrival: '05:25', duration: '7h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 315, '3A': 835, '2A': 1190 }, note: 'Iconic overnight train to Madurai' },
  { number: '20627', name: 'Vande Bharat Express (MS–NCJ)', originId: 'chennai', templeId: 'hrce_madurai', fromCode: 'MS', toCode: 'MDU', departure: '05:00', arrival: '10:45', duration: '5h 45m', days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat', 'Sun'], classes: ['CC'], fareHint: { CC: 1210 }, note: 'Fastest day chair-car to Madurai' },
  { number: '16236', name: 'Tuticorin Express', originId: 'bengaluru', templeId: 'hrce_madurai', fromCode: 'SBC', toCode: 'MDU', departure: '21:15', arrival: '06:25', duration: '9h 10m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 325, '3A': 860, '2A': 1235 }, note: 'Convenient overnight arrival for morning darshan' },
  { number: '16794', name: 'HYB–MDU / Kacheguda–MDU Weekly', originId: 'hyderabad', templeId: 'hrce_madurai', fromCode: 'KCG', toCode: 'MDU', departure: '06:05', arrival: '03:50', duration: '21h 45m', days: ['Mon'], classes: ['SL', '3A', '2A'], fareHint: { SL: 555, '3A': 1470, '2A': 2110 }, note: 'Direct route from Telangana' },

  // Rameswaram (RMM)
  { number: '22661', name: 'Sethu SF Express', originId: 'chennai', templeId: 'hrce_rameswaram', fromCode: 'MS', toCode: 'RMM', departure: '17:45', arrival: '04:30', duration: '10h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 355, '3A': 940, '2A': 1345 }, note: 'Iconic evening train crossing Pamban bridge' },
  { number: '16751', name: 'Rameswaram Express', originId: 'chennai', templeId: 'hrce_rameswaram', fromCode: 'MS', toCode: 'RMM', departure: '19:15', arrival: '08:15', duration: '13h 00m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 345, '3A': 915, '2A': 1310 }, note: 'Scenic morning entry over Pamban sea strait' },
  { number: '16779', name: 'Tirupati–Rameswaram Meenakshi Exp', originId: 'hyderabad', templeId: 'hrce_rameswaram', fromCode: 'TPTY', toCode: 'RMM', departure: '10:40', arrival: '04:10', duration: '17h 30m', days: ['Mon', 'Thu', 'Sat'], classes: ['SL', '3A', '2A'], fareHint: { SL: 430, '3A': 1140, '2A': 1640 }, note: 'Popular combo route from Tirupati' },

  // Palani Murugan (PLNI)
  { number: '22651', name: 'MAS–Palakkad SF (via Palani)', originId: 'chennai', templeId: 'hrce_palani', fromCode: 'MAS', toCode: 'PLNI', departure: '21:40', arrival: '06:50', duration: '9h 10m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 340, '3A': 895, '2A': 1280 }, note: 'Overnight train directly into Palani' },
  { number: '16343', name: 'Amritha Express', originId: 'bengaluru', templeId: 'hrce_palani', fromCode: 'SBC', toCode: 'PLNI', departure: '22:00', arrival: '05:45', duration: '7h 45m', days: ['Fri', 'Sat', 'Sun'], classes: ['SL', '3A'], fareHint: { SL: 270, '3A': 715 }, note: 'Easy weekend connect via Pollachi' },

  // Srisailam (MRK)
  { number: '12785', name: 'KCG–YPR / Venkatadri (to KRNT)', originId: 'hyderabad', templeId: 'srisailam', fromCode: 'SC', toCode: 'KRNT', departure: '19:05', arrival: '23:10', duration: '4h 05m', days: DAILY, classes: ['SL', '3A', 'CC'], fareHint: { SL: 195, '3A': 520, CC: 410 }, note: 'Alight Kurnool City, then 4h bus to Srisailam' },
  { number: '17215', name: 'BZA–DMM Express (to MRK)', originId: 'vijayawada', templeId: 'srisailam', fromCode: 'BZA', toCode: 'MRK', departure: '23:10', arrival: '03:20', duration: '4h 10m', days: DAILY, classes: ['SL', '3A'], fareHint: { SL: 175, '3A': 505 }, note: 'Alight Markapur Road + 84 km ghat bus' },
  { number: '17603', name: 'KCG–YNK / SBC Express (to KRNT)', originId: 'bengaluru', templeId: 'srisailam', fromCode: 'SBC', toCode: 'KRNT', departure: '20:20', arrival: '03:40', duration: '7h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 290, '3A': 760, '2A': 1095 }, note: 'Early morning arrival at Kurnool for APSRTC' },

  // Yadadri (YDD / SC)
  { number: '17202', name: 'Golconda Express (to Yadadri/BG)', originId: 'hyderabad', templeId: 'yadadri', fromCode: 'SC', toCode: 'BG', departure: '13:05', arrival: '13:52', duration: '0h 47m', days: DAILY, classes: ['CC'], fareHint: { CC: 225 }, note: 'Bhongir/Raigir stop; 14 km auto to hill' },
  { number: '12727', name: 'Godavari Express (to BG/SC)', originId: 'vijayawada', templeId: 'yadadri', fromCode: 'BZA', toCode: 'SC', departure: '00:15', arrival: '05:30', duration: '5h 15m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 245, '3A': 650, '2A': 935 }, note: 'Frequent TGSRTC buses from SC to Yadadri (1.5h)' },

  // Kanaka Durga (BZA)
  { number: '12714', name: 'Satavahana SF Express', originId: 'hyderabad', templeId: 'kanaka_durga', fromCode: 'SC', toCode: 'BZA', departure: '06:25', arrival: '12:00', duration: '5h 35m', days: DAILY, classes: ['CC'], fareHint: { CC: 485 }, note: 'Fast day train; 2.5 km auto to ghat gate' },
  { number: '12842', name: 'Coromandel Express', originId: 'chennai', templeId: 'kanaka_durga', fromCode: 'MAS', toCode: 'BZA', departure: '07:00', arrival: '13:00', duration: '6h 00m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 280, '3A': 740, '2A': 1060 }, note: 'Smooth coastal day journey to BZA' },
  { number: '12841', name: 'Coromandel Express', originId: 'kolkata', templeId: 'kanaka_durga', fromCode: 'SHM', toCode: 'BZA', departure: '15:20', arrival: '10:35', duration: '19h 15m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 575, '3A': 1520, '2A': 2190 }, note: 'Direct East Coast express to Vijayawada' },

  // Bhadrachalam (BDCR)
  { number: '17201', name: 'Golconda / Manuguru Intercity', originId: 'hyderabad', templeId: 'bhadrachalam', fromCode: 'SC', toCode: 'BDCR', departure: '14:15', arrival: '19:15', duration: '5h 00m', days: DAILY, classes: ['CC'], fareHint: { CC: 320 }, note: 'Alight Kothagudem/BDCR + 1h bus to temple' },
  { number: '12728', name: 'SC–VSKP Godavari (to KMT)', originId: 'vijayawada', templeId: 'bhadrachalam', fromCode: 'BZA', toCode: 'KMT', departure: '05:45', arrival: '07:20', duration: '1h 35m', days: DAILY, classes: ['SL', '3A', 'CC'], fareHint: { SL: 145, '3A': 505, CC: 270 }, note: 'Khammam hub + direct TGSRTC to Bhadrachalam' },

  // Simhachalam (VSKP)
  { number: '12728', name: 'Godavari SF Express', originId: 'hyderabad', templeId: 'simhachalam', fromCode: 'SC', toCode: 'VSKP', departure: '17:05', arrival: '05:25', duration: '12h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 405, '3A': 1075, '2A': 1545 }, note: 'Premier overnight run to Visakhapatnam' },
  { number: '12718', name: 'Ratnachal SF Express', originId: 'vijayawada', templeId: 'simhachalam', fromCode: 'BZA', toCode: 'VSKP', departure: '06:15', arrival: '12:20', duration: '6h 05m', days: DAILY, classes: ['CC'], fareHint: { CC: 505 }, note: 'Daytime intercity along Godavari delta' },
  { number: '12841', name: 'Coromandel Express', originId: 'kolkata', templeId: 'simhachalam', fromCode: 'SHM', toCode: 'VSKP', departure: '15:20', arrival: '04:15', duration: '12h 55m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 465, '3A': 1230, '2A': 1770 }, note: 'Overnight train directly into VSKP' },
  { number: '12842', name: 'Coromandel Express', originId: 'chennai', templeId: 'simhachalam', fromCode: 'MAS', toCode: 'VSKP', departure: '07:00', arrival: '19:45', duration: '12h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 435, '3A': 1150, '2A': 1650 }, note: 'Daytime express via Vijayawada' },

  // Puri Jagannath (PURI)
  { number: '12801', name: 'Purushottam SF Express', originId: 'delhi', templeId: 'puri_jagannath', fromCode: 'NDLS', toCode: 'PURI', departure: '22:40', arrival: '05:25', duration: '30h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 760, '3A': 2010, '2A': 2890 }, note: 'Direct Delhi to Puri via Gaya' },
  { number: '12837', name: 'Howrah–Puri SF Express', originId: 'kolkata', templeId: 'puri_jagannath', fromCode: 'HWH', toCode: 'PURI', departure: '22:35', arrival: '07:10', duration: '8h 35m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 330, '3A': 875, '2A': 1255 }, note: 'Classic overnight Jagannath pilgrim train' },
  { number: '22895', name: 'Vande Bharat Express (HWH–PURI)', originId: 'kolkata', templeId: 'puri_jagannath', fromCode: 'HWH', toCode: 'PURI', departure: '06:10', arrival: '12:35', duration: '6h 25m', days: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat', 'Sun'], classes: ['CC'], fareHint: { CC: 1430 }, note: 'Fast daytime run (Thu off)' },
  { number: '12704', name: 'Falaknuma SF (change BBS/KUR)', originId: 'hyderabad', templeId: 'puri_jagannath', fromCode: 'SC', toCode: 'KUR', departure: '15:55', arrival: '08:15', duration: '16h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 530, '3A': 1405, '2A': 2020 }, note: 'Alight Khurda Road, 45-min local/cab to Puri' },
  { number: '12844', name: 'Puri–ADI / East Coast', originId: 'vijayawada', templeId: 'puri_jagannath', fromCode: 'BZA', toCode: 'PURI', departure: '21:55', arrival: '11:30', duration: '13h 35m', days: ['Tue', 'Thu', 'Sat'], classes: ['SL', '3A', '2A'], fareHint: { SL: 440, '3A': 1165, '2A': 1670 }, note: 'Overnight East Coast connection' },

  // Somnath (SMNH / VRL)
  { number: '11464', name: 'Jabalpur–Somnath Express', originId: 'mumbai', templeId: 'somnath', fromCode: 'ADI', toCode: 'SMNH', departure: '09:50', arrival: '18:05', duration: '8h 15m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 270, '3A': 715, '2A': 1025 }, note: 'Connect via Ahmedabad (ADI) to SMNH' },
  { number: '22957', name: 'Somnath SF Express', originId: 'mumbai', templeId: 'somnath', fromCode: 'CSMT', toCode: 'VRL', departure: '16:15', arrival: '09:30', duration: '17h 15m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 510, '3A': 1350, '2A': 1945 }, note: 'Popular Saurashtra Mail connect to Veraval' },
  { number: '19204', name: 'Okha–VRL / Saurashtra Mail', originId: 'delhi', templeId: 'somnath', fromCode: 'NDLS', toCode: 'VRL', departure: '21:40', arrival: '20:15', duration: '22h 35m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 650, '3A': 1720, '2A': 2470 }, note: 'Connect via Rajkot/ADI to Veraval' },

  // Ujjain Mahakal (UJN)
  { number: '12919', name: 'Malwa SF Express', originId: 'delhi', templeId: 'ujjain_mahakal', fromCode: 'NDLS', toCode: 'UJN', departure: '20:30', arrival: '09:15', duration: '12h 45m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 445, '3A': 1175, '2A': 1685 }, note: 'Overnight train straight to Ujjain Jn' },
  { number: '12961', name: 'Avantika SF Express', originId: 'mumbai', templeId: 'ujjain_mahakal', fromCode: 'MMCT', toCode: 'UJN', departure: '20:55', arrival: '07:20', duration: '10h 25m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 415, '3A': 1095, '2A': 1570 }, note: 'Best overnight train for morning Mahakal Lok' },
  { number: '22943', name: 'Daund–Indore (via Pune/Ujjain)', originId: 'pune', templeId: 'ujjain_mahakal', fromCode: 'PUNE', toCode: 'UJN', departure: '15:25', arrival: '06:50', duration: '15h 25m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 465, '3A': 1230, '2A': 1765 }, note: 'Direct overnight Pune to Ujjain' },
  { number: '12720', name: 'Hyderabad–Jaipur SF', originId: 'hyderabad', templeId: 'ujjain_mahakal', fromCode: 'SC', toCode: 'UJN', departure: '20:25', arrival: '15:00', duration: '18h 35m', days: ['Mon', 'Wed'], classes: ['SL', '3A', '2A'], fareHint: { SL: 530, '3A': 1405, '2A': 2020 }, note: 'Direct bi-weekly express via Ratlam/Bhopal' },

  // Kedarnath (YNRK / HW)
  { number: '12017', name: 'Dehradun Shatabdi (to HW)', originId: 'delhi', templeId: 'kedarnath', fromCode: 'NDLS', toCode: 'HW', departure: '06:45', arrival: '11:25', duration: '4h 40m', days: DAILY, classes: ['CC'], fareHint: { CC: 710 }, note: 'Haridwar hub; GMOU hill bus to Sonprayag (8–9h)' },
  { number: '19031', name: 'Yoga Express (to YNRK)', originId: 'delhi', templeId: 'kedarnath', fromCode: 'NDLS', toCode: 'YNRK', departure: '05:05', arrival: '12:05', duration: '7h 00m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 245, '3A': 645, '2A': 930 }, note: 'Direct into Yog Nagari Rishikesh' },
  { number: '12627', name: 'Karnataka / Nanda Devi (via NDLS)', originId: 'mumbai', templeId: 'kedarnath', fromCode: 'BDTS', toCode: 'HW', departure: '23:25', arrival: '20:45', duration: '21h 20m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 685, '3A': 1810, '2A': 2600 }, note: 'Haridwar Bandra Express; overnight rest before hill drive' },
  { number: '13009', name: 'Doon Express (HWH–YNRK)', originId: 'kolkata', templeId: 'kedarnath', fromCode: 'HWH', toCode: 'YNRK', departure: '20:25', arrival: '06:05', duration: '33h 40m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 675, '3A': 1780, '2A': 2560 }, note: 'Direct East India train to Rishikesh' },

  // Siddhivinayak Mumbai (DR / CSMT)
  { number: '12124', name: 'Deccan Queen SF Express', originId: 'pune', templeId: 'siddhivinayak', fromCode: 'PUNE', toCode: 'DR', departure: '07:15', arrival: '10:25', duration: '3h 10m', days: DAILY, classes: ['CC'], fareHint: { CC: 380 }, note: 'Fast iconic Pune–Dadar morning express' },
  { number: '12702', name: 'Hussainsagar SF Express', originId: 'hyderabad', templeId: 'siddhivinayak', fromCode: 'HYB', toCode: 'DR', departure: '14:45', arrival: '04:45', duration: '14h 00m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 440, '3A': 1165, '2A': 1675 }, note: 'Alight Dadar directly (1.8 km to temple)' },
  { number: '12952', name: 'Mumbai Tejas Rajdhani', originId: 'delhi', templeId: 'siddhivinayak', fromCode: 'NDLS', toCode: 'MMCT', departure: '16:55', arrival: '08:35', duration: '15h 40m', days: DAILY, classes: ['3A', '2A'], fareHint: { '3A': 2850, '2A': 3920 }, note: 'Premier overnight service to Mumbai Central' },
  { number: '11014', name: 'Coimbatore–LTT Express', originId: 'bengaluru', templeId: 'siddhivinayak', fromCode: 'SBC', toCode: 'LTT', departure: '16:00', arrival: '14:00', duration: '22h 00m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 550, '3A': 1455, '2A': 2095 }, note: 'Short local/cab from LTT to Prabhadevi' },
  { number: '12164', name: 'MAS–LTT SF Express', originId: 'chennai', templeId: 'siddhivinayak', fromCode: 'MAS', toCode: 'DR', departure: '18:25', arrival: '15:55', duration: '21h 30m', days: DAILY, classes: ['SL', '3A', '2A'], fareHint: { SL: 585, '3A': 1550, '2A': 2230 }, note: 'Direct Dadar arrival' }
];

function computeDaysAhead(dateStr, referenceDateStr) {
  const target = Date.parse(`${dateStr}T00:00:00Z`);
  const ref = referenceDateStr
    ? Date.parse(`${referenceDateStr}T00:00:00Z`)
    : Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
  if (Number.isNaN(target) || Number.isNaN(ref)) return 14;
  return Math.round((target - ref) / 86400000);
}

/**
 * Estimates IRCTC berth availability using PilgrimMate's crowd predictor + days before travel + quota.
 */
export function estimateTrainAvailability(temple, dateStr, quota = 'GN', trainClass = '3A', referenceDateStr = null) {
  if (!temple) {
    return { status: 'AVL', label: 'AVL (Check IRCTC)', badgeClass: 'badge-low', detail: 'Estimate unavailable' };
  }
  const crowd = predictCrowdForDate(temple, dateStr);
  if (crowd.isClosedSeason) {
    return { status: 'CLOSED', label: 'OFF-SEASON', badgeClass: 'badge-high', detail: crowd.limitedScheduleNote };
  }

  const daysAhead = computeDaysAhead(dateStr, referenceDateStr);
  const classPenalty = { SL: 18, '3A': 8, '2A': 2, CC: 4 }[trainClass] ?? 8;

  if (quota === 'TQ') {
    if (daysAhead > 1) {
      return {
        status: 'TQ-WAIT',
        label: 'TQ OPENS D-1',
        badgeClass: 'badge-medium',
        detail: 'Tatkal opens at 10:00 AM (AC) / 11:00 AM (SL) one day prior to train origin departure.'
      };
    }
    const tqScore = crowd.score + classPenalty;
    if (tqScore >= 82) return { status: 'WL', label: 'WL 18–35', badgeClass: 'badge-high', detail: 'Heavy Tatkal rush; log in 5 mins before window.' };
    if (tqScore >= 62) return { status: 'RAC', label: 'RAC / FAST', badgeClass: 'badge-medium', detail: 'Tatkal seats sell out within minutes.' };
    return { status: 'AVL', label: 'AVL 12–28', badgeClass: 'badge-low', detail: 'Fair Tatkal opening chance on quieter midweek.' };
  }

  // Senior Citizen (SS) lower berth quota preserves dedicated berths earlier
  const quotaBonus = quota === 'SS' ? -14 : 0;
  // Further out -> higher availability; last-minute -> tighter
  const timePressure = daysAhead < 0 ? 40 : daysAhead <= 3 ? 28 : daysAhead <= 10 ? 16 : daysAhead <= 25 ? 6 : daysAhead <= 45 ? -4 : -12;
  const demandIndex = crowd.score + classPenalty + timePressure + quotaBonus;

  if (demandIndex >= 84) {
    const wlNum = Math.min(95, Math.max(8, Math.round((demandIndex - 74) * 2.1)));
    return { status: 'WL', label: `WL ${wlNum}`, badgeClass: 'badge-high', detail: `High ${crowd.level.toLowerCase()} crowd & booking pressure (${daysAhead}d out).` };
  }
  if (demandIndex >= 62) {
    const racNum = Math.min(48, Math.max(4, Math.round((demandIndex - 56) * 1.4)));
    return { status: 'RAC', label: `RAC ${racNum}`, badgeClass: 'badge-medium', detail: `Moderate demand; lower/side berths tighten ${daysAhead}d before departure.` };
  }
  const seats = Math.max(8, Math.min(140, Math.round((86 - demandIndex) * 1.9)));
  return { status: 'AVL', label: `AVL ${seats}`, badgeClass: 'badge-low', detail: `Healthy availability estimate (${crowd.level} crowd · ${Math.max(0, daysAhead)}d ahead).` };
}

export function getTrainsForQuery({ originId = 'hyderabad', templeId = 'ttd', dateStr = '2027-01-20', quota = 'GN' } = {}) {
  const temple = TEMPLE_MAP[templeId];
  const station = TEMPLE_STATIONS[templeId];
  const originStation = ORIGIN_STATIONS[originId] || ORIGIN_STATIONS.hyderabad;
  const direct = TRAIN_SCHEDULES.filter((tr) => tr.templeId === templeId && tr.originId === originId);
  const usedFallback = direct.length === 0;
  const list = usedFallback
    ? TRAIN_SCHEDULES.filter((tr) => tr.templeId === templeId)
    : direct;

  const dayShort = new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });

  return {
    temple,
    station,
    originStation,
    usedFallback,
    originCityLabel: ORIGIN_CITIES.find((c) => c.id === originId)?.name || originId,
    trains: list.map((tr) => {
      const runsOnDay = tr.days.includes(dayShort);
      const classAvailability = tr.classes.map((cls) => ({
        cls,
        fare: tr.fareHint[cls] || 0,
        avail: estimateTrainAvailability(temple, dateStr, quota, cls)
      }));
      const primaryOriginName = ORIGIN_STATIONS[tr.originId]?.cityLabel || tr.originId;
      return {
        ...tr,
        runsOnDay,
        boardingHubLabel: primaryOriginName,
        classAvailability
      };
    })
  };
}
