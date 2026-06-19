import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Compass, 
  Home, 
  ShoppingBag, 
  Utensils 
} from 'lucide-react';
import { useFootprintCalc } from '../../hooks/useFootprintCalc';

export default function CategoryGrid() {
  const navigate = useNavigate();
  const { 
    totalTravelTonnes, 
    totalHomeTonnes, 
    totalFoodTonnes, 
    totalStuffTonnes,
    topCategory 
  } = useFootprintCalc();

  const categories = [
    {
      id: 'travel',
      name: 'Travel',
      value: totalTravelTonnes,
      icon: Compass,
      color: 'bg-sky/15 text-sky border-sky/10',
      hoverColor: 'hover:border-sky/40'
    },
    {
      id: 'home',
      name: 'Home Energy',
      value: totalHomeTonnes,
      icon: Home,
      color: 'bg-sage/15 text-moss border-sage/10',
      hoverColor: 'hover:border-sage/40'
    },
    {
      id: 'food',
      name: 'Food & Diet',
      value: totalFoodTonnes,
      icon: Utensils,
      color: 'bg-bark/10 text-bark border-bark/10',
      hoverColor: 'hover:border-bark/40'
    },
    {
      id: 'stuff',
      name: 'Shopping & Stuff',
      value: totalStuffTonnes,
      icon: ShoppingBag,
      color: 'bg-sun/15 text-bark border-sun/10',
      hoverColor: 'hover:border-sun/40'
    }
  ];

  return (
    <div className="grid grid-cols-2 gap-4 select-none">
      {categories.map((cat) => {
        const Icon = cat.icon;
        const isTopOffender = topCategory.key === cat.id;

        return (
          <motion.div
            key={cat.id}
            whileHover={{ y: -2 }}
            onClick={() => navigate(`/insights/${cat.id}`)}
            className={`
              relative p-5 rounded-card cursor-pointer transition-all duration-200 flex flex-col justify-between h-32
              ${isTopOffender 
                ? 'glass-panel-ember' 
                : `glass-panel ${cat.hoverColor}`}
            `}
          >
            {/* Top Offender Indicator */}
            {isTopOffender && (
              <>
                <span className="absolute top-3 right-3 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ember opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-ember"></span>
                </span>
                <span className="absolute top-3 right-7 text-[9px] font-bold text-ember uppercase tracking-wider hidden sm:inline">
                  Top Offender
                </span>
              </>
            )}

            {/* Icon Block */}
            <div className={`w-10 h-10 rounded-card flex items-center justify-center ${cat.color}`}>
              <Icon className="w-5 h-5" />
            </div>

            {/* Info Block */}
            <div>
              <p className="text-xs font-semibold text-bark/60 tracking-wide">{cat.name}</p>
              <h4 className="font-display text-xl font-bold text-forest mt-0.5">
                {cat.value.toFixed(1)} <span className="text-xs font-sans font-medium text-bark/60">tonnes</span>
              </h4>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
