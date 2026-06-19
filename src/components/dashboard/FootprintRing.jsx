import RingChart from '../shared/RingChart';
import { useFootprintCalc } from '../../hooks/useFootprintCalc';

export default function FootprintRing() {
  const { grandTotalTonnes } = useFootprintCalc();
  
  // Annualized rate for comparison (since we have 6 months of data, annualized = YTD * 2)
  const annualized = parseFloat((grandTotalTonnes * 2).toFixed(1));
  const budgetMax = 8.0; // standard maximum comparison scope

  return (
    <div className="bg-forest text-cream rounded-card p-6 md:p-8 flex flex-col md:flex-row items-center md:space-x-8 shadow-default-shadow select-none">
      
      {/* Donut Circle Visual */}
      <div className="flex-shrink-0 mb-6 md:mb-0">
        <RingChart
          value={grandTotalTonnes}
          max={4.0} // first half-year target is 4.0t
          size={160}
          strokeWidth={14}
          color="#7FA98A" // sage
          bgColor="rgba(253,250,245,0.1)" // cream low opacity
          centerLabel={`${grandTotalTonnes.toFixed(1)}t`}
          centerSub="CO₂ YTD"
        />
      </div>

      {/* Comparisons Panel */}
      <div className="flex-1 w-full space-y-4">
        <div>
          <h3 className="text-mist text-xs font-semibold tracking-wider uppercase">How you compare</h3>
          <p className="text-paper text-sm mt-0.5 font-sans">Your annualized footprint is estimated at <strong className="text-sun font-display text-base font-bold">{annualized}t</strong> per year.</p>
        </div>

        <div className="space-y-3 pt-1">
          {/* User Row */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-paper">
              <span>You (Annualized)</span>
              <span className="text-sage">{annualized}t CO₂ / yr</span>
            </div>
            <div className="h-2 w-full bg-cream/10 rounded-pill overflow-hidden">
              <div 
                className="h-full bg-sage rounded-pill" 
                style={{ width: `${Math.min(100, (annualized / budgetMax) * 100)}%` }} 
              />
            </div>
          </div>

          {/* India Average Row */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-mist/80">
              <span>India Avg (Per Capita)</span>
              <span>1.9t CO₂ / yr</span>
            </div>
            <div className="h-2 w-full bg-cream/10 rounded-pill overflow-hidden">
              <div 
                className="h-full bg-mist/60 rounded-pill" 
                style={{ width: `${(1.9 / budgetMax) * 100}%` }} 
              />
            </div>
          </div>

          {/* Global Average Row */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-mist/80">
              <span>Global Avg (Per Capita)</span>
              <span>6.5t CO₂ / yr</span>
            </div>
            <div className="h-2 w-full bg-cream/10 rounded-pill overflow-hidden">
              <div 
                className="h-full bg-ember/60 rounded-pill" 
                style={{ width: `${(6.5 / budgetMax) * 100}%` }} 
              />
            </div>
          </div>
        </div>

        <p className="text-[10px] text-mist/60 italic pt-1">
          *India per capita averages aligned with IPCC 2024 directives. Target threshold limit is set to 4.8t.
        </p>
      </div>

    </div>
  );
}
