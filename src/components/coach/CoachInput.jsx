import { useState, useEffect } from 'react';
import { Send, Mic, MicOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CoachInput({ 
  onSendMessage, 
  disabled = false 
}) {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  // Initialize Web Speech API
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-IN'; // Indian English context

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setText((prev) => (prev ? prev + ' ' + transcript : transcript));
        toast.success('Speech recognized!', { id: 'speech-toast' });
      };

      rec.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          toast.error('Microphone access denied.', { id: 'speech-toast' });
        } else {
          toast.error('Voice input failed. Try typing.', { id: 'speech-toast' });
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      setRecognition(rec);
    }
  }, []);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!text.trim() || disabled) return;
    onSendMessage(text.trim());
    setText('');
  };

  const toggleVoiceInput = () => {
    if (!recognition) {
      toast.error('Speech recognition not supported in this browser. Try Chrome/Safari.', { id: 'speech-toast' });
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
      toast('Listening...', { icon: '🎙️', id: 'speech-toast' });
    }
  };

  return (
    <div className="border-t border-black/5 p-4 bg-paper/60 backdrop-blur-md select-none">
      <form onSubmit={handleSend} className="flex items-center space-x-2.5 max-w-3xl mx-auto">
        
        {/* Input Text Box */}
        <div className="relative flex-1">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={disabled}
            placeholder={isListening ? "Listening, speak now..." : "Ask DTE Mitra about your carbon spikes..."}
            className={`
              w-full bg-cream border border-black/5 rounded-pill px-5 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-moss font-sans transition-all
              ${isListening ? 'animate-pulse border-moss text-moss placeholder-moss/60' : 'text-forest placeholder-bark/50'}
            `}
          />
          
          {/* Typing/Wave indicator during voice recording */}
          {isListening && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-0.5">
              <span className="w-1 h-3 bg-moss rounded-chip animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1 h-4 bg-moss rounded-chip animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1 h-2 bg-moss rounded-chip animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          )}
        </div>

        {/* Voice Mic Toggle */}
        <button
          type="button"
          onClick={toggleVoiceInput}
          disabled={disabled}
          className={`
            p-3.5 rounded-chip border border-black/5 shadow-sm active:scale-95 transition-all
            ${isListening 
              ? 'bg-ember text-paper hover:bg-ember/90 border-ember/20' 
              : 'bg-cream text-bark hover:bg-cream/80 hover:text-moss'}
          `}
          title="Toggle Voice Input"
        >
          {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
        </button>

        {/* Send Action Button */}
        <button
          type="submit"
          disabled={!text.trim() || disabled}
          className={`
            p-3.5 rounded-chip text-paper shadow transition-all active:scale-95
            ${(!text.trim() || disabled) 
              ? 'bg-moss/40 cursor-not-allowed' 
              : 'bg-moss hover:bg-forest hover:scale-102'}
          `}
        >
          <Send className="w-4.5 h-4.5" />
        </button>

      </form>

      {/* Powered by Label */}
      <div className="text-center mt-2.5 text-[9px] font-bold text-bark/40 uppercase tracking-wider">
        DTE Mitra Coach · Powered by Claude 3.5 Sonnet
      </div>
    </div>
  );
}
