import { useState } from 'react';
import { useUserStore } from '../store/userStore';
import { useActionsStore } from '../store/actionsStore';
import { useTripsStore } from '../store/tripsStore';
import { useFootprintCalc } from '../hooks/useFootprintCalc';
import RingChart from '../components/shared/RingChart';
import { 
  UserCircle, 
  MapPin, 
  Calendar, 
  Flame, 
  Trophy, 
  Leaf, 
  Key, 
  Download, 
  Trash2, 
  Sparkles,
  Settings 
} from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function Profile() {
  const user = useUserStore((state) => state.user);
  const connectedAccounts = useUserStore((state) => state.connectedAccounts);
  const toggleAccount = useUserStore((state) => state.toggleAccount);
  const goals = useUserStore((state) => state.goals);
  const updateGoals = useUserStore((state) => state.updateGoals);
  const settings = useUserStore((state) => state.settings);
  const updateSettings = useUserStore((state) => state.updateSettings);
  const apiKeys = useUserStore((state) => state.apiKeys);
  const updateApiKeys = useUserStore((state) => state.updateApiKeys);
  const resetUserStore = useUserStore((state) => state.resetAccount);

  const streak = useActionsStore((state) => state.streak);
  const actions = useActionsStore((state) => state.actions);
  const resetActionsStore = useActionsStore((state) => state.resetActions);
  
  const trips = useTripsStore((state) => state.trips);
  const resetTripsStore = useTripsStore((state) => state.resetTrips);

  const footprint = useFootprintCalc();

  // Local state for keys inputs
  const [apiKeyInput, setApiKeyInput] = useState(apiKeys.claudeApiKey || '');
  const [clientIdInput, setClientIdInput] = useState(apiKeys.googleClientId || '');
  const [mapsKeyInput, setMapsKeyInput] = useState(apiKeys.googleMapsApiKey || '');

  const completedCount = actions.filter(a => a.completed).length;

  const handleSaveCredentials = () => {
    updateApiKeys({ 
      claudeApiKey: apiKeyInput,
      googleClientId: clientIdInput,
      googleMapsApiKey: mapsKeyInput
    });
    toast.success('API credentials saved successfully!', {
      style: {
        borderRadius: '12px',
        background: '#1B3A2D',
        color: '#FDFAF5',
      }
    });
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      profile: user,
      integrations: connectedAccounts,
      goals,
      settings,
      tripsLog: trips,
      checklist: actions
    }, null, 2));

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${user.name}_ecotrack_data.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    toast.success('EcoTrack JSON data exported!', {
      style: {
        borderRadius: '12px',
        background: '#2D5E42',
        color: '#FDFAF5',
      }
    });
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to reset your EcoTrack account? All custom trip confirmations and habits will be restored to initial defaults.")) {
      resetUserStore();
      resetActionsStore();
      resetTripsStore();
      toast.success("Account reset successful.");
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-6 select-none"
    >
      
      {/* 1. Profile Core Card */}
      <div className="glass-panel rounded-card p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 select-none">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-chip bg-forest text-paper flex items-center justify-center shadow-md border border-black/5">
            <UserCircle className="w-10 h-10" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-forest leading-none">{user.name}</h1>
            <p className="text-xs text-bark/60 mt-1 flex items-center space-x-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-sage" />
              <span>{user.city} · {user.institution}</span>
            </p>
            <p className="text-[10px] text-bark/40 mt-1 flex items-center space-x-1.5 font-semibold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Member since {user.memberSince}</span>
            </p>
          </div>
        </div>

        {/* Stats Row summary */}
        <div className="flex space-x-6 border-t sm:border-t-0 sm:border-l border-black/5 pt-4 sm:pt-0 sm:pl-6 select-none text-center sm:text-left justify-around">
          <div>
            <span className="text-[10px] text-bark/40 font-bold block uppercase tracking-wide">YTD Saved</span>
            <span className="font-display text-lg font-bold text-moss mt-0.5 block flex items-center space-x-0.5">
              <Leaf className="w-4 h-4 shrink-0 text-sage" />
              <span>{footprint.totalAnnualSavingsKg} kg</span>
            </span>
          </div>
          <div>
            <span className="text-[10px] text-bark/40 font-bold block uppercase tracking-wide">Badges</span>
            <span className="font-display text-lg font-bold text-moss mt-0.5 block flex items-center space-x-0.5">
              <Trophy className="w-4 h-4 shrink-0 text-sun fill-sun/10" />
              <span>{completedCount} Earned</span>
            </span>
          </div>
          <div>
            <span className="text-[10px] text-bark/40 font-bold block uppercase tracking-wide">Streak Record</span>
            <span className="font-display text-lg font-bold text-moss mt-0.5 block flex items-center space-x-0.5">
              <Flame className="w-4 h-4 shrink-0 text-sun fill-sun" />
              <span>{streak.days} Days</span>
            </span>
          </div>
        </div>
      </div>

      {/* 2. Goal setting + progress ring */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Left side: target progress ring */}
        <div className="glass-panel rounded-card p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <h3 className="font-display text-lg font-bold text-forest">Annual Carbon Target</h3>
            <p className="text-xs text-bark/60 leading-relaxed max-w-[180px]">
              Progress against your target limit of **{goals.annualTarget} tonnes** CO₂.
            </p>
            <div className="pt-2">
              <div className="flex justify-between text-xs font-bold text-forest max-w-[180px]">
                <span>Annual Budget Limit:</span>
              </div>
              <input
                type="range"
                min="2.0"
                max="8.0"
                step="0.5"
                value={goals.annualTarget}
                onChange={(e) => updateGoals({ annualTarget: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-cream rounded-pill appearance-none cursor-pointer accent-moss mt-1 max-w-[180px]"
              />
            </div>
          </div>

          <div className="shrink-0 pl-2">
            <RingChart
              value={footprint.grandTotalTonnes}
              max={goals.annualTarget}
              size={120}
              strokeWidth={10}
              color="#2D5E42" // moss
              centerLabel={`${Math.round((footprint.grandTotalTonnes / goals.annualTarget) * 100)}%`}
              centerSub="of limit"
            />
          </div>
        </div>

        {/* Right side: Developer AI controls */}
        <div className="glass-panel rounded-card p-5 shadow-sm space-y-4 select-none">
          <div>
            <h3 className="font-display text-lg font-bold text-forest flex items-center space-x-1.5">
              <Key className="w-5 h-5 text-sage" />
              <span>Developer & API Credentials</span>
            </h3>
            <p className="text-xs text-bark/60 mt-1">Configure real API links and access keys</p>
          </div>

          <div className="space-y-3">
            {/* Simulation toggle */}
            <div className="flex items-center justify-between border-b border-black/5 pb-2.5">
              <span className="text-xs font-semibold text-forest">Simulation/Mock Mode</span>
              <input
                type="checkbox"
                checked={apiKeys.useSimulationMode}
                onChange={() => updateApiKeys({ useSimulationMode: !apiKeys.useSimulationMode })}
                className="w-9 h-5 rounded-pill appearance-none cursor-pointer bg-cream border border-black/10 checked:bg-moss relative transition-all before:content-[''] before:absolute before:w-4 before:h-4 before:bg-paper before:rounded-chip before:top-[1px] before:left-[1px] checked:before:translate-x-4 before:transition-all"
              />
            </div>

            {/* Claude API key */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-bark/40 uppercase block">Claude API Key (sk-ant-...)</label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Enter sk-ant key..."
                className="w-full bg-cream border border-black/10 rounded-input px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-moss font-mono text-forest"
              />
            </div>

            {/* Google Client ID */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-bark/40 uppercase block">Google Client ID (OAuth)</label>
              <input
                type="text"
                value={clientIdInput}
                onChange={(e) => setClientIdInput(e.target.value)}
                placeholder="Enter Google Client ID..."
                className="w-full bg-cream border border-black/10 rounded-input px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-moss font-mono text-forest"
              />
            </div>

            {/* Google Maps API Key */}
            <div className="space-y-1">
              <label className="text-[9px] font-bold text-bark/40 uppercase block">Google Maps / Roads API Key</label>
              <input
                type="password"
                value={mapsKeyInput}
                onChange={(e) => setMapsKeyInput(e.target.value)}
                placeholder="Enter Google Maps API Key..."
                className="w-full bg-cream border border-black/10 rounded-input px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-moss font-mono text-forest"
              />
            </div>

            {/* Save Button */}
            <div className="pt-1.5">
              <button
                onClick={handleSaveCredentials}
                className="w-full bg-moss hover:bg-forest text-paper py-2 rounded-card text-xs font-bold shadow-sm transition-all active:scale-95"
              >
                Save Credentials
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* 3. Account toggles + Notification settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Connection switches */}
        <div className="glass-panel rounded-card p-5 shadow-sm space-y-4">
          <h3 className="font-display text-lg font-bold text-forest">Integrations Quick Toggles</h3>
          <div className="space-y-3">
            {[
              { key: 'googleFit', label: 'Google Fit Activity' },
              { key: 'mapsTimeline', label: 'Maps Timeline Routes' },
              { key: 'gmail', label: 'Gmail Booking Sync' },
              { key: 'phonepe', label: 'UPI payments' }
            ].map((acc) => (
              <div key={acc.key} className="flex items-center justify-between">
                <span className="text-xs font-semibold text-forest">{acc.label}</span>
                <input
                  type="checkbox"
                  checked={connectedAccounts[acc.key]}
                  onChange={() => toggleAccount(acc.key)}
                  className="w-9 h-5 rounded-pill appearance-none cursor-pointer bg-cream border border-black/10 checked:bg-moss relative transition-all before:content-[''] before:absolute before:w-4 before:h-4 before:bg-paper before:rounded-chip before:top-[1px] before:left-[1px] checked:before:translate-x-4 before:transition-all"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Notifications switches */}
        <div className="glass-panel rounded-card p-5 shadow-sm space-y-4">
          <h3 className="font-display text-lg font-bold text-forest">Notification Settings</h3>
          <div className="space-y-3">
            {[
              { key: 'weeklyDigest', label: 'Weekly Digest (Sunday)' },
              { key: 'actionReminders', label: 'Action checklist reminders' },
              { key: 'streakAlerts', label: 'Streak maintenance alerts' },
              { key: 'friendActivity', label: 'Friend cohort activity alerts' }
            ].map((setting) => (
              <div key={setting.key} className="flex items-center justify-between">
                <span className="text-xs font-semibold text-forest">{setting.label}</span>
                <input
                  type="checkbox"
                  checked={settings[setting.key]}
                  onChange={() => updateSettings({ [setting.key]: !settings[setting.key] })}
                  className="w-9 h-5 rounded-pill appearance-none cursor-pointer bg-cream border border-black/10 checked:bg-moss relative transition-all before:content-[''] before:absolute before:w-4 before:h-4 before:bg-paper before:rounded-chip before:top-[1px] before:left-[1px] checked:before:translate-x-4 before:transition-all"
                />
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 4. Data Section */}
      <div className="glass-panel rounded-card p-5 shadow-sm space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-forest">System Operations</h3>
          <p className="text-xs text-bark/60 mt-1 font-medium">Export system tables or clear client state configurations</p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            onClick={handleExportData}
            className="bg-paper hover:bg-cream text-forest border border-black/10 px-4 py-2 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all active:scale-95"
          >
            <Download className="w-4 h-4 text-sage" />
            <span>Export My Data (JSON)</span>
          </button>
          <button
            onClick={handleDeleteAccount}
            className="bg-ember/10 hover:bg-ember text-ember hover:text-paper border border-ember/20 px-4 py-2 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all active:scale-95"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>Reset Account & Clear Cache</span>
          </button>
        </div>
      </div>

    </motion.div>
  );
}
