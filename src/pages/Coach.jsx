import { useState, useRef, useEffect } from 'react';
import { useUserStore } from '../store/userStore';
import { useActionsStore } from '../store/actionsStore';
import { useFootprintCalc } from '../hooks/useFootprintCalc';
import { askCoach } from '../services/claude';
import ChatBubble from '../components/coach/ChatBubble';
import SuggestionChips from '../components/coach/SuggestionChips';
import CoachInput from '../components/coach/CoachInput';
import { Sparkles, MessageSquare, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const DEFAULT_CHIPS = [
  'How to offset my flight?',
  'Analyze my worst month',
  'Set a reduction goal',
  'Compare to friends'
];

const CHIP_TRANSITIONS = {
  'How to offset my flight?': ['Shatabdi train options', 'Planting native trees', 'Menu guidelines'],
  'Analyze my worst month': ['Why is Feb so high?', 'Show me May details', 'Compare to friends'],
  'Set a reduction goal': ['Save ₹500 commute', 'Unplug standby outlets', 'Weekend veggie swaps'],
  'Compare to friends': ['MANIT average', 'Bhopal city ranks', 'Join Manit Green Week']
};

export default function Coach() {
  const user = useUserStore((state) => state.user);
  const apiKeys = useUserStore((state) => state.apiKeys);
  const actions = useActionsStore((state) => state.actions);
  const streak = useActionsStore((state) => state.streak);
  const footprint = useFootprintCalc();

  // Preserved chat state
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Namaste ${user.name}! I am DTE Mitra, your friendly carbon footprint coach. 

I see your yearly footprint is tracking at about ${footprint.grandTotalTonnes} tonnes CO₂ YTD, with ${footprint.topCategory.name} being your biggest driver. How can we make some small, high-impact swaps today?`,
      timestamp: new Date().toISOString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestionChips, setSuggestionChips] = useState(DEFAULT_CHIPS);
  const [textToSpeechActive, setTextToSpeechActive] = useState(false);

  const chatEndRef = useRef(null);

  // Auto scroll
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Read message aloud if toggled
  const speakMessage = (text) => {
    if (!textToSpeechActive || !window.speechSynthesis) return;
    
    // Cancel active speech
    window.speechSynthesis.cancel();
    
    // Clean markdown characters for smoother playback
    const cleanText = text.replace(/[*#•]/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'en-IN'; // Indian accent if available
    utterance.rate = 1.0;
    
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (content) => {
    const userMsg = {
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    // Context summary of Naman's stats for DTE Mitra
    const userContext = {
      user: {
        name: user.name,
        city: user.city,
        institution: user.institution,
      },
      totals: {
        ytdTotalTonnes: footprint.grandTotalTonnes,
        travelTonnes: footprint.totalTravelTonnes,
        homeTonnes: footprint.totalHomeTonnes,
        foodTonnes: footprint.totalFoodTonnes,
        stuffTonnes: footprint.totalStuffTonnes
      },
      topCategory: footprint.topCategory.name,
      actionCount: actions.filter(a => a.completed).length,
      streakDays: streak.days
    };

    try {
      // Send chat log to Claude
      const nextMessages = [...messages, userMsg];
      const botResponse = await askCoach(nextMessages, apiKeys, userContext);

      const botMsg = {
        role: 'assistant',
        content: botResponse.content,
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, botMsg]);
      
      // Update recommendation chips dynamically
      const matchingTransition = Object.keys(CHIP_TRANSITIONS).find(k => 
        content.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(content.toLowerCase())
      );
      setSuggestionChips(matchingTransition ? CHIP_TRANSITIONS[matchingTransition] : DEFAULT_CHIPS);
      
      // Play voice if enabled
      speakMessage(botResponse.content);

    } catch (err) {
      toast.error('Coach communication error.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoicePlayback = () => {
    if (!window.speechSynthesis) {
      toast.error('Text-to-speech is not supported in this browser.');
      return;
    }

    const nextState = !textToSpeechActive;
    setTextToSpeechActive(nextState);
    
    if (nextState) {
      toast.success('Voice read-out enabled!', { icon: '🔊' });
      // Speak last message
      const lastBotMsg = [...messages].reverse().find(m => m.role === 'assistant');
      if (lastBotMsg) speakMessage(lastBotMsg.content);
    } else {
      window.speechSynthesis.cancel();
      toast('Voice read-out disabled.', { icon: '🔇' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-col h-[calc(100vh-10rem)] glass-panel rounded-card shadow-sm overflow-hidden select-none"
    >
      
      {/* 1. Bark gradient header */}
      <div className="glass-panel-bark text-paper px-5 py-4 flex items-center justify-between shadow select-none">
        <div className="flex items-center space-x-3">
          <div className="bg-sun/10 text-sun p-2.5 rounded-card border border-sun/20">
            <Sparkles className="w-5 h-5 fill-sun/20" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-paper leading-none">DTE Mitra</h1>
            <p className="text-[10px] text-mist/60 font-semibold uppercase tracking-wider mt-1">Your Personal Carbon Coach</p>
          </div>
        </div>

        {/* Text to Speech toggle */}
        <button
          onClick={toggleVoicePlayback}
          className={`p-2.5 rounded-chip border active:scale-95 transition-all ${textToSpeechActive ? 'bg-sun text-bark border-sun/25' : 'bg-paper/10 text-paper border-paper/10'}`}
          title="Toggle Bot Voice Read-out"
        >
          {textToSpeechActive ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* 2. Scrollable chat body */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-cream/20 space-y-4">
        {messages.map((msg, index) => (
          <ChatBubble key={index} message={msg} />
        ))}
        {isLoading && <ChatBubble isTyping={true} />}
        
        {/* Chips suggestions */}
        {!isLoading && (
          <SuggestionChips 
            chips={suggestionChips} 
            onSelectChip={handleSendMessage} 
          />
        )}
        <div ref={chatEndRef} />
      </div>

      {/* 3. Send message footer */}
      <CoachInput onSendMessage={handleSendMessage} disabled={isLoading} />

    </motion.div>
  );
}
