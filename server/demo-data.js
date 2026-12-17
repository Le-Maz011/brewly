/**
 * Preview dataset for Brewly.
 * Sample cafes for five cities. The UI labels these as preview data.
 * No real businesses are represented. Phone numbers and websites are omitted.
 */

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function weekly(weekday, weekend) {
  return [weekday, weekday, weekday, weekday, weekday, weekend, weekend];
}

const SCHEDULES = {
  allDay: weekly(['06:00', '18:00'], ['07:00', '18:00']),
  earlyBird: weekly(['05:30', '17:00'], ['06:00', '17:00']),
  sunrise: weekly(['05:30', '16:00'], ['06:00', '16:00']),
  brunch: weekly(['08:00', '16:00'], ['08:00', '17:00']),
  slowMorning: weekly(['07:30', '16:00'], ['08:30', '17:00']),
  lateNight: weekly(['07:00', '21:00'], ['08:00', '22:00']),
};

const CITIES = [
  {
    id: 'sf',
    name: 'San Francisco',
    label: 'San Francisco, CA',
    region: 'California, United States',
    aliases: ['sf', 'san fran', 'san francisco', 'bay area'],
    lat: 37.7749,
    lng: -122.4194,
    timezone: 'America/Los_Angeles',
    places: [
      {
        name: 'Fern & Fog Coffee',
        category: 'Coffee shop',
        address: '516 Hayes St, San Francisco, CA',
        lat: 37.7764,
        lng: -122.4249,
        rating: 4.8,
        reviewCount: 842,
        priceLevel: 2,
        photo: 1,
        schedule: 'sunrise',
        blurb:
          'A leafy Hayes Valley corner with velvet-filter coffee, warm pastries and a sunny bench made for people-watching.',
        features: ['Outdoor seating', 'Dog friendly'],
        quote: {
          text: 'The kind of corner you plan to leave after one cup and stay for three. The staff remembered my order on day two.',
          author: 'Maya R.',
        },
      },
      {
        name: 'Golden Hour Roasters',
        category: 'Coffee roaster',
        address: '2145 Mission St, San Francisco, CA',
        lat: 37.7625,
        lng: -122.419,
        rating: 4.7,
        reviewCount: 1260,
        priceLevel: 2,
        photo: 2,
        schedule: 'earlyBird',
        blurb:
          'A small-batch roaster on Mission Street pouring bright single origins and pulling one of the best cortados in the neighborhood.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'Their single-origin pour-over tasted like apricot and honey. Ask for the window seat.',
          author: 'Daniel K.',
        },
      },
      {
        name: 'Pier 9 Espresso Bar',
        category: 'Espresso bar',
        address: '1 Ferry Building, San Francisco, CA',
        lat: 37.7955,
        lng: -122.3937,
        rating: 4.6,
        reviewCount: 603,
        priceLevel: 2,
        photo: 3,
        schedule: 'earlyBird',
        blurb:
          'A bright waterfront espresso bar for early starts, with bay views, flaky pastries and a fast, friendly counter.',
        features: [],
        quote: {
          text: 'Fast, friendly and the best flat white before a morning ferry ride. The bay views are a bonus.',
          author: 'Priya S.',
        },
      },
      {
        name: 'The Reading Room',
        category: 'Bookshop cafe',
        address: '678 Valencia St, San Francisco, CA',
        lat: 37.7616,
        lng: -122.4216,
        rating: 4.9,
        reviewCount: 518,
        priceLevel: 1,
        photo: 6,
        schedule: 'slowMorning',
        blurb:
          'Part bookshop, part cafe: deep armchairs, quiet corners and a cardamom bun worth planning an afternoon around.',
        features: ['Good for groups'],
        quote: {
          text: 'Quiet enough to read a chapter, cozy enough to lose an afternoon. The cardamom bun is excellent.',
          author: 'Nora L.',
        },
      },
      {
        name: 'Sunday Supply Coffee',
        category: 'Coffee shop',
        address: '1901 Fillmore St, San Francisco, CA',
        lat: 37.7875,
        lng: -122.4326,
        rating: 4.5,
        reviewCount: 910,
        priceLevel: 2,
        photo: 4,
        schedule: 'brunch',
        blurb:
          'A slow-weekend favorite with a plant-filled patio, a changing brunch menu and very good people.',
        features: ['Outdoor seating', 'Dog friendly'],
        quote: {
          text: 'Perfect slow Sunday spot. A weekend-only menu, a sunny patio and very good people.',
          author: 'Theo M.',
        },
      },
      {
        name: 'Marina Morning Cafe',
        category: 'Bakery cafe',
        address: '2200 Chestnut St, San Francisco, CA',
        lat: 37.8005,
        lng: -122.437,
        rating: 4.6,
        reviewCount: 725,
        priceLevel: 2,
        photo: 5,
        schedule: 'allDay',
        blurb:
          'Light-filled and easygoing, with tray-baked pastries, big shared tables and a menu that makes brunch with friends simple.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'Bright, airy and great for a long brunch with friends. Get the almond croissant.',
          author: 'Sofia A.',
        },
      },
    ],
  },
  {
    id: 'nyc',
    name: 'New York',
    label: 'New York, NY',
    region: 'New York, United States',
    aliases: ['ny', 'nyc', 'new york', 'new york city', 'manhattan'],
    lat: 40.7411,
    lng: -73.9897,
    timezone: 'America/New_York',
    places: [
      {
        name: 'Hudson & Pine Coffee',
        category: 'Coffee shop',
        address: '88 Greenwich Ave, New York, NY',
        lat: 40.7359,
        lng: -74.0021,
        rating: 4.8,
        reviewCount: 1104,
        priceLevel: 2,
        photo: 1,
        schedule: 'allDay',
        blurb:
          'A warm West Village room with honey-toned wood, silky cortados and a few sidewalk tables that catch the morning sun.',
        features: ['Outdoor seating', 'Dog friendly'],
        quote: {
          text: 'My favorite West Village pause. The cortado is silky and the sidewalk seats are prime people-watching.',
          author: 'Jordan P.',
        },
      },
      {
        name: 'Mott Street Espresso',
        category: 'Espresso bar',
        address: '182 Mott St, New York, NY',
        lat: 40.7212,
        lng: -73.9955,
        rating: 4.7,
        reviewCount: 865,
        priceLevel: 2,
        photo: 2,
        schedule: 'earlyBird',
        blurb:
          'A tiny Nolita bar with big flavor, known for playful lattes, quick shots and a line that always moves faster than it looks.',
        features: [],
        quote: {
          text: 'Tiny, warm and seriously good. The sesame latte sounds odd and tastes incredible.',
          author: 'Grace L.',
        },
      },
      {
        name: 'Linden Row Cafe',
        category: 'Bakery cafe',
        address: '14 Irving Pl, New York, NY',
        lat: 40.7359,
        lng: -73.9878,
        rating: 4.6,
        reviewCount: 542,
        priceLevel: 2,
        photo: 4,
        schedule: 'brunch',
        blurb:
          'A peaceful Gramercy hideaway with proper scones, leafy window seats and a little garden tucked out back.',
        features: ['Outdoor seating'],
        quote: {
          text: 'A peaceful Gramercy gem with proper scones and a lovely little garden out back.',
          author: 'Marcus T.',
        },
      },
      {
        name: 'The Corner Cup',
        category: 'Coffee shop',
        address: '425 W 23rd St, New York, NY',
        lat: 40.7466,
        lng: -74.0048,
        rating: 4.5,
        reviewCount: 733,
        priceLevel: 1,
        photo: 5,
        schedule: 'allDay',
        blurb:
          'A roomy Chelsea corner with honest prices, flaky croissants and enough plug sockets to make a laptop morning easy.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'Great value, quick service and plenty of room to spread out with a laptop before noon.',
          author: 'Alina R.',
        },
      },
      {
        name: 'Paper Kite Coffee',
        category: 'Coffee shop',
        address: '72 Orchard St, New York, NY',
        lat: 40.7167,
        lng: -73.9896,
        rating: 4.9,
        reviewCount: 408,
        priceLevel: 2,
        photo: 6,
        schedule: 'slowMorning',
        blurb:
          'Creative Lower East Side drinks without the attitude, plus shelves of zines and a communal table made for lingering.',
        features: ['Good for groups'],
        quote: {
          text: 'Bold, creative drinks without the attitude. The cold brew tonic is my summer ritual.',
          author: 'Devon C.',
        },
      },
      {
        name: 'Gramercy Grind',
        category: 'Espresso bar',
        address: '245 Park Ave S, New York, NY',
        lat: 40.7397,
        lng: -73.9878,
        rating: 4.4,
        reviewCount: 1320,
        priceLevel: 1,
        photo: 3,
        schedule: 'earlyBird',
        blurb:
          'A dependable Flatiron pit stop: classic espresso, glass-case pastries and a counter team that keeps the morning moving.',
        features: [],
        quote: {
          text: 'Reliable espresso, flaky croissants and a line that moves fast. A solid everyday stop.',
          author: 'Ben H.',
        },
      },
    ],
  },
  {
    id: 'atx',
    name: 'Austin',
    label: 'Austin, TX',
    region: 'Texas, United States',
    aliases: ['atx', 'austin', 'austin tx'],
    lat: 30.2672,
    lng: -97.7431,
    timezone: 'America/Chicago',
    places: [
      {
        name: 'Cedar & Steam',
        category: 'Coffee shop',
        address: '1601 E 6th St, Austin, TX',
        lat: 30.2645,
        lng: -97.7268,
        rating: 4.8,
        reviewCount: 774,
        priceLevel: 2,
        photo: 4,
        schedule: 'allDay',
        blurb:
          'East Austin in a cup: a mesquite-smoked latte, a shady patio and a crew that treats first-timers like regulars.',
        features: ['Outdoor seating', 'Dog friendly'],
        quote: {
          text: 'East Austin in a cup: mesquite-smoked latte, shady patio and the friendliest crew in town.',
          author: 'Casey W.',
        },
      },
      {
        name: 'Bluebonnet Coffee Co.',
        category: 'Coffee roaster',
        address: '2402 S 1st St, Austin, TX',
        lat: 30.248,
        lng: -97.7508,
        rating: 4.7,
        reviewCount: 988,
        priceLevel: 2,
        photo: 1,
        schedule: 'earlyBird',
        blurb:
          'A South Congress favorite with house-roasted beans, honey oat lattes and picnic tables under the oak trees.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'Worth the wait on a Saturday. The honey oat latte and breakfast tacos are a must.',
          author: 'Lucia M.',
        },
      },
      {
        name: 'Eastside Drip',
        category: 'Espresso bar',
        address: '1200 E 11th St, Austin, TX',
        lat: 30.27,
        lng: -97.731,
        rating: 4.6,
        reviewCount: 431,
        priceLevel: 1,
        photo: 2,
        schedule: 'slowMorning',
        blurb:
          'Low-key and full of regulars, this walk-up window pours honest drip coffee and keeps the pastry case pleasantly simple.',
        features: ['Dog friendly'],
        quote: {
          text: 'Low-key, cash-friendly and full of regulars. Perfect for a quick drip before a walk.',
          author: 'Owen B.',
        },
      },
      {
        name: 'Cactus Bloom Cafe',
        category: 'Bakery cafe',
        address: '3800 N Lamar Blvd, Austin, TX',
        lat: 30.3054,
        lng: -97.74,
        rating: 4.5,
        reviewCount: 655,
        priceLevel: 2,
        photo: 5,
        schedule: 'brunch',
        blurb:
          'A sunny patio, strong horchata cold brew and roomy tables make this north Austin cafe an easy weekend win.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'Sunny patio, strong horchata cold brew and plenty of parking. Easy weekend win.',
          author: 'Elena V.',
        },
      },
      {
        name: 'Congress Coffee House',
        category: 'Coffee shop',
        address: '1401 S Congress Ave, Austin, TX',
        lat: 30.2503,
        lng: -97.75,
        rating: 4.4,
        reviewCount: 1122,
        priceLevel: 2,
        photo: 3,
        schedule: 'lateNight',
        blurb:
          'A late-night living room with cozy booths, bottomless drip and a rotating lineup of very good pie.',
        features: ['Good for groups'],
        quote: {
          text: 'Open late, cozy booths and very good pie. Our go-to after dinner.',
          author: 'Malik J.',
        },
      },
      {
        name: 'Zilker Slow Brew',
        category: 'Coffee shop',
        address: '2100 Barton Springs Rd, Austin, TX',
        lat: 30.2622,
        lng: -97.7708,
        rating: 4.9,
        reviewCount: 346,
        priceLevel: 2,
        photo: 6,
        schedule: 'slowMorning',
        blurb:
          'A calm, plant-filled room near Zilker Park with slow pour-overs, pecan pastries and a view of the trees.',
        features: ['Outdoor seating'],
        quote: {
          text: 'A peaceful stop after a hike. Sit by the window and watch the pecan trees.',
          author: 'Harper D.',
        },
      },
    ],
  },
  {
    id: 'lon',
    name: 'London',
    label: 'London, UK',
    region: 'England, United Kingdom',
    aliases: ['london', 'ldn', 'uk'],
    lat: 51.5074,
    lng: -0.1278,
    timezone: 'Europe/London',
    places: [
      {
        name: 'Primrose & Steam',
        category: 'Coffee shop',
        address: '41 Monmouth St, London, UK',
        lat: 51.5142,
        lng: -0.1262,
        rating: 4.7,
        reviewCount: 931,
        priceLevel: 2,
        photo: 4,
        schedule: 'allDay',
        blurb:
          'A proper Covent Garden pause, with beautifully textured flat whites and a few tables outside for sunny afternoons.',
        features: ['Outdoor seating'],
        quote: {
          text: 'A proper Covent Garden pause. Excellent flat white and a seat outside for sunny days.',
          author: 'Imogen F.',
        },
      },
      {
        name: 'Fitzrovia Filter',
        category: 'Coffee shop',
        address: '76 Cleveland St, London, UK',
        lat: 51.5205,
        lng: -0.138,
        rating: 4.8,
        reviewCount: 644,
        priceLevel: 2,
        photo: 2,
        schedule: 'earlyBird',
        blurb:
          'Filter coffee done with real care. The baristas will happily talk you through the beans, the farm and the brew.',
        features: [],
        quote: {
          text: 'Filter coffee done with real care. The baristas happily talk you through the beans.',
          author: 'Sam W.',
        },
      },
      {
        name: 'The Camden Cup',
        category: 'Cafe',
        address: '201 Camden High St, London, UK',
        lat: 51.539,
        lng: -0.1426,
        rating: 4.5,
        reviewCount: 812,
        priceLevel: 1,
        photo: 1,
        schedule: 'brunch',
        blurb:
          'Lively and generous, with big brunch plates, huge slabs of banana bread and tables that suit a crowd.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'Lively, generous portions and great for a group brunch. The banana bread is huge.',
          author: 'Ravi P.',
        },
      },
      {
        name: 'Borough Coffee House',
        category: 'Espresso bar',
        address: '12 Park St, London, UK',
        lat: 51.5055,
        lng: -0.0905,
        rating: 4.6,
        reviewCount: 577,
        priceLevel: 2,
        photo: 3,
        schedule: 'earlyBird',
        blurb:
          'A smooth, quick stop near Borough Market, with classic espresso, warm pastries and a cheerful morning rush.',
        features: ['Good for groups'],
        quote: {
          text: 'Smooth espresso and quick service before Borough Market opens. Friendly every single time.',
          author: 'Erin O.',
        },
      },
      {
        name: 'Soho Slow Coffee',
        category: 'Coffee shop',
        address: '28 Greek St, London, UK',
        lat: 51.5145,
        lng: -0.1313,
        rating: 4.9,
        reviewCount: 389,
        priceLevel: 2,
        photo: 6,
        schedule: 'slowMorning',
        blurb:
          'Small, calm and beautifully considered, with a short menu and a pistachio latte worth the detour.',
        features: [],
        quote: {
          text: 'Small, calm and beautifully made. The pistachio latte is worth the detour.',
          author: 'Camille B.',
        },
      },
      {
        name: 'Redchurch Roastery',
        category: 'Coffee roaster',
        address: '65 Redchurch St, London, UK',
        lat: 51.5245,
        lng: -0.0745,
        rating: 4.8,
        reviewCount: 720,
        priceLevel: 2,
        photo: 5,
        schedule: 'allDay',
        blurb:
          'A Shoreditch roastery where the smell of fresh beans hits you from the street. Stay for a cup; take a bag home.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'Roasts on site and you can smell it from the street. Get a bag of beans to take home.',
          author: 'Noah G.',
        },
      },
    ],
  },
  {
    id: 'lis',
    name: 'Lisbon',
    label: 'Lisbon, Portugal',
    region: 'Lisboa, Portugal',
    aliases: ['lisbon', 'lisboa', 'lisbon pt'],
    lat: 38.7223,
    lng: -9.1393,
    timezone: 'Europe/Lisbon',
    places: [
      {
        name: 'Largo Coffee Studio',
        category: 'Coffee shop',
        address: 'Rua Nova do Carvalho 12, Lisbon, Portugal',
        lat: 38.7069,
        lng: -9.145,
        rating: 4.8,
        reviewCount: 612,
        priceLevel: 2,
        photo: 1,
        schedule: 'allDay',
        blurb:
          'A bright Cais do Sodre corner where a pastel de nata and a well-pulled espresso are treated as a daily ritual.',
        features: ['Outdoor seating'],
        quote: {
          text: 'The pastel de nata and espresso combo is perfect. Sit outside and watch the trams go by.',
          author: 'Ines C.',
        },
      },
      {
        name: 'Alfama Slow Brew',
        category: 'Coffee shop',
        address: 'Rua de Sao Miguel 24, Lisbon, Portugal',
        lat: 38.7118,
        lng: -9.13,
        rating: 4.7,
        reviewCount: 455,
        priceLevel: 1,
        photo: 4,
        schedule: 'slowMorning',
        blurb:
          'Hidden on a quiet Alfama lane, with a tiny terrace, slow pour-overs and a soundtrack of distant trams.',
        features: ['Outdoor seating'],
        quote: {
          text: 'Hidden on a quiet lane with a tiny terrace. Great for a slow morning and a good book.',
          author: 'Tomas F.',
        },
      },
      {
        name: 'Casa do Bica',
        category: 'Cafe',
        address: 'Rua Garrett 48, Lisbon, Portugal',
        lat: 38.7107,
        lng: -9.1419,
        rating: 4.5,
        reviewCount: 1034,
        priceLevel: 1,
        photo: 2,
        schedule: 'earlyBird',
        blurb:
          'A classic Chiado pit stop with a lovely bica, a busy marble counter and the morning paper within reach.',
        features: [],
        quote: {
          text: 'A classic Chiado stop with a lovely bica and a busy, cheerful counter.',
          author: 'Beatriz M.',
        },
      },
      {
        name: 'Miradouro Cafe',
        category: 'Bakery cafe',
        address: 'Rua da Graca 102, Lisbon, Portugal',
        lat: 38.7185,
        lng: -9.132,
        rating: 4.9,
        reviewCount: 380,
        priceLevel: 2,
        photo: 6,
        schedule: 'brunch',
        blurb:
          'A Graça hideaway with a view over the rooftops, generous brunch plates and ricotta toast people come back for.',
        features: ['Outdoor seating', 'Good for groups'],
        quote: {
          text: 'The view is lovely and the brunch is even better. Try the ricotta toast.',
          author: 'Joao P.',
        },
      },
      {
        name: 'Principe Real Roasters',
        category: 'Coffee roaster',
        address: 'Rua da Escola Politecnica 84, Lisbon, Portugal',
        lat: 38.7178,
        lng: -9.1522,
        rating: 4.8,
        reviewCount: 739,
        priceLevel: 2,
        photo: 3,
        schedule: 'allDay',
        blurb:
          'Bright, modern and serious about coffee, with house-roasted beans and a batch brew that is consistently excellent.',
        features: ['Good for groups'],
        quote: {
          text: 'Bright, modern and serious about coffee. The batch brew is consistently excellent.',
          author: 'Clara S.',
        },
      },
      {
        name: 'Avenida Filter Bar',
        category: 'Espresso bar',
        address: 'Avenida da Liberdade 180, Lisbon, Portugal',
        lat: 38.7218,
        lng: -9.1456,
        rating: 4.4,
        reviewCount: 890,
        priceLevel: 2,
        photo: 5,
        schedule: 'earlyBird',
        blurb:
          'A sleek little bar on the avenue for quick, precise espresso, warm pastries and a few minutes of calm.',
        features: [],
        quote: {
          text: 'Sleek little bar on the avenue. Quick, precise espresso and very good pastries.',
          author: 'Miguel A.',
        },
      },
    ],
  },
];

export const PREVIEW_CITIES = CITIES;

function toRadians(value) {
  return (value * Math.PI) / 180;
}

export function haversineMeters(a, b) {
  const earthRadius = 6371000;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadius * Math.asin(Math.min(1, Math.sqrt(h)));
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function formatClock(value) {
  const [hours, minutes] = value.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

function describeSchedule(schedule) {
  return schedule.map((interval, index) => {
    if (!interval) return `${DAY_NAMES[index]}: Closed`;
    return `${DAY_NAMES[index]}: ${formatClock(interval[0])} - ${formatClock(interval[1])}`;
  });
}

function computeOpenNow(timezone, schedule) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date());
    const get = (type) => parts.find((part) => part.type === type)?.value || '';
    const dayIndex = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'));
    if (dayIndex < 0) return null;
    const minutes = Number(get('hour')) * 60 + Number(get('minute'));
    const interval = schedule[dayIndex];
    if (!interval) return false;
    const [openHour, openMinute] = interval[0].split(':').map(Number);
    const [closeHour, closeMinute] = interval[1].split(':').map(Number);
    return minutes >= openHour * 60 + openMinute && minutes < closeHour * 60 + closeMinute;
  } catch {
    return null;
  }
}

function cityLocation(city, source = 'preview') {
  return {
    label: city.label,
    shortLabel: city.name,
    lat: city.lat,
    lng: city.lng,
    source,
  };
}

function nearestCity(lat, lng) {
  let best = null;
  let bestDistance = Infinity;
  for (const city of CITIES) {
    const distance = haversineMeters({ lat, lng }, { lat: city.lat, lng: city.lng });
    if (distance < bestDistance) {
      best = city;
      bestDistance = distance;
    }
  }
  return best ? { city: best, distance: bestDistance } : null;
}

function placeId(city, index) {
  return `preview-${city.id}-${index + 1}`;
}

function toPreviewPlace(city, raw, index, { detailed = false } = {}) {
  const schedule = SCHEDULES[raw.schedule] || SCHEDULES.allDay;
  return {
    id: placeId(city, index),
    name: raw.name,
    address: raw.address,
    lat: raw.lat,
    lng: raw.lng,
    rating: raw.rating,
    reviewCount: raw.reviewCount,
    priceLevel: raw.priceLevel,
    priceLabel: '$'.repeat(raw.priceLevel),
    openNow: computeOpenNow(city.timezone, schedule),
    hours: describeSchedule(schedule),
    photo: `/images/cafe-0${raw.photo}.jpg`,
    photoCredit: '',
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${raw.lat},${raw.lng}`,
    website: null,
    phone: null,
    summary: raw.blurb,
    category: raw.category || 'Coffee shop',
    features: raw.features || [],
    reviews: detailed
      ? [
          {
            author: raw.quote.author,
            rating: 5,
            text: raw.quote.text,
            relativeTime: '2 weeks ago',
          },
        ]
      : [],
    isPreview: true,
  };
}

export function getPreviewCitySummaries() {
  return CITIES.map((city) => ({
    id: city.id,
    name: city.name,
    label: city.label,
    region: city.region,
  }));
}

export function previewSuggestions(query) {
  const q = normalizeText(query);
  if (q.length < 2) return [];

  const matches = CITIES.filter((city) => {
    const candidates = [city.name, city.label, city.region, ...city.aliases].map(normalizeText);
    return candidates.some((candidate) => candidate.includes(q) || (candidate.length >= 4 && q.includes(candidate)));
  });

  return matches.slice(0, 5).map((city) => ({
    id: `preview-${city.id}`,
    main: city.name,
    secondary: city.region,
    label: city.label,
  }));
}

export function resolvePreviewLocation({ query, placeId: id }) {
  if (id) {
    const city = CITIES.find((candidate) => `preview-${candidate.id}` === id);
    return city ? cityLocation(city) : null;
  }

  const q = normalizeText(query);
  if (!q) return null;

  let best = null;
  let bestScore = 0;
  for (const city of CITIES) {
    const candidates = [city.name, city.label, city.region, ...city.aliases].map(normalizeText);
    for (const candidate of candidates) {
      let score = 0;
      if (candidate === q) score = 100;
      else if (candidate.startsWith(q)) score = 80;
      else if (candidate.includes(q)) score = 60;
      else if (candidate.length >= 4 && q.includes(candidate)) score = 40;
      if (score > bestScore) {
        bestScore = score;
        best = city;
      }
    }
  }

  return best ? cityLocation(best) : null;
}

export function reversePreviewLocation({ lat, lng }) {
  const nearest = nearestCity(lat, lng);
  if (!nearest || nearest.distance > 150000) return null;
  return cityLocation(nearest.city);
}

export function getPreviewNearby({ lat, lng, radius }) {
  const nearest = nearestCity(lat, lng);
  if (!nearest || nearest.distance > 150000) return null;

  const origin = { lat, lng };
  return nearest.city.places
    .map((raw, index) => {
      const place = toPreviewPlace(nearest.city, raw, index);
      return { ...place, distanceMeters: Math.round(haversineMeters(origin, place)) };
    })
    .filter((place) => place.distanceMeters <= radius + 30);
}

export function getPreviewDetails(id) {
  for (const city of CITIES) {
    const index = city.places.findIndex((_, placeIndex) => placeId(city, placeIndex) === id);
    if (index >= 0) {
      return toPreviewPlace(city, city.places[index], index, { detailed: true });
    }
  }
  return null;
}
