import { motion } from 'framer-motion';

export default function ProgressBar({ 
  value = 0, 
  max = 100, 
  color = 'bg-moss',
  height = 'h-2',
  animate = true
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`w-full bg-black/5 rounded-pill overflow-hidden ${height}`}>
      {animate ? (
        <motion.div
          className={`h-full rounded-pill ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      ) : (
        <div 
          className={`h-full rounded-pill ${color}`} 
          style={{ width: `${percentage}%` }} 
        />
      )}
    </div>
  );
}
