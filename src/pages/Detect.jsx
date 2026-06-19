import { useState, useEffect, useRef } from 'react';
import { useTripsStore } from '../store/tripsStore';
import { useUserStore } from '../store/userStore';
import { useTransportDetect } from '../hooks/useTransportDetect';
import { parseTakeoutTimeline } from '../services/mapsTimeline';
import TripCard from '../components/detect/TripCard';
import SourceGrid from '../components/detect/SourceGrid';
import LeafletMap from '../components/detect/LeafletMap';
import { useLiveTracking } from '../hooks/useLiveTracking';
import confetti from 'canvas-confetti';
import { 
  Compass, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  PlayCircle,
  UploadCloud,
  FileCode,
  Map as MapIcon,
  AlertCircle,
  Play,
  Pause,
  Square,
  XCircle,
  Check,
  Activity,
  Navigation
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const EMISSION_REFERENCE = [
  { mode: '🚶 Walking / Cycling', factor: 0.00, context: 'Zero carbon, excellent active health commute' },
  { mode: '🚇 Metro Rail', factor: 0.031, context: 'Highly efficient electric transit in major Indian cities' },
  { mode: '🚆 Indian Railways (Train)', factor: 0.014, context: 'Best long-distance transit choice' },
  { mode: '🚌 City Bus (State/Municipal)', factor: 0.054, context: 'High volume shared transit' },
  { mode: '🛺 Auto Rickshaw (CNG)', factor: 0.082, context: 'Standard native last-mile transit' },
  { mode: '🏍️ Two-Wheeler (Motorbike/Scooter)', factor: 0.113, context: 'Convenient but high per-passenger emission' },
  { mode: '🚗 Petrol Car (Solo)', factor: 0.210, context: 'Maximum per-capita daily emission driver' },
  { mode: '🚗 Diesel Car (Solo)', factor: 0.171, context: 'High soot particulate emission' },
  { mode: '✈️ Domestic Flight (<1000km)', factor: 0.255, context: 'Highest carbon footprint per passenger-km' }
];

const TRACKING_MODES = {
  WALKING: { label: '🚶 Walking', factor: 0.000 },
  CYCLING: { label: '🚲 Cycling', factor: 0.000 },
  METRO: { label: '🚇 Metro Rail', factor: 0.031 },
  BUS: { label: '🚌 City Bus', factor: 0.054 },
  AUTO_CNG: { label: '🛺 Auto Rickshaw (CNG)', factor: 0.082 },
  MOTORBIKE: { label: '🏍️ Two-Wheeler', factor: 0.113 },
  CAR_PETROL: { label: '🚗 Petrol Car (Solo)', factor: 0.210 },
  CAR_DIESEL: { label: '🚗 Diesel Car (Solo)', factor: 0.171 },
  TRAIN: { label: '🚆 Indian Railways (Train)', factor: 0.014 }
};

export default function Detect() {
  const trips = useTripsStore((state) => state.trips);
  const addTrip = useTripsStore((state) => state.addTrip);
  const trackingActive = useTripsStore((state) => state.trackingActive);
  const setTrackingActive = useTripsStore((state) => state.setTrackingActive);
  
  const { triggerSimulatedTrip } = useTransportDetect();
  
  const [factorsOpen, setFactorsOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  
  const fileInputRef = useRef(null);

  // Live GPS Tracking integration
  const tracking = useLiveTracking();
  const [trackingState, setTrackingState] = useState('idle'); // 'idle' | 'tracking' | 'review'
  const [selectedReviewMode, setSelectedReviewMode] = useState('WALKING');

  // Sync selected review mode with auto classified mode
  useEffect(() => {
    if (tracking.isTracking) {
      setSelectedReviewMode(tracking.autoClassifiedMode);
    }
  }, [tracking.autoClassifiedMode, tracking.isTracking]);

  // Group trips into unconfirmed and confirmed
  const pendingTrips = trips.filter(t => !t.confirmed);
  const confirmedTrips = trips.filter(t => t.confirmed).slice(0, 5);

  // Auto-select initial trip to display on map on load
  useEffect(() => {
    if (pendingTrips.length > 0) {
      setSelectedTrip(pendingTrips[0]);
    } else if (confirmedTrips.length > 0) {
      setSelectedTrip(confirmedTrips[0]);
    }
  }, [trips]);

  const handleStartRealTracking = () => {
    tracking.startTracking();
    setTrackingState('tracking');
    setSelectedTrip(null);
  };

  const handleStartSimulatedTracking = () => {
    tracking.startSimulation();
    setTrackingState('tracking');
    setSelectedTrip(null);
  };

  const handleStopAndReview = () => {
    tracking.stopTracking();
    setSelectedReviewMode(tracking.autoClassifiedMode);
    setTrackingState('review');
  };

  const handleCancelTracking = () => {
    tracking.cancelTracking();
    setTrackingState('idle');
  };

  const handleSaveJourney = () => {
    const finalMode = selectedReviewMode;
    const emissions = parseFloat((TRACKING_MODES[finalMode].factor * tracking.distanceKm).toFixed(3));
    const durationMin = Math.max(1, Math.round(tracking.elapsedSeconds / 60));
    
    const newTrip = {
      id: `trip-tracked-${Date.now()}`,
      date: tracking.startTime || new Date().toISOString(),
      mode: finalMode,
      distanceKm: tracking.distanceKm,
      durationMin: durationMin,
      origin: tracking.path.length > 0 
        ? `Location (${tracking.path[0].lat.toFixed(3)}, ${tracking.path[0].lng.toFixed(3)})`
        : 'Tracked Location A',
      destination: tracking.path.length > 0 
        ? `Location (${tracking.path[tracking.path.length - 1].lat.toFixed(3)}, ${tracking.path[tracking.path.length - 1].lng.toFixed(3)})`
        : 'Tracked Location B',
      emissionsKg: emissions,
      confirmed: true,
      confidence: 100,
      signals: [
        tracking.isSimulating ? 'Simulated commute route' : 'Real-time GPS tracking',
        `${durationMin} min commute time`,
        `Avg speed ${tracking.avgSpeed} km/h`
      ],
      ambiguous: false,
      alternatives: [],
      path: tracking.path
    };

    addTrip(newTrip);

    // Blast premium confetti
    confetti({
      particleCount: 140,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#2D5E42', '#5B8FA8', '#E6C575', '#8C9A86']
    });

    toast.success('Commute logged successfully!', {
      style: {
        borderRadius: '12px',
        background: '#2D5E42',
        color: '#FDFAF5',
      }
    });

    tracking.cancelTracking();
    setTrackingState('idle');
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Live tracking current emissions calculation
  const getLiveEmissions = () => {
    const factor = TRACKING_MODES[tracking.autoClassifiedMode]?.factor || 0;
    return parseFloat((factor * tracking.distanceKm).toFixed(3));
  };

  // Google Takeout Import
  const handleTakeoutUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result;
      try {
        toast.loading('Processing Takeout Location History...', { id: 'takeout-toast' });
        const parsedTrips = await parseTakeoutTimeline(text);
        
        parsedTrips.forEach(trip => addTrip(trip));
        
        toast.success(`Successfully imported ${parsedTrips.length} travel segments!`, { id: 'takeout-toast' });
        
        if (parsedTrips.length > 0) {
          setSelectedTrip(parsedTrips[0]);
        }
      } catch (err) {
        console.error(err);
        toast.error('Takeout parse failed. Check JSON format.', { id: 'takeout-toast' });
      }
    };
    reader.readAsText(file);
  };

  // Calculate Map Path & Live Location
  const mapPath = trackingState === 'tracking' || trackingState === 'review' ? tracking.path : selectedTrip?.path;
  const liveLocation = trackingState === 'tracking' ? tracking.currentLocation : null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-6 select-none"
    >
      {/* 1. Sky blue gradient header */}
      <div className="glass-panel-sky text-paper rounded-card p-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-y-4 select-none">
        <div className="flex items-start space-x-3.5">
          <div className="bg-paper/10 text-paper p-3 rounded-card border border-paper/20">
            <Compass className="w-6 h-6 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-display text-2xl font-bold text-paper leading-none">Smart Detect</h1>
              <div className="flex items-center space-x-1 bg-paper/10 border border-paper/20 px-2 py-0.5 rounded-chip text-[9px] font-bold uppercase tracking-wider">
                <span className={`w-2 h-2 rounded-full ${trackingActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                <span>{trackingActive ? 'Live' : 'Paused'}</span>
              </div>
            </div>
            <p className="text-xs text-paper/80 mt-1.5 font-medium leading-relaxed max-w-sm">
              Passive sensor mapping. Fits and Timeline telemetry sync automatically in the background.
            </p>
          </div>
        </div>

        {/* Live GPS Switch and Trigger simulation */}
        <div className="flex items-center space-x-3">
          <button
            onClick={triggerSimulatedTrip}
            className="bg-paper text-[#44748C] hover:bg-cream border border-black/5 px-4 py-2 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 active:scale-95 transition-all"
            title="Simulate GPS trip detection"
          >
            <PlayCircle className="w-4 h-4 text-[#44748C]" />
            <span>Simulate Trip</span>
          </button>

          <button
            onClick={() => setTrackingActive(!trackingActive)}
            className={`
              px-4 py-2 rounded-card text-xs font-bold border shadow-sm transition-all active:scale-95
              ${trackingActive 
                ? 'bg-[#375F73] border-paper/10 text-paper hover:bg-[#2A4B5C]' 
                : 'bg-paper text-[#44748C] border-black/5 hover:bg-cream'}
            `}
          >
            {trackingActive ? 'Pause GPS' : 'Resume GPS'}
          </button>
        </div>
      </div>

      {/* 2. Interactive GPS Commute Tracking Console */}
      <div className="glass-panel rounded-card p-5 shadow-sm space-y-4">
        {trackingState === 'idle' && (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-forest flex items-center space-x-2">
                <Activity className="w-5 h-5 text-moss animate-pulse" />
                <span>Live Commute Recorder</span>
              </h3>
              <p className="text-xs text-bark/60 mt-1 max-w-xl">
                Log travel metrics, capture your precise transit path, and evaluate carbon offsets using live device tracking.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={handleStartSimulatedTracking}
                className="bg-cream hover:bg-sage/15 text-forest border border-black/10 px-4 py-2.5 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all active:scale-95"
              >
                <Navigation className="w-4 h-4 text-sage" />
                <span>Simulate Commute</span>
              </button>
              <button
                onClick={handleStartRealTracking}
                className="bg-moss hover:bg-forest text-paper px-5 py-2.5 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all active:scale-95"
              >
                <Play className="w-4 h-4 text-sun fill-sun" />
                <span>Start Live Tracking</span>
              </button>
            </div>
          </div>
        )}

        {trackingState === 'tracking' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
                <h3 className="font-display text-lg font-bold text-forest">
                  {tracking.isSimulating ? 'Simulating Commute Path...' : 'Recording Live Journey...'}
                </h3>
              </div>
              <span className="text-[10px] font-bold text-bark/40 uppercase bg-cream/70 border border-black/5 px-2 py-0.5 rounded-chip">
                Auto Mode: {TRACKING_MODES[tracking.autoClassifiedMode]?.label}
              </span>
            </div>

            {/* Real-time stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-cream/30 p-4 rounded-card border border-black/5">
              <div className="text-center sm:text-left">
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Duration</p>
                <p className="font-display text-xl font-bold text-forest mt-0.5">{formatTime(tracking.elapsedSeconds)}</p>
              </div>
              <div className="text-center sm:text-left border-l border-black/5 sm:pl-4">
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Distance</p>
                <p className="font-display text-xl font-bold text-moss mt-0.5">{tracking.distanceKm.toFixed(2)} km</p>
              </div>
              <div className="text-center sm:text-left border-l border-black/5 pl-4">
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Current Speed</p>
                <p className="font-display text-xl font-bold text-sky mt-0.5">{tracking.currentSpeed.toFixed(1)} km/h</p>
              </div>
              <div className="text-center sm:text-left border-l border-black/5 pl-4 font-semibold">
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Live Emissions</p>
                <p className="font-display text-xl font-bold text-ember mt-0.5">{getLiveEmissions().toFixed(3)} kg CO₂</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={handleCancelTracking}
                className="bg-transparent hover:bg-rose-50 text-rose-600 border border-rose-200/50 hover:border-rose-300 px-4.5 py-2 rounded-card text-xs font-bold flex items-center space-x-1.5 transition-all active:scale-95"
              >
                <XCircle className="w-4 h-4" />
                <span>Discard Session</span>
              </button>

              <div className="flex space-x-2">
                {tracking.isPaused ? (
                  <button
                    onClick={tracking.resumeTracking}
                    className="bg-cream hover:bg-sage/10 text-forest border border-black/10 px-4.5 py-2 rounded-card text-xs font-bold flex items-center space-x-1.5 transition-all active:scale-95"
                  >
                    <Play className="w-4 h-4 text-moss fill-moss" />
                    <span>Resume</span>
                  </button>
                ) : (
                  <button
                    onClick={tracking.pauseTracking}
                    className="bg-cream hover:bg-sun/10 text-forest border border-black/10 px-4.5 py-2 rounded-card text-xs font-bold flex items-center space-x-1.5 transition-all active:scale-95"
                  >
                    <Pause className="w-4 h-4 text-sun fill-sun" />
                    <span>Pause</span>
                  </button>
                )}

                <button
                  onClick={handleStopAndReview}
                  className="bg-moss hover:bg-forest text-paper px-5 py-2 rounded-card text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all active:scale-95"
                >
                  <Square className="w-3.5 h-3.5 text-paper fill-paper" />
                  <span>Finish & Review</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {trackingState === 'review' && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h3 className="font-display text-lg font-bold text-forest">Review and Save Your Journey</h3>
              <p className="text-xs text-bark/60 mt-0.5">Please confirm your transport mode and verify the calculated emissions before adding to your history.</p>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-cream/35 p-4 rounded-card border border-black/5">
              <div>
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Final Time</p>
                <p className="font-display text-lg font-bold text-forest mt-0.5">{formatTime(tracking.elapsedSeconds)}</p>
              </div>
              <div className="border-l border-black/5 pl-4">
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Total Distance</p>
                <p className="font-display text-lg font-bold text-moss mt-0.5">{tracking.distanceKm.toFixed(2)} km</p>
              </div>
              <div className="border-l border-black/5 pl-4">
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Avg Speed</p>
                <p className="font-display text-lg font-bold text-sky mt-0.5">{tracking.avgSpeed.toFixed(1)} km/h</p>
              </div>
              <div className="border-l border-black/5 pl-4">
                <p className="text-[10px] font-bold text-bark/40 uppercase tracking-wide">Final CO₂ Output</p>
                <p className="font-display text-lg font-bold text-ember mt-0.5">
                  {parseFloat((TRACKING_MODES[selectedReviewMode].factor * tracking.distanceKm).toFixed(3))} kg
                </p>
              </div>
            </div>

            {/* Mode selection override */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-bark/50 uppercase tracking-wider">Confirm Transport Mode:</p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {Object.keys(TRACKING_MODES).map((modeKey) => {
                  const mData = TRACKING_MODES[modeKey];
                  const isSelected = selectedReviewMode === modeKey;
                  return (
                    <button
                      key={modeKey}
                      onClick={() => setSelectedReviewMode(modeKey)}
                      className={`
                        p-2.5 rounded-card border text-xs font-bold text-center transition-all duration-200
                        ${isSelected 
                          ? 'border-moss bg-moss text-paper shadow-sm' 
                          : 'border-black/5 bg-paper hover:bg-cream text-forest'}
                      `}
                    >
                      {mData.label.split(' ')[0]}
                      <span className="block text-[9px] font-medium opacity-80 mt-0.5">
                        {mData.label.substring(mData.label.indexOf(' ') + 1)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-1 border-t border-black/5">
              <button
                onClick={handleCancelTracking}
                className="bg-transparent hover:bg-rose-50 text-rose-600 border border-rose-200/50 hover:border-rose-300 px-4.5 py-2 rounded-card text-xs font-bold transition-all active:scale-95"
              >
                Discard Journey
              </button>

              <button
                onClick={handleSaveJourney}
                className="bg-moss hover:bg-forest text-paper px-6 py-2.5 rounded-card text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all active:scale-95"
              >
                <Check className="w-4 h-4 text-sun fill-sun" />
                <span>Save to History</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Interactive Route Map (Unified) */}
      <div className="glass-panel rounded-card p-5 shadow-sm space-y-3">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-lg font-bold text-forest">
            {trackingState === 'tracking' ? 'Live Commute Mapping' : 'Trip Route Snapping'}
          </h3>
          {trackingState === 'idle' && selectedTrip && (
            <span className="text-xs font-semibold text-moss">
              Showing: {selectedTrip.origin.split(' ')[0]} → {selectedTrip.destination.split(' ')[0]} ({selectedTrip.distanceKm} km)
            </span>
          )}
          {trackingState === 'tracking' && (
            <span className="text-xs font-bold text-rose-500 animate-pulse uppercase tracking-wider flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
              <span>GPS Tracking Live</span>
            </span>
          )}
          {trackingState === 'review' && (
            <span className="text-xs font-semibold text-sky">
              Tracked Route ({tracking.distanceKm.toFixed(2)} km)
            </span>
          )}
        </div>

        <LeafletMap path={mapPath} liveLocation={liveLocation} height="280px" />
      </div>

      {/* 4. Google Takeout JSON Uploader */}
      <div className="glass-panel rounded-card p-5 shadow-sm space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-forest flex items-center space-x-1.5">
              <FileCode className="w-5 h-5 text-sage" />
              <span>Google Takeout Timeline Import</span>
            </h3>
            <p className="text-xs text-bark/60 mt-1">Upload your Location History JSON file to sync historical travel logs</p>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-moss hover:bg-forest text-paper px-4 py-2 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all active:scale-95"
          >
            <UploadCloud className="w-4 h-4 text-sun" />
            <span>Select Takeout JSON</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleTakeoutUpload}
            accept=".json"
            className="hidden"
          />
        </div>
      </div>

      {/* 5. Today's Pending Detections */}
      <div className="space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h3 className="font-display text-lg font-bold text-forest">Pending Confirmation</h3>
          <span className="text-xs text-bark/60 font-semibold">{pendingTrips.length} unconfirmed logs</span>
        </div>

        {pendingTrips.length === 0 ? (
          <div className="glass-panel rounded-card p-8 text-center text-sm font-medium text-bark/50">
            📡 No pending commute detections. Any new travel will appear here automatically.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingTrips.map((trip) => (
              <div 
                key={trip.id} 
                onClick={() => setSelectedTrip(trip)}
                className={`cursor-pointer rounded-card transition-all ${selectedTrip?.id === trip.id ? 'ring-2 ring-moss' : ''}`}
              >
                <TripCard trip={trip} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6. Integrations Grid */}
      <SourceGrid />

      {/* 7. Collapsible Emission Factors reference */}
      <div className="glass-panel rounded-card overflow-hidden shadow-sm">
        <button
          onClick={() => setFactorsOpen(!factorsOpen)}
          className="w-full flex items-center justify-between p-4 bg-cream/30 hover:bg-cream/50 transition-all select-none"
        >
          <div className="flex items-center space-x-2 text-sm font-bold text-forest">
            <HelpCircle className="w-4.5 h-4.5 text-sage" />
            <span>Indian Emission Coefficient Reference</span>
          </div>
          {factorsOpen ? <ChevronUp className="w-4.5 h-4.5" /> : <ChevronDown className="w-4.5 h-4.5" />}
        </button>

        <AnimatePresence>
          {factorsOpen && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="p-4 border-t border-black/5 overflow-x-auto">
                <table className="w-full text-xs font-sans text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/5 text-bark/50 font-bold uppercase tracking-wider">
                      <th className="py-2.5 pr-4">Transport Mode</th>
                      <th className="py-2.5 px-4 text-right">kg CO₂ per km</th>
                      <th className="py-2.5 pl-4">India Context & Directives</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 font-medium text-forest">
                    {EMISSION_REFERENCE.map((ref, idx) => (
                      <tr key={idx} className="hover:bg-cream/10">
                        <td className="py-3 pr-4 font-semibold">{ref.mode}</td>
                        <td className="py-3 px-4 text-right font-display font-semibold text-moss">{ref.factor.toFixed(3)}</td>
                        <td className="py-3 pl-4 text-bark/70 text-[11px]">{ref.context}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 8. Recent Detections History */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-forest px-1">Recent Journeys</h3>
        {confirmedTrips.length === 0 ? (
          <div className="text-center py-6 text-sm text-bark/50 font-medium glass-panel rounded-card">
            No confirmed trips yet.
          </div>
        ) : (
          <div className="space-y-3">
            {confirmedTrips.map((trip) => (
              <div 
                key={trip.id} 
                onClick={() => setSelectedTrip(trip)}
                className={`cursor-pointer rounded-card transition-all ${selectedTrip?.id === trip.id ? 'ring-2 ring-moss' : ''}`}
              >
                <TripCard trip={trip} />
              </div>
            ))}
          </div>
        )}
      </div>

    </motion.div>
  );
}
