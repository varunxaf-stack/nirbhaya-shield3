const { OpenAI } = require('openai');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-default-key'
});

// Chat history for context
let chatHistory = [];

// Chat Message Handler
exports.sendMessage = async (req, res) => {
  try {
    const { message, userId } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }

    // Add user message to history
    chatHistory.push({
      role: 'user',
      content: message
    });

    // Prepare system prompt for Nirbhaya AI
    const systemPrompt = `You are Nirbhaya Shield AI, a compassionate and helpful AI assistant designed to support women's safety and wellbeing. 
Your name is Nirbhaya AI. You are empathetic, supportive, and always prioritize user safety. 
You provide helpful advice, emotional support, and safety tips. 
Keep responses concise (1-2 sentences for chat). 
Always be respectful and non-judgmental.
If someone is in danger, encourage them to contact emergency services immediately.`;

    try {
      // Call OpenAI API
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          ...chatHistory
        ],
        temperature: 0.7,
        max_tokens: 150
      });

      const aiMessage = response.choices[0].message.content;

      // Add AI response to history
      chatHistory.push({
        role: 'assistant',
        content: aiMessage
      });

      // Limit history to last 10 messages to save tokens
      if (chatHistory.length > 20) {
        chatHistory = chatHistory.slice(-20);
      }

      res.json({
        success: true,
        message: aiMessage,
        timestamp: new Date()
      });

    } catch (openaiError) {
      console.error('OpenAI API Error:', openaiError.message);
      
      // Fallback response if API fails
      const fallbackResponses = [
        "Hey! I'm here to help. What do you need?",
        "That's great! How can I assist you further?",
        "I understand. Tell me more about what you're experiencing.",
        "Thank you for sharing. Safety is my priority. What can I do to help?",
        "I'm listening. How can Nirbhaya Shield help you stay safe?"
      ];

      const randomResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];

      res.json({
        success: true,
        message: randomResponse,
        timestamp: new Date()
      });
    }

  } catch (error) {
    console.error('Chat Error:', error);
    res.status(500).json({ 
      error: 'Failed to send message',
      message: 'Please try again'
    });
  }
};

// Clear Chat History
exports.clearHistory = async (req, res) => {
  try {
    chatHistory = [];
    res.json({ 
      success: true, 
      message: 'Chat history cleared' 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear history' });
  }
};

// Get Chat Suggestions
exports.getSuggestions = async (req, res) => {
  try {
    const suggestions = [
      "How can I stay safe?",
      "What should I do in an emergency?",
      "Tell me about safety tips",
      "How does Nirbhaya Shield work?",
      "Can you help me with emergency contacts?",
      "What are warning signs of danger?"
    ];

    res.json({ 
      success: true, 
      suggestions 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get suggestions' });
  }
};

// Voice Chat Handler
exports.voiceChat = async (req, res) => {
  try {
    const { transcript, userId } = req.body;

    if (!transcript || transcript.trim() === '') {
      return res.status(400).json({ error: 'No speech detected' });
    }

    // Add user message to history
    chatHistory.push({
      role: 'user',
      content: transcript
    });

    const systemPrompt = `You are Nirbhaya Shield AI, a compassionate assistant for women's safety.
Keep responses very brief (1 sentence max) for voice responses.
Be warm and supportive.`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          ...chatHistory
        ],
        temperature: 0.7,
        max_tokens: 100
      });

      const aiMessage = response.choices[0].message.content;

      chatHistory.push({
        role: 'assistant',
        content: aiMessage
      });

      if (chatHistory.length > 20) {
        chatHistory = chatHistory.slice(-20);
      }

      res.json({
        success: true,
        message: aiMessage,
        transcript,
        timestamp: new Date()
      });

    } catch (openaiError) {
      console.error('OpenAI Error:', openaiError.message);
      
      const voiceFallback = "I'm here to help. Please continue.";
      res.json({
        success: true,
        message: voiceFallback,
        transcript,
        timestamp: new Date()
      });
    }

  } catch (error) {
    console.error('Voice Chat Error:', error);
    res.status(500).json({ 
      error: 'Voice chat failed',
      message: 'Please try again'
    });
  }
};
