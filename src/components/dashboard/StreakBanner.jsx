import { useStreak } from '../../hooks/useStreak';
import { Flame } from 'lucide-react';
import ProgressBar from '../shared/ProgressBar';

export default function StreakBanner() {
  const { streakDays, badgeName, nextBadgeDays, progressPercent } = useStreak();
  const daysRemaining = nextBadgeDays - streakDays;

  return (
    <div className="glass-panel-bark text-paper rounded-card p-5 shadow-default-shadow flex items-center justify-between select-none">
      
      {/* Flame Icon & Streak Number */}
      <div className="flex items-center space-x-4">
        <div className="bg-sun/15 p-3 rounded-card text-sun animate-bounce duration-1000">
          <Flame className="w-8 h-8 fill-sun" />
        </div>
        <div>
          <div className="flex items-baseline space-x-1.5">
            <span className="font-display text-4xl font-extrabold text-sun leading-none">{streakDays}</span>
            <span className="text-sm font-semibold text-mist uppercase tracking-wider">Day Streak</span>
          </div>
          <p className="text-xs text-mist/80 mt-1 font-medium">
            Active daily carbon budget tracker
          </p>
        </div>
      </div>

      {/* Progress towards next Badge */}
      <div className="hidden sm:flex flex-col w-48 space-y-1.5">
        <div className="flex justify-between text-[11px] font-semibold text-mist/95">
          <span>Next: {badgeName}</span>
          <span>{daysRemaining} days left</span>
        </div>
        <ProgressBar 
          value={streakDays} 
          max={nextBadgeDays} 
          color="bg-sun" 
          height="h-1.5" 
        />
      </div>

    </div>
  );
}
