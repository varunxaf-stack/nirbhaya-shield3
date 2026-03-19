const OpenAI = require('openai');

// Initialize OpenAI client
let aiClient = null;
if (process.env.OPENAI_API_KEY) {
  aiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
}

// AI Assistant Chat - responds to user messages
exports.chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    const userId = req.user.userId;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message cannot be empty' });
    }

    // If OpenAI key not configured, use mock response
    if (!aiClient) {
      const mockResponses = [
        'I am Nirbhaya Shield AI Assistant. How can I help you stay safe?',
        'Stay alert and trust your instincts. What would you like to know?',
        'Your safety is my priority. Tell me what you need.',
        'I\'m here to help. What\'s on your mind?',
        'Remember, you\'re not alone. How can I assist you?'
      ];
      
      const response = mockResponses[Math.floor(Math.random() * mockResponses.length)];
      return res.json({
        success: true,
        response,
        isAI: false,
        message: '(Mock - Configure OPENAI_API_KEY in .env for real AI)'
      });
    }

    // Build conversation for context
    const messages = [
      {
        role: 'system',
        content: 'You are Nirbhaya Shield, a compassionate AI assistant focused on women\'s safety. You provide support, safety tips, emergency guidance, and general assistance. Keep responses concise (2-3 sentences max) and empathetic. If someone mentions danger or emergency, encourage them to call 112 or trigger SOS.'
      },
      ...conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ];

    // Call OpenAI API
    const completion = await aiClient.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 150,
      temperature: 0.7
    });

    const aiResponse = completion.choices[0].message.content;

    res.json({
      success: true,
      response: aiResponse,
      isAI: true
    });

  } catch (err) {
    console.error('AI Chat Error:', err);
    res.status(500).json({
      success: false,
      message: 'Error processing AI response: ' + err.message,
      response: 'I apologize for the difficulty. Please try again or contact support.'
    });
  }
};

// Text-to-Speech (frontend uses Web Speech API, this prepares audio)
exports.textToSpeech = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, message: 'Text cannot be empty' });
    }

    // For now, we use the Web Speech API on the frontend
    // This endpoint can be extended for server-side TTS later
    res.json({
      success: true,
      text,
      message: 'Use Web Speech API on frontend for TTS'
    });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Error: ' + err.message });
  }
};

// Speech-to-Text transcription (handles audio from Web Speech API)
exports.speechToText = async (req, res) => {
  try {
    const { transcript } = req.body;

    if (!transcript || transcript.trim() === '') {
      return res.status(400).json({ success: false, message: 'Transcript cannot be empty' });
    }

    res.json({
      success: true,
      transcript,
      message: 'Transcript received'
    });

  } catch (err) {
    res.status(500).json({ success: false, message: 'Error: ' + err.message });
  }
};
