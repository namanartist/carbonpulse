import { useCallback } from 'react';
import { useTripsStore, calcTripEmissions } from '../store/tripsStore';
import toast from 'react-hot-toast';

export const TRANSPORT_RULES = {
  WALKING:  { maxSpeed: 8,   minSpeed: 0,   accelVariance: 'high' },
  CYCLING:  { maxSpeed: 35,  minSpeed: 8,   accelVariance: 'medium' },
  AUTO:     { maxSpeed: 60,  minSpeed: 15,  stopFrequency: 'high' },
  BUS:      { maxSpeed: 60,  minSpeed: 15,  routeMatch: true, stopPattern: 'fixed' },
  CAR:      { maxSpeed: 120, minSpeed: 20,  accelVariance: 'low' },
  METRO:    { maxSpeed: 90,  minSpeed: 30,  railSnap: true },
  TRAIN:    { maxSpeed: 160, minSpeed: 60,  railSnap: true },
  FLIGHT:   { minSpeed: 250 }
};

export const useTransportDetect = () => {
  const addTrip = useTripsStore((state) => state.addTrip);
  const trackingActive = useTripsStore((state) => state.trackingActive);

  // Classifies a trip based on speed, stop counts, and snapping signals
  const classifyTrip = useCallback((telemetry) => {
    const { avgSpeed, stopCount, accelVariance, routeMatch, railSnap, distanceKm } = telemetry;

    if (avgSpeed >= 250) return 'FLIGHT_SHORT';
    if (railSnap && avgSpeed >= 60) return 'TRAIN';
    if (railSnap && avgSpeed >= 30) return 'METRO';
    if (avgSpeed <= 8 && accelVariance === 'high') return 'WALKING';
    if (avgSpeed <= 35 && avgSpeed > 8 && accelVariance === 'medium') return 'CYCLING';
    
    // Distinguish BUS vs AUTO vs CAR
    if (routeMatch && stopCount > 3) return 'BUS';
    if (stopCount > 5 && avgSpeed < 40) return 'AUTO_CNG';
    return 'CAR_PETROL'; // Fallback
  }, []);

  // Simulates detecting a new trip on the fly (for demo / evaluation purposes)
  const triggerSimulatedTrip = useCallback(() => {
    if (!trackingActive) return;

    // Randomize a trip
    const options = [
      {
        mode: 'BUS',
        distanceKm: 6.2,
        durationMin: 22,
        origin: 'MANIT Campus',
        destination: 'Kotra Bus Stop, Bhopal',
        avgSpeed: 28,
        stopCount: 6,
        accelVariance: 'medium',
        routeMatch: true,
        railSnap: false,
        signals: ['stop frequency match', 'avg speed 28km/h', 'bus route 4A match']
      },
      {
        mode: 'AUTO_CNG',
        distanceKm: 4.5,
        durationMin: 15,
        origin: 'New Market',
        destination: 'MANIT Hostel',
        avgSpeed: 18,
        stopCount: 8,
        accelVariance: 'high',
        routeMatch: false,
        railSnap: false,
        signals: ['high stop count', 'avg speed 18km/h', 'road match CNG lane']
      },
      {
        mode: 'WALKING',
        distanceKm: 1.2,
        durationMin: 14,
        origin: 'MANIT Hostel',
        destination: 'MANIT Library',
        avgSpeed: 5,
        stopCount: 1,
        accelVariance: 'high',
        routeMatch: false,
        railSnap: false,
        signals: ['pedometer sync 1500 steps', 'avg speed 5km/h']
      }
    ];

    // Pick one randomly
    const choice = options[Math.floor(Math.random() * options.length)];
    const detectedMode = classifyTrip(choice);
    
    // Introduce some ambiguity for choice 1 (AUTO_CNG) to showcase the UI alternatives confirmation
    const isAmbiguous = choice.mode === 'AUTO_CNG';

    const newTrip = {
      id: `trip-detected-${Date.now()}`,
      date: new Date().toISOString(),
      mode: detectedMode,
      distanceKm: choice.distanceKm,
      durationMin: choice.durationMin,
      origin: choice.origin,
      destination: choice.destination,
      emissionsKg: calcTripEmissions(detectedMode, choice.distanceKm),
      confirmed: false,
      confidence: isAmbiguous ? 75 : 94,
      signals: choice.signals,
      ambiguous: isAmbiguous,
      alternatives: isAmbiguous ? ['BUS', 'MOTORBIKE'] : []
    };

    addTrip(newTrip);

    toast('Smart Detect: New unconfirmed trip detected!', {
      icon: '📡',
      style: {
        borderRadius: '12px',
        background: '#5B8FA8',
        color: '#FDFAF5',
      }
    });

    return newTrip;
  }, [addTrip, trackingActive, classifyTrip]);

  return {
    classifyTrip,
    triggerSimulatedTrip
  };
};
