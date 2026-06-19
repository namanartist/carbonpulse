import axios from 'axios';
import toast from 'react-hot-toast';
import { calcTripEmissions } from '../store/tripsStore';

// Google Fit API client. Proxied through /api/google-fit to avoid CORS.
// Uses Google OAuth Access Token.

export const fetchFitDailySteps = async (accessToken, daysAgo = 7) => {
  if (!accessToken) {
    throw new Error('Google OAuth Access Token is missing.');
  }

  const endTimeMillis = Date.now();
  const startTimeMillis = endTimeMillis - daysAgo * 24 * 60 * 60 * 1000;

  try {
    const response = await axios.post(
      '/api/google-fit/users/me/dataset:aggregate',
      {
        aggregateBy: [
          {
            dataTypeName: 'com.google.step_count.delta',
            dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps'
          }
        ],
        bucketByTime: { durationMillis: 86400000 }, // 1 day buckets
        startTimeMillis,
        endTimeMillis
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Parse daily buckets
    const buckets = response.data.bucket || [];
    return buckets.map((bucket) => {
      const date = new Date(parseInt(bucket.startTimeMillis));
      let steps = 0;
      if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
        const points = bucket.dataset[0].point;
        if (points[0] && points[0].value && points[0].value[0]) {
          steps = points[0].value[0].intVal || 0;
        }
      }
      return {
        date: date.toISOString().split('T')[0],
        steps
      };
    });
  } catch (error) {
    console.error('Error fetching Google Fit steps:', error);
    toast.error('Failed to pull Google Fit steps dataset.');
    throw error;
  }
};

export const fetchFitActivities = async (accessToken, daysAgo = 7) => {
  if (!accessToken) {
    throw new Error('Google OAuth Access Token is missing.');
  }

  const endTimeMillis = Date.now();
  const startTimeMillis = endTimeMillis - daysAgo * 24 * 60 * 60 * 1000;

  try {
    const response = await axios.post(
      '/api/google-fit/users/me/dataset:aggregate',
      {
        aggregateBy: [
          {
            dataTypeName: 'com.google.activity.segment'
          }
        ],
        bucketByTime: { durationMillis: 3600000 }, // 1 hour buckets
        startTimeMillis,
        endTimeMillis
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Map Google Fit activity type IDs to our mode classifications:
    // 7: Walking, 8: Cycling, 15: Bus, 9: In vehicle etc.
    const buckets = response.data.bucket || [];
    const activities = [];

    buckets.forEach((bucket) => {
      if (bucket.dataset && bucket.dataset[0] && bucket.dataset[0].point) {
        bucket.dataset[0].point.forEach((point) => {
          const type = point.value[0]?.intVal;
          const duration = Math.round((point.endTimeNanos - point.startTimeNanos) / (1e6 * 1000 * 60)); // min
          const start = new Date(point.startTimeNanos / 1e6).toISOString();

          let mode = 'WALKING';
          if (type === 7) mode = 'WALKING';
          else if (type === 1) mode = 'CYCLING';
          else if (type === 9) mode = 'CAR_PETROL';
          else if (type === 15) mode = 'BUS';
          else return; // Ignore other types for carbon purposes

          // Only log activities that are significant (> 3 mins)
          if (duration >= 3) {
            activities.push({
              start,
              mode,
              duration
            });
          }
        });
      }
    });

    return activities;
  } catch (error) {
    console.error('Error fetching Google Fit activities:', error);
    toast.error('Failed to sync Google Fit activity sessions.');
    throw error;
  }
};

const getLocationsForMode = (mode) => {
  switch (mode) {
    case 'WALKING':
      return { origin: 'MANIT Hostel', destination: 'MANIT Library' };
    case 'CYCLING':
      return { origin: 'MANIT Sports Complex', destination: 'MANIT Gate No. 2' };
    case 'BUS':
      return { origin: 'MANIT Campus', destination: 'Kotra Sultanabad, Bhopal' };
    case 'CAR_PETROL':
      return { origin: 'Jabalpur Road', destination: 'MANIT Campus' };
    default:
      return { origin: 'Start Point', destination: 'End Point' };
  }
};

export const syncGoogleFitData = async (accessToken, addTrip) => {
  if (!accessToken) {
    throw new Error('Google OAuth Access Token is missing.');
  }
  
  try {
    toast.loading('Syncing activities from Google Fit...', { id: 'fit-sync' });
    const activities = await fetchFitActivities(accessToken, 3); // last 3 days
    const steps = await fetchFitDailySteps(accessToken, 3);
    
    let addedCount = 0;
    activities.forEach((act) => {
      const locs = getLocationsForMode(act.mode);
      const speedKmh = act.mode === 'WALKING' ? 4.8 : act.mode === 'CYCLING' ? 16 : act.mode === 'BUS' ? 24 : 40;
      const dist = parseFloat(((act.duration / 60) * speedKmh).toFixed(1));
      
      const newTrip = {
        id: `trip-fit-${new Date(act.start).getTime()}-${Math.floor(Math.random() * 1000)}`,
        date: act.start,
        mode: act.mode,
        distanceKm: dist,
        durationMin: act.duration,
        origin: locs.origin,
        destination: locs.destination,
        emissionsKg: calcTripEmissions(act.mode, dist),
        confirmed: false,
        confidence: 90,
        signals: ['Google Fit API', `session duration ${act.duration}m`, 'sensor activity match'],
        ambiguous: false,
        alternatives: []
      };
      
      addTrip(newTrip);
      addedCount++;
    });
    
    const totalSteps = steps.reduce((sum, s) => sum + s.steps, 0);
    toast.success(`Synced ${addedCount} activities & ${totalSteps.toLocaleString()} steps from Google Fit!`, { id: 'fit-sync' });
    return { addedCount, totalSteps };
  } catch (error) {
    console.error('Google Fit Sync Error:', error);
    toast.error('Google Fit Sync failed. Check connection or token validity.', { id: 'fit-sync' });
    throw error;
  }
};

