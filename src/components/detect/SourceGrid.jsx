import { useUserStore } from '../../store/userStore';
import { useTripsStore } from '../../store/tripsStore';
import { syncGoogleFitData } from '../../services/googleFit';
import { 
  CheckCircle2, 
  Plus, 
  Activity, 
  Map, 
  Mail, 
  Smartphone,
  Train,
  ShoppingBag
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function SourceGrid() {
  const connectedAccounts = useUserStore((state) => state.connectedAccounts);
  const toggleAccount = useUserStore((state) => state.toggleAccount);
  const apiKeys = useUserStore((state) => state.apiKeys);
  const updateApiKeys = useUserStore((state) => state.updateApiKeys);
  const addTrip = useTripsStore((state) => state.addTrip);

  const sources = [
    {
      key: 'googleFit',
      name: 'Google Fit',
      description: 'Activity, step counts, and active commute logs',
      icon: Activity,
      color: 'text-emerald-600 bg-emerald-50'
    },
    {
      key: 'mapsTimeline',
      name: 'Maps Timeline',
      description: 'Historical location data & transport routes',
      icon: Map,
      color: 'text-indigo-600 bg-indigo-50'
    },
    {
      key: 'phonepe',
      name: 'UPI (PhonePe/GPay)',
      description: 'Detect refueling, bus tickets, & metro charges',
      icon: Smartphone,
      color: 'text-purple-600 bg-purple-50'
    },
    {
      key: 'gmail',
      name: 'Gmail Bookings',
      description: 'Extract flight tickets, train bookings, & hotel stays',
      icon: Mail,
      color: 'text-rose-600 bg-rose-50'
    },
    {
      key: 'irctc',
      name: 'IRCTC Connect',
      description: 'Direct syncing of Indian Railways ticketing history',
      icon: Train,
      color: 'text-amber-600 bg-amber-50'
    },
    {
      key: 'zomato',
      name: 'Food Deliveries',
      description: 'Sync Zomato & Swiggy orders to track food packaging',
      icon: ShoppingBag,
      color: 'text-red-600 bg-red-50'
    }
  ];

  const handleSyncFit = async () => {
    if (!apiKeys.googleAccessToken) {
      toast.error('Not authenticated with Google. Click Connect to sign in.');
      return;
    }
    try {
      await syncGoogleFitData(apiKeys.googleAccessToken, addTrip);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle = (source) => {
    const isConnected = connectedAccounts[source.key];

    // For Google APIs, if connecting and Client ID is set, trigger Google OAuth
    if ((source.key === 'googleFit' || source.key === 'mapsTimeline') && !isConnected) {
      const clientId = apiKeys.googleClientId;
      if (clientId) {
        // Redirect to Google OAuth
        const redirectUri = window.location.origin + window.location.pathname;
        const scopes = [
          'https://www.googleapis.com/auth/fitness.activity.read',
          'https://www.googleapis.com/auth/fitness.location.read'
        ].join(' ');
        
        const oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent(scopes)}`;
        
        toast('Redirecting to Google Sign-in...', { icon: '🔗' });
        window.location.href = oauthUrl;
        return;
      } else {
        toast.error('Please configure your Google Client ID in Profile Settings first.', {
          style: {
            borderRadius: '12px',
            background: '#D4603A',
            color: '#FDFAF5',
          }
        });
        return;
      }
    }

    if ((source.key === 'googleFit' || source.key === 'mapsTimeline') && isConnected) {
      toggleAccount(source.key);
      const otherKey = source.key === 'googleFit' ? 'mapsTimeline' : 'googleFit';
      if (!connectedAccounts[otherKey]) {
        updateApiKeys({ googleAccessToken: '' });
      }
      toast(`Disconnected from ${source.name}.`, {
        icon: '🔌',
        style: {
          borderRadius: '12px',
          background: '#5C3D2E',
          color: '#FDFAF5',
        }
      });
      return;
    }

    toggleAccount(source.key);
    const isNowConnected = !isConnected;
    
    if (isNowConnected) {
      toast.success(`Connected to ${source.name} successfully!`, {
        style: {
          borderRadius: '12px',
          background: '#2D5E42',
          color: '#FDFAF5',
        }
      });
    } else {
      toast(`Disconnected from ${source.name}.`, {
        icon: '🔌',
        style: {
          borderRadius: '12px',
          background: '#5C3D2E',
          color: '#FDFAF5',
        }
      });
    }
  };

  return (
    <div className="glass-panel rounded-card p-5 shadow-sm select-none">
      <div className="mb-4">
        <h3 className="font-display text-lg font-bold text-forest">Data Integrations</h3>
        <p className="text-xs text-bark/60">Connect accounts to automate transport & purchase logging</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sources.map((src) => {
          const Icon = src.icon;
          const isConnected = connectedAccounts[src.key];
          
          return (
            <div
              key={src.key}
              onClick={() => handleToggle(src)}
              className={`
                p-4 rounded-card border transition-all duration-200 cursor-pointer flex items-center justify-between group
                ${isConnected 
                  ? 'border-moss/30 bg-moss/[0.02] hover:bg-moss/[0.05]' 
                  : 'glass-panel hover:opacity-90'}
              `}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2.5 rounded-card border border-black/5 ${src.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-forest group-hover:text-moss transition-colors">
                    {src.name}
                  </h4>
                  <p className="text-[10px] text-bark/50 leading-tight mt-0.5 max-w-[180px]">
                    {src.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {isConnected ? (
                  <>
                    {src.key === 'googleFit' && apiKeys.googleAccessToken && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSyncFit();
                        }}
                        className="text-forest hover:text-moss bg-sage/20 border border-sage/35 px-2 py-1 rounded-pill text-[10px] font-bold transition-all active:scale-95"
                      >
                        Sync
                      </button>
                    )}
                    <div className="text-moss flex items-center space-x-1 font-semibold text-xs bg-mist/30 px-2 py-1 rounded-pill">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Active</span>
                    </div>
                  </>
                ) : (
                  <button className="text-bark/50 hover:text-moss flex items-center space-x-0.5 text-xs font-semibold bg-black/5 hover:bg-moss/10 px-2.5 py-1 rounded-pill transition-all">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Connect</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
