import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Compass, 
  MessageSquareHeart, 
  BarChart3, 
  Trophy, 
  Gift, 
  CheckSquare, 
  UserCircle,
  Leaf
} from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/detect', label: 'Smart Detect', icon: Compass },
  { path: '/coach', label: 'DTE Mitra AI', icon: MessageSquareHeart },
  { path: '/insights/travel', label: 'Insights', icon: BarChart3 },
  { path: '/challenges', label: 'Challenges', icon: Trophy },
  { path: '/wrapped', label: '2025 Wrapped', icon: Gift },
  { path: '/actions', label: 'Action Plan', icon: CheckSquare },
  { path: '/profile', label: 'Profile', icon: UserCircle },
];

export default function Sidebar() {
  return (
    <aside className="w-64 glass-panel-forest text-cream h-screen fixed left-0 top-0 hidden lg:flex flex-col shadow-lg select-none z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-cream/10 flex items-center space-x-3">
        <div className="bg-sage p-2 rounded-card text-forest animate-pulse">
          <Leaf className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-paper">EcoTrack</h1>
          <p className="text-[10px] text-sage tracking-wider font-semibold uppercase">MANIT Bhopal Cohort</p>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center space-x-3 px-4 py-3 rounded-card text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-moss text-paper shadow-md scale-[1.02]' 
                  : 'text-mist hover:bg-moss/30 hover:text-paper'}
              `}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Indian Civic Badge */}
      <div className="p-4 border-t border-cream/10 bg-black/10 flex flex-col items-center justify-center text-center">
        <span className="text-[10px] text-sage font-medium tracking-wide">MINISTRY OF CIVIL PROGRESS</span>
        <span className="text-[9px] text-mist/60">Swachh Bharat Clean Tech Initiative</span>
      </div>
    </aside>
  );
}
