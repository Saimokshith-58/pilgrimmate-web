// Curated All-India Pilgrimage Dataset (18 Major Temples + Origin Hubs)
// Covers all 6 Chrome Extension-supported portals + major Andhra/Telangana & pan-India circuits.

export const ORIGIN_CITIES = [
  { id: 'hyderabad', name: 'Hyderabad, Telangana', lat: 17.385, lng: 78.4867 },
  { id: 'bengaluru', name: 'Bengaluru, Karnataka', lat: 12.9716, lng: 77.5946 },
  { id: 'chennai', name: 'Chennai, Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { id: 'vijayawada', name: 'Vijayawada, Andhra Pradesh', lat: 16.5062, lng: 80.648 },
  { id: 'mumbai', name: 'Mumbai, Maharashtra', lat: 19.076, lng: 72.8777 },
  { id: 'delhi', name: 'New Delhi, NCR', lat: 28.6139, lng: 77.209 },
  { id: 'kolkata', name: 'Kolkata, West Bengal', lat: 22.5726, lng: 88.3639 },
  { id: 'pune', name: 'Pune, Maharashtra', lat: 18.5204, lng: 73.8567 }
];

export const TEMPLES = [
  {
    id: 'ttd',
    name: 'Tirumala Sri Venkateswara Temple (TTD)',
    shortName: 'Tirupati (TTD)',
    deity: 'Sri Venkateswara Swamy',
    city: 'Tirumala / Tirupati',
    state: 'Andhra Pradesh',
    region: 'South',
    circuit: 'Tirupati & AP-TS Circuit',
    lat: 13.6833,
    lng: 79.3472,
    nearestRail: 'Tirupati Main (TPTY) — 24 km',
    nearestAirport: 'Tirupati Airport (TIR) — 39 km',
    officialUrl: 'https://www.tirumala.org/',
    bookingPortalUrl: 'https://ttdevasthanams.ap.gov.in/',
    officialDomains: ['ttdevasthanams.ap.gov.in', 'tirupatibalaji.ap.gov.in', 'tirumala.org'],
    extensionSupported: true,
    openHours: { startHour: 3, endHour: 23, display: '03:00 AM – 11:30 PM (slot dependent)' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [5, 6, 0], // Fri-Sun surge
    peakDayLabels: 'Fri–Sun & Ekadashi',
    baseCrowdIndex: 74,
    darshanOptions: [
      {
        id: 'ttd_sed',
        name: 'Special Entry Darshan (₹300 SED)',
        priceInr: 300,
        avgWaitMins: 150,
        advanceWindowDays: 90,
        idRequired: 'Aadhaar / Passport (Original Photo ID)',
        eligibility: 'Open to all; children under 12 enter free with ticketed parents (carry age proof).',
        slotWindows: ['06:00 AM – 09:00 AM', '10:00 AM – 01:00 PM', '03:00 PM – 07:00 PM']
      },
      {
        id: 'ttd_ssd',
        name: 'Slotted Sarva Darshan (Free SSD Token)',
        priceInr: 0,
        avgWaitMins: 300,
        advanceWindowDays: 1,
        idRequired: 'Aadhaar Card required at Tirupati token counters',
        eligibility: 'Issued daily at designated Tirupati counters subject to daily quota.',
        slotWindows: ['As printed on counter token']
      },
      {
        id: 'ttd_senior',
        name: 'Senior Citizen / Differently Abled Darshan',
        priceInr: 0,
        avgWaitMins: 90,
        advanceWindowDays: 60,
        idRequired: 'Aadhaar Card / Age Proof (65+) or Medical Certificate',
        eligibility: 'Age 65+ or physically challenged pilgrims; scheduled dedicated slots via TTD portal.',
        slotWindows: ['10:00 AM Slot', '03:00 PM Slot']
      }
    ],
    accommodation: {
      devasthanam: { name: 'TTD Pac / Sannidhanam / Madhavam Cottages', minInr: 250, maxInr: 1000 },
      budget: { name: 'Tirupati Town Guest Houses near RTC/Rail', minInr: 900, maxInr: 1800 },
      comfort: { name: '3–4 Star Hotels near Alipiri Bypass', minInr: 2600, maxInr: 4800 }
    },
    avgMealPerPersonPerDayInr: 220,
    rules: {
      dressCode: 'Mandatory traditional attire for Special Entry / Arjitha Seva: Men in Dhoti (Pancha) + Shirt or Kurta-Pyjama; Women in Saree, Half-Saree, or Salwar Kameez with Dupatta. Shorts/western sleeveless attire prohibited.',
      electronicsAndMobile: 'Mobile phones, smartwatches, cameras, power banks, and electronic gadgets are strictly banned beyond the security screening point. Deposit free of cost at TTD Baggage Counters.',
      footwearAndLuggage: 'Leave footwear at designated free chappal stands before joining queue complex. Big suitcases are not allowed inside queuing areas.',
      restrictedItems: 'Leather belts/wallets, tobacco, alcohol, non-vegetarian food, and plastic bags are prohibited on Tirumala hills.',
      eligibilityNotes: 'Original photo ID entered during TTD online booking must match exactly at Biometric/Vaikuntam entry.'
    },
    accessibility: {
      seniorScore: 'Moderate',
      wheelchairAccessible: true,
      walkingMeters: 950,
      approxSteps: 60,
      terrain: 'Gentle',
      assistiveOptions: ['Free Battery Cars between counters & Vaikuntam', 'Dedicated Senior/PH Wheelchair Queue', 'Free Wheelchairs at Reception & Vaikuntam Queue'],
      medicalFacilities: 'TTD Aswini Hospital & 24/7 First-Aid Dispensaries along Tirumala ring road and Vaikuntam compartments.',
      restStops: 'Vaikuntam Queue Compartments have drinking water, restrooms, benches, and free milk/anna prasadam distribution.',
      seniorRecommendation: 'Book the dedicated Senior Citizen / Physically Challenged slot on ttdevasthanams.ap.gov.in and arrive at Tirumala 90 mins early to avoid brisk walking.'
    },
    faqCorpus: [
      { id: 'ttd_dress', topic: 'dress', title: 'Tirumala TTD Dress Code', content: 'Traditional Indian attire is mandatory for ₹300 Special Entry Darshan and Sevas at Tirumala: men should wear Dhoti/Kurta-Pyjama and women Saree or Salwar Kameez with Dupatta. T-shirts, shorts, and ripped jeans are refused at entry.' },
      { id: 'ttd_mobile', topic: 'electronics', title: 'TTD Mobile & Luggage Rule', content: 'Mobile phones, cameras, smartwatches, and leather belts cannot be carried inside Vaikuntam Queue Complex. Deposit phones at official TTD baggage counters along the queue route and collect a token receipt.' },
      { id: 'ttd_senior', topic: 'senior', title: 'Tirupati Senior Citizen Darshan Eligibility', content: 'Pilgrims aged 65 years and above (with valid original Aadhaar/age proof) and differently-abled devotees can book the free quota on ttdevasthanams.ap.gov.in or use battery cars and wheelchairs to bypass main queue walks.' }
    ]
  },
  {
    id: 'sabarimala',
    name: 'Sabarimala Sree Dharma Sastha Temple',
    shortName: 'Sabarimala',
    deity: 'Swamy Ayyappa',
    city: 'Pathanamthitta (Pamba – Sannidhanam)',
    state: 'Kerala',
    region: 'South',
    circuit: 'South Heritage Circuit',
    lat: 9.4339,
    lng: 77.0811,
    nearestRail: 'Chengannur (CNGR) — 86 km / Kottayam (KTYM) — 96 km',
    nearestAirport: 'Cochin International (COK) — 132 km',
    officialUrl: 'https://www.travancoredevaswomboard.org/',
    bookingPortalUrl: 'https://sabarimalaonline.org/',
    officialDomains: ['sabarimalaonline.org', 'travancoredevaswomboard.org'],
    extensionSupported: true,
    openHours: { startHour: 3, endHour: 23, display: '03:00 AM – 01:00 PM & 03:00 PM – 11:00 PM (when open)' },
    openMonths: [1, 11, 12], // Main pilgrimage season; also opens ~5 days each Malayalam month
    weeklyPeakDays: [5, 6, 0],
    peakDayLabels: 'Mandala–Makaravilakku Season (Nov–Jan) & Monthly 1st Week',
    baseCrowdIndex: 66,
    darshanOptions: [
      {
        id: 'sab_vq',
        name: 'Virtual-Q Darshan Booking',
        priceInr: 0,
        avgWaitMins: 180,
        advanceWindowDays: 45,
        idRequired: 'Aadhaar / Voter ID / Passport',
        eligibility: 'Mandatory Virtual-Q QR pass via sabarimalaonline.org before entering Pamba trek.',
        slotWindows: ['Morning Trek (04:00 AM – 10:00 AM)', 'Afternoon Trek (12:00 PM – 05:00 PM)']
      }
    ],
    accommodation: {
      devasthanam: { name: 'TDB Pilgrim Centres at Pamba & Sannidhanam', minInr: 300, maxInr: 900 },
      budget: { name: 'Erumeli / Nilakkal / Chengannur Lodges', minInr: 900, maxInr: 1700 },
      comfort: { name: 'Pathanamthitta / Kottayam Hotels', minInr: 2200, maxInr: 4200 }
    },
    avgMealPerPersonPerDayInr: 240,
    rules: {
      dressCode: 'Traditional Sabarimala Vratham attire (black, blue, or saffron dhoti/veshti & shirt). Clean formal/traditional clothing for general visitors.',
      electronicsAndMobile: 'Photography and video filming near Pathinettampadi (18 sacred steps) and Sanctum Sanctorum is strictly banned.',
      footwearAndLuggage: 'Footwear is forbidden on the sacred hill climb and inside Sannidhanam. Carry light daypacks; store main luggage at Nilakkal or Pamba cloakrooms.',
      restrictedItems: 'Plastic bottles/covers strictly banned under Green Protocol; carry steel water bottles. Alcohol, tobacco, and non-veg items prohibited.',
      eligibilityNotes: 'Women pilgrims between ages 10 and 50 should follow the official Travancore Devaswom Board seasonal notifications and Virtual-Q registration rules. Temple opens only during Mandala-Makaravilakku (Nov–Jan), Vishu, and the first 5 days of each Malayalam month.'
    },
    accessibility: {
      seniorScore: 'Demanding',
      wheelchairAccessible: false,
      walkingMeters: 4800,
      approxSteps: 2200,
      terrain: 'Hill / Ghat',
      assistiveOptions: ['Doli (Palanquin) service from Pamba to Sannidhanam', 'KSRTC Shuttle Nilakkal–Pamba', 'Separate Senior/Child waiting bypass at Marakkoottam (when announced)'],
      medicalFacilities: 'Pamba Government Hospital, Sannidhanam Cardiology/Emergency Care Unit, and 15+ Oxygen Parlours along Neelimala & Appachimedu climbs.',
      restStops: 'Appachimedu, Sabaripeedam, and Saramkuthi medicated drinking-water & resting shelters.',
      seniorRecommendation: 'Nilakkal–Sannidhanam involves a steep 4.8 km forest trek; senior citizens or heart/knee patients should consult a physician, avoid Appachimedu rush by taking Swami Ayyappan Road, or pre-arrange certified Doli service at Pamba.'
    },
    faqCorpus: [
      { id: 'sab_dates', topic: 'eligibility', title: 'Sabarimala Opening Calendar & Virtual-Q', content: 'Sabarimala is not open daily all year. It opens primarily for the Mandala-Makaravilakku season (mid-November to mid-January), Vishu in April, and the first 5 days of each Malayalam month. Virtual-Q pass from sabarimalaonline.org is mandatory.' },
      { id: 'sab_trek', topic: 'accessibility', title: 'Sabarimala Climb & Senior Citizen Support', content: 'The Pamba to Sannidhanam trek is ~4.8 km steep uphill. Senior devotees can take Swami Ayyappan Road (gentler gradient) or hire registered Doli bearers at Pamba, with emergency cardiac and oxygen stations placed every 500–800 m.' }
    ]
  },
  {
    id: 'vaishnodevi',
    name: 'Shri Mata Vaishno Devi Shrine',
    shortName: 'Vaishno Devi',
    deity: 'Mata Vaishno Devi',
    city: 'Katra (Trikuta Hills)',
    state: 'Jammu & Kashmir',
    region: 'North',
    circuit: 'North Shakti & Himalayan Circuit',
    lat: 33.0308,
    lng: 74.949,
    nearestRail: 'Shri Mata Vaishno Devi Katra (SVDK) — 2 km',
    nearestAirport: 'Jammu Airport (IXJ) — 48 km',
    officialUrl: 'https://www.maavaishnodevi.org/',
    bookingPortalUrl: 'https://online.maavaishnodevi.org/',
    officialDomains: ['online.maavaishnodevi.org', 'maavaishnodevi.org'],
    extensionSupported: true,
    openHours: { startHour: 5, endHour: 22, display: 'Open 24 Hours (Aarti breaks 06:20–08:00 AM & 06:20–08:00 PM)' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [5, 6, 0],
    peakDayLabels: 'Navratri, Summer May–Jun & Weekends',
    baseCrowdIndex: 62,
    darshanOptions: [
      {
        id: 'vd_rfid',
        name: 'Mandatory Free Yatra RFID Registration',
        priceInr: 0,
        avgWaitMins: 120,
        advanceWindowDays: 60,
        idRequired: 'Aadhaar / Voter ID / Passport',
        eligibility: 'Mandatory RFID Yatra Card collected at Katra Yatra Registration Counter / online pre-booking.',
        slotWindows: ['All-Day Continuous Yatra']
      },
      {
        id: 'vd_helicopter',
        name: 'Katra – Sanjichhat Helicopter + Priority Pass',
        priceInr: 2200,
        avgWaitMins: 60,
        advanceWindowDays: 60,
        idRequired: 'Original Government Photo ID for all passengers',
        eligibility: 'Cuts trek from 12 km to 2.5 km; strictly booked only on online.maavaishnodevi.org.',
        slotWindows: ['Daylight Weather-Dependent Slots']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Shrine Board Niharika / Shakti Bhawan / Dorms', minInr: 350, maxInr: 1400 },
      budget: { name: 'Katra Fountain Chowk Guest Houses', minInr: 1000, maxInr: 2000 },
      comfort: { name: 'Katra Resort & Spa Hotels', minInr: 3000, maxInr: 6000 }
    },
    avgMealPerPersonPerDayInr: 280,
    rules: {
      dressCode: 'Modest, weather-appropriate clothing (warm layers Oct–Mar). Remove leather items before Bhawan security gate.',
      electronicsAndMobile: 'Mobile phones, cameras, smartwatches, and metal accessories are NOT allowed inside the Holy Cave/Bhawan. Use official free Bhawan lockers.',
      footwearAndLuggage: 'Shoes must be deposited at Bhawan Shoe Stands outside gate. Carry waterproof winter gear during rain/snow.',
      restrictedItems: 'Leather items, belts, tobacco, cigarettes, alcohol, knives, and polythene bags are banned across the entire Trikuta trek.',
      eligibilityNotes: 'RFID Yatra Access Card is mandatory for crossing Banganga checkpost and returning within valid window.'
    },
    accessibility: {
      seniorScore: 'Moderate',
      wheelchairAccessible: true,
      walkingMeters: 12000,
      approxSteps: 1400,
      terrain: 'Hill / Ghat',
      assistiveOptions: ['Katra–Sanjichhat Helicopter (official only)', 'Tarakote Marg Battery Car (Ardhkuwari–Bhawan)', 'Bhawan–Bhairon Passenger Ropeway', 'Registered Pony / Pithoo / Palki (fixed Shrine Board rates)'],
      medicalFacilities: 'Shrine Board Medical Units at Banganga, Adhkuwari, Sanjichhat, and Narayana Superspeciality Hospital Kakryal.',
      restStops: 'Tarakote Marg shaded rest sheds, Bhojanalayas, warm water taps, and free blankets at Bhawan.',
      seniorRecommendation: 'Use the gentle Tarakote Marg path + Battery Car from Adhkuwari to Bhawan, or Helicopter to Sanjichhat; avoid winter midnight treks without warm woolens.'
    },
    faqCorpus: [
      { id: 'vd_scam', topic: 'scam', title: 'Official Vaishno Devi Helicopter Booking Rule', content: 'Vaishno Devi helicopter tickets, Battery Cars, and Shrine Board rooms are sold ONLY through online.maavaishnodevi.org. Never buy helicopter passes from third-party agents or unverified WhatsApp numbers.' },
      { id: 'vd_access', topic: 'accessibility', title: 'Senior Accessibility at Vaishno Devi', content: 'Battery cars run between Adhkuwari and Bhawan via the flat Tarakote corridor, wheelchairs are available at Bhawan, and the Bhawan–Bhairon Ropeway saves 3 km of steep climb.' }
    ]
  },
  {
    id: 'kashi',
    name: 'Shri Kashi Vishwanath Temple',
    shortName: 'Kashi Vishwanath',
    deity: 'Lord Shiva (Jyotirlinga)',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    region: 'North',
    circuit: 'Jyotirlinga & Ganga Circuit',
    lat: 25.3109,
    lng: 83.0107,
    nearestRail: 'Varanasi Junction (BSB) — 4.5 km / Banaras (BSBS) — 5 km',
    nearestAirport: 'Lal Bahadur Shastri Airport (VNS) — 25 km',
    officialUrl: 'https://www.shrikashivishwanath.org/',
    bookingPortalUrl: 'https://www.shrikashivishwanath.org/frontend/home/poojaList',
    officialDomains: ['shrikashivishwanath.org'],
    extensionSupported: true,
    openHours: { startHour: 3, endHour: 23, display: '04:00 AM – 11:00 PM (Mangala Aarti 03:00 AM)' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [1, 6, 0], // Monday (Somvar) + weekends
    peakDayLabels: 'Mondays (Somvar), Shravan & Dev Deepawali',
    baseCrowdIndex: 68,
    darshanOptions: [
      {
        id: 'kashi_general',
        name: 'General Corridor Darshan (Free)',
        priceInr: 0,
        avgWaitMins: 90,
        advanceWindowDays: 0,
        idRequired: 'No booking needed (carry Photo ID for security checks)',
        eligibility: 'Walk-in through Kashi Vishwanath Dham Corridor (Ganga Ghat Gate or Gate 4).',
        slotWindows: ['04:00 AM – 11:00 AM', '12:15 PM – 07:00 PM', '08:30 PM – 10:30 PM']
      },
      {
        id: 'kashi_sugam',
        name: 'Sugam Darshan / Mangala Aarti Online Pass',
        priceInr: 300,
        avgWaitMins: 40,
        advanceWindowDays: 30,
        idRequired: 'Aadhaar / Passport / PAN',
        eligibility: 'Booked exclusively on shrikashivishwanath.org; Mangala Aarti typically ₹500.',
        slotWindows: ['Hourly Sugam Slots']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Kashi Vishwanath Dham Mandir Yatri Niwas', minInr: 800, maxInr: 1800 },
      budget: { name: 'Godowlia / Dashashwamedh Guest Houses', minInr: 1100, maxInr: 2200 },
      comfort: { name: 'Heritage Ganga Ghat / Cantonment Hotels', minInr: 3200, maxInr: 6500 }
    },
    avgMealPerPersonPerDayInr: 300,
    rules: {
      dressCode: 'Traditional attire (Dhoti-Kurta / Saree / Salwar) strictly required for Garbhagriha Sparsh & Mangala Aarti; modest attire for corridor darshan.',
      electronicsAndMobile: 'Phones, cameras, leather belts, pens, electronic keys, and bags are prohibited inside Temple Corridor. Official free lockers sit near Gate 4 and Lalita Ghat.',
      footwearAndLuggage: 'Shoes must be deposited at corridor cloakrooms before security arches.',
      restrictedItems: 'Leather goods, plastic items, outside prasad containers with metal lids, and sharp items banned.',
      eligibilityNotes: 'Beware of unofficial street touts offering "VIP shortcut" outside Godowlia—use official Sugam Helpdesk inside Dham Corridor.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 600,
      approxSteps: 15,
      terrain: 'Flat',
      assistiveOptions: ['Free E-Rickshaw / Golf Cart via Lalita Ghat & Mandir Chowk', 'Free Wheelchairs & Volunteer Helpers at Gate 4 Helpdesk', 'Step-free Ramp Access in Kashi Dham Corridor'],
      medicalFacilities: 'First-Aid & Emergency Ambulance Center inside Kashi Vishwanath Dham Mandir Chowk.',
      restStops: 'Shaded granite corridor pavilions, Mumukshu Bhavan seating lounges, and filtered RO water stations.',
      seniorRecommendation: 'Enter via Lalita Ghat river corridor or Gate 4 where free wheelchairs and ramp access minimize walking to under 600 m.'
    },
    faqCorpus: [
      { id: 'kashi_dress', topic: 'dress', title: 'Kashi Vishwanath Garbhagriha & Sugam Rules', content: 'For Sugam Darshan or Mangala/Saptarishi Aarti, book only on shrikashivishwanath.org. Traditional Indian wear (Saree/Salwar or Dhoti-Kurta) is mandatory for inside-sanctum rituals; phones and leather belts must stay in lockers.' },
      { id: 'kashi_wheelchair', topic: 'accessibility', title: 'Wheelchair & Senior Access at Kashi Dham', content: 'The new Kashi Vishwanath Dham Corridor offers step-free granite ramps, elevators from Lalita Ghat, and free wheelchairs at Gate 4 Helpdesk.' }
    ]
  },
  {
    id: 'shirdi',
    name: 'Shirdi Sai Baba Samadhi Mandir',
    shortName: 'Shirdi Sai Baba',
    deity: 'Shri Sai Baba',
    city: 'Shirdi',
    state: 'Maharashtra',
    region: 'West',
    circuit: 'Maharashtra Sai & Jyotirlinga Circuit',
    lat: 19.7662,
    lng: 74.477,
    nearestRail: 'Sainagar Shirdi (SNSI) — 3 km / Kopargaon (KPG) — 16 km',
    nearestAirport: 'Shirdi International Airport (SAG) — 14 km',
    officialUrl: 'https://www.sai.org.in/',
    bookingPortalUrl: 'https://online.sai.org.in/',
    officialDomains: ['online.sai.org.in', 'sai.org.in'],
    extensionSupported: true,
    openHours: { startHour: 4, endHour: 22, display: '04:00 AM – 10:30 PM (Kakad to Shej Aarti)' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [4, 6, 0], // Thursday (Guruvar) + weekends
    peakDayLabels: 'Thursdays (Guruvar), Guru Purnima & Weekends',
    baseCrowdIndex: 60,
    darshanOptions: [
      {
        id: 'shirdi_paid',
        name: 'Paid Online Time-Slot Darshan',
        priceInr: 200,
        avgWaitMins: 45,
        advanceWindowDays: 45,
        idRequired: 'Aadhaar / PAN / Voter ID / Passport',
        eligibility: 'Mandatory original Photo ID matching the online pass from online.sai.org.in.',
        slotWindows: ['Hourly Slots 06:00 AM – 09:00 PM']
      },
      {
        id: 'shirdi_free',
        name: 'Biometric Free Darshan Pass',
        priceInr: 0,
        avgWaitMins: 120,
        advanceWindowDays: 0,
        idRequired: 'Government Photo ID at Biometric Counter Gate 2',
        eligibility: 'Free walk-in time-slotted pass available inside Sansthan complex.',
        slotWindows: ['Continuous Bio-Slotted Windows']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Shri Saibaba Sansthan Bhakta Niwas / Dwarawati', minInr: 300, maxInr: 1200 },
      budget: { name: 'Pimpalwadi Road Lodge near Gate 3', minInr: 900, maxInr: 1800 },
      comfort: { name: 'Shirdi Family Resort & Star Hotels', minInr: 2400, maxInr: 4500 }
    },
    avgMealPerPersonPerDayInr: 200,
    rules: {
      dressCode: 'Neat, modest cultural or semi-formal attire covering shoulders and knees; sleeveless tops and shorts are discouraged.',
      electronicsAndMobile: 'Mobile phones, cameras, earphones, and bags are NOT permitted inside Samadhi Mandir. Deposit at Sansthan Locker Counter near Gate 2.',
      footwearAndLuggage: 'Free Chappal Stand next to Gate 1 & Gate 2; avoid paying street hawkers claiming "mandatory locker fees".',
      restrictedItems: 'Coconuts, flower garlands from unverified touts when restricted, tobacco, alcohol, and cameras.',
      eligibilityNotes: 'Sansthan Prasadalaya offers subsidized full meals (~₹10–₹20) and free elderly meal seating.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 450,
      approxSteps: 10,
      terrain: 'Flat',
      assistiveOptions: ['Senior Citizen & Differently Abled Express Gate 3', 'Free Wheelchairs & Sansthan Escort', 'Free Battery Shuttle between Bhakta Niwas & Gate'],
      medicalFacilities: 'Shri Sainath Hospital & Sri Saibaba Superspeciality Hospital adjacent to Sansthan premises.',
      restStops: 'Air-conditioned darshan waiting halls with cushioned seating, drinking water, and clean restrooms.',
      seniorRecommendation: 'Use the dedicated Senior Citizen / Divyang entry near Gate 3 and book Bhakta Niwas via online.sai.org.in for flat, step-free access.'
    },
    faqCorpus: [
      { id: 'shirdi_lockers', topic: 'electronics', title: 'Shirdi Locker & Official Accommodation Warning', content: 'Deposit footwear and phones ONLY at official Shri Saibaba Sansthan Trust counters inside Gate 1/2 (free/nominal charge). Rooms at Sai Ashram and Dwarawati Bhakta Niwas are booked solely via online.sai.org.in.' },
      { id: 'shirdi_senior', topic: 'accessibility', title: 'Shirdi Senior Citizen Express Access', content: 'Shirdi offers flat step-free ramps, wheelchairs, and a dedicated Gate 3 priority lane for senior citizens, pregnant women, and differently-abled devotees.' }
    ]
  },
  {
    id: 'hrce_madurai',
    name: 'Madurai Arulmigu Meenakshi Amman Temple',
    shortName: 'Madurai Meenakshi (HR&CE)',
    deity: 'Goddess Meenakshi & Sundareswarar',
    city: 'Madurai',
    state: 'Tamil Nadu',
    region: 'South',
    circuit: 'Tamil Nadu Navagraha & Temple Circuit',
    lat: 9.9195,
    lng: 78.1193,
    nearestRail: 'Madurai Junction (MDU) — 1.5 km',
    nearestAirport: 'Madurai Airport (IXM) — 12 km',
    officialUrl: 'https://maduraimeenakshi.hrce.tn.gov.in/',
    bookingPortalUrl: 'https://templedarshan.hrce.tn.gov.in/',
    officialDomains: ['templedarshan.hrce.tn.gov.in', 'maduraimeenakshi.hrce.tn.gov.in', 'hrce.tn.gov.in'],
    extensionSupported: true,
    openHours: { startHour: 5, endHour: 21, display: '05:00 AM – 12:30 PM & 04:00 PM – 09:30 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [5, 6, 0], // Friday (Shukravara) & weekends
    peakDayLabels: 'Fridays, Chithirai Festival (Apr) & Weekends',
    baseCrowdIndex: 55,
    darshanOptions: [
      {
        id: 'madurai_free',
        name: 'General Free Darshan',
        priceInr: 0,
        avgWaitMins: 75,
        advanceWindowDays: 0,
        idRequired: 'Carry Aadhaar / Photo ID',
        eligibility: 'Open during morning and evening temple darshan hours.',
        slotWindows: ['05:00 AM – 12:30 PM', '04:00 PM – 09:30 PM']
      },
      {
        id: 'madurai_special',
        name: 'TN HR&CE Special Entrance / Ticketed Seva',
        priceInr: 100,
        avgWaitMins: 35,
        advanceWindowDays: 30,
        idRequired: 'Aadhaar / Voter ID / Passport',
        eligibility: 'Available via official TN HR&CE portal templedarshan.hrce.tn.gov.in or East Tower ticket booth.',
        slotWindows: ['Morning & Evening Darshan Sessions']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Temple Yatri Cottages (West Tower Road)', minInr: 400, maxInr: 1100 },
      budget: { name: 'West Perumal Maistry St Lodges', minInr: 1000, maxInr: 1900 },
      comfort: { name: 'Madurai Heritage & Business Hotels', minInr: 2600, maxInr: 4800 }
    },
    avgMealPerPersonPerDayInr: 260,
    rules: {
      dressCode: 'Traditional or conservative attire (Dhoti/Pant-Shirt, Saree/Salwar). Shorts, mini-skirts, and sleeveless tops are denied entry.',
      electronicsAndMobile: 'Mobile phones, cameras, smartwatches, and leather items are strictly prohibited inside the inner prakaram. Use HR&CE cloakrooms at East & South Towers.',
      footwearAndLuggage: 'Deposit footwear at official East/West Tower stands.',
      restrictedItems: 'Phones, smartwatches, power banks, cameras, plastic bags, and tobacco.',
      eligibilityNotes: 'Strictly closes midday from 12:30 PM to 04:00 PM—schedule arrival in morning or after 4 PM.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 700,
      approxSteps: 12,
      terrain: 'Flat',
      assistiveOptions: ['Free Wheelchairs at East Tower (Amman Sannidhi Gate)', 'Battery Shuttle along outer Masi Streets', 'Level stone corridors'],
      medicalFacilities: 'HR&CE Temple Dispensary inside East Tower courtyard & Madurai Govt Rajaji Hospital nearby.',
      restStops: 'Carved mandapam stone benches, cool stone prakaram corridors, and water dispensers.',
      seniorRecommendation: 'Arrive around 07:30 AM or 04:30 PM via East Tower entrance for shortest queue walk and flat access.'
    },
    faqCorpus: [
      { id: 'hrce_hours', topic: 'eligibility', title: 'Madurai Meenakshi Midday Closure & Dress Code', content: 'The temple closes daily between 12:30 PM and 04:00 PM. Phones and cameras must be deposited at HR&CE cloakrooms; wear modest traditional clothing covering knees and shoulders.' }
    ]
  },
  {
    id: 'hrce_rameswaram',
    name: 'Rameswaram Arulmigu Ramanathaswamy Temple',
    shortName: 'Rameswaram (HR&CE)',
    deity: 'Lord Ramanathaswamy (Jyotirlinga)',
    city: 'Rameswaram',
    state: 'Tamil Nadu',
    region: 'South',
    circuit: 'South Heritage Circuit',
    lat: 9.2881,
    lng: 79.3174,
    nearestRail: 'Rameswaram (RMM) — 1.5 km',
    nearestAirport: 'Madurai Airport (IXM) — 174 km',
    officialUrl: 'https://rameswaramtemple.hrce.tn.gov.in/',
    bookingPortalUrl: 'https://hrce.tn.gov.in/',
    officialDomains: ['hrce.tn.gov.in', 'templedarshan.hrce.tn.gov.in', 'rameswaramtemple.hrce.tn.gov.in'],
    extensionSupported: true,
    openHours: { startHour: 4, endHour: 21, display: '04:30 AM – 01:00 PM & 03:00 PM – 08:30 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [1, 6, 0],
    peakDayLabels: 'Amavasya, Mondays, Adi & Thai Amavasai',
    baseCrowdIndex: 52,
    darshanOptions: [
      {
        id: 'ram_sphatika',
        name: 'Early Morning Sphatika Linga Darshan (05:00–06:00 AM)',
        priceInr: 50,
        avgWaitMins: 40,
        advanceWindowDays: 15,
        idRequired: 'Aadhaar / Photo ID',
        eligibility: 'Held strictly between 05:00 AM and 06:00 AM daily; ticket counter inside East Gate.',
        slotWindows: ['05:00 AM – 06:00 AM']
      },
      {
        id: 'ram_theertham',
        name: '22 Theertham Sacred Bath + General Darshan',
        priceInr: 25,
        avgWaitMins: 90,
        advanceWindowDays: 0,
        idRequired: 'None required for walk-in counter ticket',
        eligibility: 'Dry clothes needed after 22 well baths before entering main sanctum corridors.',
        slotWindows: ['06:00 AM – 12:30 PM', '03:30 PM – 08:00 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Devasthanam Yatri Cottages', minInr: 450, maxInr: 1200 },
      budget: { name: 'Agni Theertham Road Lodges', minInr: 950, maxInr: 1900 },
      comfort: { name: 'Rameswaram Island Resort Hotels', minInr: 2800, maxInr: 5200 }
    },
    avgMealPerPersonPerDayInr: 250,
    rules: {
      dressCode: 'Dry clothes mandatory before entering inner sanctum after Agni Theertham / 22 Theerthams bath. Traditional wear required for special pujas.',
      electronicsAndMobile: 'Phones and cameras must stay inside HR&CE Cloakrooms outside East/West gates.',
      footwearAndLuggage: 'Leave footwear outside East Gate; bring dry spare clothes in a waterproof pouch for changing rooms.',
      restrictedItems: 'Wet clothing inside Sanctum, mobile phones, cameras, soap/shampoo inside Agni Theertham & 22 Theertham wells.',
      eligibilityNotes: 'Temple closes 01:00 PM – 03:00 PM daily.'
    },
    accessibility: {
      seniorScore: 'Moderate',
      wheelchairAccessible: true,
      walkingMeters: 1100,
      approxSteps: 20,
      terrain: 'Flat',
      assistiveOptions: ['Wheelchairs at East Gate Desk', 'Option to skip 22-well wet bath queue and go directly to Darshan corridor', 'Auto-rickshaw drop right at East/West Gopuram'],
      medicalFacilities: 'Rameswaram Govt Hospital (1.5 km) & Temple First-Aid room.',
      restStops: 'World-famous 1,212-pillar covered corridor keeps seniors shaded from coastal sun.',
      seniorRecommendation: 'Seniors sensitive to cold water or slippery stone floors near the 22 wells can take Agni Theertham sprinkling and proceed straight to shaded Darshan.'
    },
    faqCorpus: [
      { id: 'ram_wet', topic: 'dress', title: 'Rameswaram 22 Theerthams Wet Clothes Rule', content: 'Devotees are not permitted into the main Ramanathaswamy Sanctum in dripping wet clothes after bathing at the 22 wells; changing rooms are next to the exit before the darshan queue.' }
    ]
  },
  {
    id: 'hrce_palani',
    name: 'Palani Arulmigu Dhandayuthapani Swamy Temple',
    shortName: 'Palani Murugan (HR&CE)',
    deity: 'Lord Murugan',
    city: 'Palani',
    state: 'Tamil Nadu',
    region: 'South',
    circuit: 'Tamil Nadu Navagraha & Temple Circuit',
    lat: 10.4393,
    lng: 77.5206,
    nearestRail: 'Palani (PLNI) — 2 km',
    nearestAirport: 'Coimbatore International (CJB) — 110 km',
    officialUrl: 'https://palanimurugan.hrce.tn.gov.in/',
    bookingPortalUrl: 'https://palanimurugan.hrce.tn.gov.in/',
    officialDomains: ['palanimurugan.hrce.tn.gov.in', 'hrce.tn.gov.in', 'templedarshan.hrce.tn.gov.in'],
    extensionSupported: true,
    openHours: { startHour: 6, endHour: 20, display: '06:00 AM – 08:00 PM (Thaipusam extended)' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [2, 6, 0], // Sashti/Tuesdays & weekends
    peakDayLabels: 'Thaipusam, Panguni Uthiram, Krithigai & Weekends',
    baseCrowdIndex: 56,
    darshanOptions: [
      {
        id: 'palani_winch',
        name: 'Winch / Rope Car + ₹100 Quick Darshan',
        priceInr: 200,
        avgWaitMins: 50,
        advanceWindowDays: 15,
        idRequired: 'Aadhaar / Photo ID for online winch & darshan slot',
        eligibility: 'Winch and Rope Car take pilgrims to hilltop avoiding 659 steep stone steps.',
        slotWindows: ['07:00 AM – 07:00 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Devasthanam Thandapani Nilayam Cottages', minInr: 400, maxInr: 1200 },
      budget: { name: 'Adivaram Foot-Hill Lodges', minInr: 900, maxInr: 1700 },
      comfort: { name: 'Palani Hill-View Hotels', minInr: 2200, maxInr: 3900 }
    },
    avgMealPerPersonPerDayInr: 220,
    rules: {
      dressCode: 'Traditional attire (Dhoti/Saree/Salwar). Modest clothing required on hill.',
      electronicsAndMobile: 'Photography banned inside Hilltop Sanctum; deposit cameras and phones if instructed at inner gate.',
      footwearAndLuggage: 'Leave footwear at Adivaram base or Rope Car upper locker.',
      restrictedItems: 'Plastics banned on Sivagiri hill; tobacco and non-veg items prohibited.',
      eligibilityNotes: 'Rope Car closes temporarily during high wind or scheduled maintenance days—check palanimurugan.hrce.tn.gov.in.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 350,
      approxSteps: 659,
      terrain: 'Hill / Ghat',
      assistiveOptions: ['Hilltop Winch Train (gentle rail)', 'Aerial Rope Car (5-minute ride)', 'Senior Citizen Priority Lift & Wheelchairs at Winch Top'],
      medicalFacilities: 'Temple Medical First-Aid Center at Adivaram & Hilltop.',
      restStops: 'Covered resting mandapams along Elephant Path and Winch station.',
      seniorRecommendation: 'Book the Winch Train or Rope Car online via palanimurugan.hrce.tn.gov.in to skip all 659 stone steps.'
    },
    faqCorpus: [
      { id: 'palani_winch', topic: 'accessibility', title: 'Skipping 659 Steps at Palani', content: 'Senior pilgrims do not need to climb the 659 stairs: both the Winch rail and Aerial Rope Car carry pilgrims directly from Adivaram base to the temple courtyard with wheelchair access.' }
    ]
  },
  {
    id: 'srisailam',
    name: 'Srisailam Sri Mallikarjuna Swamy & Bhramaramba Temple',
    shortName: 'Srisailam Jyotirlinga',
    deity: 'Lord Mallikarjuna & Bhramaramba Devi',
    city: 'Srisailam',
    state: 'Andhra Pradesh',
    region: 'South',
    circuit: 'Tirupati & AP-TS Circuit',
    lat: 16.0734,
    lng: 78.8687,
    nearestRail: 'Markapur Road (MRK) — 84 km / Kurnool (KRNT) — 180 km',
    nearestAirport: 'Rajiv Gandhi Intl Hyderabad (HYD) — 210 km (Nallamala Ghat road)',
    officialUrl: 'https://www.srisailadevasthanam.org/',
    bookingPortalUrl: 'https://www.srisailadevasthanam.org/',
    officialDomains: ['srisailadevasthanam.org', 'aptemples.ap.gov.in'],
    extensionSupported: false,
    openHours: { startHour: 4, endHour: 22, display: '04:30 AM – 03:30 PM & 05:30 PM – 10:00 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [1, 6, 0],
    peakDayLabels: 'Mondays, Shivaratri, Karthika Masam & Weekends',
    baseCrowdIndex: 54,
    darshanOptions: [
      {
        id: 'sri_seegra',
        name: 'Seegra / Ati-Seegra Darshan',
        priceInr: 300,
        avgWaitMins: 50,
        advanceWindowDays: 30,
        idRequired: 'Aadhaar Card',
        eligibility: 'Seegra (₹150) & Ati-Seegra (₹300) available via srisailadevasthanam.org; Sparsha Darshan ₹500 on fixed slots.',
        slotWindows: ['06:30 AM – 01:00 PM', '06:00 PM – 09:00 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Devasthanam Ganga Sadan / Mallikarjuna Sadan', minInr: 500, maxInr: 1500 },
      budget: { name: 'Srisailam Satram Rooms', minInr: 1000, maxInr: 1900 },
      comfort: { name: 'APTDC Haritha Resort / Srisailam Hotels', minInr: 2500, maxInr: 4400 }
    },
    avgMealPerPersonPerDayInr: 220,
    rules: {
      dressCode: 'Mandatory traditional dress (Dhoti-Upper Cloth / Saree-Punjabi Dress) for Garbhagriha Sparsha Darshan & Abhishekam.',
      electronicsAndMobile: 'Mobile phones and cameras strictly prohibited inside temple prakaram; free cloakroom at East Gopuram.',
      footwearAndLuggage: 'Deposit shoes at East Gate stands before security scan.',
      restrictedItems: 'Leather belts, cameras, alcohol, and single-use plastics banned inside Nallamala Tiger Reserve highway.',
      eligibilityNotes: 'Nallamala forest ghat road (Hyderabad–Srisailam) closes 09:00 PM – 06:00 AM nightly; plan arrival in daylight!'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 500,
      approxSteps: 18,
      terrain: 'Flat',
      assistiveOptions: ['Free Wheelchairs at East Gopuram', 'Battery Car drop to temple gate from Satrams', 'Ropeway option only for Patala Ganga river descent (optional)'],
      medicalFacilities: 'Srisailam Devasthanam Hospital (300 m from temple).',
      restStops: 'Free Annadanam Bhavan & covered queue complex benches.',
      seniorRecommendation: 'Travel through Nallamala Forest during daylight hours only (gates close 9 PM) and skip the steep Patala Ganga steps.'
    },
    faqCorpus: [
      { id: 'sri_forest', topic: 'eligibility', title: 'Srisailam Nallamala Ghat Night Closure', content: 'The highway through Amrabad/Nallamala Tiger Reserve closes daily between 09:00 PM and 06:00 AM. Always reach Srisailam before evening and book Sparsha Darshan / rooms only on srisailadevasthanam.org.' }
    ]
  },
  {
    id: 'yadadri',
    name: 'Yadadri Sri Lakshmi Narasimha Swamy Temple',
    shortName: 'Yadadri (Telangana)',
    deity: 'Sri Lakshmi Narasimha Swamy',
    city: 'Yadagirigutta',
    state: 'Telangana',
    region: 'South',
    circuit: 'Tirupati & AP-TS Circuit',
    lat: 17.5885,
    lng: 78.9438,
    nearestRail: 'Yadadri (YDD) — 6 km / Secunderabad (SC) — 60 km',
    nearestAirport: 'Rajiv Gandhi Intl Hyderabad (HYD) — 85 km',
    officialUrl: 'https://yadadritemple.telangana.gov.in/',
    bookingPortalUrl: 'https://yadadritemple.telangana.gov.in/',
    officialDomains: ['yadadritemple.telangana.gov.in', 'telangana.gov.in'],
    extensionSupported: false,
    openHours: { startHour: 4, endHour: 21, display: '04:00 AM – 09:45 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [5, 6, 0],
    peakDayLabels: 'Swati Nakshatra Days, Saturdays & Sundays',
    baseCrowdIndex: 55,
    darshanOptions: [
      {
        id: 'yad_special',
        name: 'Special Entry Darshan (₹150)',
        priceInr: 150,
        avgWaitMins: 40,
        advanceWindowDays: 30,
        idRequired: 'Aadhaar Card',
        eligibility: 'Free Sarva Darshan also open; ₹150 Special Queue & ₹300 VIP Break slots via official portal.',
        slotWindows: ['06:00 AM – 08:30 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Yadadri Presidial Cottages / Hilltop Guest Suites', minInr: 600, maxInr: 1800 },
      budget: { name: 'Yadagirigutta Downhill Lodges', minInr: 900, maxInr: 1700 },
      comfort: { name: 'Hyderabad–Warangal Highway Resorts', minInr: 2200, maxInr: 4000 }
    },
    avgMealPerPersonPerDayInr: 220,
    rules: {
      dressCode: 'Traditional attire mandatory for Break Darshan and Kalyanotsavam; modest dress inside Rajagopuram.',
      electronicsAndMobile: 'Mobile phones, cameras, and power banks barred inside main stone prakaram; official cloakroom near East Gate.',
      footwearAndLuggage: 'Leave footwear at Foothill or Hilltop Bus Bay counters.',
      restrictedItems: 'Private cars may be parked downhill on peak Sundays—use free RTC temple shuttle buses to hilltop.',
      eligibilityNotes: 'Easy 1-day excursion from Hyderabad (1.5 hr drive).'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 300,
      approxSteps: 8,
      terrain: 'Gentle',
      assistiveOptions: ['Free Hilltop Electric RTC Shuttle drop right near entrance', 'Wheelchairs & Ramps inside newly rebuilt Krishna Shila stone complex'],
      medicalFacilities: 'Hilltop Temple Health Clinic & Yadagirigutta Area Hospital (3 km).',
      restStops: 'Wide ventilated stone corridors, drinking water kiosks, and shaded seating along Madaveedhi.',
      seniorRecommendation: 'Very senior-friendly when taking the uphill RTC/temple shuttle right to the east entrance.'
    },
    faqCorpus: [
      { id: 'yad_shuttle', topic: 'accessibility', title: 'Yadadri Hilltop Bus & Senior Access', content: 'Devotees with senior parents can board electric temple buses from the base parking plaza straight up to the Krishna Shila courtyard with ramp and wheelchair support.' }
    ]
  },
  {
    id: 'kanaka_durga',
    name: 'Vijayawada Sri Kanaka Durga Temple (Indrakeeladri)',
    shortName: 'Kanaka Durga',
    deity: 'Goddess Kanaka Durga',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    region: 'South',
    circuit: 'Tirupati & AP-TS Circuit',
    lat: 16.515,
    lng: 80.6054,
    nearestRail: 'Vijayawada Junction (BZA) — 2.5 km',
    nearestAirport: 'Vijayawada Airport (VGA) — 21 km',
    officialUrl: 'https://www.kanakadurgamma.org/',
    bookingPortalUrl: 'https://www.kanakadurgamma.org/',
    officialDomains: ['kanakadurgamma.org', 'aptemples.ap.gov.in'],
    extensionSupported: false,
    openHours: { startHour: 4, endHour: 22, display: '04:00 AM – 10:00 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [2, 5, 0], // Tue, Fri, Sun
    peakDayLabels: 'Fridays, Dasara Navratri (Oct) & Sundays',
    baseCrowdIndex: 52,
    darshanOptions: [
      {
        id: 'kd_antralaya',
        name: 'Antaralaya / ₹300 VIP Quick Darshan',
        priceInr: 300,
        avgWaitMins: 35,
        advanceWindowDays: 30,
        idRequired: 'Aadhaar Card',
        eligibility: 'Free Sarva Darshan & ₹100 / ₹300 Seegra slots available via kanakadurgamma.org.',
        slotWindows: ['05:30 AM – 09:00 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Devasthanam Choultry & Canal Road Rooms', minInr: 450, maxInr: 1200 },
      budget: { name: 'One-Town / Railway Station Hotels', minInr: 950, maxInr: 1900 },
      comfort: { name: 'MG Road Vijayawada Hotels', minInr: 2400, maxInr: 4500 }
    },
    avgMealPerPersonPerDayInr: 230,
    rules: {
      dressCode: 'Traditional attire (Saree/Salwar or Dhoti/Formal Shirt) recommended for Antaralaya darshan.',
      electronicsAndMobile: 'Deposit mobiles at the Indrakeeladri Cloakroom before entering queue line.',
      footwearAndLuggage: 'Footwear counters located at Toll Gate / Foothill and Upper Mallikarjuna mandapam.',
      restrictedItems: 'Plastic bags, tobacco, and photography inside main sanctum.',
      eligibilityNotes: 'Senior Elevator Lift operates directly from Ghat Road / Foothill up to temple terrace.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 350,
      approxSteps: 10,
      terrain: 'Hill / Ghat',
      assistiveOptions: ['Senior Citizen Lift from Toll Gate / Foothill', 'Free Wheelchairs & Volunteer Assistance', 'Free Devasthanam Minibus uphill'],
      medicalFacilities: 'First-Aid Dispensary on Indrakeeladri & Vijayawada Govt General Hospital (2 km).',
      restStops: 'Covered resting sheds along Rajamargam and Annadanam hall.',
      seniorRecommendation: 'Use the official uphill Devasthanam shuttle or Senior Lift from foothill so elderly travelers avoid ghat steps completely.'
    },
    faqCorpus: [
      { id: 'kd_lift', topic: 'accessibility', title: 'Vijayawada Kanaka Durga Lift & Shuttle', content: 'Senior citizens and wheelchair users can use the Devasthanam uphill minibus or foothill elevator lift straight to the temple plaza on Indrakeeladri hill.' }
    ]
  },
  {
    id: 'bhadrachalam',
    name: 'Bhadrachalam Sri Sita Ramachandra Swamy Temple',
    shortName: 'Bhadrachalam',
    deity: 'Lord Rama, Sita & Lakshmana',
    city: 'Bhadrachalam',
    state: 'Telangana',
    region: 'South',
    circuit: 'Tirupati & AP-TS Circuit',
    lat: 17.6688,
    lng: 80.8936,
    nearestRail: 'Bhadrachalam Road / Kothagudem (BDCR) — 40 km',
    nearestAirport: 'Rajahmundry Airport (RJA) — 175 km / Hyderabad (HYD) — 315 km',
    officialUrl: 'https://www.bhadrachalamonline.com/',
    bookingPortalUrl: 'https://www.bhadrachalamonline.com/',
    officialDomains: ['bhadrachalamonline.com', 'telangana.gov.in'],
    extensionSupported: false,
    openHours: { startHour: 4, endHour: 21, display: '04:00 AM – 01:00 PM & 03:00 PM – 09:00 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [6, 0],
    peakDayLabels: 'Sri Rama Navami, Vaikunta Ekadashi & Weekends',
    baseCrowdIndex: 44,
    darshanOptions: [
      {
        id: 'bhadra_seegra',
        name: 'Seegra Darshan / Nitya Kalyanam Ticket',
        priceInr: 100,
        avgWaitMins: 30,
        advanceWindowDays: 30,
        idRequired: 'Aadhaar Card for Kalyanam / Sevas',
        eligibility: 'Free Sarva Darshan is smooth on non-festival weekdays; ₹100 Seegra Darshan & Nitya Kalyanam (₹1,500/couple) online.',
        slotWindows: ['05:30 AM – 12:30 PM', '03:30 PM – 08:30 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Devasthanam Sri Rama Sadan / Mithila Cottages', minInr: 400, maxInr: 1200 },
      budget: { name: 'Temple Road & Godavari Ghat Lodges', minInr: 850, maxInr: 1600 },
      comfort: { name: 'Telangana Haritha Hotel / Private AC Inns', minInr: 2000, maxInr: 3400 }
    },
    avgMealPerPersonPerDayInr: 200,
    rules: {
      dressCode: 'Traditional attire (Pancha/Shirt or Saree/Salwar) mandatory for Nitya Kalyanam & Antaralaya Abhishekam.',
      electronicsAndMobile: 'Cameras and phones restricted inside main sanctum area.',
      footwearAndLuggage: 'Free chappal counter near Raja Gopuram steps.',
      restrictedItems: 'Leather belts inside sanctum rituals; Godavari bath warnings during monsoon floods.',
      eligibilityNotes: 'Quiet peaceful temple on banks of Godavari except Sri Rama Navami week.'
    },
    accessibility: {
      seniorScore: 'Moderate',
      wheelchairAccessible: true,
      walkingMeters: 400,
      approxSteps: 35,
      terrain: 'Gentle',
      assistiveOptions: ['Side Ramp Access bypassing Raja Gopuram steps', 'Wheelchairs at Devasthanam Enquiry Office'],
      medicalFacilities: 'Bhadrachalam Area Hospital (1 km).',
      restStops: 'Free Annadanam complex & shaded mandapam seating.',
      seniorRecommendation: 'Use the side gentle ramp next to the main steps for easy senior access.'
    },
    faqCorpus: [
      { id: 'bhadra_info', topic: 'eligibility', title: 'Bhadrachalam Nitya Kalyanam & Midday Break', content: 'The temple closes between 01:00 PM and 03:00 PM. Traditional clothes are mandatory for participating couples in morning Nitya Kalyanam.' }
    ]
  },
  {
    id: 'simhachalam',
    name: 'Simhachalam Sri Varaha Lakshmi Narasimha Temple',
    shortName: 'Simhachalam',
    deity: 'Sri Varaha Lakshmi Narasimha Swamy',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    region: 'South',
    circuit: 'Tirupati & AP-TS Circuit',
    lat: 17.7664,
    lng: 83.2506,
    nearestRail: 'Visakhapatnam (VSKP) — 16 km / Simhachalam (SCM) — 5 km',
    nearestAirport: 'Visakhapatnam Intl Airport (VTZ) — 12 km',
    officialUrl: 'https://www.simhachalamdevasthanam.ap.gov.in/',
    bookingPortalUrl: 'https://www.simhachalamdevasthanam.ap.gov.in/',
    officialDomains: ['simhachalamdevasthanam.ap.gov.in', 'aptemples.ap.gov.in'],
    extensionSupported: false,
    openHours: { startHour: 6, endHour: 20, display: '06:30 AM – 04:00 PM & 06:00 PM – 09:00 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [6, 0],
    peakDayLabels: 'Chandanotsavam (Akshaya Tritiya) & Saturdays',
    baseCrowdIndex: 48,
    darshanOptions: [
      {
        id: 'simha_special',
        name: 'Special Queue Darshan (₹100 / ₹300)',
        priceInr: 100,
        avgWaitMins: 35,
        advanceWindowDays: 15,
        idRequired: 'Aadhaar Card',
        eligibility: 'Free Sarva Darshan & ₹100 Special Darshan via official AP Endowments portal.',
        slotWindows: ['06:30 AM – 03:30 PM', '06:00 PM – 08:30 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Simhachalam Hill & Foothill Cottages', minInr: 450, maxInr: 1200 },
      budget: { name: 'Gopalapatnam / NAD Junction Lodges', minInr: 950, maxInr: 1800 },
      comfort: { name: 'Visakhapatnam City & Beach Hotels', minInr: 2500, maxInr: 4800 }
    },
    avgMealPerPersonPerDayInr: 240,
    rules: {
      dressCode: 'Traditional attire for Kappastambham & Antaralaya rituals; modest attire in hill corridors.',
      electronicsAndMobile: 'Cameras and smartphones banned inside inner stone temple; cloakroom near upper bus bay.',
      footwearAndLuggage: 'Leave footwear outside main Gopuram corridor.',
      restrictedItems: 'Phones inside sanctum, single-use plastic.',
      eligibilityNotes: 'Devasthanam ghat buses drop directly uphill saving the 1,000-step climb.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 350,
      approxSteps: 20,
      terrain: 'Hill / Ghat',
      assistiveOptions: ['Direct Ghat Road Cab/Devasthanam Bus to Hilltop', 'Free Wheelchairs at East Entrance'],
      medicalFacilities: 'Simhachalam Dispensary & King George / KIMS hospitals (12 km).',
      restStops: 'Ancient shaded black-granite Natya Mandapam.',
      seniorRecommendation: 'Drive or take the Devasthanam bus uphill directly to the upper parking lot so elders skip the steps.'
    },
    faqCorpus: [
      { id: 'simha_bus', topic: 'accessibility', title: 'Simhachalam Direct Hilltop Access', content: 'While pilgrims can trek the 1,000 stone steps, Devasthanam ghat buses and cars drive directly to the upper bus bay right behind the main Gopuram.' }
    ]
  },
  {
    id: 'puri_jagannath',
    name: 'Shree Jagannath Temple, Puri',
    shortName: 'Puri Jagannath',
    deity: 'Lord Jagannath, Balabhadra & Subhadra',
    city: 'Puri',
    state: 'Odisha',
    region: 'East',
    circuit: 'Char Dham Circuit',
    lat: 19.8049,
    lng: 85.8179,
    nearestRail: 'Puri Railway Station (PURI) — 2.5 km',
    nearestAirport: 'Biju Patnaik Airport Bhubaneswar (BBI) — 60 km',
    officialUrl: 'https://www.shreejagannatha.in/',
    bookingPortalUrl: 'https://www.shreejagannatha.in/',
    officialDomains: ['shreejagannatha.in', 'bhaktanivas.shreejagannatha.in'],
    extensionSupported: false,
    openHours: { startHour: 5, endHour: 23, display: '05:30 AM – 11:00 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [5, 6, 0],
    peakDayLabels: 'Rath Yatra (Jun–Jul), Kartika Month & Weekends',
    baseCrowdIndex: 64,
    darshanOptions: [
      {
        id: 'puri_general',
        name: 'General Singhadwara Darshan (Free)',
        priceInr: 0,
        avgWaitMins: 90,
        advanceWindowDays: 0,
        idRequired: 'No ticket required (Government ID check at gate)',
        eligibility: 'Strictly open to practicing Hindus only per Shri Jagannath Temple Act.',
        slotWindows: ['06:00 AM – 10:30 PM (avoid Pahuda breaks)']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Neeladri / Gundicha / Purushottam Bhakta Niwas', minInr: 600, maxInr: 1800 },
      budget: { name: 'Grand Road / Puri Beach Lodges', minInr: 1000, maxInr: 2100 },
      comfort: { name: 'Puri Marine Drive Resorts', minInr: 3000, maxInr: 5500 }
    },
    avgMealPerPersonPerDayInr: 240,
    rules: {
      dressCode: 'Strict traditional dress code enforced: Men in Dhoti/Kurta or formal trousers (NO shorts/half-pants); Women in Saree or Salwar Kameez.',
      electronicsAndMobile: 'Mobile phones, smartwatches, cameras, leather belts/shoes, and umbrellas are strictly prohibited. Deposit free of cost at Singhadwara Mobile/Shoe Stands.',
      footwearAndLuggage: 'Mandatory free shoe stand outside Lions Gate (Singhadwara).',
      restrictedItems: 'Leather goods, electronic devices, paan/gutkha, cooked outside food inside temple.',
      eligibilityNotes: 'Only practicing Hindus are permitted inside Shree Mandir; official Mahaprasad inside Ananda Bazar is pure vegetarian and inexpensive.'
    },
    accessibility: {
      seniorScore: 'Moderate',
      wheelchairAccessible: true,
      walkingMeters: 800,
      approxSteps: 22,
      terrain: 'Gentle',
      assistiveOptions: ['Free E-Vehicles (Battery Cars) along Grand Road to Singhadwara', 'Dedicated Senior/Divyang Wheelchairs via North/South Ramp Gate (confirm on arrival)', '22 Steps (Baisi Pahacha) bypassed via ramp aid'],
      medicalFacilities: 'District Headquarters Hospital Puri (1.5 km) & Red Cross First-Aid post at Singhadwara.',
      restStops: 'Srimandir Reception Center and shaded seating zones along Grand Road.',
      seniorRecommendation: 'Use the free battery shuttle on Grand Road and request Senior/Divyang ramp assistance at Singhadwara Help Desk instead of climbing all 22 Baisi Pahacha steps.'
    },
    faqCorpus: [
      { id: 'puri_rules', topic: 'dress', title: 'Puri Jagannath Dress, Electronics & Entry Rules', content: 'Mobile phones, smartwatches, and leather items are strictly prohibited inside Shree Jagannath Temple. Shorts and ripped jeans are not allowed; use the free Singhadwara stand for phones and footwear.' }
    ]
  },
  {
    id: 'somnath',
    name: 'Somnath Jyotirlinga Temple',
    shortName: 'Somnath',
    deity: 'Lord Somnath (First Jyotirlinga)',
    city: 'Prabhas Patan (Veraval)',
    state: 'Gujarat',
    region: 'West',
    circuit: 'Jyotirlinga Circuit',
    lat: 20.888,
    lng: 70.4013,
    nearestRail: 'Veraval Junction (VRL) — 6 km / Somnath (SMNH) — 2 km',
    nearestAirport: 'Diu Airport (DIU) — 85 km / Keshod (IXK) — 55 km',
    officialUrl: 'https://somnath.org/',
    bookingPortalUrl: 'https://somnath.org/',
    officialDomains: ['somnath.org'],
    extensionSupported: false,
    openHours: { startHour: 6, endHour: 22, display: '06:00 AM – 10:00 PM (Aarti 07 AM, 12 PM, 07 PM)' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [1, 6, 0],
    peakDayLabels: 'Shravan, Kartik Purnima, Shivaratri & Mondays',
    baseCrowdIndex: 48,
    darshanOptions: [
      {
        id: 'somnath_free',
        name: 'General Darshan & Aarti (Free)',
        priceInr: 0,
        avgWaitMins: 35,
        advanceWindowDays: 0,
        idRequired: 'ID proof for Somnath Trust Guest House bookings',
        eligibility: 'Walk-in darshan; Light & Sound Show (08:00 PM) tickets available inside complex (~₹50).',
        slotWindows: ['06:00 AM – 09:45 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Shree Somnath Trust Sagar Darshan / Lilavati / Maheshwari', minInr: 650, maxInr: 1900 },
      budget: { name: 'Prabhas Patan & Veraval Lodges', minInr: 1000, maxInr: 1900 },
      comfort: { name: 'Somnath Seaside Family Hotels', minInr: 2500, maxInr: 4500 }
    },
    avgMealPerPersonPerDayInr: 240,
    rules: {
      dressCode: 'Neat modest clothing; shorts/sleeveless tops prohibited inside Sabha Mandap.',
      electronicsAndMobile: 'Mobile phones, cameras, bags, leather belts, and car keys banned inside temple compound. Official free/nominal cloakroom at entrance plaza.',
      footwearAndLuggage: 'Clean free shoe stands before Digvijay Dwar.',
      restrictedItems: 'Photography, electronic gadgets, and tobacco strictly banned inside Trust campus.',
      eligibilityNotes: 'Book Somnath Trust rooms strictly via somnath.org.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 300,
      approxSteps: 6,
      terrain: 'Flat',
      assistiveOptions: ['Free Golf Cart / Battery Vehicle from Parking to Digvijay Dwar', 'Free Wheelchairs & Smooth Stone Ramps to Sanctum Hall'],
      medicalFacilities: 'Somnath Trust First-Aid Dispensary & Veraval Civil Hospital (6 km).',
      restStops: 'Breezy Arabian Sea Promenade benches and air-cooled Queue Hall.',
      seniorRecommendation: 'Among India’s most senior-friendly Jyotirlingas: flat stone paths, free wheelchairs, and short 300 m entry.'
    },
    faqCorpus: [
      { id: 'somnath_rooms', topic: 'scam', title: 'Somnath Trust Official Room & Locker Info', content: 'Sagar Darshan, Maheshwari, and Lilavati Atithi Griha rooms can ONLY be reserved on somnath.org. Phones and cameras must stay in official plaza lockers.' }
    ]
  },
  {
    id: 'ujjain_mahakal',
    name: 'Ujjain Shri Mahakaleshwar Jyotirlinga (Mahakal Lok)',
    shortName: 'Ujjain Mahakal',
    deity: 'Lord Mahakaleshwar',
    city: 'Ujjain',
    state: 'Madhya Pradesh',
    region: 'Central',
    circuit: 'Jyotirlinga Circuit',
    lat: 23.1828,
    lng: 75.7682,
    nearestRail: 'Ujjain Junction (UJN) — 2 km',
    nearestAirport: 'Devi Ahilya Bai Holkar Airport Indore (IDR) — 55 km',
    officialUrl: 'https://shrimahakaleshwar.com/',
    bookingPortalUrl: 'https://shrimahakaleshwar.com/',
    officialDomains: ['shrimahakaleshwar.com', 'mp.gov.in'],
    extensionSupported: false,
    openHours: { startHour: 4, endHour: 23, display: '04:00 AM (Bhasma Aarti) – 11:00 PM' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [1, 6, 0],
    peakDayLabels: 'Mondays, Shravan Sawari & Maha Shivaratri',
    baseCrowdIndex: 66,
    darshanOptions: [
      {
        id: 'mahakal_sheeghra',
        name: 'Sheeghra Darshan (₹250)',
        priceInr: 250,
        avgWaitMins: 50,
        advanceWindowDays: 30,
        idRequired: 'Aadhaar Card',
        eligibility: 'Free general darshan via Mahakal Lok Gate; Sheeghra Darshan ₹250 & Bhasma Aarti ₹200 exclusively on shrimahakaleshwar.com.',
        slotWindows: ['06:00 AM – 10:30 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Mahakaleshwar Bhakt Niwas / Harishidhhi Dharmashala', minInr: 500, maxInr: 1400 },
      budget: { name: 'Freeganj / Station Road Budget Hotels', minInr: 1100, maxInr: 2000 },
      comfort: { name: 'Ujjain City Heritage & Resort Hotels', minInr: 2600, maxInr: 4900 }
    },
    avgMealPerPersonPerDayInr: 250,
    rules: {
      dressCode: 'For Bhasma Aarti inside Nandi/Ganesh Hall: Sola/Dhoti strictly mandatory for men and Saree mandatory for women. General corridor requires modest attire.',
      electronicsAndMobile: 'Mobile phones, bags, and cameras prohibited inside inner sanctum tunnels. Cloakrooms available at Mahakal Lok & Gate 4.',
      footwearAndLuggage: 'Deposit shoes at official Gate cloakrooms.',
      restrictedItems: 'Photography inside Garbhagriha/Aarti halls, leather accessories, and tout tickets.',
      eligibilityNotes: 'Beware of fake Bhasma Aarti touts—passes carry pilgrim photo/Aadhaar QR and are issued ONLY via shrimahakaleshwar.com.'
    },
    accessibility: {
      seniorScore: 'Moderate',
      wheelchairAccessible: true,
      walkingMeters: 900,
      approxSteps: 20,
      terrain: 'Flat',
      assistiveOptions: ['Mahakal Lok Battery E-Carts for elderly', 'Senior/Divyang Gate 4 Escalator & Wheelchair Lift'],
      medicalFacilities: 'Temple Complex First-Aid Dispensary & Ujjain District Hospital (1.5 km).',
      restStops: 'Mahakal Lok air-conditioned waiting facilities & water booths.',
      seniorRecommendation: 'For seniors, book Sheeghra Darshan or enter from Avantika/Gate 4 where wheelchairs and escalators avoid the long Mahakal Lok walk.'
    },
    faqCorpus: [
      { id: 'mahakal_bhasma', topic: 'eligibility', title: 'Bhasma Aarti Dress & Official Booking Warning', content: 'Bhasma Aarti (04:00 AM) passes cost ₹200 and are issued ONLY through shrimahakaleshwar.com (Aadhaar required). Men must wear unsewn Dhoti (Sola) and women must wear a Saree.' }
    ]
  },
  {
    id: 'kedarnath',
    name: 'Shri Kedarnath Dham (Char Dham / Jyotirlinga)',
    shortName: 'Kedarnath Dham',
    deity: 'Lord Kedarnath (Shiva)',
    city: 'Rudraprayag (Gaurikund – Kedarnath)',
    state: 'Uttarakhand',
    region: 'North',
    circuit: 'Char Dham & Himalayan Circuit',
    lat: 30.7352,
    lng: 79.0669,
    nearestRail: 'Rishikesh / Yog Nagari Rishikesh (YNRK) — 216 km from Gaurikund',
    nearestAirport: 'Jolly Grant Airport Dehradun (DED) — 235 km (Heli base at Phata/Guptkashi/Sirsi)',
    officialUrl: 'https://badrinath-kedarnath.gov.in/',
    bookingPortalUrl: 'https://registrationandtouristcare.uk.gov.in/',
    officialDomains: ['badrinath-kedarnath.gov.in', 'registrationandtouristcare.uk.gov.in', 'heliyatra.irctc.co.in'],
    extensionSupported: false,
    openHours: { startHour: 4, endHour: 21, display: '04:00 AM – 03:00 PM & 05:00 PM – 09:00 PM (May–Nov)' },
    openMonths: [5, 6, 7, 8, 9, 10, 11], // Closed in winter!
    weeklyPeakDays: [5, 6, 0],
    peakDayLabels: 'May Opening (Akshaya Tritiya–Jun) & Sept–Oct Post-Monsoon',
    baseCrowdIndex: 64,
    darshanOptions: [
      {
        id: 'kedar_reg',
        name: 'Mandatory Uttarakhand Char Dham Registration + Darshan',
        priceInr: 0,
        avgWaitMins: 150,
        advanceWindowDays: 90,
        idRequired: 'Aadhaar / Passport (mandatory registration QR)',
        eligibility: 'Mandatory free registration on registrationandtouristcare.uk.gov.in; helicopter booked ONLY via heliyatra.irctc.co.in.',
        slotWindows: ['05:00 AM – 02:30 PM', '05:30 PM – 08:30 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'GMVN / BKTC Camps & Dormitories', minInr: 800, maxInr: 2200 },
      budget: { name: 'Sonprayag / Guptkashi Pilgrim Lodges', minInr: 1400, maxInr: 2800 },
      comfort: { name: 'Phata / Sitapur Swiss Tents & Resorts', minInr: 3600, maxInr: 7200 }
    },
    avgMealPerPersonPerDayInr: 380,
    rules: {
      dressCode: 'Heavy thermal woolens, windcheater, raincoat, and high-grip trekking shoes mandatory (altitude 3,583 m).',
      electronicsAndMobile: 'Cameras/phones restricted inside Sanctum Sanctorum; drone flying prohibited.',
      footwearAndLuggage: 'Keep heavy luggage at Sonprayag/Guptkashi hotels; carry light 5 kg backpack on trek.',
      restrictedItems: 'Plastic bottles, alcohol, non-veg, unauthorized drones.',
      eligibilityNotes: 'CLOSED Nov–Apr for winter! Mandatory medical/age screening (50+ travelers) recommended. Official Heli tickets ONLY on heliyatra.irctc.co.in.'
    },
    accessibility: {
      seniorScore: 'Demanding',
      wheelchairAccessible: false,
      walkingMeters: 16000,
      approxSteps: 3200,
      terrain: 'High Altitude Trek',
      assistiveOptions: ['Official IRCTC HeliYatra (Phata / Sirsi / Guptkashi to Kedarnath)', 'Registered Pony / Mule / Palki / Dandi-Kandi from Gaurikund'],
      medicalFacilities: 'Govt Medical Relief Posts with Oxygen Concentrators at Gaurikund, Rambara, Lincholi, and Kedarnath Base Hospital.',
      restStops: 'GMVN heated shelters, rain huts, and tea/hot-water stalls every 1.5–2 km.',
      seniorRecommendation: 'Very high altitude (11,755 ft) & steep 16 km trek! For senior pilgrims, pre-book official IRCTC HeliYatra or plan multi-day slow acclimatization with medical clearance.'
    },
    faqCorpus: [
      { id: 'kedar_season', topic: 'eligibility', title: 'Kedarnath Season Closure & Official Heli Portal', content: 'Kedarnath Dham stays closed during winter (typically mid-November through April). Mandatory Char Dham registration is free on registrationandtouristcare.uk.gov.in, and legitimate helicopter tickets are sold ONLY on heliyatra.irctc.co.in.' }
    ]
  },
  {
    id: 'siddhivinayak',
    name: 'Shree Siddhivinayak Ganapati Temple, Mumbai',
    shortName: 'Siddhivinayak Mumbai',
    deity: 'Lord Ganesha',
    city: 'Mumbai (Prabhadevi)',
    state: 'Maharashtra',
    region: 'West',
    circuit: 'Maharashtra Sai & Jyotirlinga Circuit',
    lat: 19.0168,
    lng: 72.8304,
    nearestRail: 'Dadar Railway Station (DR / DDR) — 1.8 km',
    nearestAirport: 'Chhatrapati Shivaji Maharaj Intl Airport (BOM) — 11 km',
    officialUrl: 'https://www.siddhivinayak.org/',
    bookingPortalUrl: 'https://www.siddhivinayak.org/',
    officialDomains: ['siddhivinayak.org'],
    extensionSupported: false,
    openHours: { startHour: 5, endHour: 22, display: '05:30 AM – 09:50 PM (Tuesdays 03:15 AM – 11:30 PM)' },
    openMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    weeklyPeakDays: [2, 6, 0], // Tuesdays (Mangalvar)
    peakDayLabels: 'Tuesdays, Angaraki Chaturthi & Ganeshotsav',
    baseCrowdIndex: 58,
    darshanOptions: [
      {
        id: 'sv_general',
        name: 'General Mukh / Gabhara Darshan (Free)',
        priceInr: 0,
        avgWaitMins: 55,
        advanceWindowDays: 0,
        idRequired: 'Carry valid Photo ID',
        eligibility: 'Free QR slot / walk-in queue; ₹50–₹100 Paid Rapid Pass counters only at Trust office (avoid Tuesday morning peak if seeking short wait).',
        slotWindows: ['05:30 AM – 09:30 PM']
      }
    ],
    accommodation: {
      devasthanam: { name: 'Temple Trust Complex (No stay — choose Dadar lodges)', minInr: 1200, maxInr: 1800 },
      budget: { name: 'Dadar West Budget Hotels', minInr: 1800, maxInr: 2800 },
      comfort: { name: 'Prabhadevi / Worli City Hotels', minInr: 3800, maxInr: 7000 }
    },
    avgMealPerPersonPerDayInr: 320,
    rules: {
      dressCode: 'Modest attire; sleeveless/shorts discouraged inside Gabhara.',
      electronicsAndMobile: 'Bags and laptops are NOT allowed past metal detector arches; light phone on silent usually allowed inside Mukh corridor except restricted high-security days.',
      footwearAndLuggage: 'Free chappal stand near Ridhi-Sidhi Gate.',
      restrictedItems: 'Large backpacks, cameras, laptops, and unsealed parcels.',
      eligibilityNotes: 'Tuesdays draw 3–4× weekday crowds; Wednesdays–Fridays offer ~20 min darshan.'
    },
    accessibility: {
      seniorScore: 'Easy',
      wheelchairAccessible: true,
      walkingMeters: 250,
      approxSteps: 4,
      terrain: 'Flat',
      assistiveOptions: ['Dedicated Senior Citizen & Differently Abled Priority Gate (Ridhi Gate)', 'Free Wheelchairs & Smooth Ramps'],
      medicalFacilities: 'KEM / Hinduja Hospital within 2 km & Trust First-Aid Desk.',
      restStops: 'Covered waiting lobby with benches & water.',
      seniorRecommendation: 'Visit Wednesday–Friday between 10 AM and 4 PM via Senior Priority Gate for effortless 15-minute darshan.'
    },
    faqCorpus: [
      { id: 'sv_tuesday', topic: 'crowd', title: 'Siddhivinayak Tuesday Peak & Senior Gate', content: 'Tuesdays (especially Angaraki Sankashti Chaturthi) see massive queues. Senior citizens (65+), pregnant women, and differently-abled visitors get direct wheelchair access at the Ridhi priority gate.' }
    ]
  }
];

export const TEMPLE_MAP = Object.fromEntries(TEMPLES.map((t) => [t.id, t]));
