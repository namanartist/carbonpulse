import { Link } from 'react-router-dom';
import { useActionsStore } from '../../store/actionsStore';
import { 
  CheckCircle, 
  Circle, 
  Home, 
  Compass, 
  Utensils, 
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';

export default function QuickActions() {
  const actions = useActionsStore((state) => state.actions);
  const toggleActionCompletion = useActionsStore((state) => state.toggleActionCompletion);

  // Take the first 2 uncompleted actions for quick dashboard access
  const activeActions = actions.filter((a) => !a.completed).slice(0, 2);

  const getCategoryStyles = (category) => {
    switch (category) {
      case 'HOME':
        return { icon: Home, bg: 'bg-sage/10 text-moss border-sage/20' };
      case 'TRANSPORT':
        return { icon: Compass, bg: 'bg-sky/10 text-sky border-sky/20' };
      case 'FOOD':
        return { icon: Utensils, bg: 'bg-bark/10 text-bark border-bark/20' };
      default:
        return { icon: ShoppingBag, bg: 'bg-sun/10 text-bark border-sun/20' };
    }
  };

  const handleComplete = (id) => {
    // Trigger Zustand store updates
    toggleActionCompletion(id);
    
    // Confetti pop!
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.75 },
      colors: ['#2D5E42', '#7FA98A', '#E8C547', '#C8DDD0']
    });
  };

  return (
    <div className="glass-panel rounded-card p-5 shadow-sm select-none">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-display text-lg font-bold text-forest">Today's Focus</h3>
          <p className="text-xs text-bark/60">Small swaps, compounding impact</p>
        </div>
        <Link 
          to="/actions" 
          className="text-xs font-bold text-moss hover:text-forest flex items-center space-x-1 hover:underline active:scale-95"
        >
          <span>All Plan</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {activeActions.length === 0 ? (
        <div className="text-center py-6 text-sm text-bark/50 font-medium">
          🎉 All focus actions complete for today!
        </div>
      ) : (
        <div className="space-y-3">
          {activeActions.map((act) => {
            const { icon: Icon, bg } = getCategoryStyles(act.category);
            return (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-4 rounded-card glass-panel transition-all group"
              >
                {/* Left side details */}
                <div className="flex items-center space-x-3.5">
                  <div className={`p-2.5 rounded-card border ${bg}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-forest leading-tight group-hover:text-moss transition-colors">
                      {act.title}
                    </h4>
                    <p className="text-[11px] text-bark/50 leading-tight mt-0.5 line-clamp-1">
                      {act.description}
                    </p>
                    <div className="flex items-center space-x-2 mt-1.5">
                      <span className="text-[10px] font-bold text-moss bg-mist/30 px-1.5 py-0.5 rounded-pill">
                        -{act.co2Saving} kg CO₂
                      </span>
                      <span className="text-[10px] font-bold text-bark bg-sun/10 px-1.5 py-0.5 rounded-pill">
                        ₹{act.moneySaving} saved/mo
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right side check action */}
                <button
                  onClick={() => handleComplete(act.id)}
                  className="text-bark/30 hover:text-moss hover:scale-110 active:scale-95 transition-all p-1"
                >
                  <Circle className="w-6 h-6 stroke-1.5 group-hover:stroke-2" />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
