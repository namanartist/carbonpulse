import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useActionsStore } from '../store/actionsStore';
import { 
  CheckCircle, 
  Circle, 
  Home, 
  Compass, 
  Utensils, 
  ShoppingBag, 
  Sparkles,
  ChevronDown,
  ChevronUp,
  ExternalLink 
} from 'lucide-react';
import ProgressBar from '../components/shared/ProgressBar';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

const CATEGORY_STYLES = {
  HOME: { icon: Home, bg: 'bg-sage/10 text-moss border-sage/20' },
  TRANSPORT: { icon: Compass, bg: 'bg-sky/10 text-sky border-sky/20' },
  FOOD: { icon: Utensils, bg: 'bg-bark/10 text-bark border-bark/20' },
  STUFF: { icon: ShoppingBag, bg: 'bg-sun/10 text-bark border-sun/20' }
};

// Rationale for each action details panel
const RATIONALE_MAP = {
  'act-1': 'Incandescent bulbs waste 90% of energy as heat. Switching to LEDs slashes residential lighting power draw immediately.',
  'act-2': 'Every 1 degree increase in your AC settings saves roughly 6% of the compressor load, directly cooling off coal utility grids.',
  'act-3': 'Shared diesel/CNG buses have up to 80% lower per-passenger emissions than individual auto-rickshaws or solo cars.',
  'act-4': 'Avoids petrochemical extraction for single-use water PET bottles. Insulated flasks reduce plastic landfill loading.',
  'act-5': 'Industrial poultry and red meat farming drives massive feed crops deforestations. Dal/paneer protein has a tenth of the footprint.',
  'act-6': 'Standby "vampire" loads consume up to 10% of standard home electricity. Switching them off protects appliances and trims bills.',
  'act-7': 'For trips under 2 km, motorbikes run cold and burn fuel inefficiently. Bicycling offsets native transport emissions completely.',
  'act-8': 'Importing foods across state borders drives massive shipping logistics. Shopping locally supports regional farmers and cuts mileage.',
  'act-9': 'Consolidating logistics routes ensures delivery trucks run fully loaded, cutting down packaging boxes and vehicle mileage.'
};

export default function Actions() {
  const navigate = useNavigate();
  const actions = useActionsStore((state) => state.actions);
  const toggleActionCompletion = useActionsStore((state) => state.toggleActionCompletion);

  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'TRANSPORT' | 'FOOD' | 'HOME' | 'QUICK'
  const [expandedId, setExpandedId] = useState(null);
  const [completedCollapsed, setCompletedCollapsed] = useState(true);

  // Group actions
  const completedActions = actions.filter((a) => a.completed);
  const activeActions = actions.filter((a) => !a.completed);

  // Apply filters to active list
  const getFilteredActive = () => {
    if (activeTab === 'ALL') return activeActions;
    if (activeTab === 'QUICK') return activeActions.filter((a) => a.effort === '5 min');
    return activeActions.filter((a) => a.category === activeTab);
  };

  const filteredActive = getFilteredActive();

  // Progress metrics
  const totalCount = actions.length;
  const completedCount = completedActions.length;

  const handleComplete = (id, co2, money) => {
    toggleActionCompletion(id);
    
    // Play confetti explosion!
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.8 },
      colors: ['#2D5E42', '#7FA98A', '#E8C547']
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-6 select-none"
    >
      
      {/* 1. Dark Green Header */}
      <div className="glass-panel-dark text-paper rounded-card p-6 shadow-md select-none">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-y-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-paper leading-none">Your Action Plan</h1>
            <p className="text-xs text-mist/85 mt-1.5 font-medium leading-relaxed max-w-sm">
              Implement carbon saving habits. Complete items to reduce your yearly footprint.
            </p>
          </div>

          {/* Progress bar */}
          <div className="w-full sm:w-48 space-y-1.5 shrink-0">
            <div className="flex justify-between text-[11px] font-bold text-mist">
              <span>Habits Logged</span>
              <span>{completedCount} of {totalCount} Done</span>
            </div>
            <ProgressBar value={completedCount} max={totalCount} color="bg-sage" height="h-1.5" />
          </div>
        </div>
      </div>

      {/* 2. Filter Tabs */}
      <div className="flex space-x-1 border-b border-black/5 pb-2.5 overflow-x-auto no-scrollbar">
        {['ALL', 'TRANSPORT', 'FOOD', 'HOME', 'QUICK'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setExpandedId(null);
            }}
            className={`
              px-4 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap transition-all border
              ${activeTab === tab 
                ? 'bg-moss border-moss text-paper shadow-sm' 
                : 'bg-paper border-black/5 text-forest hover:bg-cream/40'}
            `}
          >
            {tab === 'ALL' ? 'All' : tab === 'QUICK' ? '⚡ Quick Wins' : tab.charAt(0) + tab.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* 3. Filtered Active Cards */}
      <div className="space-y-3">
        {filteredActive.length === 0 ? (
          <div className="glass-panel rounded-card p-8 text-center text-sm font-medium text-bark/50">
            🎉 No active focus actions matching this filter. Great work!
          </div>
        ) : (
          filteredActive.map((act) => {
            const isExpanded = expandedId === act.id;
            const config = CATEGORY_STYLES[act.category] || { icon: ShoppingBag, bg: 'bg-black/5 text-bark/50 border-black/5' };
            const Icon = config.icon;

            return (
              <div 
                key={act.id} 
                className="glass-panel rounded-card overflow-hidden shadow-sm"
              >
                {/* Visible Main Card Row */}
                <div 
                  onClick={() => setExpandedId(isExpanded ? null : act.id)}
                  className="p-4 flex items-center justify-between hover:bg-cream/10 cursor-pointer select-none transition-all"
                >
                  <div className="flex items-center space-x-3.5 flex-1 min-w-0 pr-4">
                    <div className={`p-2.5 rounded-card border shrink-0 ${config.bg}`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-forest leading-tight truncate">
                        {act.title}
                      </h4>
                      <p className="text-[11px] text-bark/50 truncate mt-0.5 max-w-[260px] sm:max-w-md">
                        {act.description}
                      </p>
                    </div>
                  </div>

                  {/* Pills and toggle icons */}
                  <div className="flex items-center space-x-3.5 shrink-0">
                    <span className="text-[10px] font-bold text-moss bg-mist/30 px-2 py-0.5 rounded-chip hidden sm:inline">
                      -{act.co2Saving} kg CO₂
                    </span>
                    <span className="text-[10px] font-bold text-bark bg-sun/10 px-2 py-0.5 rounded-chip hidden sm:inline">
                      ₹{act.moneySaving}/mo
                    </span>
                    <span className="text-[9px] font-bold text-bark/40 uppercase bg-black/5 px-2 py-0.5 rounded-chip">
                      {act.effort}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleComplete(act.id, act.co2Saving, act.moneySaving);
                      }}
                      className="text-bark/30 hover:text-moss hover:scale-110 active:scale-95 transition-all p-1"
                    >
                      <Circle className="w-6 h-6 stroke-1.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded rationale panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 bg-cream/10 border-t border-black/5 space-y-3 text-xs font-sans text-forest">
                        <div>
                          <span className="text-[10px] text-bark/40 font-bold block uppercase tracking-wide">Why this matters</span>
                          <p className="text-bark/75 mt-1 leading-relaxed">
                            {RATIONALE_MAP[act.id] || act.description}
                          </p>
                        </div>

                        {/* Mobile display details */}
                        <div className="grid grid-cols-2 gap-4 glass-panel p-3 rounded-card font-semibold text-bark/80 sm:hidden">
                          <div>
                            <span className="text-[9px] text-bark/40 font-bold block uppercase tracking-wide">CO₂ Saving</span>
                            <span className="text-moss">-{act.co2Saving} kg/yr</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-bark/40 font-bold block uppercase tracking-wide">Money Saving</span>
                            <span className="text-bark">₹{act.moneySaving}/mo</span>
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2">
                          <Link 
                            to={`/insights/${act.category.toLowerCase()}`}
                            className="text-[10px] font-bold text-moss hover:text-forest flex items-center space-x-1 hover:underline select-none"
                          >
                            <span>View category detail</span>
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                          
                          <button
                            onClick={() => handleComplete(act.id, act.co2Saving, act.moneySaving)}
                            className="bg-moss hover:bg-forest text-paper px-3.5 py-1.5 rounded-card text-[11px] font-bold shadow-sm transition-all"
                          >
                            Complete this action
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Completed Section (Collapsed by default) */}
      <div className="pt-4 space-y-2">
        <button
          onClick={() => setCompletedCollapsed(!completedCollapsed)}
          className="w-full p-3 glass-panel rounded-card flex justify-between items-center text-xs font-bold text-bark/60 select-none transition-all"
        >
          <span>{completedCount} actions completed</span>
          {completedCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>

        <AnimatePresence>
          {!completedCollapsed && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-2.5 pt-1"
            >
              {completedActions.map((act) => {
                const config = CATEGORY_STYLES[act.category] || { icon: ShoppingBag, bg: 'bg-black/5' };
                const Icon = config.icon;
                return (
                  <div 
                    key={act.id} 
                    className="p-4 glass-panel rounded-card flex items-center justify-between opacity-60 text-bark/60"
                  >
                    <div className="flex items-center space-x-3.5">
                      <div className={`p-2.5 rounded-card border ${config.bg}`}>
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold line-through">{act.title}</h4>
                        <p className="text-[10px] text-bark/40">Saved {act.co2Saving} kg CO₂ / yr · ₹{act.moneySaving}/mo</p>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleActionCompletion(act.id)}
                      className="text-moss p-1 transition-all"
                    >
                      <CheckCircle className="w-6 h-6 stroke-1.5 fill-moss/10" />
                    </button>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </motion.div>
  );
}
