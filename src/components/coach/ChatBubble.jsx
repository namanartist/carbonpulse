import { User, Sparkles } from 'lucide-react';

export default function ChatBubble({ message, isTyping = false }) {
  if (isTyping) {
    return (
      <div className="flex items-start space-x-3 mb-4 select-none">
        <div className="w-8 h-8 rounded-card bg-sage text-forest flex items-center justify-center flex-shrink-0 shadow-sm">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="glass-panel rounded-2xl rounded-bl-[4px] p-4 shadow-sm max-w-[80%] flex items-center space-x-1">
          <span className="w-2 h-2 bg-moss/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-moss/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-moss/80 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    );
  }

  const { role, content, timestamp } = message;
  const isBot = role === 'assistant' || role === 'system';
  
  const formattedTime = timestamp 
    ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`flex items-start space-x-3 mb-4 ${!isBot ? 'flex-row-reverse space-x-reverse' : ''} select-text`}>
      {/* Avatar Icon */}
      <div className={`
        w-8 h-8 rounded-card flex items-center justify-center flex-shrink-0 shadow-sm select-none
        ${isBot ? 'bg-sage text-forest' : 'bg-moss text-paper'}
      `}>
        {isBot ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>

      {/* Bubble Box */}
      <div className="max-w-[75%] flex flex-col">
        <div className={`
          p-3.5 rounded-2xl shadow-sm text-sm whitespace-pre-line leading-relaxed
          ${isBot 
            ? 'glass-panel text-forest rounded-bl-[4px]' 
            : 'bg-moss text-paper rounded-br-[4px]'}
        `}>
          {content}
        </div>
        
        {/* Timestamp */}
        <span className={`
          text-[9px] font-semibold text-bark/40 mt-1 select-none
          ${!isBot ? 'text-right' : ''}
        `}>
          {formattedTime}
        </span>
      </div>
    </div>
  );
}
