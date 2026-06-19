import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';

export const useActionsStore = create(
  persist(
    (set, get) => ({
      // Action items list
      actions: [
        // Completed items
        {
          id: 'act-1',
          title: 'Switch to LED Bulbs',
          description: 'Replaced 6 old incandescent bulbs with high-efficiency 9W LEDs in your bedroom and study.',
          category: 'HOME',
          co2Saving: 150, // kg CO2 per year
          moneySaving: 120, // ₹ per month
          effort: 'One-time', // '5 min' | 'Recurring' | 'One-time'
          completed: true,
          completedDate: '2026-02-14T18:30:00.000Z',
          impactLabel: '⚡ One-time'
        },
        {
          id: 'act-2',
          title: 'Set AC to 24°C',
          description: 'Adjusted default AC operating temperature from 20°C to 24°C in your study room.',
          category: 'HOME',
          co2Saving: 90,
          moneySaving: 250,
          effort: 'Recurring',
          completed: true,
          completedDate: '2026-04-10T12:00:00.000Z',
          impactLabel: '🔁 Recurring'
        },
        {
          id: 'act-3',
          title: 'Bus Transit for MANIT Commute',
          description: 'Chose public bus instead of individual auto rickshaws for the weekly 6.2 km commute.',
          category: 'TRANSPORT',
          co2Saving: 120,
          moneySaving: 500,
          effort: 'Recurring',
          completed: true,
          completedDate: '2026-05-01T09:00:00.000Z',
          impactLabel: '🔁 Recurring'
        },
        {
          id: 'act-4',
          title: 'Carry Reusable Steel Bottle',
          description: 'Stopped purchasing plastic bottled water on campus; carry your own insulated flask.',
          category: 'STUFF',
          co2Saving: 15,
          moneySaving: 150,
          effort: 'Recurring',
          completed: true,
          completedDate: '2026-05-15T15:30:00.000Z',
          impactLabel: '🔁 Recurring'
        },
        // Active items
        {
          id: 'act-5',
          title: 'Meatless Mondays',
          description: 'Skip chicken/meat meals every Monday and opt for native vegetarian dal and paneer diets.',
          category: 'FOOD',
          co2Saving: 80,
          moneySaving: 400,
          effort: 'Recurring',
          completed: false,
          impactLabel: '🔁 Recurring'
        },
        {
          id: 'act-6',
          title: 'Unplug Standby Devices',
          description: 'Turn off the main switches for TV routers, laptops, and chargers overnight to stop phantom loads.',
          category: 'HOME',
          co2Saving: 40,
          moneySaving: 80,
          effort: '5 min',
          completed: false,
          impactLabel: '⚡ 5 min'
        },
        {
          id: 'act-7',
          title: 'Bicycle for Errands',
          description: 'Use your bicycle for grocery purchases under 2 km around Nehru Nagar/Kotra.',
          category: 'TRANSPORT',
          co2Saving: 35,
          moneySaving: 200,
          effort: 'Recurring',
          completed: false,
          impactLabel: '🔁 Recurring'
        },
        {
          id: 'act-8',
          title: 'Buy Local Produce',
          description: 'Shop for fruits and vegetables from local Bhopal mandis instead of imported supermarkets.',
          category: 'FOOD',
          co2Saving: 25,
          moneySaving: 100,
          effort: 'Recurring',
          completed: false,
          impactLabel: '🔁 Recurring'
        },
        {
          id: 'act-9',
          title: 'Consolidated Delivery Orders',
          description: 'Group your monthly shopping/Amazon orders into a single delivery day to reduce transport logistics.',
          category: 'STUFF',
          co2Saving: 20,
          moneySaving: 300,
          effort: '5 min',
          completed: false,
          impactLabel: '⚡ 5 min'
        }
      ],
      
      // Active and available challenges
      challenges: [
        {
          id: 'chal-1',
          title: '30-Day Bus Commute',
          description: 'Swap personal vehicles or autos for city buses during your daily college trips.',
          category: 'TRANSPORT',
          co2SavingTarget: 45, // kg
          progressDays: 18,
          targetDays: 30,
          joined: true,
          participants: 1240,
          daysLeft: 12,
          type: 'city'
        },
        {
          id: 'chal-2',
          title: 'MANIT Green Week',
          description: 'Join the campus carbon reduction cohort at MANIT. Cycle, eat local veg foods, and minimize paper.',
          category: 'COMMUNITY',
          co2SavingTarget: 15,
          progressDays: 5,
          targetDays: 7,
          joined: true,
          participants: 480,
          daysLeft: 2,
          type: 'college'
        },
        {
          id: 'chal-3',
          title: 'Meatless Mondays × 8',
          description: 'Go vegetarian every Monday for 8 consecutive weeks to slash agriculture emissions.',
          category: 'FOOD',
          co2SavingTarget: 30,
          progressDays: 0,
          targetDays: 8,
          joined: false,
          participants: 3410,
          daysLeft: 25,
          type: 'global'
        },
        {
          id: 'chal-4',
          title: 'Unplug Standby Devices Challenge',
          description: 'Commit to turning off standby power outlets every night for 15 days.',
          category: 'HOME',
          co2SavingTarget: 10,
          progressDays: 0,
          targetDays: 15,
          joined: false,
          participants: 512,
          daysLeft: 8,
          type: 'global'
        },
        {
          id: 'chal-5',
          title: 'City-wide Car-Free Sunday',
          description: 'Ditch personal cars or motorbikes this coming Sunday and walk, cycle, or use buses.',
          category: 'TRANSPORT',
          co2SavingTarget: 8,
          progressDays: 0,
          targetDays: 1,
          joined: false,
          participants: 8900,
          daysLeft: 6,
          type: 'city'
        }
      ],
      
      // Daily Streak
      streak: {
        days: 12,
        badgeName: 'Campus Eco-Leader',
        nextBadgeDays: 15,
        lastActiveDate: new Date().toISOString().split('T')[0]
      },
      
      // Actions
      addAction: (action) => set((state) => ({
        actions: [...state.actions, { ...action, id: `act-${Date.now()}`, completed: false }]
      })),
      
      toggleActionCompletion: (id) => set((state) => {
        const updated = state.actions.map(action => {
          if (action.id === id) {
            const newCompleted = !action.completed;
            if (newCompleted) {
              toast.success(`Action Completed! Saved ${action.co2Saving}kg CO₂ & ₹${action.moneySaving}/mo`, {
                icon: '🌱',
                style: {
                  borderRadius: '12px',
                  background: '#1B3A2D',
                  color: '#FDFAF5',
                }
              });
            }
            return {
              ...action,
              completed: newCompleted,
              completedDate: newCompleted ? new Date().toISOString() : null
            };
          }
          return action;
        });
        return { actions: updated };
      }),
      
      joinChallenge: (id) => set((state) => {
        const updated = state.challenges.map(chal => {
          if (chal.id === id) {
            toast.success(`Joined challenge: ${chal.title}!`, {
              icon: '🤝',
              style: {
                borderRadius: '12px',
                background: '#2D5E42',
                color: '#FDFAF5',
              }
            });
            return { ...chal, joined: true, progressDays: 0 };
          }
          return chal;
        });
        return { challenges: updated };
      }),
      
      incrementChallengeProgress: (id) => set((state) => {
        const updated = state.challenges.map(chal => {
          if (chal.id === id && chal.joined) {
            const nextProgress = Math.min(chal.targetDays, chal.progressDays + 1);
            if (nextProgress === chal.targetDays) {
              toast.success(`Congratulations! Completed challenge: ${chal.title}`, {
                icon: '🏆',
                style: {
                  borderRadius: '12px',
                  background: '#E8C547',
                  color: '#1B3A2D',
                }
              });
            }
            return { ...chal, progressDays: nextProgress };
          }
          return chal;
        });
        return { challenges: updated };
      }),
      
      incrementStreak: () => set((state) => {
        const newDays = state.streak.days + 1;
        let badge = state.streak.badgeName;
        let nextBadge = state.streak.nextBadgeDays;
        
        if (newDays >= 30) {
          badge = 'Carbon Zero Champion';
          nextBadge = 50;
        } else if (newDays >= 15) {
          badge = 'Eco-Warrior';
          nextBadge = 30;
        }
        
        return {
          streak: {
            ...state.streak,
            days: newDays,
            badgeName: badge,
            nextBadgeDays: nextBadge,
            lastActiveDate: new Date().toISOString().split('T')[0]
          }
        };
      }),
      
      resetActions: () => set({
        actions: get().actions.map(act => ({ ...act, completed: ['act-1', 'act-2', 'act-3', 'act-4'].includes(act.id) })),
        challenges: get().challenges.map(chal => ({ ...chal, joined: ['chal-1', 'chal-2'].includes(chal.id), progressDays: chal.id === 'chal-1' ? 18 : chal.id === 'chal-2' ? 5 : 0 })),
        streak: {
          days: 12,
          badgeName: 'Campus Eco-Leader',
          nextBadgeDays: 15,
          lastActiveDate: new Date().toISOString().split('T')[0]
        }
      })
    }),
    {
      name: 'ecotrack-actions-store',
    }
  )
);
