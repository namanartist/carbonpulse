import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Compass, 
  Home, 
  Utensils, 
  ShoppingBag,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Plus,
  Check
} from 'lucide-react';
import { useFootprintCalc } from '../hooks/useFootprintCalc';
import { useActionsStore } from '../store/actionsStore';
import PillBadge from '../components/shared/PillBadge';
import toast from 'react-hot-toast';

const CATEGORY_META = {
  travel: {
    name: 'Travel & Mobility',
    emoji: '✈️',
    gradient: 'from-sky to-[#427087]',
    glassClass: 'glass-panel-sky',
    icon: Compass,
    colorClass: 'text-sky'
  },
  home: {
    name: 'Home & Energy',
    emoji: '🏠',
    gradient: 'from-sage to-forest',
    glassClass: 'glass-panel-moss',
    icon: Home,
    colorClass: 'text-moss'
  },
  food: {
    name: 'Food & Diet',
    emoji: '🥗',
    gradient: 'from-[#6E4937] to-[#452D22]',
    glassClass: 'glass-panel-bark',
    icon: Utensils,
    colorClass: 'text-bark'
  },
  stuff: {
    name: 'Shopping & Stuff',
    emoji: '🛍️',
    gradient: 'from-sun to-[#B59124]',
    glassClass: 'glass-panel-dark',
    icon: ShoppingBag,
    colorClass: 'text-bark'
  }
};

export default function Insights() {
  const { category = 'travel' } = useParams();
  const navigate = useNavigate();
  
  const footprint = useFootprintCalc();
  const actions = useActionsStore((state) => state.actions);
  const toggleActionCompletion = useActionsStore((state) => state.toggleActionCompletion);

  const [expandedTipId, setExpandedTipId] = useState(null);

  const meta = CATEGORY_META[category] || CATEGORY_META.travel;
  const CategoryIcon = meta.icon;

  // Retrieve current category metrics
  let totalTonnes = 0;
  let percentOfTotal = 0;
  let breakdownData = {};

  if (category === 'travel') {
    totalTonnes = footprint.totalTravelTonnes;
    percentOfTotal = footprint.percentTravel;
    breakdownData = footprint.travelBreakdown;
  } else if (category === 'home') {
    totalTonnes = footprint.totalHomeTonnes;
    percentOfTotal = footprint.percentHome;
    breakdownData = footprint.homeBreakdown;
  } else if (category === 'food') {
    totalTonnes = footprint.totalFoodTonnes;
    percentOfTotal = footprint.percentFood;
    breakdownData = footprint.foodBreakdown;
  } else {
    totalTonnes = footprint.totalStuffTonnes;
    percentOfTotal = footprint.percentStuff;
    breakdownData = footprint.stuffBreakdown;
  }

  const isBiggestOffender = footprint.topCategory.key === category;

  // Format sub-source breakdown bar data
  const subSourceRows = Object.keys(breakdownData).map((key) => {
    const kg = breakdownData[key];
    const totalCategoryKg = totalTonnes * 1000;
    const pct = totalCategoryKg > 0 ? Math.round((kg / totalCategoryKg) * 100) : 0;
    
    // Nice labels
    const formatLabel = (str) => {
      return str.replace('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    };

    return { key, rawLabel: formatLabel(key), val: Math.round(kg), percent: pct };
  }).sort((a, b) => b.val - a.val);

  // Compile 12-Month Bar Chart
  const monthlyChartData = footprint.fullYearTotals.map((item, idx) => {
    let value = 0;
    if (category === 'travel') value = item.TravelKg;
    else if (category === 'home') value = item.HomeKg;
    else if (category === 'food') value = item.FoodKg;
    else value = item.StuffKg;

    // Highlight flight/anomaly months in travel (Feb and April)
    const isAnomaly = category === 'travel' && (idx === 1 || idx === 3);

    return {
      name: item.monthName,
      value: parseFloat((value / 1000).toFixed(3)), // in Tonnes
      kg: value,
      color: isAnomaly ? '#D4603A' : '#7FA98A' // Ember for anomalies, Sage for normal
    };
  });

  // Extract relevant action tips
  const categoryActions = actions.filter(
    (act) => act.category.toLowerCase() === (category === 'travel' ? 'transport' : category)
  );

  const handleActionClick = (actionId) => {
    toggleActionCompletion(actionId);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-6 select-none"
    >
      {/* 1. Category Gradient Header */}
      <div className={`${meta.glassClass} text-paper rounded-card p-6 shadow-md relative overflow-hidden select-none`}>
        
        {/* Back Link */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-1.5 text-xs font-bold text-mist/90 hover:text-paper mb-4 group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Dashboard</span>
        </button>

        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <span className="text-4xl filter drop-shadow-md select-none">{meta.emoji}</span>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <h1 className="font-display text-2xl font-bold text-paper leading-none">{meta.name}</h1>
                {isBiggestOffender && (
                  <PillBadge label="Biggest Driver" type="danger" />
                )}
              </div>
              <p className="text-xs text-mist/80 mt-1.5 font-medium leading-relaxed">
                Detailed carbon emission splits and reduction suggestions
              </p>
            </div>
          </div>

          <div className="text-right">
            <h2 className="font-display text-3xl font-extrabold text-paper leading-none">
              {totalTonnes.toFixed(1)}t
            </h2>
            <span className="text-[10px] font-bold text-mist bg-black/10 px-2 py-0.5 rounded-pill uppercase tracking-wider inline-block mt-1">
              ↑ {percentOfTotal}% of total
            </span>
          </div>
        </div>
      </div>

      {/* 2. Source Breakdown (Horizontal progress list) */}
      <div className="glass-panel rounded-card p-5 shadow-sm">
        <h3 className="font-display text-lg font-bold text-forest mb-4">Emissions by Source</h3>
        <div className="space-y-3.5">
          {subSourceRows.map((row, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-forest">
                <span className="flex items-center space-x-1">
                  <span className="text-bark/50">·</span>
                  <span>{row.rawLabel}</span>
                </span>
                <span className="text-bark/60 font-medium">
                  {row.val} kg ({row.percent}%)
                </span>
              </div>
              
              {/* Progress bar container */}
              <div className="h-2 w-full bg-cream/60 rounded-pill overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${row.percent}%` }}
                  transition={{ duration: 0.6, delay: idx * 0.05 }}
                  className={`h-full rounded-pill ${
                    row.percent > 40 ? 'bg-ember' : row.percent > 15 ? 'bg-sage' : 'bg-mist'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Monthly Bar Chart (Recharts) */}
      <div className="glass-panel rounded-card p-5 shadow-sm">
        <div>
          <h3 className="font-display text-lg font-bold text-forest">12-Month Contribution</h3>
          <p className="text-xs text-bark/60">Category specific emissions in tonnes</p>
        </div>
        
        {/* Spark warning for flights */}
        {category === 'travel' && (
          <div className="bg-ember/5 border border-ember/15 p-3 rounded-card text-[11px] font-semibold text-ember flex items-center space-x-2 mt-4 select-none">
            <Sparkles className="w-4 h-4 shrink-0 fill-ember/10" />
            <span>Spikes highlighted in red reflect domestic flights (Feb Bhopal-Delhi, Apr Bhopal-Mumbai).</span>
          </div>
        )}

        <div className="h-56 w-full mt-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={monthlyChartData}
              margin={{ top: 5, right: 5, left: -25, bottom: 5 }}
            >
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#5C3D2E', fontSize: 10, fontFamily: 'DM Sans', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: '#5C3D2E', fontSize: 9, fontFamily: 'DM Sans' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const current = payload[0].payload;
                    return (
                      <div className="glass-panel p-2.5 rounded-card shadow text-xs font-sans text-forest">
                        <p className="font-semibold text-bark border-b border-black/5 pb-0.5 mb-1.5">{current.name}</p>
                        <p className="font-bold text-moss">{current.kg} kg CO₂</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {monthlyChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Action Tips (effort levels, co2, INR) */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-forest px-1">Action Recommendations</h3>
        
        <div className="space-y-3">
          {categoryActions.map((tip) => {
            const isExpanded = expandedTipId === tip.id;
            
            // Assign effort difficulty types
            let effortType = 'accent';
            if (tip.title.includes('LED') || tip.title.includes('Standby') || tip.title.includes('bottle')) {
              effortType = 'success'; // Easy
            } else if (tip.title.includes('AC') || tip.title.includes('Mondays') || tip.title.includes('Consolidated')) {
              effortType = 'warning'; // Medium
            } else {
              effortType = 'danger'; // Hard
            }

            return (
              <div 
                key={tip.id}
                className="glass-panel rounded-card overflow-hidden shadow-sm"
              >
                {/* Visible Card Row */}
                <div 
                  onClick={() => setExpandedTipId(isExpanded ? null : tip.id)}
                  className="p-4 flex items-center justify-between hover:bg-cream/10 cursor-pointer transition-all select-none"
                >
                  <div className="flex items-center space-x-3">
                    <PillBadge 
                      label={tip.title.includes('LED') || tip.title.includes('Standby') ? 'Easy' : tip.title.includes('AC') || tip.title.includes('Mondays') ? 'Medium' : 'Hard'} 
                      type={effortType} 
                    />
                    <h4 className="text-sm font-semibold text-forest leading-tight group-hover:text-moss">
                      {tip.title}
                    </h4>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-moss bg-mist/30 px-2 py-0.5 rounded-chip">
                      -{tip.co2Saving} kg/yr
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-bark/60" /> : <ChevronDown className="w-4 h-4 text-bark/60" />}
                  </div>
                </div>

                {/* Expanded Details Panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 bg-cream/10 border-t border-black/5 space-y-3 text-xs font-sans text-forest">
                        <p className="font-semibold text-bark/70 leading-relaxed">
                          {tip.description}
                        </p>
                        
                        <div className="grid grid-cols-2 gap-4 glass-panel p-3 rounded-card font-medium text-bark/80">
                          <div>
                            <span className="text-[10px] text-bark/40 font-bold block uppercase tracking-wide">Carbon Reduction</span>
                            <span className="text-moss font-semibold text-sm">-{tip.co2Saving} kg CO₂ / year</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-bark/40 font-bold block uppercase tracking-wide">Financial Saving</span>
                            <span className="text-bark font-semibold text-sm">₹{tip.moneySaving} / month</span>
                          </div>
                        </div>

                        {/* Add to my plan trigger */}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-bark/45 font-bold uppercase">Impact Label: {tip.impactLabel}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleActionClick(tip.id);
                            }}
                            className={`
                              px-3.5 py-1.5 rounded-card text-xs font-bold shadow-sm transition-all flex items-center space-x-1 active:scale-95
                              ${tip.completed 
                                ? 'bg-moss text-paper border border-moss/10' 
                                : 'bg-cream text-forest border border-black/10 hover:bg-moss/10'}
                            `}
                          >
                            {tip.completed ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Complete now</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

    </motion.div>
  );
}
