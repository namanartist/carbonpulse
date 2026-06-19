import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';
import { 
  Activity, 
  Map, 
  Settings, 
  Leaf, 
  Plus, 
  Minus, 
  Navigation, 
  MapPin, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const COMMUTE_OPTIONS = [
  { id: 'BUS', label: 'Bus / Metro', icon: '🚌' },
  { id: 'AUTO_CNG', label: 'Bike / Auto', icon: '🛺' },
  { id: 'CAR_PETROL', label: 'Own Car', icon: '🚗' },
  { id: 'WALKING', label: 'Walk / Cycle', icon: '🚶' }
];

const CITIES = ['Jabalpur, MP', 'Bhopal, MP', 'Indore, MP', 'New Delhi, DL', 'Mumbai, MH'];

export default function Onboarding() {
  const navigate = useNavigate();
  const setOnboardingComplete = useUserStore((state) => state.setOnboardingComplete);
  const user = useUserStore((state) => state.user);
  const updateUser = useUserStore((state) => state.updateUser);
  const apiKeys = useUserStore((state) => state.apiKeys);
  const updateApiKeys = useUserStore((state) => state.updateApiKeys);
  const toggleAccount = useUserStore((state) => state.toggleAccount);
  const connectedAccounts = useUserStore((state) => state.connectedAccounts);

  const [step, setStep] = useState(1);
  const [cityInput, setCityInput] = useState(user.city);
  const [showCitiesDropdown, setShowCitiesDropdown] = useState(false);
  const [household, setHousehold] = useState(user.householdSize);
  const [commute, setCommute] = useState(user.primaryCommute);
  const [showCredentialsInput, setShowCredentialsInput] = useState(false);
  const [clientIdInput, setClientIdInput] = useState(apiKeys.googleClientId);
  
  // Step 3 animation checkpoints
  const [syncChecks, setSyncChecks] = useState({
    fit: false,
    maps: false,
    calc: false
  });

  // Detect OAuth Hash Redirect
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      const token = params.get('access_token');
      if (token) {
        updateApiKeys({ googleAccessToken: token });
        if (!connectedAccounts.googleFit) toggleAccount('googleFit');
        if (!connectedAccounts.mapsTimeline) toggleAccount('mapsTimeline');
        toast.success('Successfully connected to Google Fit and Maps!', {
          style: {
            borderRadius: '12px',
            background: '#1B3A2D',
            color: '#FDFAF5',
          }
        });
        setStep(2);
        window.history.replaceState(null, null, ' '); // Clear hash
      }
    }
  }, [updateApiKeys, toggleAccount]);

  // Handle step transitions
  const handleGoogleConnect = () => {
    // Save client ID locally if entered
    if (clientIdInput) {
      updateApiKeys({ googleClientId: clientIdInput });
    }

    const effectiveClientId = clientIdInput || apiKeys.googleClientId;

    if (effectiveClientId) {
      // Execute REAL Google OAuth 2.0 Flow
      const redirectUri = window.location.origin + '/onboarding';
      const scopes = [
        'https://www.googleapis.com/auth/fitness.activity.read',
        'https://www.googleapis.com/auth/fitness.location.read'
      ].join(' ');
      
      const oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${effectiveClientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent(scopes)}`;
      
      toast('Redirecting to Google Sign-in...', { icon: '🔗' });
      window.location.href = oauthUrl;
    } else {
      // Fallback: Sandbox mode
      toast('Google Client ID not configured. Using Sandbox/Simulated login.', {
        icon: '⚠️',
        style: {
          borderRadius: '12px',
          background: '#5C3D2E',
          color: '#FDFAF5',
        }
      });
      // Toggle mock account links
      toggleAccount('googleFit', true);
      toggleAccount('mapsTimeline', true);
      setTimeout(() => {
        setStep(2);
      }, 1000);
    }
  };

  const handleNextCalibration = () => {
    updateUser({
      city: cityInput,
      householdSize: household,
      primaryCommute: commute
    });
    setStep(3);
  };

  const handleSkipCalibration = () => {
    // Go with defaults
    setStep(3);
  };

  // Syncing simulation effect
  useEffect(() => {
    if (step === 3) {
      const t1 = setTimeout(() => {
        setSyncChecks(prev => ({ ...prev, fit: true }));
      }, 1000);

      const t2 = setTimeout(() => {
        setSyncChecks(prev => ({ ...prev, maps: true }));
      }, 2000);

      const t3 = setTimeout(() => {
        setSyncChecks(prev => ({ ...prev, calc: true }));
      }, 3000);

      const t4 = setTimeout(() => {
        setOnboardingComplete(true);
        navigate('/');
      }, 4200);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
      };
    }
  }, [step, setOnboardingComplete, navigate]);

  return (
    <div className="fixed inset-0 bg-cream text-forest select-none z-50 overflow-hidden flex flex-col font-sans">
      <AnimatePresence mode="wait">
        
        {/* STEP 1: Welcome Hero */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-grow bg-forest flex flex-col justify-between p-8 text-cream text-center overflow-y-auto no-scrollbar"
          >
            {/* Top Logo */}
            <div className="flex items-center justify-center space-x-2.5 pt-10">
              <Leaf className="w-8 h-8 text-sage animate-pulse" />
              <span className="font-display text-2xl font-bold tracking-wider text-paper">EcoTrack</span>
            </div>

            {/* Core Hero Message */}
            <div className="max-w-md mx-auto space-y-6 my-6">
              <h1 className="font-display text-4xl md:text-5xl font-extrabold leading-tight text-paper">
                Let's understand your footprint.
              </h1>
              <p className="text-sm md:text-base text-mist/80 max-w-xs mx-auto leading-relaxed">
                EcoTrack aggregates your daily commutes and energy use automatically. Takes 2 minutes, no forms.
              </p>
            </div>

            {/* Simulated Google Button */}
            <div className="pb-12 max-w-sm w-full mx-auto space-y-4">
              <button
                onClick={handleGoogleConnect}
                className="w-full bg-paper hover:bg-cream text-forest font-semibold py-3.5 px-6 rounded-card shadow-lg flex items-center justify-center space-x-3 transition-all active:scale-[0.98]"
              >
                {/* Google Colored Icon mock */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.67 0 3.2.58 4.38 1.69l3.27-3.27C17.67 1.48 14.97 1 12 1 7.21 1 3.19 3.73 1.22 7.69l3.87 3a6.99 6.99 0 0 1 6.91-5.65z"/>
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.43a5.5 5.5 0 0 1-2.39 3.61l3.71 2.87c2.17-2 3.74-4.94 3.74-8.58z"/>
                  <path fill="#FBBC05" d="M5.09 10.69a6.95 6.95 0 0 1 0-4.38L1.22 3.31A11.96 11.96 0 0 0 0 12c0 3.18.79 6.18 2.22 8.79l3.87-3a6.94 6.94 0 0 1-1-7.1z"/>
                  <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.71-2.87c-1.03.69-2.35 1.1-4.25 1.1-3.83 0-7.07-2.58-8.23-6.05l-3.87 3A11.96 12.55 0 0 0 12 23z"/>
                </svg>
                <span>Connect Google Account</span>
              </button>

              {/* Advanced credentials toggle for actual Google OAuth setup */}
              <div className="text-left bg-black/10 p-3 rounded-card space-y-2 select-none border border-paper/10">
                <button
                  type="button"
                  onClick={() => setShowCredentialsInput(!showCredentialsInput)}
                  className="text-[10px] font-bold text-sage hover:text-paper flex items-center justify-center space-x-1 uppercase tracking-wider select-none w-full text-center"
                >
                  <span>{showCredentialsInput ? 'Hide Settings' : 'Configure Real Google OAuth'}</span>
                </button>
                
                {showCredentialsInput && (
                  <div className="space-y-1.5 pt-1 animate-fadeIn">
                    <label className="text-[9px] font-semibold text-mist/60 block">GOOGLE OAUTH CLIENT ID</label>
                    <input
                      type="text"
                      value={clientIdInput}
                      onChange={(e) => setClientIdInput(e.target.value)}
                      placeholder="Enter Google client id..."
                      className="w-full bg-paper text-forest rounded-input px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-moss font-mono"
                    />
                    <span className="text-[8px] text-mist/40 leading-tight block">Required scopes: fitness.activity.read + fitness.location.read</span>
                  </div>
                )}
              </div>

              <p className="text-[10px] text-mist/60 leading-tight">
                Secure OAuth integration. We only sync steps and distance telemetry. Read our privacy charter.
              </p>
            </div>
          </motion.div>
        )}

        {/* STEP 2: Calibration Questions */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: '50%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-50%' }}
            className="flex-grow flex flex-col justify-between p-6 max-w-md mx-auto h-full"
          >
            {/* Top Indicators */}
            <div className="pt-6 flex justify-between items-center">
              <span className="text-[11px] font-bold text-moss bg-mist/40 px-2 py-0.5 rounded-pill">Calibration</span>
              <button 
                onClick={handleSkipCalibration}
                className="text-xs font-bold text-bark/60 hover:text-forest hover:underline"
              >
                Skip Questions
              </button>
            </div>

            {/* Questions form */}
            <div className="space-y-6 my-auto pt-6 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-forest leading-tight">
                  Help us calibrate your baseline
                </h2>
                <p className="text-xs text-bark/60 mt-1">We will fill the rest using Bhopal civic footprints.</p>
              </div>

              {/* Q1: City */}
              <div className="space-y-2 relative">
                <label className="text-xs font-bold text-forest uppercase tracking-wide flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-sage" />
                  <span>Where do you live?</span>
                </label>
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => {
                    setCityInput(e.target.value);
                    setShowCitiesDropdown(true);
                  }}
                  onFocus={() => setShowCitiesDropdown(true)}
                  className="w-full bg-paper border border-black/10 rounded-input px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-moss text-forest font-semibold"
                  placeholder="Type city..."
                />
                
                {showCitiesDropdown && (
                  <div className="absolute top-16 left-0 right-0 bg-paper border border-black/10 rounded-input shadow-lg z-10 max-h-36 overflow-y-auto">
                    {CITIES.filter(c => c.toLowerCase().includes(cityInput.toLowerCase())).map((city) => (
                      <div
                        key={city}
                        onClick={() => {
                          setCityInput(city);
                          setShowCitiesDropdown(false);
                        }}
                        className="px-4 py-2 hover:bg-cream/40 text-xs font-semibold text-forest cursor-pointer"
                      >
                        {city}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Q2: Household size */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-forest uppercase tracking-wide flex items-center space-x-1">
                  <span>How many people in your home?</span>
                </label>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setHousehold(prev => Math.max(1, prev - 1))}
                    className="w-10 h-10 bg-paper border border-black/10 rounded-card flex items-center justify-center text-forest hover:bg-cream active:scale-95 transition-all"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-display text-2xl font-bold text-forest w-6 text-center">{household}</span>
                  <button
                    onClick={() => setHousehold(prev => Math.min(6, prev + 1))}
                    className="w-10 h-10 bg-paper border border-black/10 rounded-card flex items-center justify-center text-forest hover:bg-cream active:scale-95 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] text-bark/50 font-medium italic">Shared home emissions divisor</span>
                </div>
              </div>

              {/* Q3: Commute Mode */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-forest uppercase tracking-wide flex items-center space-x-1">
                  <span>Main way you get around?</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {COMMUTE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setCommute(opt.id)}
                      className={`
                        p-3 rounded-card border transition-all duration-200 flex items-center space-x-2.5 font-semibold text-xs text-left
                        ${commute === opt.id 
                          ? 'bg-moss border-moss text-paper shadow' 
                          : 'bg-paper border-black/5 text-forest hover:bg-cream/40'}
                      `}
                    >
                      <span className="text-lg">{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Next Action Button */}
            <div className="pb-6">
              <button
                onClick={handleNextCalibration}
                className="w-full bg-moss hover:bg-forest text-paper font-semibold py-3 px-6 rounded-card shadow-md flex items-center justify-center space-x-2 transition-all active:scale-[0.98]"
              >
                <span>Continue Setup</span>
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: Connecting Screen */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-grow flex flex-col justify-between p-6 max-w-sm mx-auto h-full"
          >
            {/* Core Header */}
            <div className="pt-16 text-center space-y-2">
              <div className="inline-flex items-center justify-center p-3 rounded-card bg-sage/20 text-moss mb-4 animate-spin duration-3000">
                <Settings className="w-8 h-8 animate-spin" />
              </div>
              <h2 className="font-display text-2xl font-bold text-forest leading-tight">
                Establishing Eco-Link
              </h2>
              <p className="text-xs text-bark/60">Importing historical telemetry logs...</p>
            </div>

            {/* Progress list */}
            <div className="my-auto space-y-4 max-w-xs mx-auto w-full">
              
              {/* Google Fit Row */}
              <div className="flex items-center justify-between p-3.5 bg-paper rounded-card border border-black/5">
                <div className="flex items-center space-x-3 text-xs font-semibold">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <span>Google Fit activity data</span>
                </div>
                <div className="flex items-center">
                  {syncChecks.fit ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-moss text-xs font-bold">✓ Connected</motion.span>
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-chip bg-sun animate-ping" />
                  )}
                </div>
              </div>

              {/* Maps Timeline Row */}
              <div className="flex items-center justify-between p-3.5 bg-paper rounded-card border border-black/5">
                <div className="flex items-center space-x-3 text-xs font-semibold">
                  <Map className="w-4 h-4 text-indigo-600" />
                  <span>Maps Timeline (last 6 months)</span>
                </div>
                <div className="flex items-center">
                  {syncChecks.maps ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-moss text-xs font-bold">✓ Connected</motion.span>
                  ) : (
                    syncChecks.fit ? (
                      <span className="w-2.5 h-2.5 rounded-chip bg-sun animate-ping" />
                    ) : (
                      <span className="text-[10px] text-bark/40 font-bold">Waiting</span>
                    )
                  )}
                </div>
              </div>

              {/* Calculation baseline Row */}
              <div className="flex items-center justify-between p-3.5 bg-paper rounded-card border border-black/5">
                <div className="flex items-center space-x-3 text-xs font-semibold">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <span>Calculating footprint baseline...</span>
                </div>
                <div className="flex items-center">
                  {syncChecks.calc ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-moss text-xs font-bold">✓ Done</motion.span>
                  ) : (
                    syncChecks.maps ? (
                      <span className="w-2.5 h-2.5 rounded-chip bg-sun animate-ping" />
                    ) : (
                      <span className="text-[10px] text-bark/40 font-bold">Waiting</span>
                    )
                  )}
                </div>
              </div>

            </div>

            {/* Empty footer for spacer */}
            <div className="pb-12 text-center text-[10px] text-bark/40 font-bold uppercase tracking-wider">
              Swachh Bharat Clean Tech Initiative
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
