import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'No records found',
  description = 'There are no active records in this view.',
  icon: Icon = Inbox,
  actionText = '',
  onAction = null
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-black/5 rounded-card bg-paper/50">
      <div className="bg-cream p-4 rounded-chip text-sage mb-4 shadow-sm">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="font-display text-lg font-bold text-forest mb-1">{title}</h3>
      <p className="text-sm text-bark/60 max-w-sm mb-6">{description}</p>
      
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="bg-moss hover:bg-forest text-paper px-4 py-2 rounded-card text-xs font-semibold shadow transition-all hover:scale-[1.02] active:scale-95"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
