import { Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SuggestionChips({ 
  chips = [], 
  onSelectChip 
}) {
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 py-3 select-none">
      {chips.map((chipText, index) => (
        <motion.button
          key={index}
          whileHover={{ y: -1 }}
          onClick={() => onSelectChip(chipText)}
          className="bg-paper hover:bg-cream border border-black/5 rounded-pill px-3.5 py-1.5 text-xs font-semibold text-forest flex items-center space-x-1.5 shadow-sm active:scale-95 transition-all text-left"
        >
          <Sparkles className="w-3 h-3 text-sage shrink-0" />
          <span>{chipText}</span>
        </motion.button>
      ))}
    </div>
  );
}
