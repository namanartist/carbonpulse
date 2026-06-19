// services/claude.js

const SYSTEM_PROMPT = `You are DTE Mitra, a carbon footprint coach for Indian users. User data: {footprintSummary}. Rules: Under 120 words unless asked. Use Indian context (trains, local food, INR costs). Never guilt-trip. Be specific with numbers. Encourage small steps.`;

// Intelligent Offline/Fallback AI responses tailored to Naman's footprint, diet, and Jabalpur/MANIT background.
const generateSimulatedResponse = (messages, userContext) => {
  const lastUserMsg = messages[messages.length - 1].content.toLowerCase();
  const { user, totals, topCategory, actionCount, streakDays } = userContext;
  
  // Custom response templates based on query keywords
  if (lastUserMsg.includes('flight') || lastUserMsg.includes('offset') || lastUserMsg.includes('travel')) {
    return `Namaste ${user.name}! Your domestic flights (Bhopal-Delhi in Feb and Bhopal-Mumbai in Apr) emitted about 326 kg of CO₂. That is your biggest travel spike! 
    
To offset this:
1. **Shatabdi/Rajdhani**: For Delhi, take the Bhopal Shatabdi! It emits just 8.4 kg CO₂ vs 153 kg for a flight—and saves you ₹2,000.
2. **Plant native trees**: Support local MP reforestation (like the Satpura area). 15 trees offset a round-trip Delhi flight in a year.
3. **Campus Carpool**: Coordinate trips from Nehru Nagar to MANIT with college friends.`;
  }
  
  if (lastUserMsg.includes('worst month') || lastUserMsg.includes('spikes') || lastUserMsg.includes('trend')) {
    return `Your highest emission month was **February** at **0.7 tonnes CO₂**, followed by **April** at **0.7 tonnes CO₂**. 
    
Both spikes are due to flights (Delhi and Mumbai). Outside of flight months, your baseline is a very neat **0.38 tonnes/month**, thanks to your regular bus commute in Bhopal. If we swap your weekend auto rides for cycling, we can bring your average down to 0.3 tonnes! Let's try!`;
  }

  if (lastUserMsg.includes('goal') || lastUserMsg.includes('reduction') || lastUserMsg.includes('target')) {
    return `You have set a target of **${userContext.goals?.annualTarget || 4.8} tonnes CO₂** annually. Currently, you are tracking at **3.0 tonnes** for this half-year, putting you slightly above budget. 
    
To hit your goal:
• **Unplug standby power**: Save 40 kg CO₂ & ₹80/month.
• **Swap 2 auto rides for bus**: Save 15 kg CO₂ & ₹150/month.
• **1 Veg Day on weekend**: Swapping Sunday chicken for paneer saves 4 kg CO₂ per meal!`;
  }

  if (lastUserMsg.includes('compare') || lastUserMsg.includes('friends') || lastUserMsg.includes('rank') || lastUserMsg.includes('manit')) {
    return `Great question! At MANIT Bhopal, the student average is **1.6 tonnes/year**. You are currently running at **5.9 tonnes/year** (annualized), which is higher due to those two flights. 
    
However, in terms of daily habits, your active streak of **${streakDays} days** puts you in the **Top 8% of Bhopal**! If you offset those flights or switch to trains, you'd quickly rank in the top 3% on campus. keep going!`;
  }

  if (lastUserMsg.includes('diet') || lastUserMsg.includes('food') || lastUserMsg.includes('meat') || lastUserMsg.includes('veg')) {
    return `Eating mostly veg in Jabalpur/Bhopal is a massive win! Your food emissions make up just 18% of your footprint. 
    
If you want to trim it further:
• **Weekend Chicken**: Replacing 2 chicken dinners a month with paneer/dal saves ~8 kg CO₂.
• **Consolidate Deliveries**: Ordering via Zomato/Swiggy twice a week adds packaging waste. Ordering local tiffin or dining out nearby saves ₹300/month in delivery fees!`;
  }

  if (lastUserMsg.includes('electricity') || lastUserMsg.includes('home') || lastUserMsg.includes('ac')) {
    return `Your home emissions represent 24% of your total. In Bhopal's summers, AC usage is the primary driver. 
    
Quick tips:
1. **The 24°C Rule**: Keeping the AC at 24°C instead of 20°C saves ~90 kg CO₂ and ₹250 on your monthly bill.
2. **Unplug chargers**: Chargers draw standby power even when not connected to phones. Unplugging them saves ₹50/month.`;
  }

  // General greeting/help response
  return `Hello ${user.name}! I am DTE Mitra, your personal carbon coach. I can see you have completed ${actionCount} eco-actions and maintained a ${streakDays}-day streak! 

Your top carbon emitter is **${topCategory}** (47% of total), driven by flights. How can I help you today?
• "Tell me how to offset my flights"
• "Analyze my worst month"
• "Tips to reduce food emissions"
• "How does my footprint compare to other MANIT students?"`;
};

export const askCoach = async (messages, apiKeys, userContext) => {
  // If simulation mode is active or no API key is provided, use the local simulated coach
  if (apiKeys?.useSimulationMode || !apiKeys?.claudeApiKey) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          content: generateSimulatedResponse(messages, userContext),
          model: 'claude-3-5-sonnet-simulated'
        });
      }, 1000); // 1s typing simulation delay
    });
  }

  try {
    // If the user has supplied a key, run a proxied call to bypass CORS
    const response = await fetch('/api/claude/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKeys.claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 400,
        system: SYSTEM_PROMPT.replace('{footprintSummary}', JSON.stringify(userContext)),
        messages: messages.map(m => ({ role: m.role, content: m.content }))
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error?.message || 'API Request Failed');
    }

    const data = await response.json();
    return {
      content: data.content[0].text,
      model: data.model
    };
  } catch (error) {
    console.error('Anthropic API error, falling back to simulated coach:', error);
    toast.error('Claude API call failed. Using offline DTE Mitra.');
    return {
      content: generateSimulatedResponse(messages, userContext),
      model: 'claude-3-5-sonnet-simulated-fallback'
    };
  }
};
