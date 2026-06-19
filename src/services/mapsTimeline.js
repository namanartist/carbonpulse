import axios from 'axios';
import { calcTripEmissions } from '../store/tripsStore';
import toast from 'react-hot-toast';

// Haversine distance calculation (fallback without Roads API)
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
};

// Snap coordinates to roads using Google Roads API (proxied to avoid CORS)
export const snapCoordinatesToRoads = async (pathPoints, mapsApiKey) => {
  if (!mapsApiKey) {
    throw new Error('Google Maps API Key is required for Roads snap.');
  }

  // Format: "lat,lng|lat,lng|lat,lng" (max 100 points per request)
  const pathString = pathPoints
    .slice(0, 100)
    .map((p) => `${p.lat},${p.lng}`)
    .join('|');

  try {
    const response = await axios.get('/api/google-roads/snapToRoads', {
      params: {
        path: pathString,
        interpolate: true,
        key: mapsApiKey
      }
    });

    const snappedPoints = response.data.snappedPoints || [];
    return snappedPoints.map((pt) => ({
      lat: pt.location.latitude,
      lng: pt.location.longitude,
      placeId: pt.placeId
    }));
  } catch (error) {
    console.error('Error snapping coordinates using Roads API:', error);
    throw error;
  }
};

// Main Takeout Location History JSON Parser
export const parseTakeoutTimeline = async (jsonText, mapsApiKey = '') => {
  try {
    const data = JSON.parse(jsonText);
    const detectedTrips = [];
    let idCounter = Date.now();

    // Check if format is Semantic Location History (has timelineObjects)
    if (data.timelineObjects) {
      const objects = data.timelineObjects;

      for (let i = 0; i < objects.length; i++) {
        const obj = objects[i];
        if (obj.activitySegment) {
          const seg = obj.activitySegment;
          const startLat = seg.startLocation.latitudeE7 / 1e7;
          const startLng = seg.startLocation.longitudeE7 / 1e7;
          const endLat = seg.endLocation.latitudeE7 / 1e7;
          const endLng = seg.endLocation.longitudeE7 / 1e7;
          
          const durationMin = Math.round(
            (parseInt(seg.duration.endTimestampMs) - parseInt(seg.duration.startTimestampMs)) / (1000 * 60)
          );
          
          let distanceKm = parseFloat(((seg.distance || 0) / 1000).toFixed(2));
          if (distanceKm === 0) {
            distanceKm = haversineDistance(startLat, startLng, endLat, endLng);
          }

          // Map Google Takeout activity types to our transport modes
          let mode = 'BUS';
          const takeoutType = seg.activityType || '';
          if (takeoutType.includes('WALK') || takeoutType.includes('RUN')) mode = 'WALKING';
          else if (takeoutType.includes('CYCL')) mode = 'CYCLING';
          else if (takeoutType.includes('VEHICLE') || takeoutType.includes('CAR')) mode = 'CAR_PETROL';
          else if (takeoutType.includes('TRAIN')) mode = 'TRAIN';
          else if (takeoutType.includes('AIR') || takeoutType.includes('FLYING')) mode = 'FLIGHT_SHORT';
          else if (takeoutType.includes('BUS')) mode = 'BUS';

          // Coordinates trail for Google Maps display
          const rawTrail = [
            { lat: startLat, lng: startLng },
            { lat: endLat, lng: endLng }
          ];

          let snappedTrail = null;
          let snapSuccessful = false;

          // If Maps API Key is active, perform a real snapping execution
          if (mapsApiKey && rawTrail.length > 0) {
            try {
              snappedTrail = await snapCoordinatesToRoads(rawTrail, mapsApiKey);
              snapSuccessful = true;
            } catch (err) {
              console.warn('Roads snapping failed, using raw coordinates.');
            }
          }

          detectedTrips.push({
            id: `trip-takeout-${idCounter++}`,
            date: new Date(parseInt(seg.duration.startTimestampMs)).toISOString(),
            mode,
            distanceKm,
            durationMin,
            origin: seg.startLocation.name || `Location (${startLat.toFixed(3)}, ${startLng.toFixed(3)})`,
            destination: seg.endLocation.name || `Location (${endLat.toFixed(3)}, ${endLng.toFixed(3)})`,
            emissionsKg: calcTripEmissions(mode, distanceKm),
            confirmed: false,
            confidence: snapSuccessful ? 95 : 80,
            signals: snapSuccessful 
              ? ['Google Takeout import', 'Roads API snapped', 'duration checked'] 
              : ['Google Takeout import', 'haversine fallback'],
            ambiguous: false,
            alternatives: [],
            path: snappedTrail || rawTrail
          });
        }
      }
    } 
    // Fallback: Check if format is raw Location List (has locations array)
    else if (data.locations) {
      const locations = data.locations.slice(0, 100); // look at first 100 coordinates
      if (locations.length >= 2) {
        // Group points into a single trip log
        const start = locations[locations.length - 1];
        const end = locations[0];
        const startLat = start.latitudeE7 / 1e7;
        const startLng = start.longitudeE7 / 1e7;
        const endLat = end.latitudeE7 / 1e7;
        const endLng = end.longitudeE7 / 1e7;
        
        const distanceKm = haversineDistance(startLat, startLng, endLat, endLng);
        const durationMin = Math.round((parseInt(end.timestampMs || Date.now()) - parseInt(start.timestampMs || Date.now() - 3600000)) / (1000 * 60));

        detectedTrips.push({
          id: `trip-takeout-raw-${idCounter++}`,
          date: new Date(parseInt(start.timestampMs || Date.now())).toISOString(),
          mode: 'CAR_PETROL', // default assumption
          distanceKm,
          durationMin,
          origin: `Location (${startLat.toFixed(3)}, ${startLng.toFixed(3)})`,
          destination: `Location (${endLat.toFixed(3)}, ${endLng.toFixed(3)})`,
          emissionsKg: calcTripEmissions('CAR_PETROL', distanceKm),
          confirmed: false,
          confidence: 75,
          signals: ['raw location list import', 'coordinate delta'],
          ambiguous: true,
          alternatives: ['BUS', 'AUTO_CNG', 'MOTORBIKE'],
          path: [{ lat: startLat, lng: startLng }, { lat: endLat, lng: endLng }]
        });
      }
    }

    if (detectedTrips.length === 0) {
      toast.error('No valid travel segments found in location file.');
    } else {
      toast.success(`Parsed ${detectedTrips.length} trip logs from Timeline Takeout!`);
    }

    return detectedTrips;
  } catch (error) {
    console.error('Error parsing Google Takeout file:', error);
    toast.error('Invalid JSON file format. Make sure it is exported from Google Takeout Location History.');
    throw error;
  }
};
