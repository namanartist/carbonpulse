import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';

const getHaversineDistance = (p1, p2) => {
  const R = 6371; // Earth radius in km
  const dLat = (p2.lat - p1.lat) * (Math.PI / 180);
  const dLon = (p2.lng - p1.lng) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(p1.lat * (Math.PI / 180)) * Math.cos(p2.lat * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Simulation coordinates path: MANIT Hostel -> MANIT Library -> MANIT Sports Complex (Bhopal)
const SIMULATION_ROUTE = [
  { lat: 23.2152, lng: 77.4065 },
  { lat: 23.2165, lng: 77.4063 },
  { lat: 23.2178, lng: 77.4061 },
  { lat: 23.2185, lng: 77.4060 },
  { lat: 23.2195, lng: 77.4057 },
  { lat: 23.2202, lng: 77.4055 }, // library
  { lat: 23.2205, lng: 77.4070 },
  { lat: 23.2210, lng: 77.4082 }  // sports complex
];

export function useLiveTracking() {
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [path, setPath] = useState([]);
  const [distanceKm, setDistanceKm] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [avgSpeed, setAvgSpeed] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  const watchIdRef = useRef(null);
  const simulationIntervalRef = useRef(null);
  const simIndexRef = useRef(0);

  // Time Tracker interval
  useEffect(() => {
    let interval = null;
    if (isTracking && !isPaused) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTracking, isPaused]);

  // Calculate Average Speed
  useEffect(() => {
    if (elapsedSeconds > 0 && distanceKm > 0) {
      const hours = elapsedSeconds / 3600;
      const calculatedAvg = parseFloat((distanceKm / hours).toFixed(1));
      // Cap at a reasonable value
      setAvgSpeed(Math.min(calculatedAvg, 120));
    }
  }, [elapsedSeconds, distanceKm]);

  // Start Real GPS Tracking
  const startTracking = useCallback(() => {
    if (isTracking) return;

    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }

    setIsTracking(true);
    setIsPaused(false);
    setIsSimulating(false);
    setPath([]);
    setDistanceKm(0);
    setElapsedSeconds(0);
    setCurrentSpeed(0);
    setAvgSpeed(0);
    setStartTime(new Date().toISOString());

    // Try to get current position immediately to seed map
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const pt = { lat: latitude, lng: longitude, timestamp: Date.now() };
        setPath([pt]);
        setCurrentLocation({ lat: latitude, lng: longitude });
      },
      null,
      { enableHighAccuracy: true }
    );

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, speed: geoSpeed } = position.coords;
        const timestamp = Date.now();
        const newPoint = { lat: latitude, lng: longitude, timestamp };

        setPath(prevPath => {
          if (prevPath.length === 0) return [newPoint];
          const lastPoint = prevPath[prevPath.length - 1];
          const segmentDist = getHaversineDistance(lastPoint, newPoint);
          
          // Ignore GPS jitter under 3 meters
          if (segmentDist > 0.003) {
            setDistanceKm(prevDist => parseFloat((prevDist + segmentDist).toFixed(3)));
            return [...prevPath, newPoint];
          }
          return prevPath;
        });

        setCurrentLocation({ lat: latitude, lng: longitude });

        // Speed conversion
        if (geoSpeed !== null && geoSpeed !== undefined && geoSpeed >= 0) {
          const kmh = parseFloat((geoSpeed * 3.6).toFixed(1));
          setCurrentSpeed(kmh);
        } else {
          // Estimate speed manually
          setPath(prev => {
            if (prev.length >= 2) {
              const last = prev[prev.length - 1];
              const beforeLast = prev[prev.length - 2];
              const hrs = (last.timestamp - beforeLast.timestamp) / (1000 * 3600);
              if (hrs > 0) {
                const dist = getHaversineDistance(beforeLast, last);
                const estSpeed = parseFloat((dist / hrs).toFixed(1));
                setCurrentSpeed(Math.min(estSpeed, 120));
              }
            }
            return prev;
          });
        }
      },
      (error) => {
        console.error('GPS tracking error:', error);
        toast.error('Location services error. Ensure GPS is active.');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );

    watchIdRef.current = watchId;
    toast.success('Real-time GPS Tracking active!', { icon: '📡' });
  }, [isTracking]);

  // Start Simulated Bhopal MANIT Commute
  const startSimulation = useCallback(() => {
    if (isTracking) return;

    setIsTracking(true);
    setIsPaused(false);
    setIsSimulating(true);
    setPath([]);
    setDistanceKm(0);
    setElapsedSeconds(0);
    setCurrentSpeed(0);
    setAvgSpeed(0);
    setStartTime(new Date().toISOString());
    simIndexRef.current = 0;

    const firstPt = SIMULATION_ROUTE[0];
    const initialPt = { ...firstPt, timestamp: Date.now() };
    setPath([initialPt]);
    setCurrentLocation(firstPt);
    setCurrentSpeed(5.2); // Walking pace

    simulationIntervalRef.current = setInterval(() => {
      simIndexRef.current += 1;
      const index = simIndexRef.current;

      if (index >= SIMULATION_ROUTE.length) {
        // End of simulation route
        clearInterval(simulationIntervalRef.current);
        setCurrentSpeed(0);
        toast.success('Simulation path completed! Review your commute.');
        return;
      }

      const prevPt = SIMULATION_ROUTE[index - 1];
      const nextPt = SIMULATION_ROUTE[index];
      const timestamp = Date.now();
      const newPoint = { ...nextPt, timestamp };

      setPath(prev => {
        const segDist = getHaversineDistance(prevPt, nextPt);
        setDistanceKm(prevDist => parseFloat((prevDist + segDist).toFixed(3)));
        return [...prev, newPoint];
      });

      setCurrentLocation(nextPt);

      // Vary speed to simulate walking acceleration (4.5 to 5.8 km/h)
      const mockSpeed = parseFloat((4.5 + Math.random() * 1.3).toFixed(1));
      setCurrentSpeed(mockSpeed);
    }, 3500); // add a point every 3.5 seconds

    toast('Simulating live campus commute walking...', { icon: '🚶' });
  }, [isTracking]);

  // Pause Tracking
  const pauseTracking = useCallback(() => {
    setIsPaused(true);
    if (isSimulating && simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
    }
    toast('Tracking paused.', { icon: '⏸️' });
  }, [isSimulating]);

  // Resume Tracking
  const resumeTracking = useCallback(() => {
    setIsPaused(false);
    if (isSimulating) {
      // Re-enable simulation interval
      simulationIntervalRef.current = setInterval(() => {
        simIndexRef.current += 1;
        const index = simIndexRef.current;
        if (index >= SIMULATION_ROUTE.length) {
          clearInterval(simulationIntervalRef.current);
          setCurrentSpeed(0);
          return;
        }
        const prevPt = SIMULATION_ROUTE[index - 1];
        const nextPt = SIMULATION_ROUTE[index];
        const timestamp = Date.now();
        const newPoint = { ...nextPt, timestamp };

        setPath(prev => {
          const segDist = getHaversineDistance(prevPt, nextPt);
          setDistanceKm(prevDist => parseFloat((prevDist + segDist).toFixed(3)));
          return [...prev, newPoint];
        });
        setCurrentLocation(nextPt);
        setCurrentSpeed(parseFloat((4.5 + Math.random() * 1.3).toFixed(1)));
      }, 3500);
    }
    toast('Tracking resumed.', { icon: '▶️' });
  }, [isSimulating]);

  // Cancel Session
  const cancelTracking = useCallback(() => {
    // Clear GPS watch
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    // Clear Simulation
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }

    setIsTracking(false);
    setIsPaused(false);
    setIsSimulating(false);
    setPath([]);
    setDistanceKm(0);
    setCurrentSpeed(0);
    setAvgSpeed(0);
    setElapsedSeconds(0);
    setStartTime(null);
    setCurrentLocation(null);
    toast('Commute tracking discarded.', { icon: '🗑️' });
  }, []);

  // Stop Geolocation watch
  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }

    setIsPaused(true);
    setCurrentSpeed(0);
  }, []);

  // Auto-classify Mode based on Average Speed
  const getAutoClassifiedMode = useCallback(() => {
    const speed = avgSpeed > 0 ? avgSpeed : (isSimulating ? 5.2 : 0);
    if (speed < 7) return 'WALKING';
    if (speed < 20) return 'CYCLING';
    if (speed < 40) return 'AUTO_CNG';
    if (speed < 65) return 'BUS';
    return 'CAR_PETROL';
  }, [avgSpeed, isSimulating]);

  return {
    isTracking,
    isPaused,
    isSimulating,
    path,
    distanceKm,
    currentSpeed,
    avgSpeed,
    elapsedSeconds,
    currentLocation,
    startTime,
    startTracking,
    startSimulation,
    pauseTracking,
    resumeTracking,
    cancelTracking,
    stopTracking,
    autoClassifiedMode: getAutoClassifiedMode()
  };
}
