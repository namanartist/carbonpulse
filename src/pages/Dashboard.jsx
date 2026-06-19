import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../store/userStore';
import { useFootprintCalc } from '../hooks/useFootprintCalc';
import FootprintRing from '../components/dashboard/FootprintRing';
import CategoryGrid from '../components/dashboard/CategoryGrid';
import TrendChart from '../components/dashboard/TrendChart';
import StreakBanner from '../components/dashboard/StreakBanner';
import InsightScroll from '../components/dashboard/InsightScroll';
import QuickActions from '../components/dashboard/QuickActions';
import { Sparkles, ArrowRight, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const { topCategory } = useFootprintCalc();

  // Get current hour for context greeting
  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-6 select-none"
    >
      
      {/* 1. Header Hero section (forest green bg card wrapper) */}
      <div className="glass-panel-dark rounded-card p-6 md:p-8 space-y-6 text-paper shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-mist text-xs font-semibold tracking-wider uppercase">EcoTrack Citizen</h2>
            <h1 className="font-display text-3xl font-bold tracking-tight text-paper mt-0.5">
              {getGreeting()}, {user.name}
            </h1>
          </div>
          <div 
            onClick={() => navigate('/profile')}
            className="w-11 h-11 rounded-chip bg-sage/20 border border-sage/35 text-sage flex items-center justify-center cursor-pointer shadow hover:bg-sage/30 transition-all sm:hidden"
          >
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-chip object-cover" />
            ) : (
              <User className="w-5 h-5" />
            )}
          </div>
        </div>
        
        {/* Footprint SVG donut + Comparisons */}
        <FootprintRing />
      </div>

      {/* 2. DTE Mitra AI Banner (Tappable, routes to Coach) */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        onClick={() => navigate('/coach')}
        className="glass-panel-moss rounded-card p-5 text-paper cursor-pointer shadow-md relative overflow-hidden group select-none"
      >
        {/* Shimmer overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-paper/5 to-transparent -translate-x-full group-hover:animate-shimmer-light" />
        
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3.5">
            <div className="bg-sun/10 text-sun p-2.5 rounded-card border border-sun/20 shrink-0">
              <Sparkles className="w-5 h-5 fill-sun/20" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-sun uppercase tracking-wider bg-sun/10 px-1.5 py-0.5 rounded-chip">DTE Mitra AI</span>
                <span className="text-[10px] font-semibold text-mist/60">Live Recommendation</span>
              </div>
              <p className="text-sm font-sans mt-2 max-w-xl text-paper leading-normal">
                Your worst carbon offset source is <strong className="text-sun font-display font-medium">{topCategory.name}</strong>. Let's look at swapping your weekend auto rides for local rail transit to save ₹400.
              </p>
              
              <div className="flex space-x-2 mt-4">
                <span className="text-[10px] font-bold text-forest bg-sun hover:bg-sun/90 px-3 py-1.5 rounded-pill transition-all">
                  Show me how
                </span>
                <span className="text-[10px] font-bold text-paper bg-moss/60 border border-paper/10 hover:bg-moss/80 px-3 py-1.5 rounded-pill transition-all">
                  Ask anything
                </span>
              </div>
            </div>
          </div>

          <div className="text-mist/40 group-hover:text-sun transition-all duration-300 transform group-hover:translate-x-1 pl-2 pt-2">
            <ArrowRight className="w-6 h-6" />
          </div>
        </div>
      </motion.div>

      {/* 3. Horizontal Insights Scroll (Streak, Trend, Rank, Trees) */}
      <InsightScroll />

      {/* 4. 2x2 Category Grid */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-forest px-1">Carbon Breakdown</h3>
        <CategoryGrid />
      </div>

      {/* 5. 6-Month Trend Chart */}
      <TrendChart />

      {/* 6. Streak Banner */}
      <StreakBanner />

      {/* 7. Today's Actions Focus */}
      <QuickActions />

    </motion.div>
  );
}
