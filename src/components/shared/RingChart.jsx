import { motion } from 'framer-motion';

export default function RingChart({ 
  value = 0, 
  max = 100, 
  size = 140, 
  strokeWidth = 12, 
  color = '#7FA98A', // default sage
  bgColor = 'rgba(0,0,0,0.05)',
  centerLabel = '',
  centerSub = ''
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background Ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={bgColor}
          strokeWidth={strokeWidth}
        />
        {/* Animated Progress Ring */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        />
      </svg>
      
      {/* Center Text */}
      <div className="absolute text-center flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-bold text-forest leading-none">{centerLabel}</span>
        {centerSub && <span className="text-[10px] text-bark/60 font-medium uppercase mt-0.5 tracking-wider">{centerSub}</span>}
      </div>
    </div>
  );
}
