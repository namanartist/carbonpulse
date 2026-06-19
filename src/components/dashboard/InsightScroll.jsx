import { Flame, TrendingDown, MapPin, Trees } from 'lucide-react';
import { useFootprintCalc } from '../../hooks/useFootprintCalc';
import { useStreak } from '../../hooks/useStreak';

export default function InsightScroll() {
  const { pctReductionVsLastMonth, treesSavedEquivalent } = useFootprintCalc();
  const { streakDays } = useStreak();

  const insights = [
    {
      title: 'Active Streak',
      value: `${streakDays} Days`,
      subtext: 'Logging travel daily',
      icon: Flame,
      color: 'text-sun bg-sun/10 border-sun/20'
    },
    {
      title: 'vs Last Month',
      value: `↓ ${pctReductionVsLastMonth}%`,
      subtext: 'Emission reduction rate',
      icon: TrendingDown,
      color: 'text-sage bg-sage/10 border-sage/20'
    },
    {
      title: 'City Ranking',
      value: 'Top 8%',
      subtext: 'vs Bhopal averages',
      icon: MapPin,
      color: 'text-sky bg-sky/10 border-sky/20'
    },
    {
      title: 'Trees Equivalent',
      value: `${treesSavedEquivalent} Trees`,
      subtext: 'Yearly offset achieved',
      icon: Trees,
      color: 'text-moss bg-moss/10 border-moss/20'
    }
  ];

  return (
    <div className="flex space-x-4 overflow-x-auto no-scrollbar pb-2 select-none -mx-4 px-4 md:mx-0 md:px-0">
      {insights.map((insight, index) => {
        const Icon = insight.icon;
        return (
          <div
            key={index}
            className="flex-shrink-0 w-40 glass-panel p-4 rounded-card flex flex-col justify-between h-28 shadow-sm transition-all hover:shadow-md"
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-bark/60">{insight.title}</span>
              <div className={`p-1.5 rounded-card border ${insight.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h4 className="font-display text-lg font-bold text-forest leading-none">{insight.value}</h4>
              <p className="text-[10px] text-bark/50 mt-1 font-medium leading-tight">{insight.subtext}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
