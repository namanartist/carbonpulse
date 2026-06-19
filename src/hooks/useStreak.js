import { useActionsStore } from '../store/actionsStore';

export const useStreak = () => {
  const streak = useActionsStore((state) => state.streak);
  const incrementStreak = useActionsStore((state) => state.incrementStreak);
  
  // Calculate percentage progress to next milestone badge
  const progressPercent = Math.min(
    100, 
    Math.round((streak.days / streak.nextBadgeDays) * 100)
  );

  return {
    streakDays: streak.days,
    badgeName: streak.badgeName,
    nextBadgeDays: streak.nextBadgeDays,
    progressPercent,
    incrementStreak
  };
};
