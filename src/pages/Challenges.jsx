import { useState } from 'react';
import { useActionsStore } from '../store/actionsStore';
import { 
  Trophy, 
  Users, 
  Calendar, 
  Flame, 
  Plus, 
  Check, 
  MapPin, 
  GraduationCap, 
  UserPlus,
  AlertTriangle 
} from 'lucide-react';
import ProgressBar from '../components/shared/ProgressBar';
import PillBadge from '../components/shared/PillBadge';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

const MOCK_LEADERBOARDS = {
  college: [
    { rank: 1, name: 'Aditya S. (MANIT)', footprint: '1.2t', active: false, badge: '🥇' },
    { rank: 2, name: 'Priya K. (MANIT)', footprint: '1.4t', active: false, badge: '🥈' },
    { rank: 3, name: 'Rohan V. (MANIT)', footprint: '1.6t', active: false, badge: '🥉' },
    { rank: 4, name: 'Divya M.', footprint: '1.9t', active: false },
    { rank: 5, name: 'Amit G.', footprint: '2.1t', active: false },
    { rank: 12, name: 'Naman (You)', footprint: '3.0t', active: true } // highlighted
  ],
  city: [
    { rank: 1, name: 'Sanjay P.', footprint: '1.1t', active: false, badge: '🥇' },
    { rank: 2, name: 'Megha R.', footprint: '1.3t', active: false, badge: '🥈' },
    { rank: 3, name: 'Karan J.', footprint: '1.4t', active: false, badge: '🥉' },
    { rank: 18, name: 'Naman (You)', footprint: '3.0t', active: true },
    { rank: 34, name: 'Rajesh V.', footprint: '3.6t', active: false }
  ],
  friends: [
    { rank: 1, name: 'Aniket Sharma', footprint: '1.8t', active: false, badge: '🥇' },
    { rank: 2, name: 'Shreya Tiwari', footprint: '2.2t', active: false, badge: '🥈' },
    { rank: 3, name: 'Naman (You)', footprint: '3.0t', active: true, badge: '🥉' },
    { rank: 4, name: 'Tushar Gupta', footprint: '3.4t', active: false }
  ]
};

export default function Challenges() {
  const challenges = useActionsStore((state) => state.challenges);
  const joinChallenge = useActionsStore((state) => state.joinChallenge);
  const incrementChallengeProgress = useActionsStore((state) => state.incrementChallengeProgress);

  const [activeTab, setActiveTab] = useState('challenges'); // 'challenges' | 'leaderboard'
  const [leaderboardFilter, setLeaderboardFilter] = useState('college'); // 'college' | 'city' | 'friends'
  const [showJoinModal, setShowJoinModal] = useState(null); // challenge details

  const activeChallenges = challenges.filter(c => c.joined);
  const availableChallenges = challenges.filter(c => !c.joined);

  const handleJoinChallenge = (id) => {
    joinChallenge(id);
    setShowJoinModal(null);
  };

  const handleIncrement = (id, title) => {
    incrementChallengeProgress(id);
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#2D5E42', '#7FA98A']
    });
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#2D5E42', '#7FA98A']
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
      
      {/* 1. Moss Gradient Header */}
      <div className="glass-panel-moss text-paper rounded-card p-6 shadow-md select-none">
        <div className="flex items-center space-x-3.5">
          <div className="bg-paper/10 text-paper p-3 rounded-card border border-paper/20">
            <Trophy className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-paper leading-none">Challenges</h1>
            <p className="text-xs text-mist/85 mt-1.5 font-medium leading-relaxed max-w-sm">
              Participate in campus and city carbon campaigns. Earn badges and reduce impact.
            </p>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex space-x-2 mt-6 border-b border-paper/10 pb-0.5 text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('challenges')}
            className={`pb-2 px-2 transition-all ${activeTab === 'challenges' ? 'text-sun border-b-2 border-sun' : 'text-mist/60 hover:text-paper'}`}
          >
            Active campaigns
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`pb-2 px-2 transition-all ${activeTab === 'leaderboard' ? 'text-sun border-b-2 border-sun' : 'text-mist/60 hover:text-paper'}`}
          >
            Leaderboard
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE CHALLENGES / DISCOVER TAB */}
      {activeTab === 'challenges' && (
        <div className="space-y-6">
          
          {/* Active Challenges Dashboard */}
          <div className="space-y-3.5">
            <h3 className="font-display text-lg font-bold text-forest px-1">Active Progress</h3>
            
            {/* Streak risk warning banner */}
            <div className="bg-ember/5 border border-ember/15 p-3 rounded-card text-xs font-semibold text-ember flex items-center space-x-2">
              <AlertTriangle className="w-4.5 h-4.5 shrink-0 text-ember" />
              <span><strong>Streak at risk!</strong> Confirm today's detected trips to sustain your 12-day streak.</span>
            </div>

            {activeChallenges.length === 0 ? (
              <div className="glass-panel rounded-card p-8 text-center text-sm font-medium text-bark/50">
                You haven't joined any active challenges. Find some below!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeChallenges.map((chal) => {
                  const percent = Math.round((chal.progressDays / chal.targetDays) * 100);
                  const isDone = chal.progressDays === chal.targetDays;
                  
                  return (
                    <div key={chal.id} className="glass-panel rounded-card p-4 flex flex-col justify-between shadow-sm relative overflow-hidden">
                      {isDone && (
                        <div className="absolute top-0 right-0 bg-sun text-forest px-2.5 py-0.5 rounded-bl-card text-[9px] font-bold uppercase tracking-wider">
                          Completed
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-forest leading-tight pr-10">{chal.title}</h4>
                          <span className="text-[10px] font-bold text-moss bg-mist/30 px-1.5 py-0.5 rounded-pill uppercase">
                            -{chal.co2SavingTarget} kg CO₂
                          </span>
                        </div>
                        <p className="text-xs text-bark/60 line-clamp-2 leading-relaxed pr-2">
                          {chal.description}
                        </p>
                      </div>

                      {/* Progress Area */}
                      <div className="mt-4 pt-3 border-t border-black/5 space-y-2.5">
                        <div className="flex justify-between items-center text-[10px] font-bold text-bark/50 uppercase">
                          <span>Progress: {chal.progressDays}/{chal.targetDays} Days</span>
                          <span className="text-moss">{percent}%</span>
                        </div>
                        <ProgressBar value={chal.progressDays} max={chal.targetDays} color="bg-moss" height="h-1.5" />
                        
                        {!isDone && (
                          <button
                            onClick={() => handleIncrement(chal.id, chal.title)}
                            className="w-full mt-1.5 bg-cream hover:bg-moss text-forest hover:text-paper border border-black/5 py-1.5 rounded-card text-xs font-semibold shadow-sm transition-all active:scale-[0.97]"
                          >
                            Log today's action
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Available Challenges Section */}
          <div className="space-y-3.5">
            <h3 className="font-display text-lg font-bold text-forest px-1">Available Campaigns</h3>
            <div className="space-y-3">
              {availableChallenges.map((chal) => (
                <div 
                  key={chal.id} 
                  className="glass-panel rounded-card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <h4 className="text-sm font-bold text-forest leading-tight">{chal.title}</h4>
                      <PillBadge label={chal.type} type={chal.type === 'college' ? 'success' : chal.type === 'city' ? 'info' : 'accent'} />
                    </div>
                    <p className="text-xs text-bark/60 leading-relaxed max-w-xl">
                      {chal.description}
                    </p>
                    <div className="flex items-center space-x-3 text-[10px] font-bold text-bark/40 uppercase">
                      <span className="flex items-center space-x-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{chal.participants} joining</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{chal.daysLeft} days left</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center sm:flex-col sm:justify-between shrink-0 space-x-3 sm:space-x-0 sm:space-y-2">
                    <span className="text-xs font-bold text-moss bg-mist/30 px-2.5 py-1 rounded-pill block text-center">
                      -{chal.co2SavingTarget} kg target
                    </span>
                    <button
                      onClick={() => setShowJoinModal(chal)}
                      className="bg-moss hover:bg-forest text-paper px-4 py-1.5 rounded-card text-xs font-bold shadow-sm transition-all active:scale-95 flex items-center space-x-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Join Campaign</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* RENDER LEADERBOARD TAB */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          {/* Leaderboard filter pills */}
          <div className="flex space-x-2 border-b border-black/5 pb-3 select-none">
            <button
              onClick={() => setLeaderboardFilter('college')}
              className={`px-3 py-1 rounded-pill text-xs font-semibold flex items-center space-x-1 border transition-all ${leaderboardFilter === 'college' ? 'bg-moss border-moss text-paper shadow-sm' : 'glass-panel text-forest hover:opacity-90'}`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>MANIT Campus</span>
            </button>
            <button
              onClick={() => setLeaderboardFilter('city')}
              className={`px-3 py-1 rounded-pill text-xs font-semibold flex items-center space-x-1 border transition-all ${leaderboardFilter === 'city' ? 'bg-moss border-moss text-paper shadow-sm' : 'glass-panel text-forest hover:opacity-90'}`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Bhopal City</span>
            </button>
            <button
              onClick={() => setLeaderboardFilter('friends')}
              className={`px-3 py-1 rounded-pill text-xs font-semibold flex items-center space-x-1 border transition-all ${leaderboardFilter === 'friends' ? 'bg-moss border-moss text-paper shadow-sm' : 'glass-panel text-forest hover:opacity-90'}`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Friends Circle</span>
            </button>
          </div>

          {/* Ranking list container */}
          <div className="glass-panel rounded-card overflow-hidden shadow-sm">
            <div className="p-3 bg-cream/20 border-b border-black/5 text-[10px] font-bold text-bark/40 uppercase tracking-wider grid grid-cols-12">
              <div className="col-span-2 text-center">Rank</div>
              <div className="col-span-7 pl-2">Eco Citizen</div>
              <div className="col-span-3 text-right pr-4">Footprint (CO₂/yr)</div>
            </div>

            <div className="divide-y divide-black/5 font-sans font-semibold text-sm">
              {MOCK_LEADERBOARDS[leaderboardFilter].map((peer, idx) => (
                <div 
                  key={idx}
                  className={`
                    grid grid-cols-12 py-3.5 items-center
                    ${peer.active 
                      ? 'bg-moss text-paper border-y border-moss/20' 
                      : 'text-forest hover:bg-cream/10'}
                  `}
                >
                  <div className="col-span-2 text-center text-xs font-bold font-display">
                    {peer.badge || `#${peer.rank}`}
                  </div>
                  <div className="col-span-7 pl-2 text-xs md:text-sm font-semibold flex items-center space-x-1.5">
                    <span>{peer.name}</span>
                    {peer.active && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-chip bg-sun text-bark">YOU</span>}
                  </div>
                  <div className={`col-span-3 text-right pr-4 text-xs font-bold font-display ${peer.active ? 'text-sun' : 'text-moss'}`}>
                    {peer.footprint}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <p className="text-[10px] text-bark/50 text-center italic mt-2">
            *Ranking calculated using YTD logs compared to the monthly college cohort budgets.
          </p>
        </div>
      )}

      {/* CONFIRM JOIN MODAL SHEET */}
      <AnimatePresence>
        {showJoinModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowJoinModal(null)}
              className="fixed inset-0 bg-black/60 z-40"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm glass-panel p-6 rounded-card shadow-2xl z-50 text-center"
            >
              <div className="bg-cream p-3.5 rounded-chip text-moss inline-block mb-4">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="font-display text-lg font-bold text-forest">Join Campaign?</h3>
              <p className="text-xs text-bark/60 mt-1 max-w-xs mx-auto leading-relaxed">
                Are you ready to commit to **{showJoinModal.title}**? Swapping habits for this duration will save about **{showJoinModal.co2SavingTarget} kg** of CO₂.
              </p>

              <div className="grid grid-cols-2 gap-3 mt-6">
                <button
                  onClick={() => setShowJoinModal(null)}
                  className="bg-cream hover:bg-cream/80 text-bark border border-black/10 py-2 rounded-card text-xs font-semibold shadow-sm active:scale-95 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleJoinChallenge(showJoinModal.id)}
                  className="bg-moss hover:bg-forest text-paper py-2 rounded-card text-xs font-bold shadow-sm active:scale-95 transition-all"
                >
                  Confirm Joining
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
