import { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { useFootprintCalc } from '../../hooks/useFootprintCalc';

export default function TrendChart() {
  const { monthlyTotals } = useFootprintCalc();
  const [activeMonthIndex, setActiveMonthIndex] = useState(null);

  // Set colors based on month index:
  // Jan-Mar (0-2): mist (#C8DDD0)
  // Apr-May (3-4): sage (#7FA98A)
  // Jun (5): moss (#2D5E42)
  const getBarColor = (index) => {
    if (index <= 2) return '#C8DDD0'; // Past
    if (index <= 4) return '#7FA98A'; // Recent
    return '#2D5E42'; // Current
  };

  // Convert tonnes back to kg for readability in the chart's tooltips
  const data = monthlyTotals.map((item, idx) => ({
    name: item.monthName,
    Total: item.Total,
    Travel: item.TravelKg,
    Home: item.HomeKg,
    Food: item.FoodKg,
    Stuff: item.StuffKg,
    color: getBarColor(idx)
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const current = payload[0].payload;
      return (
        <div className="glass-panel p-3.5 rounded-card shadow-lg select-none text-xs font-sans text-forest">
          <p className="font-display text-sm font-bold text-forest border-b border-black/5 pb-1 mb-2">
            {current.name} Total: <span className="text-moss font-semibold">{current.Total.toFixed(2)}t CO₂</span>
          </p>
          <div className="space-y-1 font-medium text-bark/80">
            <p className="flex justify-between space-x-6">
              <span>✈️ Travel:</span>
              <strong className="text-sky">{current.Travel} kg</strong>
            </p>
            <p className="flex justify-between space-x-6">
              <span>🏠 Home:</span>
              <strong className="text-sage">{current.Home} kg</strong>
            </p>
            <p className="flex justify-between space-x-6">
              <span>🥗 Food:</span>
              <strong className="text-bark">{current.Food} kg</strong>
            </p>
            <p className="flex justify-between space-x-6">
              <span>🛍️ Stuff:</span>
              <strong className="text-sun">{current.Stuff} kg</strong>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-panel rounded-card p-5 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-display text-lg font-bold text-forest">6-Month Trend</h3>
          <p className="text-xs text-bark/60">Monthly carbon footprint emissions in Tonnes</p>
        </div>
        <div className="flex items-center space-x-3 text-[10px] font-semibold tracking-wider uppercase">
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 bg-mist rounded-chip" />
            <span className="text-bark/60">Past</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 bg-sage rounded-chip" />
            <span className="text-bark/60">Recent</span>
          </div>
          <div className="flex items-center space-x-1">
            <span className="w-2.5 h-2.5 bg-moss rounded-chip" />
            <span className="text-bark/60">Current</span>
          </div>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={data}
            margin={{ top: 5, right: 5, left: -25, bottom: 5 }}
            onMouseMove={(state) => {
              if (state.activeTooltipIndex !== undefined) {
                setActiveMonthIndex(state.activeTooltipIndex);
              }
            }}
            onMouseLeave={() => setActiveMonthIndex(null)}
          >
            <XAxis 
              dataKey="name" 
              tick={{ fill: '#5C3D2E', fontSize: 11, fontFamily: 'DM Sans', fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              tick={{ fill: '#5C3D2E', fontSize: 10, fontFamily: 'DM Sans' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ fill: 'rgba(45,94,66,0.04)', radius: 8 }}
            />
            <Bar 
              dataKey="Total" 
              radius={[6, 6, 0, 0]}
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color} 
                  opacity={activeMonthIndex === null || activeMonthIndex === index ? 1 : 0.6}
                  style={{ transition: 'opacity 0.2s ease, fill 0.2s ease' }}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
