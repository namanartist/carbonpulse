import { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import { useUserStore } from '../../store/userStore';
import { useActionsStore } from '../../store/actionsStore';
import { Flame, User } from 'lucide-react';
import toast from 'react-hot-toast';


export default function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const onboarding = useUserStore((state) => state.onboarding);
  const user = useUserStore((state) => state.user);
  const updateApiKeys = useUserStore((state) => state.updateApiKeys);
  const toggleAccount = useUserStore((state) => state.toggleAccount);
  const connectedAccounts = useUserStore((state) => state.connectedAccounts);
  const streak = useActionsStore((state) => state.streak);

  // Check onboarding on mount
  useEffect(() => {
    if (!onboarding.completed && location.pathname !== '/onboarding') {
      navigate('/onboarding');
    }
  }, [onboarding.completed, location.pathname, navigate]);

  // Detect OAuth Hash Redirect anywhere in the app shell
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
        window.history.replaceState(null, null, ' '); // Clear hash
      }
    }
  }, [updateApiKeys, toggleAccount]);


  // Determine header page title dynamically
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path === '/detect') return 'Smart Detect';
    if (path === '/coach') return 'DTE Mitra AI Coach';
    if (path.startsWith('/insights')) {
      const cat = path.split('/').pop();
      return `${cat.charAt(0).toUpperCase() + cat.slice(1)} Insights`;
    }
    if (path === '/challenges') return 'Eco Challenges';
    if (path === '/wrapped') return 'Wrapped 2025';
    if (path === '/actions') return 'Action Plan';
    if (path === '/profile') return 'Profile';
    return 'EcoTrack';
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col font-sans antialiased text-forest pb-20 lg:pb-0">
      {/* Sidebar for Desktop */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        
        {/* Sticky Header */}
        <header className="sticky top-0 glass-header z-20 h-16 flex items-center justify-between px-4 md:px-8 shadow-sm">
          {/* Page Title / Section Brand */}
          <div className="flex items-center space-x-2">
            <span className="lg:hidden text-lg font-display font-bold text-forest">EcoTrack</span>
            <span className="hidden lg:inline text-lg font-display font-bold text-forest tracking-tight">{getPageTitle()}</span>
            <div className="h-4 w-[1px] bg-black/10 hidden lg:inline" />
            <span className="hidden lg:inline text-xs text-bark/60 font-medium">Ministry of Civil Progress</span>
          </div>

          {/* Topbar Quick Stats / Actions */}
          <div className="flex items-center space-x-4">
            
            {/* Streak Counter Pill */}
            <div 
              onClick={() => navigate('/challenges')}
              className="bg-cream hover:bg-mist/30 transition-colors border border-black/5 rounded-pill px-3 py-1 flex items-center space-x-1.5 cursor-pointer shadow-sm active:scale-95"
            >
              <Flame className="w-4 h-4 text-sun fill-sun" />
              <span className="text-xs font-display font-bold text-bark">{streak.days} Days</span>
            </div>

            {/* Profile Avatar Trigger */}
            <div 
              onClick={() => navigate('/profile')}
              className="w-9 h-9 rounded-chip bg-forest hover:bg-moss text-paper flex items-center justify-center cursor-pointer shadow-sm active:scale-95 transition-all"
            >
              {user.avatar ? (
                <img src={user.avatar} alt="Naman" className="w-full h-full rounded-chip object-cover" />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
          </div>
        </header>

        {/* Content Portal */}
        <main className="flex-1 overflow-x-hidden p-4 md:p-8 max-w-5xl w-full mx-auto pb-24 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
}
