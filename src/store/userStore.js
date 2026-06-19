import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUserStore = create(
  persist(
    (set) => ({
      // Profile data
      user: {
        name: 'Naman',
        city: 'Jabalpur, MP',
        institution: 'MANIT Jabalpur',
        householdSize: 3,
        primaryCommute: 'BUS', // BUS, AUTO, CAR, WALKING etc.
        memberSince: 'Jan 2026',
        avatar: null,
      },
      
      // Integrations
      connectedAccounts: {
        googleFit: true,
        mapsTimeline: true,
        gmail: false,
        phonepe: false,
        irctc: false,
        zomato: false,
      },
      
      // Onboarding state
      onboarding: {
        step: 3, // completed, but can start at 1 if new
        completed: true,
      },
      
      // Target goals
      goals: {
        annualTarget: 4.8, // Tonnes of CO2
        monthlyTarget: 0.4,
      },
      
      // Settings
      settings: {
        weeklyDigest: true,
        actionReminders: true,
        streakAlerts: true,
        friendActivity: false,
      },
      
      // Developer / Simulated Settings
      apiKeys: {
        claudeApiKey: '',
        googleClientId: '',
        googleMapsApiKey: '',
        googleAccessToken: '',
        useSimulationMode: true,
      },
      
      // Actions
      updateUser: (updatedFields) => 
        set((state) => ({ user: { ...state.user, ...updatedFields } })),
        
      toggleAccount: (key) =>
        set((state) => ({
          connectedAccounts: {
            ...state.connectedAccounts,
            [key]: !state.connectedAccounts[key]
          }
        })),
        
      updateSettings: (updatedSettings) =>
        set((state) => ({ settings: { ...state.settings, ...updatedSettings } })),
        
      updateGoals: (updatedGoals) =>
        set((state) => ({ goals: { ...state.goals, ...updatedGoals } })),
        
      updateApiKeys: (updatedKeys) =>
        set((state) => ({ apiKeys: { ...state.apiKeys, ...updatedKeys } })),
        
      setOnboardingComplete: (isComplete) =>
        set((state) => ({ onboarding: { ...state.onboarding, completed: isComplete, step: isComplete ? 'completed' : 1 } })),
        
      setOnboardingStep: (step) =>
        set((state) => ({ onboarding: { ...state.onboarding, step } })),
        
      resetAccount: () => set({
        user: {
          name: 'Naman',
          city: 'Jabalpur, MP',
          institution: 'MANIT Jabalpur',
          householdSize: 3,
          primaryCommute: 'BUS',
          memberSince: 'Jan 2026',
          avatar: null,
        },
        connectedAccounts: {
          googleFit: true,
          mapsTimeline: true,
          gmail: false,
          phonepe: false,
          irctc: false,
          zomato: false,
        },
        onboarding: {
          step: 'completed',
          completed: true,
        },
        goals: {
          annualTarget: 4.8,
          monthlyTarget: 0.4,
        },
        settings: {
          weeklyDigest: true,
          actionReminders: true,
          streakAlerts: true,
          friendActivity: false,
        },
        apiKeys: {
          claudeApiKey: '',
          googleClientId: '',
          googleMapsApiKey: '',
          googleAccessToken: '',
          useSimulationMode: true,
        }
      })
    }),
    {
      name: 'ecotrack-user-store',
    }
  )
);
