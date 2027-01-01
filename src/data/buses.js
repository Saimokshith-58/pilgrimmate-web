// Govt RTC (TGSRTC, APSRTC, KSRTC, TNSTC, MSRTC, UPSRTC, UTC, OSRTC, GSRTC) & AC Sleeper/Volvo Bus Schedules
// Covers all 18 temples + last-mile hill/ghat shuttles + crowd-powered seat availability estimator.

import { predictCrowdForDate } from '../engines/crowd-predictor.js';
import { ORIGIN_CITIES, TEMPLE_MAP } from './temples.js';

export const REDBUS_URL = 'https://www.redbus.in/';

export const RTC_OPERATORS = {
  TGSRTC: { code: 'TGSRTC', fullName: 'Telangana State RTC', url: 'https://www.tgsrtcbus.in/' },
  APSRTC: { code: 'APSRTC', fullName: 'Andhra Pradesh State RTC', url: 'https://www.apsrtconline.in/' },
  KSRTC_KA: { code: 'KSRTC (KA)', fullName: 'Karnataka State RTC', url: 'https://ksrtc.in/' },
  KSRTC_KL: { code: 'KSRTC (KL)', fullName: 'Kerala State RTC', url: 'https://online.keralartc.com/' },
  TNSTC: { code: 'TNSTC / SETC', fullName: 'Tamil Nadu State Transport Corp', url: 'https://www.tnstc.in/' },
  MSRTC: { code: 'MSRTC', fullName: 'Maharashtra State RTC', url: 'https://msrtc.maharashtra.gov.in/' },
  UPSRTC: { code: 'UPSRTC', fullName: 'Uttar Pradesh State RTC', url: 'https://www.onlineupsrtc.co.in/' },
  UTC: { code: 'UTC (UK)', fullName: 'Uttarakhand Transport Corp', url: 'https://utconline.uk.gov.in/' },
  OSRTC: { code: 'OSRTC', fullName: 'Odisha State RTC', url: 'https://www.osrtc.org/' },
  GSRTC: { code: 'GSRTC', fullName: 'Gujarat State RTC', url: 'https://gsrtc.in/' },
  PRIVATE: { code: 'RedBus AC', fullName: 'Private Volvo / AC Sleeper', url: REDBUS_URL }
};

export const GHAT_SHUTTLES = {
  ttd: {
    route: 'Tirupati Central Bus Stand / Alipiri → Tirumala Hills (22 km)',
    operator: 'APSRTC Sapthagiri Ghat Express (every 2 mins)',
    fare: '₹90 one-way / ₹160 return (Free electric shuttle inside Tirumala)',
    timing: '24/7 operation (Ghat gate check opens 03:00 AM – 12:00 AM)',
    seniorTip: 'Low-floor electric buses run between CRO, cottages & Vaikuntam Queue Complex.'
  },
  sabarimala: {
    route: 'Nilakkal Base Camp → Pamba River (22 km)',
    operator: 'KSRTC (KL) Chain Service (Non-AC & AC low-floor)',
    fare: '₹55–₹100 per trip (only authorized vehicles past Nilakkal)',
    timing: 'Continuous during Mandala–Makaravilakku & monthly opening dates',
    seniorTip: 'Hold Virtual-Q QR pass ready at Nilakkal; final 4.8 km trek starts from Pamba.'
  },
  vaishnodevi: {
    route: 'Katra Bus Stand → Banganga / Tarakote Entry (1.5–2 km)',
    operator: 'Shrine Board Auto / E-Rickshaw + Adhkuwari Battery Car',
    fare: 'Auto ₹50–₹100; Battery Car ₹354–₹450; Bhairon Ropeway ₹100 (official counters)',
    timing: 'Daylight battery car & ropeway slots; pre-book only at online.maavaishnodevi.org',
    seniorTip: 'Request Tarakote Marg gentle path to reach battery car terminal smoothly.'
  },
  hrce_palani: {
    route: 'Palani Bus Stand → Adipadaram → Hilltop Sanctum',
    operator: 'Devasthanam Winch / Rope Car (no road buses to summit)',
    fare: 'Winch ₹15–₹50 · Rope Car ₹50 return (free darshan line inside)',
    timing: '07:00 AM – 08:00 PM (maintenance breaks notified on board)',
    seniorTip: 'Winch & Rope Car completely bypass all 659 steep stone steps.'
  },
  srisailam: {
    route: 'Dornala / Sunnipenta → Srisailam Nallamala Ghat (48 km)',
    operator: 'APSRTC & TGSRTC Hill Express (daylight preferred)',
    fare: '₹95–₹160 from Dornala; forest checkpost closes 09:00 PM – 06:00 AM',
    timing: '06:00 AM – 09:00 PM strictly (tiger reserve night closure)',
    seniorTip: 'Plan bus departure so you cross Dornala forest gate before 06:30 PM.'
  },
  yadadri: {
    route: 'Yadagirigutta Foothill Bus Stand → Hilltop Sanctum (2.5 km)',
    operator: 'TGSRTC Free Electric Ghat Shuttle / Official Autos',
    fare: 'Free temple shuttle / ₹20–₹30 shared electric auto',
    timing: '04:00 AM – 09:30 PM every 5–10 mins',
    seniorTip: 'Buses drop directly near East lift & wheelchair ramp plaza.'
  },
  kanaka_durga: {
    route: 'Canal Road Base (Vijayawada) → Indrakeeladri Ghat Summit (1.8 km)',
    operator: 'Devasthanam Free Ghat Bus / Dedicated Lift',
    fare: 'Free official shuttle every 10 mins',
    timing: '04:00 AM – 10:00 PM',
    seniorTip: 'Lift & Ghat Bus drop seniors right beside the darshan queue gate.'
  },
  simhachalam: {
    route: 'Simhachalam Foothills → Varaha Narasimha Hilltop (4 km)',
    operator: 'APSRTC Devasthanam Ghat Bus (every 10 mins)',
    fare: '₹20–₹30 uphill; private taxis permitted with ghat toll',
    timing: '05:00 AM – 09:00 PM',
    seniorTip: 'Wheelchairs available near hilltop bus bay by prior request.'
  },
  kedarnath: {
    route: 'Sonprayag → Gaurikund (5 km mandatory local shuttle)',
    operator: 'Authorized Union Bolero / Shared Jeep Shuttle',
    fare: '₹50 one-way (fixed Uttarakhand govt rate)',
    timing: '04:30 AM – 07:00 PM (May–Nov Yatra season only)',
    seniorTip: 'Mandatory biometric registration check at Sonprayag before Gaurikund shuttle & 16 km trek/heli.'
  }
};

export const BUS_TYPES = ['all', 'Express', 'Super Luxury', 'Volvo AC', 'AC Sleeper'];

export const BUS_SCHEDULES = [
  // Tirupati (TTD)
  { operatorKey: 'TGSRTC', busType: 'Volvo AC', service: 'Garuda Plus Multi-Axle AC', originId: 'hyderabad', templeId: 'ttd', boarding: 'MGBS / JBS / Lakdikapul', dropping: 'Tirupati Central Bus Stand', departure: '19:30', arrival: '06:00', duration: '10h 30m', fareMin: 980, fareMax: 1280, frequency: 'Every 30 mins (evening)' },
  { operatorKey: 'APSRTC', busType: 'Super Luxury', service: 'Indra / Super Luxury Non-AC', originId: 'hyderabad', templeId: 'ttd', boarding: 'MGBS / LB Nagar', dropping: 'Tirupati CBS', departure: '20:00', arrival: '07:15', duration: '11h 15m', fareMin: 680, fareMax: 840, frequency: 'Hourly' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'Orange / Morning Star AC Sleeper', originId: 'hyderabad', templeId: 'ttd', boarding: 'Kukatpally / Ameerpet / LB Nagar', dropping: 'Alipiri / Tirupati RTC', departure: '20:30', arrival: '06:45', duration: '10h 15m', fareMin: 1250, fareMax: 1950, frequency: 'Multiple nightly' },
  { operatorKey: 'KSRTC_KA', busType: 'Volvo AC', service: 'Airavat Club Class / Ambaari', originId: 'bengaluru', templeId: 'ttd', boarding: 'Majestic / Tin Factory', dropping: 'Tirupati / Alipiri', departure: '22:00', arrival: '04:00', duration: '6h 00m', fareMin: 620, fareMax: 890, frequency: 'Every 20 mins' },
  { operatorKey: 'APSRTC', busType: 'Express', service: 'Sapthagiri Express', originId: 'chennai', templeId: 'ttd', boarding: 'CMBT Koyambedu / Kilambakkam', dropping: 'Tirupati CBS', departure: '06:00', arrival: '10:00', duration: '4h 00m', fareMin: 210, fareMax: 340, frequency: 'Every 15 mins' },
  { operatorKey: 'APSRTC', busType: 'Volvo AC', service: 'Vennela / Amaravati AC', originId: 'vijayawada', templeId: 'ttd', boarding: 'PNBS Vijayawada', dropping: 'Tirupati CBS', departure: '21:30', arrival: '05:00', duration: '7h 30m', fareMin: 720, fareMax: 1050, frequency: 'Nightly' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'Volvo AC Sleeper (via Bengaluru)', originId: 'pune', templeId: 'ttd', boarding: 'Swargate / Wakad', dropping: 'Tirupati Bypass', departure: '17:00', arrival: '11:30', duration: '18h 30m', fareMin: 1850, fareMax: 2800, frequency: 'Daily' },

  // Sabarimala
  { operatorKey: 'KSRTC_KL', busType: 'Super Luxury', service: 'Sabarimala Special Fast / Deluxe', originId: 'bengaluru', templeId: 'sabarimala', boarding: 'Shanthinagar / Majestic', dropping: 'Nilakkal / Pamba Base', departure: '17:30', arrival: '06:30', duration: '13h 00m', fareMin: 980, fareMax: 1350, frequency: 'Season daily' },
  { operatorKey: 'KSRTC_KL', busType: 'Volvo AC', service: 'Low-Floor / Garuda AC (via Erumeli)', originId: 'chennai', templeId: 'sabarimala', boarding: 'Kilambakkam KCBT', dropping: 'Pamba / Nilakkal', departure: '16:30', arrival: '07:00', duration: '14h 30m', fareMin: 1150, fareMax: 1580, frequency: 'Season daily' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'AC Sleeper to Chengannur / Kottayam', originId: 'hyderabad', templeId: 'sabarimala', boarding: 'KPHB / Lakdikapul', dropping: 'Chengannur Bus Stand', departure: '14:00', arrival: '10:30', duration: '20h 30m', fareMin: 2100, fareMax: 3200, frequency: 'Season days' },

  // Vaishno Devi
  { operatorKey: 'PRIVATE', busType: 'Volvo AC', service: 'Semi-Sleeper Volvo (ISBT–Katra)', originId: 'delhi', templeId: 'vaishnodevi', boarding: 'ISBT Kashmere Gate / Majnu Ka Tila', dropping: 'Katra Fountain Chowk', departure: '20:30', arrival: '09:30', duration: '13h 00m', fareMin: 1150, fareMax: 1750, frequency: 'Nightly' },
  { operatorKey: 'UPSRTC', busType: 'Express', service: 'Haryana/JK/UPSRTC Highway Express', originId: 'delhi', templeId: 'vaishnodevi', boarding: 'ISBT Kashmere Gate', dropping: 'Jammu / Katra Stand', departure: '19:00', arrival: '09:00', duration: '14h 00m', fareMin: 720, fareMax: 950, frequency: 'Every hour' },

  // Kashi Vishwanath
  { operatorKey: 'UPSRTC', busType: 'Volvo AC', service: 'Janrath / Pink AC Express', originId: 'delhi', templeId: 'kashi', boarding: 'Anand Vihar ISBT', dropping: 'Varanasi Cantt Bus Stand', departure: '18:00', arrival: '07:30', duration: '13h 30m', fareMin: 1180, fareMax: 1590, frequency: 'Nightly' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'Purvanchal Expressway AC Sleeper', originId: 'delhi', templeId: 'kashi', boarding: 'Kashmere Gate / Noida Sec 37', dropping: 'Lahartara / Varanasi Cantt', departure: '19:30', arrival: '07:00', duration: '11h 30m', fareMin: 1450, fareMax: 2400, frequency: 'Daily' },
  { operatorKey: 'OSRTC', busType: 'Super Luxury', service: 'Eastern Corridor Deluxe (via Ranchi)', originId: 'kolkata', templeId: 'kashi', boarding: 'Esplanade / Santragachi', dropping: 'Varanasi Cantt', departure: '17:00', arrival: '09:00', duration: '16h 00m', fareMin: 980, fareMax: 1480, frequency: 'Daily' },

  // Shirdi Sai Baba
  { operatorKey: 'MSRTC', busType: 'Volvo AC', service: 'Shivshahi AC Seater', originId: 'mumbai', templeId: 'shirdi', boarding: 'Dadar / Thane / Borivali', dropping: 'Shirdi Sai Mandir Stand', departure: '06:30', arrival: '12:00', duration: '5h 30m', fareMin: 480, fareMax: 680, frequency: 'Every 30 mins' },
  { operatorKey: 'MSRTC', busType: 'Super Luxury', service: 'Hirkani / Shivshahi (Pune–Shirdi)', originId: 'pune', templeId: 'shirdi', boarding: 'Shivajinagar / Wagholi', dropping: 'Shirdi Bus Stand', departure: '07:00', arrival: '12:15', duration: '5h 15m', fareMin: 410, fareMax: 590, frequency: 'Every 30 mins' },
  { operatorKey: 'TGSRTC', busType: 'AC Sleeper', service: 'Rajdhani / Lahari AC Sleeper', originId: 'hyderabad', templeId: 'shirdi', boarding: 'MGBS / Miyapur', dropping: 'Shirdi Pimpalwadi', departure: '17:30', arrival: '06:30', duration: '13h 00m', fareMin: 1180, fareMax: 1650, frequency: 'Nightly' },
  { operatorKey: 'PRIVATE', busType: 'Volvo AC', service: 'VRL / SRS AC Sleeper', originId: 'bengaluru', templeId: 'shirdi', boarding: 'Anand Rao Circle / Hebbal', dropping: 'Shirdi Temple Gate', departure: '16:30', arrival: '11:30', duration: '19h 00m', fareMin: 1750, fareMax: 2650, frequency: 'Daily' },

  // Madurai Meenakshi
  { operatorKey: 'TNSTC', busType: 'Super Luxury', service: 'SETC Ultra Deluxe', originId: 'chennai', templeId: 'hrce_madurai', boarding: 'Kilambakkam KCBT', dropping: 'Mattuthavani (MGR) Stand', departure: '21:00', arrival: '05:30', duration: '8h 30m', fareMin: 560, fareMax: 780, frequency: 'Every 20 mins' },
  { operatorKey: 'KSRTC_KA', busType: 'Volvo AC', service: 'Airavat Club Class AC', originId: 'bengaluru', templeId: 'hrce_madurai', boarding: 'Shanthinagar / Silk Board', dropping: 'Madurai Mattuthavani', departure: '21:30', arrival: '06:00', duration: '8h 30m', fareMin: 790, fareMax: 1120, frequency: 'Nightly' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'KPN / Parveen AC Sleeper', originId: 'hyderabad', templeId: 'hrce_madurai', boarding: 'Kukatpally / LB Nagar', dropping: 'Madurai Omni Stand', departure: '16:00', arrival: '09:30', duration: '17h 30m', fareMin: 1680, fareMax: 2550, frequency: 'Daily' },

  // Rameswaram
  { operatorKey: 'TNSTC', busType: 'Super Luxury', service: 'SETC Non-AC / AC Classic', originId: 'chennai', templeId: 'hrce_rameswaram', boarding: 'Kilambakkam KCBT', dropping: 'Rameswaram Bus Stand', departure: '19:00', arrival: '06:30', duration: '11h 30m', fareMin: 610, fareMax: 920, frequency: 'Multiple nightly' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'SRM / IntrCity SmartBus AC', originId: 'bengaluru', templeId: 'hrce_rameswaram', boarding: 'Majestic / Electronic City', dropping: 'Rameswaram Stand', departure: '19:30', arrival: '07:30', duration: '12h 00m', fareMin: 1290, fareMax: 1950, frequency: 'Nightly' },

  // Palani Murugan
  { operatorKey: 'TNSTC', busType: 'Super Luxury', service: 'SETC Express / Ultra Deluxe', originId: 'chennai', templeId: 'hrce_palani', boarding: 'Kilambakkam KCBT', dropping: 'Palani Bus Stand', departure: '20:30', arrival: '06:15', duration: '9h 45m', fareMin: 560, fareMax: 780, frequency: 'Nightly' },
  { operatorKey: 'KSRTC_KA', busType: 'Volvo AC', service: 'Rajahamsa / Airavat AC', originId: 'bengaluru', templeId: 'hrce_palani', boarding: 'Satellite / Electronic City', dropping: 'Palani Stand', departure: '21:00', arrival: '05:30', duration: '8h 30m', fareMin: 690, fareMax: 1020, frequency: 'Daily' },

  // Srisailam
  { operatorKey: 'TGSRTC', busType: 'Super Luxury', service: 'TGSRTC Srisailam Special', originId: 'hyderabad', templeId: 'srisailam', boarding: 'MGBS / Dilsukhnagar / LB Nagar', dropping: 'Srisailam Devasthanam Stand', departure: '06:30', arrival: '12:00', duration: '5h 30m', fareMin: 360, fareMax: 520, frequency: 'Every 30 mins (05:00–16:00)' },
  { operatorKey: 'APSRTC', busType: 'Express', service: 'Vijayawada–Srisailam Ghat Express', originId: 'vijayawada', templeId: 'srisailam', boarding: 'PNBS Vijayawada', dropping: 'Srisailam Bus Stand', departure: '07:00', arrival: '14:00', duration: '7h 00m', fareMin: 420, fareMax: 610, frequency: 'Daylight runs' },

  // Yadadri
  { operatorKey: 'TGSRTC', busType: 'Express', service: 'Palle Velugu / Metro Deluxe', originId: 'hyderabad', templeId: 'yadadri', boarding: 'JBS / Uppal Ring Road / MGBS', dropping: 'Yadagirigutta Foothills', departure: '07:00', arrival: '08:45', duration: '1h 45m', fareMin: 95, fareMax: 165, frequency: 'Every 15 mins' },
  { operatorKey: 'TGSRTC', busType: 'Super Luxury', service: 'Vijayawada–Yadadri Connect', originId: 'vijayawada', templeId: 'yadadri', boarding: 'PNBS Vijayawada', dropping: 'Choutuppal / Yadadri', departure: '06:30', arrival: '12:30', duration: '6h 00m', fareMin: 410, fareMax: 560, frequency: 'Daily via Suryapet' },

  // Kanaka Durga
  { operatorKey: 'TGSRTC', busType: 'Volvo AC', service: 'Garuda Plus (HYD–BZA)', originId: 'hyderabad', templeId: 'kanaka_durga', fromNote: '', boarding: 'MGBS / Miyapur / LB Nagar', dropping: 'PNBS Vijayawada (2 km to ghat)', departure: '06:00', arrival: '11:30', duration: '5h 30m', fareMin: 560, fareMax: 790, frequency: 'Every 20 mins' },
  { operatorKey: 'APSRTC', busType: 'Super Luxury', service: 'City / Indra Shuttle', originId: 'vijayawada', templeId: 'kanaka_durga', boarding: 'PNBS Vijayawada / Benz Circle', dropping: 'Canal Road Base Gate', departure: '07:00', arrival: '07:20', duration: '0h 20m', fareMin: 20, fareMax: 40, frequency: 'Every 10 mins' },
  { operatorKey: 'APSRTC', busType: 'Volvo AC', service: 'Amaravati AC (MAS–BZA)', originId: 'chennai', templeId: 'kanaka_durga', boarding: 'CMBT / Madhavaram', dropping: 'PNBS Vijayawada', departure: '21:30', arrival: '05:30', duration: '8h 00m', fareMin: 740, fareMax: 1090, frequency: 'Nightly' },

  // Bhadrachalam
  { operatorKey: 'TGSRTC', busType: 'Super Luxury', service: 'TGSRTC Direct (HYD–BDCR)', originId: 'hyderabad', templeId: 'bhadrachalam', boarding: 'MGBS / Uppal', dropping: 'Bhadrachalam RTC Stand', departure: '21:00', arrival: '04:30', duration: '7h 30m', fareMin: 470, fareMax: 650, frequency: 'Hourly morning & night' },
  { operatorKey: 'APSRTC', busType: 'Express', service: 'BZA–Bhadrachalam Express', originId: 'vijayawada', templeId: 'bhadrachalam', boarding: 'PNBS Vijayawada', dropping: 'Bhadrachalam Stand', departure: '07:30', arrival: '12:30', duration: '5h 00m', fareMin: 270, fareMax: 390, frequency: 'Multiple daily' },

  // Simhachalam
  { operatorKey: 'APSRTC', busType: 'AC Sleeper', service: 'Vennela / Night Rider AC', originId: 'hyderabad', templeId: 'simhachalam', boarding: 'MGBS / KPHB / LB Nagar', dropping: 'Dwaraka Bus Station / Simhachalam', departure: '18:00', arrival: '06:30', duration: '12h 30m', fareMin: 1180, fareMax: 1620, frequency: 'Nightly' },
  { operatorKey: 'APSRTC', busType: 'Volvo AC', service: 'Amaravati / Ultra Deluxe (BZA–VSKP)', originId: 'vijayawada', templeId: 'simhachalam', boarding: 'PNBS Vijayawada', dropping: 'Vizag RTC / NAD Junction', departure: '22:00', arrival: '05:00', duration: '7h 00m', fareMin: 560, fareMax: 840, frequency: 'Hourly' },

  // Puri Jagannath
  { operatorKey: 'OSRTC', busType: 'Volvo AC', service: 'OSRTC Volvo AC (Kolkata–Puri)', originId: 'kolkata', templeId: 'puri_jagannath', boarding: 'Esplanade / Santragachi', dropping: 'Puri Malatipatpur Stand', departure: '21:00', arrival: '06:30', duration: '9h 30m', fareMin: 790, fareMax: 1180, frequency: 'Nightly' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'AC Sleeper via Bhubaneswar', originId: 'kolkata', templeId: 'puri_jagannath', boarding: 'Babughat / Esplanade', dropping: 'Puri Bus Stand', departure: '20:30', arrival: '06:00', duration: '9h 30m', fareMin: 980, fareMax: 1580, frequency: 'Daily' },
  { operatorKey: 'APSRTC', busType: 'Super Luxury', service: 'Coast Connect via Vizag/BBS', originId: 'vijayawada', templeId: 'puri_jagannath', boarding: 'PNBS Vijayawada', dropping: 'Bhubaneswar / Puri', departure: '16:30', arrival: '08:30', duration: '16h 00m', fareMin: 960, fareMax: 1450, frequency: 'Daily' },

  // Somnath
  { operatorKey: 'GSRTC', busType: 'Volvo AC', service: 'GSRTC Sleeper / Volvo (via ADI)', originId: 'mumbai', templeId: 'somnath', boarding: 'Ahmedabad Geeta Mandir (rail link)', dropping: 'Somnath / Veraval Stand', departure: '21:30', arrival: '06:30', duration: '9h 00m', fareMin: 580, fareMax: 920, frequency: 'Every hour' },
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'Patel / Neeta AC Sleeper', originId: 'mumbai', templeId: 'somnath', boarding: 'Borivali / Thane', dropping: 'Veraval / Somnath Bypass', departure: '14:30', arrival: '08:00', duration: '17h 30m', fareMin: 1650, fareMax: 2450, frequency: 'Daily' },

  // Ujjain Mahakal
  { operatorKey: 'PRIVATE', busType: 'AC Sleeper', service: 'Verma / Chartered AC Sleeper', originId: 'mumbai', templeId: 'ujjain_mahakal', boarding: 'Borivali / Thane / Nashik Rd', dropping: 'Nanankheda Ujjain Stand', departure: '19:30', arrival: '08:30', duration: '13h 00m', fareMin: 1350, fareMax: 2150, frequency: 'Nightly' },
  { operatorKey: 'PRIVATE', busType: 'Volvo AC', service: 'Hans / Chartered Volvo AC', originId: 'pune', templeId: 'ujjain_mahakal', boarding: 'Swargate / Wakad', dropping: 'Nanankheda Ujjain Stand', departure: '17:30', arrival: '08:00', duration: '14h 30m', fareMin: 1280, fareMax: 2050, frequency: 'Nightly' },
  { operatorKey: 'UPSRTC', busType: 'Volvo AC', service: 'Delhi–Ujjain Corridor AC', originId: 'delhi', templeId: 'ujjain_mahakal', boarding: 'ISBT Kashmere Gate / Gurugram', dropping: 'Ujjain Dewasgate Stand', departure: '19:00', arrival: '08:30', duration: '13h 30m', fareMin: 1150, fareMax: 1780, frequency: 'Nightly' },

  // Kedarnath
  { operatorKey: 'UTC', busType: 'Volvo AC', service: 'UTC Uttarakhand Volvo (ISBT–HW)', originId: 'delhi', templeId: 'kedarnath', boarding: 'ISBT Kashmere Gate', dropping: 'Haridwar / Rishikesh Stand', departure: '22:00', arrival: '04:00', duration: '6h 00m', fareMin: 590, fareMax: 840, frequency: 'Every 30 mins' },
  { operatorKey: 'UTC', busType: 'Express', service: 'GMOU Hill Bus (Rishikesh–Sonprayag)', originId: 'delhi', templeId: 'kedarnath', boarding: 'Rishikesh ISBT (transfer hub)', dropping: 'Sonprayag Parking', departure: '05:30', arrival: '14:30', duration: '9h 00m', fareMin: 480, fareMax: 650, frequency: 'Morning May–Nov' },

  // Siddhivinayak Mumbai
  { operatorKey: 'MSRTC', busType: 'Volvo AC', service: 'Shivneri AC Volvo (Pune–Dadar)', originId: 'pune', templeId: 'siddhivinayak', boarding: 'Swargate / Pune Station / Wakad', dropping: 'Dadar East (1.8 km to temple)', departure: '06:00', arrival: '09:30', duration: '3h 30m', fareMin: 515, fareMax: 620, frequency: 'Every 20 mins' },
  { operatorKey: 'MSRTC', busType: 'Express', service: 'BEST Dadar–Prabhadevi Shuttle', originId: 'mumbai', templeId: 'siddhivinayak', boarding: 'Dadar West / CSMT / Bandra', dropping: 'Siddhivinayak Mandir Gate', departure: '06:00', arrival: '06:20', duration: '0h 20m', fareMin: 10, fareMax: 25, frequency: 'Every 5 mins' },
  { operatorKey: 'TGSRTC', busType: 'AC Sleeper', service: 'Garuda / Orange AC Sleeper', originId: 'hyderabad', templeId: 'siddhivinayak', boarding: 'MGBS / Miyapur', dropping: 'Sion / Dadar / Thane', departure: '17:00', arrival: '07:30', duration: '14h 30m', fareMin: 1290, fareMax: 2100, frequency: 'Nightly' }
];

function computeDaysAhead(dateStr, referenceDateStr) {
  const target = Date.parse(`${dateStr}T00:00:00Z`);
  const ref = referenceDateStr
    ? Date.parse(`${referenceDateStr}T00:00:00Z`)
    : Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
  if (Number.isNaN(target) || Number.isNaN(ref)) return 14;
  return Math.round((target - ref) / 86400000);
}

export function estimateBusAvailability(temple, dateStr, operatorKey = 'APSRTC', busType = 'Express', referenceDateStr = null) {
  if (!temple) {
    return { status: 'AVL', label: 'AVL', badgeClass: 'badge-low', detail: 'Check operator portal' };
  }
  const crowd = predictCrowdForDate(temple, dateStr);
  if (crowd.isClosedSeason) {
    return { status: 'CLOSED', label: 'OFF-SEASON', badgeClass: 'badge-high', detail: crowd.limitedScheduleNote };
  }
  const daysAhead = computeDaysAhead(dateStr, referenceDateStr);
  const typePressure = busType === 'AC Sleeper' ? 12 : busType === 'Volvo AC' ? 8 : 2;
  const timePressure = daysAhead < 0 ? 30 : daysAhead <= 2 ? 22 : daysAhead <= 7 ? 12 : daysAhead <= 21 ? 2 : -10;
  const demand = crowd.score + typePressure + timePressure + (operatorKey === 'PRIVATE' ? 4 : -2);

  if (demand >= 85) {
    return { status: 'WL', label: 'WAITLIST / RARE', badgeClass: 'badge-high', detail: 'Peak rush; book official RTC extras or nearby hub early.' };
  }
  if (demand >= 64) {
    const seats = Math.max(2, Math.round((90 - demand) * 0.45));
    return { status: 'FAST', label: `${seats} Seats Left`, badgeClass: 'badge-medium', detail: `Filling fast (${crowd.level} crowd).` };
  }
  const seats = Math.min(36, Math.max(10, Math.round((86 - demand) * 0.85)));
  return { status: 'AVL', label: `AVL ${seats} Seats`, badgeClass: 'badge-low', detail: `Comfortable availability (${crowd.level} crowd).` };
}

export function getBusesForQuery({ originId = 'hyderabad', templeId = 'ttd', dateStr = '2027-01-20', busType = 'all' } = {}) {
  const temple = TEMPLE_MAP[templeId];
  const ghatShuttle = GHAT_SHUTTLES[templeId] || null;
  const direct = BUS_SCHEDULES.filter((b) => b.templeId === templeId && b.originId === originId);
  const usedFallback = direct.length === 0;
  let list = usedFallback ? BUS_SCHEDULES.filter((b) => b.templeId === templeId) : direct;
  if (busType && busType !== 'all') {
    const filtered = list.filter((b) => b.busType === busType);
    if (filtered.length > 0) list = filtered;
    else list = [];
  }

  return {
    temple,
    ghatShuttle,
    usedFallback,
    originCityLabel: ORIGIN_CITIES.find((c) => c.id === originId)?.name || originId,
    buses: list.map((b) => {
      const op = RTC_OPERATORS[b.operatorKey] || RTC_OPERATORS.PRIVATE;
      return {
        ...b,
        operatorCode: op.code,
        operatorFullName: op.fullName,
        isGovt: b.operatorKey !== 'PRIVATE',
        officialBookingUrl: op.url,
        redbusUrl: REDBUS_URL,
        fromCityLabel: ORIGIN_CITIES.find((c) => c.id === b.originId)?.name.split(',')[0] || b.originId,
        avail: estimateBusAvailability(temple, dateStr, b.operatorKey, b.busType)
      };
    })
  };
}
