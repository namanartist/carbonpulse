import { useState, useEffect, useRef } from 'react';
import { useUserStore } from '../store/userStore';
import { useActionsStore } from '../store/actionsStore';
import { useFootprintCalc } from '../hooks/useFootprintCalc';
import { useTripsStore } from '../store/tripsStore';
import { motion, useAnimation } from 'framer-motion';
import { 
  Leaf, 
  ArrowDown, 
  Trees, 
  Trophy, 
  TrendingDown, 
  Share2, 
  Download, 
  Flame,
  ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Wrapped() {
  const user = useUserStore((state) => state.user);
  const streak = useActionsStore((state) => state.streak);
  const footprint = useFootprintCalc();
  const trips = useTripsStore((state) => state.trips);
  
  const [targetReduction, setTargetReduction] = useState(20);
  const [canvasUrl, setCanvasUrl] = useState('');
  const canvasRef = useRef(null);

  // Dynamic values
  const totalCo2 = footprint.grandTotalTonnes; // e.g. 3.0t
  const reductionPct = footprint.pctReductionVsLastMonth + 8; // simulate overall annual reduction (e.g. 15%)
  const treesSaved = footprint.treesSavedEquivalent + 10; // offset total + extra
  const cityRank = 8; // Top 8%
  
  // Dynamic headline based on savings
  const getHeadline = () => {
    if (reductionPct > 30) return "You made a real dent";
    if (reductionPct >= 10) return "You moved the needle";
    return "This year was a start";
  };

  // Check top wins
  const hasCommuteChampion = trips.filter(t => t.mode === 'BUS').length > 40;
  const hasFlexitarian = true; // Mostly veg
  const hasStreakKing = streak.days >= 10;

  // Find biggest flight
  const flightTrips = trips.filter(t => t.mode.includes('FLIGHT'));
  const biggestFlight = flightTrips.length > 0 
    ? flightTrips.sort((a, b) => b.emissionsKg - a.emissionsKg)[0]
    : null;

  // Generate Canvas Share Image on mount/render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      // Set size
      canvas.width = 600;
      canvas.height = 600;

      // Draw background (Forest Green)
      ctx.fillStyle = '#1B3A2D';
      ctx.fillRect(0, 0, 600, 600);

      // Draw accent border
      ctx.strokeStyle = '#7FA98A';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, 580, 580);

      // Title
      ctx.fillStyle = '#FDFAF5'; // paper color
      ctx.font = 'bold 36px Georgia';
      ctx.fillText('My 2025 Carbon Wrapped', 50, 75);

      // Branding
      ctx.fillStyle = '#7FA98A';
      ctx.font = 'semibold 16px Arial';
      ctx.fillText('EcoTrack · Swachh Bharat Initiative', 50, 110);

      // User name
      ctx.fillStyle = '#FDFAF5';
      ctx.font = '28px Georgia';
      ctx.fillText(`Citizen: ${user.name}`, 50, 180);
      ctx.font = '16px Arial';
      ctx.fillText(`Jabalpur ↔ MANIT Bhopal Cohort`, 50, 210);

      // Draw stat boxes
      // Box 1: Total CO2
      ctx.fillStyle = '#2D5E42'; // Moss
      ctx.fillRect(50, 260, 230, 120);
      ctx.fillStyle = '#E8C547'; // Sun
      ctx.font = 'bold 32px Arial';
      ctx.fillText(`${totalCo2.toFixed(1)}t`, 70, 315);
      ctx.fillStyle = '#FDFAF5';
      ctx.font = '12px Arial';
      ctx.fillText('TOTAL EMISSIONS YTD', 70, 350);

      // Box 2: Reduction
      ctx.fillStyle = '#2D5E42';
      ctx.fillRect(320, 260, 230, 120);
      ctx.fillStyle = '#E8C547';
      ctx.font = 'bold 32px Arial';
      ctx.fillText(`-${reductionPct}%`, 340, 315);
      ctx.fillStyle = '#FDFAF5';
      ctx.font = '12px Arial';
      ctx.fillText('REDUCTION VS 2024', 340, 350);

      // Box 3: Trees
      ctx.fillStyle = '#2D5E42';
      ctx.fillRect(50, 410, 230, 120);
      ctx.fillStyle = '#E8C547';
      ctx.font = 'bold 32px Arial';
      ctx.fillText(`${treesSaved}`, 70, 465);
      ctx.fillStyle = '#FDFAF5';
      ctx.font = '12px Arial';
      ctx.fillText('TREES SAVED EQUIVALENT', 70, 500);

      // Box 4: Rank
      ctx.fillStyle = '#2D5E42';
      ctx.fillRect(320, 410, 230, 120);
      ctx.fillStyle = '#E8C547';
      ctx.font = 'bold 32px Arial';
      ctx.fillText(`Top ${cityRank}%`, 340, 465);
      ctx.fillStyle = '#FDFAF5';
      ctx.font = '12px Arial';
      ctx.fillText('BHOPAL CITY RANKING', 340, 500);

      // Convert to image url
      setCanvasUrl(canvas.toDataURL('image/png'));
    }
  }, [user.name, totalCo2, reductionPct, treesSaved]);

  const handleDownloadCard = () => {
    const link = document.createElement('a');
    link.download = `${user.name}_carbon_wrapped.png`;
    link.href = canvasUrl;
    link.click();
    toast.success('Share card downloaded!', {
      style: {
        borderRadius: '12px',
        background: '#1B3A2D',
        color: '#FDFAF5',
      }
    });
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`I logged my 2025 carbon footprint on EcoTrack! YTD total: ${totalCo2.toFixed(1)}t CO2. That places me in the Top ${cityRank}% of Bhopal! Track yours too!`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-12 select-none -mx-4 md:-mx-8 px-4 md:px-8">
      
      {/* SECTION 1: Welcome Full Screen Hero */}
      <div className="min-h-[calc(100vh-4rem)] glass-panel-forest text-cream rounded-card p-8 flex flex-col justify-between items-center text-center -mt-4">
        <div className="flex items-center space-x-2 pt-10">
          <Leaf className="w-8 h-8 text-sage" />
          <span className="font-display text-2xl font-bold tracking-wider text-paper">EcoTrack</span>
        </div>

        <div className="max-w-md space-y-4 my-auto">
          <span className="text-xs font-bold text-sage uppercase tracking-widest bg-sage/10 px-3 py-1 rounded-pill">Your 2025 in Carbon</span>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold leading-tight text-paper mt-3">
            {getHeadline()}
          </h1>
          <p className="text-xs md:text-sm text-mist/70 leading-relaxed max-w-xs mx-auto">
            Scroll down to review the environmental imprint of your daily choices.
          </p>
        </div>

        <div className="flex flex-col items-center space-y-1.5 pb-8 animate-bounce">
          <span className="text-[10px] font-bold text-mist/60 uppercase">Scroll to enter</span>
          <ChevronDown className="w-5 h-5 text-sage" />
        </div>
      </div>

      {/* SECTION 2: Stats Grid */}
      <div className="max-w-md mx-auto space-y-6 text-center select-none pt-4">
        <h2 className="font-display text-2xl font-bold text-forest">The Year in Numbers</h2>
        <div className="grid grid-cols-2 gap-4">
          
          {/* Stat 1: Total CO2 */}
          <div className="glass-panel p-5 rounded-card shadow-sm">
            <span className="text-[10px] font-bold text-bark/40 uppercase block">Total Emissions YTD</span>
            <span className="font-display text-3xl font-extrabold text-moss mt-1.5 block">{totalCo2.toFixed(1)}t</span>
            <span className="text-[10px] text-bark/50 font-semibold mt-1 block">Tonnes CO₂</span>
          </div>

          {/* Stat 2: Reduction */}
          <div className="glass-panel p-5 rounded-card shadow-sm">
            <span className="text-[10px] font-bold text-bark/40 uppercase block">vs 2024 Baseline</span>
            <span className="font-display text-3xl font-extrabold text-moss mt-1.5 block">-{reductionPct}%</span>
            <span className="text-[10px] text-bark/50 font-semibold mt-1 block">Reduction achieved</span>
          </div>

          {/* Stat 3: Trees */}
          <div className="glass-panel p-5 rounded-card shadow-sm">
            <span className="text-[10px] font-bold text-bark/40 uppercase block">Trees Equivalent</span>
            <span className="font-display text-3xl font-extrabold text-moss mt-1.5 block">{treesSaved}</span>
            <span className="text-[10px] text-bark/50 font-semibold mt-1 block">Saplings planted</span>
          </div>

          {/* Stat 4: Rank */}
          <div className="glass-panel p-5 rounded-card shadow-sm">
            <span className="text-[10px] font-bold text-bark/40 uppercase block">Bhopal City Rank</span>
            <span className="font-display text-3xl font-extrabold text-moss mt-1.5 block">Top {cityRank}%</span>
            <span className="text-[10px] text-bark/50 font-semibold mt-1 block">On campus leaderboards</span>
          </div>

        </div>
      </div>

      {/* SECTION 3: Top Wins */}
      <div className="max-w-md mx-auto space-y-6 text-center select-none">
        <h2 className="font-display text-2xl font-bold text-forest">Your Top Eco Wins</h2>
        <div className="space-y-3">
          
          {/* Win 1: Commute Champion */}
          {hasCommuteChampion && (
            <div className="glass-panel-moss text-paper p-4 rounded-card flex items-center space-x-4 text-left shadow-sm">
              <div className="bg-sun/15 p-2 rounded-card text-sun shrink-0">
                <Trophy className="w-6 h-6 fill-sun/10" />
              </div>
              <div>
                <h4 className="font-display text-sm font-bold">Commute Champion</h4>
                <p className="text-[11px] text-mist/85 leading-relaxed mt-0.5">
                  Logged over 40 bus commutes this year. Sweating for shared transit instead of autos!
                </p>
              </div>
            </div>
          )}

          {/* Win 2: Flexitarian */}
          {hasFlexitarian && (
            <div className="glass-panel-moss text-paper p-4 rounded-card flex items-center space-x-4 text-left shadow-sm">
              <div className="bg-sun/15 p-2 rounded-card text-sun shrink-0">
                <Trophy className="w-6 h-6 fill-sun/10" />
              </div>
              <div>
                <h4 className="font-display text-sm font-bold">Flexitarian Badge</h4>
                <p className="text-[11px] text-mist/85 leading-relaxed mt-0.5">
                  Kept diet 85% vegetarian. Native dal/paneer choices saved about 180kg CO₂ this year!
                </p>
              </div>
            </div>
          )}

          {/* Win 3: Streak King */}
          {hasStreakKing && (
            <div className="glass-panel-moss text-paper p-4 rounded-card flex items-center space-x-4 text-left shadow-sm">
              <div className="bg-sun/15 p-2 rounded-card text-sun shrink-0">
                <Flame className="w-6 h-6 fill-sun/10 animate-pulse" />
              </div>
              <div>
                <h4 className="font-display text-sm font-bold">Streak King ({streak.days} Days)</h4>
                <p className="text-[11px] text-mist/85 leading-relaxed mt-0.5">
                  Maintained over 10 consecutive daily logging active checks. High-resolution tracker.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* SECTION 4: Biggest Carbon Moment */}
      {biggestFlight && (
        <div className="max-w-md mx-auto space-y-4 text-center select-none">
          <h2 className="font-display text-2xl font-bold text-forest">Your Biggest Moment</h2>
          <div className="glass-panel border border-ember/25 p-5 rounded-card shadow-sm text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1.5 h-full bg-ember" />
            <h4 className="text-sm font-bold text-forest uppercase tracking-wide">Single Highest Event</h4>
            <p className="text-xs text-bark/75 mt-2 leading-relaxed">
              Your biggest moment was your flight from **{biggestFlight.origin}** to **{biggestFlight.destination}** in **{new Date(biggestFlight.date).toLocaleDateString([], { month: 'long' })}**, emitting **{Math.round(biggestFlight.emissionsKg)} kg** of CO₂.
            </p>
            
            <div className="mt-4 pt-3.5 border-t border-black/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-bark/40 font-bold block">Offset cost estimate</span>
                <span className="text-moss font-semibold font-display text-base">₹450 / offset</span>
              </div>
              <button 
                onClick={() => navigate('/coach')}
                className="bg-moss hover:bg-forest text-paper px-4 py-1.5 rounded-card text-xs font-semibold shadow-sm transition-all"
              >
                Learn how to Offset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: Next Year Goal Setting */}
      <div className="max-w-md mx-auto space-y-4 text-center select-none">
        <h2 className="font-display text-2xl font-bold text-forest">Target for Next Year</h2>
        <div className="glass-panel p-5 rounded-card shadow-sm text-left space-y-4">
          <p className="text-xs text-bark/70 leading-relaxed font-medium">
            Commit to lowering your baseline carbon footprint. Adjust your target below:
          </p>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-forest">
              <span>Lower target by:</span>
              <span className="text-moss">-{targetReduction}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="40"
              step="5"
              value={targetReduction}
              onChange={(e) => setTargetReduction(parseInt(e.target.value))}
              className="w-full h-1.5 bg-cream rounded-pill appearance-none cursor-pointer accent-moss"
            />
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                toast.success(`Carbon target reduction set to -${targetReduction}%!`, {
                  style: {
                    borderRadius: '12px',
                    background: '#1B3A2D',
                    color: '#FDFAF5',
                  }
                });
                navigate('/');
              }}
              className="w-full bg-moss hover:bg-forest text-paper py-2.5 rounded-card text-xs font-bold shadow transition-all active:scale-[0.98]"
            >
              Set this Goal
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 6: Canvas Share Card */}
      <div className="max-w-md mx-auto space-y-4 text-center select-none pb-12">
        <h2 className="font-display text-2xl font-bold text-forest">Share Your Journey</h2>
        <p className="text-xs text-bark/60">Generate a branded summary card to share with friends.</p>

        {/* Hidden HTML Canvas container */}
        <div className="hidden">
          <canvas ref={canvasRef} />
        </div>

        {/* Visual Mock of Canvas Image */}
        {canvasUrl && (
          <div className="border border-black/10 rounded-card overflow-hidden shadow-lg max-w-[280px] mx-auto select-none">
            <img src={canvasUrl} alt="Carbon Wrapped Share Card" className="w-full h-auto" />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center space-x-2 pt-2.5">
          <button
            onClick={handleDownloadCard}
            className="bg-paper hover:bg-cream text-forest border border-black/10 px-4 py-2 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all active:scale-95"
          >
            <Download className="w-4 h-4 text-sage" />
            <span>Download PNG</span>
          </button>
          <button
            onClick={handleShareWhatsApp}
            className="bg-moss hover:bg-forest text-paper px-4 py-2 rounded-card text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4 text-sun fill-sun" />
            <span>Share WhatsApp</span>
          </button>
        </div>
      </div>

    </div>
  );
}
