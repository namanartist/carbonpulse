import { useState } from 'react';
import { 
  Check, 
  HelpCircle, 
  MapPin, 
  CheckCircle2, 
  AlertCircle,
  Bus,
  Car,
  Compass,
  Footprints,
  Navigation,
  Train,
  Plane
} from 'lucide-react';
import { useTripsStore } from '../../store/tripsStore';
import ProgressBar from '../shared/ProgressBar';
import PillBadge from '../shared/PillBadge';

const MODE_DEFAULTS = {
  WALKING: { icon: Footprints, label: 'Walking', bg: 'bg-sage/10 text-moss border-sage/20' },
  CYCLING: { icon: Navigation, label: 'Cycling', bg: 'bg-sage/10 text-moss border-sage/20' },
  METRO: { icon: Train, label: 'Metro Rail', bg: 'bg-sky/10 text-sky border-sky/20' },
  BUS: { icon: Bus, label: 'City Bus', bg: 'bg-sky/10 text-sky border-sky/20' },
  AUTO_CNG: { icon: Compass, label: 'Auto CNG', bg: 'bg-sun/10 text-bark border-sun/20' },
  MOTORBIKE: { icon: Compass, label: 'Motorbike', bg: 'bg-sun/10 text-bark border-sun/20' },
  CAR_PETROL: { icon: Car, label: 'Petrol Car', bg: 'bg-ember/10 text-ember border-ember/20' },
  CAR_DIESEL: { icon: Car, label: 'Diesel Car', bg: 'bg-ember/10 text-ember border-ember/20' },
  TRAIN: { icon: Train, label: 'Train Link', bg: 'bg-sky/10 text-sky border-sky/20' },
  FLIGHT_SHORT: { icon: Plane, label: 'Short Flight', bg: 'bg-ember/15 text-ember border-ember/30' },
  FLIGHT_LONG: { icon: Plane, label: 'Long Flight', bg: 'bg-ember/15 text-ember border-ember/30' }
};

export default function TripCard({ trip }) {
  const confirmTrip = useTripsStore((state) => state.confirmTrip);
  const [showAltMenu, setShowAltMenu] = useState(false);

  const { id, date, mode, distanceKm, durationMin, origin, destination, emissionsKg, confirmed, confidence, signals, ambiguous, alternatives } = trip;
  
  const formattedDate = new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + new Date(date).toLocaleDateString([], { day: 'numeric', month: 'short' });

  const config = MODE_DEFAULTS[mode] || { icon: Compass, label: mode, bg: 'bg-black/5 text-bark border-black/5' };
  const Icon = config.icon;

  // CO2 color coding
  const getCo2BadgeType = (co2) => {
    if (co2 < 1) return 'success';   // green
    if (co2 < 10) return 'warning';  // amber
    return 'danger';                 // red
  };

  const handleConfirmMode = (selectedMode) => {
    confirmTrip(id, selectedMode);
    setShowAltMenu(false);
  };

  return (
    <div className="glass-panel rounded-card p-4 shadow-sm select-none relative overflow-hidden transition-all hover:shadow-md">
      
      {/* Background decoration for Confirmed trips */}
      {confirmed && (
        <div className="absolute top-0 right-0 bg-moss text-paper px-2.5 py-0.5 rounded-bl-card text-[9px] font-bold uppercase tracking-wider flex items-center space-x-1">
          <CheckCircle2 className="w-3 h-3" />
          <span>Confirmed</span>
        </div>
      )}

      {/* Main Row */}
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3.5">
          {/* Mode Icon */}
          <div className={`p-3 rounded-card border ${config.bg} flex-shrink-0 mt-1`}>
            <Icon className="w-5 h-5" />
          </div>
          
          {/* Details */}
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h4 className="font-display text-sm font-bold text-forest">{config.label}</h4>
              <span className="text-[10px] text-bark/40 font-semibold">{formattedDate}</span>
            </div>
            
            <p className="text-xs text-bark/70 font-semibold flex items-center space-x-1 mt-1">
              <span className="font-medium text-bark/50">{origin}</span>
              <span className="text-bark/30">→</span>
              <span className="font-medium text-bark/80">{destination}</span>
            </p>

            <p className="text-[11px] text-bark/50 font-semibold mt-1">
              {distanceKm} km · {durationMin} min
            </p>
          </div>
        </div>

        {/* CO2 Emissions Display */}
        <div className="text-right pr-2">
          <PillBadge 
            label={`${parseFloat(emissionsKg).toFixed(1)} kg CO₂`} 
            type={getCo2BadgeType(emissionsKg)} 
          />
        </div>
      </div>

      {/* Telemetry signals & confidence bar */}
      <div className="mt-3.5 pt-3 border-t border-black/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-y-3">
        {/* Telemetry pills */}
        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
          {signals.map((sig, idx) => (
            <span key={idx} className="text-[9px] font-semibold bg-cream/80 text-bark/70 border border-black/5 px-2 py-0.5 rounded-chip">
              {sig}
            </span>
          ))}
        </div>

        {/* Confidence ratings */}
        {!confirmed && confidence < 90 && (
          <div className="flex items-center space-x-2 w-full sm:w-36">
            <span className="text-[9px] font-bold text-bark/50 uppercase whitespace-nowrap">Conf: {confidence}%</span>
            <ProgressBar value={confidence} max={100} color="bg-sun" height="h-1.5" />
          </div>
        )}
      </div>

      {/* Confirmation buttons */}
      {!confirmed && (
        <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-end space-x-2">
          {ambiguous ? (
            <div className="flex items-center justify-between w-full">
              <span className="text-[10px] font-semibold text-ember flex items-center space-x-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Ambiguous classification</span>
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleConfirmMode(mode)}
                  className="bg-moss/10 hover:bg-moss text-moss hover:text-paper border border-moss/20 px-3.5 py-1.5 rounded-card text-xs font-semibold shadow-sm transition-all"
                >
                  {MODE_DEFAULTS[mode]?.label || mode} ({confidence}%)
                </button>
                {alternatives.map((alt) => (
                  <button
                    key={alt}
                    onClick={() => handleConfirmMode(alt)}
                    className="bg-cream hover:bg-moss text-forest hover:text-paper border border-black/10 px-3.5 py-1.5 rounded-card text-xs font-semibold shadow-sm transition-all"
                  >
                    {MODE_DEFAULTS[alt]?.label || alt} ({(100 - confidence).toFixed(0)}%)
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={() => setShowAltMenu(!showAltMenu)}
                className="bg-cream hover:bg-cream/80 text-bark border border-black/10 px-3 py-1.5 rounded-card text-xs font-semibold shadow-sm transition-all active:scale-95"
              >
                Change Mode
              </button>
              <button
                onClick={() => handleConfirmMode(mode)}
                className="bg-moss hover:bg-forest text-paper px-4 py-1.5 rounded-card text-xs font-semibold shadow-sm flex items-center space-x-1 transition-all active:scale-95"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Yes, Correct</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Alternative Modes Menu Dropdown */}
      {showAltMenu && !confirmed && (
        <div className="mt-3 p-3 bg-cream/50 border border-black/5 rounded-card space-y-2 animate-fadeIn">
          <p className="text-[10px] font-bold text-bark/60 uppercase tracking-wide">Select actual travel mode:</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {Object.keys(MODE_DEFAULTS)
              .filter(m => m !== mode && !m.includes('FLIGHT') && m !== 'TRAIN') // show standard alternatives
              .map((altKey) => {
                const altConfig = MODE_DEFAULTS[altKey];
                return (
                  <button
                    key={altKey}
                    onClick={() => handleConfirmMode(altKey)}
                    className="bg-paper hover:bg-moss hover:text-paper border border-black/5 px-2 py-1.5 rounded-card text-[11px] font-semibold transition-all text-center text-forest"
                  >
                    {altConfig.label}
                  </button>
                );
              })}
          </div>
        </div>
      )}

    </div>
  );
}
