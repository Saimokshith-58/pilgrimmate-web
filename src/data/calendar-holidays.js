// Indian Pilgrimage Festival, Ekadashi & Holiday Calendar (2026–2027)
// Used by the Crowd Prediction regression/time-series model to estimate pilgrimage surges.

export const PILGRIMAGE_EVENTS = [
  // 2026 events (including late Dec 2026)
  { start: '2026-12-20', end: '2026-12-27', name: 'Sabarimala Mandala & Christmas Holiday Rush', scope: 'south', templeIds: ['sabarimala', 'ttd', 'hrce_madurai', 'hrce_rameswaram'], crowdBoost: 24 },
  { start: '2026-12-28', end: '2027-01-03', name: 'New Year & Year-End Pilgrimage Peak', scope: 'all', templeIds: [], crowdBoost: 28 },

  // 2027 major pan-India & shrine-specific pilgrimage windows
  { start: '2027-01-08', end: '2027-01-10', name: 'Vaikunta Ekadashi Window', scope: 'vishnu', templeIds: ['ttd', 'yadadri', 'simhachalam', 'bhadrachalam', 'puri_jagannath'], crowdBoost: 34 },
  { start: '2027-01-13', end: '2027-01-16', name: 'Makar Sankranti / Pongal & Makaravilakku', scope: 'all', templeIds: ['sabarimala', 'ttd', 'kanaka_durga', 'yadadri', 'hrce_madurai', 'hrce_palani'], crowdBoost: 32 },
  { start: '2027-01-23', end: '2027-01-26', name: 'Republic Day Extended Weekend', scope: 'all', templeIds: [], crowdBoost: 16 },
  { start: '2027-02-01', end: '2027-02-03', name: 'Thaipusam Festival', scope: 'murugan', templeIds: ['hrce_palani', 'hrce_madurai', 'hrce_rameswaram'], crowdBoost: 35 },
  { start: '2027-03-05', end: '2027-03-07', name: 'Maha Shivaratri', scope: 'shiva', templeIds: ['kashi', 'srisailam', 'ujjain_mahakal', 'somnath', 'hrce_rameswaram'], crowdBoost: 36 },
  { start: '2027-03-21', end: '2027-03-23', name: 'Holi Weekend Rush', scope: 'north', templeIds: ['kashi', 'vaishnodevi', 'ujjain_mahakal', 'shirdi'], crowdBoost: 18 },
  { start: '2027-04-07', end: '2027-04-09', name: 'Ugadi / Gudi Padwa & Chaitra Navratri Start', scope: 'all', templeIds: ['vaishnodevi', 'kanaka_durga', 'shirdi', 'yadadri', 'ttd'], crowdBoost: 22 },
  { start: '2027-04-14', end: '2027-04-16', name: 'Sri Rama Navami Festival', scope: 'rama', templeIds: ['bhadrachalam', 'ttd', 'puri_jagannath', 'hrce_rameswaram'], crowdBoost: 34 },
  { start: '2027-05-01', end: '2027-05-31', name: 'Summer School Vacation Family Peak', scope: 'all', templeIds: ['ttd', 'vaishnodevi', 'kedarnath', 'hrce_palani', 'shirdi'], crowdBoost: 14 },
  { start: '2027-05-10', end: '2027-05-20', name: 'Kedarnath Opening / Akshaya Tritiya Yatra Surge', scope: 'himalayan', templeIds: ['kedarnath', 'vaishnodevi'], crowdBoost: 26 },
  { start: '2027-07-06', end: '2027-07-15', name: 'Puri Rath Yatra Festival', scope: 'jagannath', templeIds: ['puri_jagannath'], crowdBoost: 40 },
  { start: '2027-07-17', end: '2027-07-19', name: 'Guru Purnima', scope: 'guru', templeIds: ['shirdi', 'yadadri', 'kashi'], crowdBoost: 30 },
  { start: '2027-07-22', end: '2027-08-20', name: 'Shravana Masa / Sawan Pilgrimage Month', scope: 'shiva', templeIds: ['kashi', 'ujjain_mahakal', 'somnath', 'srisailam', 'vaishnodevi'], crowdBoost: 24 },
  { start: '2027-08-14', end: '2027-08-17', name: 'Independence Day Long Weekend', scope: 'all', templeIds: [], crowdBoost: 16 },
  { start: '2027-08-24', end: '2027-08-26', name: 'Sri Krishna Janmashtami', scope: 'vishnu', templeIds: ['puri_jagannath', 'ttd', 'yadadri'], crowdBoost: 20 },
  { start: '2027-09-04', end: '2027-09-14', name: 'Ganesh Chaturthi Utsav', scope: 'ganesh', templeIds: ['siddhivinayak', 'shirdi'], crowdBoost: 34 },
  { start: '2027-09-30', end: '2027-10-10', name: 'Sharadiya Navratri / Dasara & Tirumala Brahmotsavam', scope: 'all', templeIds: ['ttd', 'kanaka_durga', 'vaishnodevi', 'hrce_madurai', 'shirdi'], crowdBoost: 30 },
  { start: '2027-10-28', end: '2027-11-02', name: 'Diwali Holiday Travel Window', scope: 'all', templeIds: [], crowdBoost: 20 },
  { start: '2027-11-12', end: '2027-11-15', name: 'Kartika Purnima & Dev Deepawali', scope: 'north_east', templeIds: ['kashi', 'somnath', 'puri_jagannath', 'srisailam'], crowdBoost: 32 },
  { start: '2027-11-17', end: '2027-12-26', name: 'Sabarimala Mandala Kalam Season', scope: 'kerala', templeIds: ['sabarimala', 'hrce_madurai', 'hrce_rameswaram'], crowdBoost: 28 },
  { start: '2027-12-24', end: '2027-12-31', name: 'Year-End Family Pilgrimage Peak', scope: 'all', templeIds: [], crowdBoost: 25 }
];

export const INDIAN_PUBLIC_HOLIDAYS = new Set([
  '2026-12-25',
  '2027-01-01',
  '2027-01-14',
  '2027-01-26',
  '2027-03-06',
  '2027-03-22',
  '2027-03-26',
  '2027-04-08',
  '2027-04-14',
  '2027-04-15',
  '2027-05-01',
  '2027-08-15',
  '2027-09-04',
  '2027-10-02',
  '2027-10-09',
  '2027-10-29',
  '2027-11-14',
  '2027-12-25'
]);
