import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Emission factors (kg CO2 per km)
export const EMISSION_FACTORS = {
  WALKING: 0.000,
  CYCLING: 0.000,
  METRO: 0.031,
  BUS: 0.054,
  AUTO_CNG: 0.082,
  MOTORBIKE: 0.113,
  CAR_PETROL: 0.210,
  CAR_DIESEL: 0.171,
  TRAIN: 0.014,
  FLIGHT_SHORT: 0.255, // < 1000 km
  FLIGHT_LONG: 0.195    // >= 1000 km
};

export const calcTripEmissions = (mode, distanceKm) => {
  const factor = EMISSION_FACTORS[mode] || 0;
  return parseFloat((factor * distanceKm).toFixed(3));
};

// Realistic path generator between points in Bhopal/India
const generateMockPath = (originName, destName) => {
  const coords = {
    'MANIT Campus': { lat: 23.2188, lng: 77.4078 },
    'Kotra Sultanabad': { lat: 23.2104, lng: 77.3917 },
    'MANIT Hostel': { lat: 23.2152, lng: 77.4065 },
    'MANIT Sports Complex': { lat: 23.2210, lng: 77.4082 },
    'New Market, Bhopal': { lat: 23.2422, lng: 77.3995 },
    'Kotra Bus Stop, Bhopal': { lat: 23.2104, lng: 77.3917 },
    'New Market': { lat: 23.2422, lng: 77.3995 },
    'MANIT Library': { lat: 23.2202, lng: 77.4055 },
    'Bhopal (BHO)': { lat: 23.2875, lng: 77.3375 },
    'Delhi (DEL)': { lat: 28.5562, lng: 77.1000 },
    'Mumbai (BOM)': { lat: 19.0896, lng: 72.8656 },
  };

  // Extract keys without code strings like "(DEL)" if it's exact matching
  const findCoords = (name) => {
    for (const key in coords) {
      if (name.includes(key) || key.includes(name)) return coords[key];
    }
    return { lat: 23.2188, lng: 77.4078 };
  };

  const start = findCoords(originName);
  const end = findCoords(destName);

  // Generate intermediate points with small road-like variations
  const points = [];
  const numSteps = 8;
  for (let i = 0; i <= numSteps; i++) {
    const fraction = i / numSteps;
    const lat = start.lat + (end.lat - start.lat) * fraction;
    const lng = start.lng + (end.lng - start.lng) * fraction;
    
    if (i > 0 && i < numSteps) {
      const jitterLat = Math.sin(i * 1.5) * 0.0012;
      const jitterLng = Math.cos(i * 2.1) * 0.0012;
      points.push({ lat: lat + jitterLat, lng: lng + jitterLng });
    } else {
      points.push({ lat, lng });
    }
  }
  return points;
};

// Programmatic mock generator to seed exactly 180 trips spread over 6 months (Jan 2026 - Jun 2026)
// Targets:
// Monthly CO2 targets (Travel portion is ~47% of totals: [0.48, 0.71, 0.41, 0.68, 0.38, 0.31] tonnes)
// Travel targets (in kg CO2):
// Jan: ~225 kg, Feb: ~333 kg (flight), Mar: ~192 kg, Apr: ~319 kg (flight), May: ~178 kg, Jun: ~145 kg
const generateMockTrips = () => {
  const trips = [];
  const startYear = 2026;
  
  // Define month details
  // [MonthIndex, TravelTargetKg, CommutesCount]
  const monthsConfig = [
    { name: 'Jan', month: 0, target: 225, days: 31 },
    { name: 'Feb', month: 1, target: 333, days: 28, flight: { dest: 'Delhi', dist: 600, date: 10 } },
    { name: 'Mar', month: 2, target: 192, days: 31 },
    { name: 'Apr', month: 3, target: 320, days: 30, flight: { dest: 'Mumbai', dist: 680, date: 12 } },
    { name: 'May', month: 4, target: 178, days: 31 },
    { name: 'Jun', month: 5, target: 145, days: 14 } // current local time is June 14
  ];

  let idCounter = 1;

  monthsConfig.forEach((m) => {
    let accumulatedKg = 0;
    const monthTrips = [];
    
    // Add flights if any
    if (m.flight) {
      // Outward
      const outDate = new Date(startYear, m.month, m.flight.date, 8, 30);
      const outEmissions = calcTripEmissions('FLIGHT_SHORT', m.flight.dist);
      accumulatedKg += outEmissions;
      monthTrips.push({
        id: `trip-${idCounter++}`,
        date: outDate.toISOString(),
        mode: 'FLIGHT_SHORT',
        distanceKm: m.flight.dist,
        durationMin: 90,
        origin: 'Bhopal (BHO)',
        destination: `${m.flight.dest} (DEL)`,
        emissionsKg: outEmissions,
        confirmed: true,
        confidence: 100,
        signals: ['altitude sensor', 'speed matching', 'airport checkin'],
        ambiguous: false,
        alternatives: [],
        path: generateMockPath('Bhopal (BHO)', m.flight.dest)
      });
      
      // Return
      const retDate = new Date(startYear, m.month, m.flight.date + 5, 18, 0);
      const retEmissions = calcTripEmissions('FLIGHT_SHORT', m.flight.dist);
      accumulatedKg += retEmissions;
      monthTrips.push({
        id: `trip-${idCounter++}`,
        date: retDate.toISOString(),
        mode: 'FLIGHT_SHORT',
        distanceKm: m.flight.dist,
        durationMin: 95,
        origin: `${m.flight.dest} (DEL)`,
        destination: 'Bhopal (BHO)',
        emissionsKg: retEmissions,
        confirmed: true,
        confidence: 100,
        signals: ['altitude sensor', 'speed matching', 'airport checkin'],
        ambiguous: false,
        alternatives: [],
        path: generateMockPath(m.flight.dest, 'Bhopal (BHO)')
      });
    }

    // Now fill the rest with commutes and walking to hit 30 trips per month
    const targetTripsCount = 30;
    const remainingCount = targetTripsCount - monthTrips.length;
    const remainingTargetKg = Math.max(0, m.target - accumulatedKg);
    const averageTripKg = remainingTargetKg / remainingCount;

    for (let i = 0; i < remainingCount; i++) {
      // Pick a random day in the month
      const day = Math.min(m.days, Math.floor((i / remainingCount) * m.days) + 1);
      const hour = 9 + (i % 2) * 8; // 9 AM or 5 PM
      const tripDate = new Date(startYear, m.month, day, hour, 15);
      
      // Alternate between Auto and Bus to match Naman's MANIT commute
      // MANIT commute: 6.2 km.
      // Bus: 6.2 * 0.054 = 0.33 kg
      // Auto: 6.2 * 0.082 = 0.51 kg
      // Walk: 1.2 km = 0 kg
      // Motorbike: 5.5 km = 0.62 kg
      
      let mode = 'BUS';
      let dist = 6.2;
      let duration = 25;
      let origin = 'Kotra Sultanabad';
      let dest = 'MANIT Campus';
      
      const rand = (i + m.month) % 4;
      if (rand === 0) {
        mode = 'BUS';
        dist = 6.2;
        duration = 20;
      } else if (rand === 1) {
        mode = 'AUTO_CNG';
        dist = 6.2;
        duration = 18;
      } else if (rand === 2) {
        mode = 'WALKING';
        dist = 1.5;
        duration = 18;
        origin = 'MANIT Hostel';
        dest = 'MANIT Sports Complex';
      } else {
        mode = 'MOTORBIKE';
        dist = 8.0;
        duration = 15;
        origin = 'MANIT Campus';
        dest = 'New Market, Bhopal';
      }

      const emissions = calcTripEmissions(mode, dist);
      
      // Let's make a few trips ambiguous (unconfirmed) in the current month (June)
      const isJune = m.month === 5;
      const isUnconfirmed = isJune && (i === 12 || i === 18);
      const isAmbiguous = isJune && i === 12;

      monthTrips.push({
        id: `trip-${idCounter++}`,
        date: tripDate.toISOString(),
        mode,
        distanceKm: dist,
        durationMin: duration,
        origin,
        destination: dest,
        emissionsKg: emissions,
        confirmed: !isUnconfirmed,
        confidence: isAmbiguous ? 72 : 95,
        signals: mode === 'WALKING' 
          ? ['steps matching', 'low speed'] 
          : mode === 'BUS' 
          ? ['bus stop sequence', 'medium speed', 'route snap'] 
          : ['gps speed track', 'road match'],
        ambiguous: isAmbiguous,
        alternatives: isAmbiguous ? (mode === 'BUS' ? ['AUTO_CNG', 'MOTORBIKE'] : ['BUS', 'AUTO_CNG']) : [],
        path: generateMockPath(origin, dest)
      });
    }

    // Sort trips in each month by date
    monthTrips.sort((a, b) => new Date(a.date) - new Date(b.date));
    trips.push(...monthTrips);
  });

  return trips;
};

export const useTripsStore = create(
  persist(
    (set, get) => ({
      trips: generateMockTrips(),
      trackingActive: true,
      
      // Actions
      addTrip: (trip) => set((state) => ({ trips: [trip, ...state.trips] })),
      
      confirmTrip: (id, confirmedMode = null) => set((state) => {
        const updated = state.trips.map(trip => {
          if (trip.id === id) {
            const mode = confirmedMode || trip.mode;
            return {
              ...trip,
              mode,
              emissionsKg: calcTripEmissions(mode, trip.distanceKm),
              confirmed: true,
              confidence: 100,
              ambiguous: false
            };
          }
          return trip;
        });
        return { trips: updated };
      }),
      
      deleteTrip: (id) => set((state) => ({
        trips: state.trips.filter(t => t.id !== id)
      })),
      
      setTrackingActive: (active) => set({ trackingActive: active }),
      
      // Helper selector: Get trip summary by category or month
      getTripSummary: () => {
        const trips = get().trips;
        return trips.reduce((acc, trip) => {
          const m = new Date(trip.date).getMonth();
          acc[m] = (acc[m] || 0) + trip.emissionsKg;
          return acc;
        }, {});
      },
      
      resetTrips: () => set({ trips: generateMockTrips(), trackingActive: true })
    }),
    {
      name: 'ecotrack-trips-store',
    }
  )
);
