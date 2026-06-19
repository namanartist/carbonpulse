import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Compass, 
  MessageSquareHeart, 
  BarChart3, 
  Menu, 
  X,
  Trophy,
  Gift,
  CheckSquare,
  UserCircle
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function MobileNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const primaryItems = [
    { path: '/', label: 'Home', icon: LayoutDashboard },
    { path: '/detect', label: 'Detect', icon: Compass },
    { path: '/coach', label: 'Coach', icon: MessageSquareHeart },
    { path: '/insights/travel', label: 'Insights', icon: BarChart3 },
  ];

  const secondaryItems = [
    { path: '/challenges', label: 'Challenges', icon: Trophy },
    { path: '/wrapped', label: 'Wrapped \'25', icon: Gift },
    { path: '/actions', label: 'Action Plan', icon: CheckSquare },
    { path: '/profile', label: 'Profile', icon: UserCircle },
  ];

  // Helper to check if location is in secondary items
  const isSecondaryActive = secondaryItems.some(item => location.pathname === item.path);

  const handleNavigate = (path) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 glass-panel-forest text-mist h-16 border-t border-cream/10 flex items-center justify-around px-2 z-40 shadow-xl select-none">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex flex-col items-center justify-center w-14 h-full space-y-1 transition-colors duration-200
                ${isActive && !menuOpen ? 'text-sun scale-105 font-medium' : 'text-mist hover:text-paper'}
              `}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-wide">{item.label}</span>
            </NavLink>
          );
        })}

        {/* More Trigger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className={`
            flex flex-col items-center justify-center w-14 h-full space-y-1 transition-colors duration-200
            ${(menuOpen || isSecondaryActive) ? 'text-sun font-medium' : 'text-mist hover:text-paper'}
          `}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          <span className="text-[10px] tracking-wide">More</span>
        </button>
      </nav>

      {/* Drawer Overlay for "More" Menu */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            />
            
            {/* Drawer Sheet */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed bottom-16 left-0 right-0 glass-panel border-t-2 border-moss rounded-t-card p-6 pb-8 z-35 lg:hidden shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-forest">Additional Features</h3>
                  <p className="text-[11px] text-bark/70">Swachh Bharat Clean Tech Initiative</p>
                </div>
                <button 
                  onClick={() => setMenuOpen(false)}
                  className="bg-cream p-1.5 rounded-chip text-forest"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {secondaryItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNavigate(item.path)}
                      className={`
                        flex items-center space-x-3 p-4 rounded-card border transition-all duration-200 text-left
                        ${isActive 
                          ? 'bg-moss border-moss text-paper shadow-md' 
                          : 'bg-cream/40 border-black/5 text-forest hover:bg-cream'}
                      `}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-sun' : 'text-sage'}`} />
                      <span className="text-sm font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
