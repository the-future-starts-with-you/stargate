// utils/astroUtils.js
import { format, parseISO } from 'date-fns';

// Zodiac signs mapping
export const ZODIAC_SIGNS = {
  0: { name: 'Beran', symbol: '♈', element: 'Oheň', quality: 'Kardinální' },
  1: { name: 'Býk', symbol: '♉', element: 'Země', quality: 'Pevná' },
  2: { name: 'Blíženci', symbol: '♊', element: 'Vzduch', quality: 'Proměnlivá' },
  3: { name: 'Rak', symbol: '♋', element: 'Voda', quality: 'Kardinální' },
  4: { name: 'Lev', symbol: '♌', element: 'Oheň', quality: 'Pevná' },
  5: { name: 'Panna', symbol: '♍', element: 'Země', quality: 'Proměnlivá' },
  6: { name: 'Váhy', symbol: '♎', element: 'Vzduch', quality: 'Kardinální' },
  7: { name: 'Štír', symbol: '♏', element: 'Voda', quality: 'Pevná' },
  8: { name: 'Střelec', symbol: '♐', element: 'Oheň', quality: 'Proměnlivá' },
  9: { name: 'Kozoroh', symbol: '♑', element: 'Země', quality: 'Kardinální' },
  10: { name: 'Vodnář', symbol: '♒', element: 'Vzduch', quality: 'Pevná' },
  11: { name: 'Ryby', symbol: '♓', element: 'Voda', quality: 'Proměnlivá' }
};

// Planets mapping
export const PLANETS = {
  sun: { name: 'Slunce', symbol: '☉', description: 'Vaše ego a identita' },
  moon: { name: 'Měsíc', symbol: '☽', description: 'Emoce a intuice' },
  mercury: { name: 'Merkur', symbol: '☿', description: 'Komunikace a myšlení' },
  venus: { name: 'Venuše', symbol: '♀', description: 'Láska a krása' },
  mars: { name: 'Mars', symbol: '♂', description: 'Energie a akce' },
  jupiter: { name: 'Jupiter', symbol: '♃', description: 'Růst a štěstí' },
  saturn: { name: 'Saturn', symbol: '♄', description: 'Disciplína a lekce' },
  uranus: { name: 'Uran', symbol: '♅', description: 'Změna a revoluce' },
  neptune: { name: 'Neptun', symbol: '♆', description: 'Sny a iluze' },
  pluto: { name: 'Pluto', symbol: '♇', description: 'Transformace a síla' }
};

/**
 * Convert date and time to Julian Day Number
 */
export const dateToJulianDay = (date, time, timezone = 'UTC') => {
  const dateTime = new Date(`${date}T${time}:00`);
  
  // Convert to UTC if timezone is provided (simplified)
  let utcDateTime = dateTime;
  if (timezone !== 'UTC') {
    // This is a simplified conversion - in production, use proper timezone library
    const timezoneOffset = getTimezoneOffset(timezone);
    utcDateTime = new Date(dateTime.getTime() - (timezoneOffset * 60000));
  }
  
  // Julian Day calculation
  const year = utcDateTime.getUTCFullYear();
  const month = utcDateTime.getUTCMonth() + 1;
  const day = utcDateTime.getUTCDate();
  const hour = utcDateTime.getUTCHours();
  const minute = utcDateTime.getUTCMinutes();
  
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  
  const jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
  const jd = jdn + (hour - 12) / 24 + minute / 1440;
  
  return jd;
};

/**
 * Get timezone offset in minutes (simplified)
 */
const getTimezoneOffset = (timezone) => {
  const timezoneOffsets = {
    'Europe/Prague': -60, // CET (UTC+1)
    'Europe/Berlin': -60,
    'Europe/London': 0,   // GMT
    'America/New_York': 300, // EST (UTC-5)
    // Add more as needed
  };
  return timezoneOffsets[timezone] || 0;
};

/**
 * Calculate Sun position (simplified)
 */
export const calculateSunPosition = (julianDay) => {
  const n = julianDay - 2451545.0;
  const L = (280.460 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * Math.PI / 180;
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360;
  
  return {
    longitude: lambda,
    sign: Math.floor(lambda / 30),
    degree: lambda % 30
  };
};

/**
 * Calculate Moon position (simplified)
 */
export const calculateMoonPosition = (julianDay) => {
  const n = julianDay - 2451545.0;
  const L = (218.316 + 13.176396 * n) % 360;
  const M = ((134.963 + 13.064993 * n) % 360) * Math.PI / 180;
  const F = ((93.272 + 13.229350 * n) % 360) * Math.PI / 180;
  
  const lambda = (L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * 0.0174533 * (218.316 + 13.176396 * n)) + 0.658 * Math.sin(2 * M)) % 360;
  
  return {
    longitude: lambda,
    sign: Math.floor(lambda / 30),
    degree: lambda % 30
  };
};

/**
 * Calculate planet positions (simplified - Mercury through Pluto)
 */
export const calculatePlanetPosition = (planet, julianDay) => {
  const n = julianDay - 2451545.0;
  
  // Simplified orbital elements (mean longitude and daily motion)
  const orbitalElements = {
    mercury: { L0: 252.251, rate: 4.092317 },
    venus: { L0: 181.980, rate: 1.602136 },
    mars: { L0: 355.433, rate: 0.524039 },
    jupiter: { L0: 34.351, rate: 0.083056 },
    saturn: { L0: 50.078, rate: 0.033371 },
    uranus: { L0: 314.055, rate: 0.011731 },
    neptune: { L0: 304.349, rate: 0.006068 },
    pluto: { L0: 238.930, rate: 0.004065 }
  };
  
  const element = orbitalElements[planet];
  if (!element) return null;
  
  const longitude = (element.L0 + element.rate * n) % 360;
  
  return {
    longitude,
    sign: Math.floor(longitude / 30),
    degree: longitude % 30
  };
};

/**
 * Calculate Ascendant (simplified)
 */
export const calculateAscendant = (julianDay, latitude, longitude) => {
  // This is a very simplified calculation
  // In production, use proper astronomical library
  
  const n = julianDay - 2451545.0;
  const gmst = (18.697374558 + 24.06570982441908 * n) % 24;
  const lst = (gmst + longitude / 15) % 24;
  
  // Simplified ascendant calculation
  const epsilon = 23.439291; // Earth's obliquity
  const latRad = latitude * Math.PI / 180;
  const lstRad = lst * Math.PI / 12;
  
  const ascLong = Math.atan2(Math.cos(lstRad), -Math.sin(lstRad) * Math.cos(latRad * Math.PI / 180)) * 180 / Math.PI;
  const ascendant = (ascLong < 0 ? ascLong + 360 : ascLong) % 360;
  
  return {
    longitude: ascendant,
    sign: Math.floor(ascendant / 30),
    degree: ascendant % 30
  };
};

/**
 * Calculate complete horoscope
 */
export const calculateHoroscope = (birthData) => {
  const { date, time, location } = birthData;
  const julianDay = dateToJulianDay(date, time, location.timezone);
  
  // Calculate planetary positions
  const sun = calculateSunPosition(julianDay);
  const moon = calculateMoonPosition(julianDay);
  const ascendant = calculateAscendant(julianDay, location.lat, location.lng);
  
  // Calculate other planets
  const planets = {};
  Object.keys(orbitalElements || {}).forEach(planet => {
    if (planet !== 'sun' && planet !== 'moon') {
      planets[planet] = calculatePlanetPosition(planet, julianDay);
    }
  });
  
  return {
    sun: {
      ...sun,
      sign: ZODIAC_SIGNS[sun.sign].name,
      element: ZODIAC_SIGNS[sun.sign].element,
      symbol: ZODIAC_SIGNS[sun.sign].symbol
    },
    moon: {
      ...moon,
      sign: ZODIAC_SIGNS[moon.sign].name,
      element: ZODIAC_SIGNS[moon.sign].element,
      symbol: ZODIAC_SIGNS[moon.sign].symbol
    },
    ascendant: {
      ...ascendant,
      sign: ZODIAC_SIGNS[ascendant.sign].name,
      element: ZODIAC_SIGNS[ascendant.sign].element,
      symbol: ZODIAC_SIGNS[ascendant.sign].symbol
    },
    planets: Object.entries(planets).reduce((acc, [name, position]) => {
      if (position) {
        acc[name] = {
          ...position,
          sign: ZODIAC_SIGNS[position.sign].name,
          element: ZODIAC_SIGNS[position.sign].element,
          symbol: ZODIAC_SIGNS[position.sign].symbol
        };
      }
      return acc;
    }, {}),
    calculatedAt: new Date().toISOString(),
    julianDay
  };
};

/**
 * Generate horoscope description
 */
export const generateHoroscopeDescription = (horoscope) => {
  const { sun, moon, ascendant } = horoscope;
  
  const descriptions = {
    'Beran': 'energický a odvážný',
    'Býk': 'praktický a vytrvalý',
    'Blíženci': 'komunikativní a všestranný',
    'Rak': 'citlivý a pečující',
    'Lev': 'sebevědomý a kreativní',
    'Panna': 'analytický a přesný',
    'Váhy': 'harmonický a diplomatický',
    'Štír': 'intenzivní a transformativní',
    'Střelec': 'dobrodružný a optimistický',
    'Kozoroh': 'ambiciózní a zodpovědný',
    'Vodnář': 'inovativní a nezávislý',
    'Ryby': 'intuitivní a soucitný'
  };
  
  return `Vaše Slunce v ${sun.sign} vás činí ${descriptions[sun.sign] || 'jedinečným'}. ` +
         `Měsíc v ${moon.sign} ovlivňuje vaše emoce způsobem, který je ${descriptions[moon.sign] || 'zvláštní'}. ` +
         `Ascendent v ${ascendant.sign} určuje, jak vás vnímají ostatní - jako osobu, která je ${descriptions[ascendant.sign] || 'zajímavá'}.`;
};

/**
 * Calculate compatibility score between two horoscopes
 */
export const calculateCompatibility = (horoscope1, horoscope2) => {
  const scores = {
    sun: 0,
    moon: 0,
    ascendant: 0,
    overall: 0
  };
  
  // Element compatibility matrix
  const elementCompatibility = {
    'Oheň': { 'Oheň': 0.9, 'Země': 0.3, 'Vzduch': 0.8, 'Voda': 0.2 },
    'Země': { 'Oheň': 0.3, 'Země': 0.8, 'Vzduch': 0.2, 'Voda': 0.9 },
    'Vzduch': { 'Oheň': 0.8, 'Země': 0.2, 'Vzduch': 0.9, 'Voda': 0.3 },
    'Voda': { 'Oheň': 0.2, 'Země': 0.9, 'Vzduch': 0.3, 'Voda': 0.8 }
  };
  
  // Calculate Sun compatibility
  const sunElement1 = ZODIAC_SIGNS[horoscope1.sun.sign] ? 
    ZODIAC_SIGNS[Object.keys(ZODIAC_SIGNS).find(key => ZODIAC_SIGNS[key].name === horoscope1.sun.sign)]?.element : null;
  const sunElement2 = ZODIAC_SIGNS[horoscope2.sun.sign] ?
    ZODIAC_SIGNS[Object.keys(ZODIAC_SIGNS).find(key => ZODIAC_SIGNS[key].name === horoscope2.sun.sign)]?.element : null;
  
  if (sunElement1 && sunElement2) {
    scores.sun = elementCompatibility[sunElement1]?.[sunElement2] || 0.5;
  }
  
  // Calculate Moon compatibility
  const moonElement1 = ZODIAC_SIGNS[horoscope1.moon.sign] ?
    ZODIAC_SIGNS[Object.keys(ZODIAC_SIGNS).find(key => ZODIAC_SIGNS[key].name === horoscope1.moon.sign)]?.element : null;
  const moonElement2 = ZODIAC_SIGNS[horoscope2.moon.sign] ?
    ZODIAC_SIGNS[Object.keys(ZODIAC_SIGNS).find(key => ZODIAC_SIGNS[key].name === horoscope2.moon.sign)]?.element : null;
  
  if (moonElement1 && moonElement2) {
    scores.moon = elementCompatibility[moonElement1]?.[moonElement2] || 0.5;
  }
  
  // Calculate Ascendant compatibility
  const ascElement1 = ZODIAC_SIGNS[horoscope1.ascendant.sign] ?
    ZODIAC_SIGNS[Object.keys(ZODIAC_SIGNS).find(key => ZODIAC_SIGNS[key].name === horoscope1.ascendant.sign)]?.element : null;
  const ascElement2 = ZODIAC_SIGNS[horoscope2.ascendant.sign] ?
    ZODIAC_SIGNS[Object.keys(ZODIAC_SIGNS).find(key => ZODIAC_SIGNS[key].name === horoscope2.ascendant.sign)]?.element : null;
  
  if (ascElement1 && ascElement2) {
    scores.ascendant = elementCompatibility[ascElement1]?.[ascElement2] || 0.5;
  }
  
  // Calculate overall score
  scores.overall = (scores.sun * 0.4 + scores.moon * 0.4 + scores.ascendant * 0.2);
  
  return {
    scores: {
      sun: Math.round(scores.sun * 100),
      moon: Math.round(scores.moon * 100),
      ascendant: Math.round(scores.ascendant * 100),
      overall: Math.round(scores.overall * 100)
    },
    description: generateCompatibilityDescription(scores.overall)
  };
};

/**
 * Generate compatibility description
 */
const generateCompatibilityDescription = (score) => {
  if (score >= 0.8) return 'Výborná kompatibilita! Vaše energie se skvěle doplňují.';
  if (score >= 0.6) return 'Dobrá kompatibilita. Můžete spolu vytvořit harmonický vztah.';
  if (score >= 0.4) return 'Průměrná kompatibilita. Budete potřebovat více práce na vztahu.';
  return 'Nižší kompatibilita. Vaše povahy se mohou lišit, ale láska dokáže překonat vše.';
};