# 🛡️ Nirbhaya AI Chat Feature - Complete Guide

## 📋 Overview

The **Nirbhaya AI Chat** feature is now fully integrated into the Nirbhaya Shield women safety system. Users can communicate with the AI in two ways:

1. **Text Chat** - Type messages and receive AI responses
2. **Voice Chat** - Speak to the AI and hear voice responses

---

## 🎯 Features

### Text Chat Features
- ✅ Real-time text messaging with Nirbhaya AI
- ✅ Context-aware responses using OpenAI GPT
- ✅ Chat history with suggestions
- ✅ Auto-speak toggle (AI reads responses aloud)
- ✅ Clear chat history option
- ✅ Quick suggestion buttons
- ✅ Responsive design (desktop, tablet, mobile)

### Voice Chat Features
- ✅ Speech-to-text conversion (Web Speech API)
- ✅ Voice recognition in English (en-IN)
- ✅ AI responds with text-to-speech
- ✅ Automatic voice response playback
- ✅ Listening indicator
- ✅ Error recovery with fallback responses

---

## 🏗️ Architecture

### Frontend Components

#### 1. **Chat Interface** (HTML)
Located in: `views/pages/dashboard.ejs`

```html
<!-- Chat Section -->
<section class="card chat-section">
  <div class="chat-header">
    <h3>💬 Chat with Nirbhaya AI</h3>
  </div>
  
  <!-- Messages Display -->
  <div id="chatMessages" class="chat-messages">
    <!-- Messages appear here -->
  </div>
  
  <!-- Suggestions -->
  <div id="chatSuggestions" class="chat-suggestions">
    <!-- AI suggestions appear here -->
  </div>
  
  <!-- Input Area -->
  <div class="chat-input-area">
    <input id="chatInput" placeholder="Type your message...">
    <button id="sendChatBtn">📤 Send</button>
    <button id="voiceChatBtn">🎤 Voice Chat</button>
  </div>
</section>
```

#### 2. **Chat Logic** (JavaScript)
Located in: `public/js/chat.js`

**Main Class**: `NirbhayaAIChat`

**Methods**:
```javascript
// Text Chat
sendTextMessage()          // Send text to AI
addMessageToChat()         // Display message in UI
loadSuggestions()          // Load quick suggestions

// Voice Chat
toggleVoiceChat()          // Start/stop listening
handleVoiceMessage()       // Process voice input
speakMessage()             // Text-to-speech output
initSpeechRecognition()    // Setup Web Speech API

// Utilities
clearChat()                // Clear all messages
getCurrentUserId()         // Get current user ID
updateVoiceButton()        // Update UI state
initialize()               // Init on page load
```

#### 3. **Styling** (CSS)
Located in: `public/css/main.css`

Key classes:
- `.chat-section` - Main container
- `.chat-messages` - Message display area
- `.chat-message` - Individual messages
- `.user-message` - User messages (red, right-aligned)
- `.ai-message` - AI responses (white, left-aligned)
- `.chat-suggestions` - Quick buttons
- `.chat-input-area` - Input controls

---

### Backend Components

#### 1. **Chat Controller**
Located in: `controllers/chatController.js`

**Functions**:

```javascript
// Send Text Message
sendMessage(req, res)
├─ Input: { message, userId }
├─ Process: Call OpenAI API
├─ Output: AI response
└─ Fallback: Pre-written responses

// Send Voice Message
voiceChat(req, res)
├─ Input: { transcript, userId }
├─ Process: Convert transcript to AI response
├─ Output: AI response text
└─ Auto-plays voice response

// Clear Chat History
clearHistory(req, res)
├─ Clear: chatHistory array
└─ Reset: Conversation context

// Get Suggestions
getSuggestions(req, res)
└─ Returns: Array of quick-action phrases
```

#### 2. **Chat Routes**
Located in: `routes/chat.js`

**Endpoints**:
```
POST   /api/chat/send          → Send text message
POST   /api/chat/voice         → Send voice message
POST   /api/chat/clear         → Clear chat history
GET    /api/chat/suggestions   → Get quick suggestions
```

**Authentication**: All routes require JWT token

#### 3. **OpenAI Integration**

**Setup**:
```javascript
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});
```

**Chat Completion**:
```javascript
const response = await openai.chat.completions.create({
  model: 'gpt-3.5-turbo',
  messages: [
    { role: 'system', content: systemPrompt },
    ...chatHistory
  ],
  temperature: 0.7,
  max_tokens: 150
});
```

**System Prompt**:
```
"You are Nirbhaya Shield AI, a compassionate and helpful AI assistant 
designed to support women's safety and wellbeing. You are empathetic, 
supportive, and always prioritize user safety. Keep responses concise. 
Always be respectful and non-judgmental."
```

---

## 🚀 How to Use

### For Users

#### Text Chat
1. Open the dashboard
2. Scroll to the "Chat with Nirbhaya AI" section
3. Type a message in the input box
4. Press Enter or click the send button
5. Nirbhaya AI responds immediately
6. Enable "Auto Speak" to hear responses

**Example Conversations**:
```
User: Hello
Nirbhaya: Hey! I'm here to help. What do you need?

User: How can I stay safe?
Nirbhaya: Great question! Here are key safety tips:
          - Stay aware of surroundings
          - Keep emergency contacts saved
          - Trust your instincts
              
User: What should I do in an emergency?
Nirbhaya: In an emergency, immediately:
          1. Contact 112 or local police
          2. Use Nirbhaya Shield's SOS button
          3. Share your location with trusted contacts
```

#### Voice Chat
1. Click the 🎤 "Voice Chat" button
2. Speak your message clearly
3. AI recognizes your speech
4. AI responds with voice output
5. Listen to the response
6. Speak again to continue conversation

**Voice Recognition Languages**:
- English (Indian English - en-IN)
- Can be extended to Hindi (hi-IN)

---

## ⚙️ Configuration

### Environment Variables (.env)

```env
# Required for AI Chat
OPENAI_API_KEY=sk-your-api-key-here

# Optional - Advanced config
# (Already pre-configured with defaults)
```

### Get OpenAI API Key

1. Go to https://platform.openai.com
2. Sign up or login
3. Navigate to API Keys
4. Create a new API key
5. Copy and paste in `.env` file:
   ```
   OPENAI_API_KEY=sk-xxxxxxxxxxxxx
   ```

### Settings in Code

**Temperature** (0.7):
- Controls response randomness
- 0 = Deterministic, 1 = Creative

**Max Tokens** (150 text, 100 voice):
- Maximum response length
- 1 token ≈ 4 characters

**Language** (en-IN):
- Speech recognition language
- Can change in `chat.js` line: `this.recognition.lang = 'en-IN'`

---

## 📊 Data Flow

### Text Chat Flow
```
User Input
    ↓
Frontend: sendTextMessage()
    ↓
API: POST /api/chat/send
    ↓
Backend: chatController.sendMessage()
    ↓
OpenAI API: gpt-3.5-turbo
    ↓
Response Processing
    ↓
Frontend: displayMessage()
    ↓
User Sees Response
```

### Voice Chat Flow
```
User Speaks
    ↓
Web Speech API: Speech Recognition
    ↓
Speech-to-Text Transcript
    ↓
Frontend: handleVoiceMessage()
    ↓
API: POST /api/chat/voice
    ↓
Backend: chatController.voiceChat()
    ↓
OpenAI API: gpt-3.5-turbo
    ↓
Response Processing
    ↓
Frontend: speakMessage()
    ↓
Web Speech API: Text-to-Speech
    ↓
User Hears Response
```

---

## 🔌 API Endpoints

### 1. Send Text Message
```
POST /api/chat/send
Content-Type: application/json

Request:
{
  "message": "Hello",
  "userId": "user123"
}

Response:
{
  "success": true,
  "message": "Hey! I'm here to help. What do you need?",
  "timestamp": "2024-02-02T10:30:00Z"
}
```

### 2. Send Voice Message
```
POST /api/chat/voice
Content-Type: application/json

Request:
{
  "transcript": "How can I stay safe?",
  "userId": "user123"
}

Response:
{
  "success": true,
  "message": "Stay aware of surroundings...",
  "transcript": "How can I stay safe?",
  "timestamp": "2024-02-02T10:30:00Z"
}
```

### 3. Clear Chat History
```
POST /api/chat/clear
Content-Type: application/json

Request:
{
  "userId": "user123"
}

Response:
{
  "success": true,
  "message": "Chat history cleared"
}
```

### 4. Get Suggestions
```
GET /api/chat/suggestions

Response:
{
  "success": true,
  "suggestions": [
    "How can I stay safe?",
    "What should I do in an emergency?",
    "Tell me about safety tips",
    "How does Nirbhaya Shield work?",
    ...
  ]
}
```

---

## 🔒 Security

### Authentication
- All chat endpoints require JWT token
- Token passed via cookies or Authorization header
- Protected by `authMiddleware`

### Data Privacy
- Chat history stored in memory (session-based)
- Not persisted to database (by design)
- Each conversation is isolated
- API key never exposed to frontend

### Input Validation
- Message length validation
- Empty message rejection
- XSS prevention via escaping
- SQL injection prevention (NoSQL)

---

## 🧪 Testing

### Test Cases

#### Test 1: Text Message
```javascript
// Frontend Test
const msg = "Hello";
document.getElementById('chatInput').value = msg;
document.getElementById('sendChatBtn').click();

// Expected: AI responds with greeting
```

#### Test 2: Voice Message
```javascript
// Click voice button
document.getElementById('voiceChatBtn').click();

// Speak: "How can I stay safe?"

// Expected: AI responds with safety tips + plays audio
```

#### Test 3: Clear Chat
```javascript
// Click clear button
document.getElementById('clearChatBtn').click();

// Expected: Chat messages cleared, ready for new conversation
```

#### Test 4: Suggestions
```javascript
// Page loads, suggestions auto-load
// Click any suggestion

// Expected: Message sent, AI responds
```

### Browser Console Testing
```javascript
// Initialize chat manually
const chat = new NirbhayaAIChat();

// Send message
document.getElementById('chatInput').value = "Test";
chat.sendTextMessage();

// Check console for logs
console.log(chat.chatMessages);
```

---

## 🐛 Troubleshooting

### Issue: "OpenAI API Error"

**Solution**:
1. Check API key in `.env`
2. Verify key is valid: https://platform.openai.com
3. Check OpenAI account balance
4. Wait 60 seconds (rate limiting)
5. Fallback response will show if API fails

### Issue: "Speech Recognition not supported"

**Solution**:
1. Use Chrome, Edge, or Safari
2. Not supported: Firefox (partial), IE
3. Check microphone permissions
4. Use text chat as fallback

### Issue: "No token provided"

**Solution**:
1. Login to dashboard first
2. Ensure cookies are enabled
3. Check JWT token in cookies
4. Clear cache and reload

### Issue: "AI responses are generic"

**Solution**:
1. Check OpenAI API key is correct
2. Verify internet connection
3. Try different questions
4. API fallback responses are limited

---

## 📈 Future Enhancements

### Planned Features
- [ ] Chat history persistence (save to database)
- [ ] Multi-language support (Hindi, Tamil, etc.)
- [ ] Custom AI training (woman's safety specific)
- [ ] Real-time voice (Web Audio API)
- [ ] Voice quality detection
- [ ] Chat export (PDF/email)
- [ ] Sentiment analysis
- [ ] Emergency keyword detection
- [ ] Chatbot personality customization

### Technical Improvements
- [ ] Stream responses (faster)
- [ ] Message pagination (load history)
- [ ] Conversation summaries
- [ ] Analytics integration
- [ ] Redis caching (performance)
- [ ] WebSocket support (real-time)

---

## 📚 Code Examples

### Example 1: Send Message Programmatically
```javascript
// From frontend
async function sendMessage(msg) {
  const response = await fetch('/api/chat/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      message: msg,
      userId: 'user123'
    })
  });
  
  const data = await response.json();
  console.log('AI Response:', data.message);
}

// Usage
sendMessage("Hello, how can you help me?");
```

### Example 2: Handle Voice Input
```javascript
// Custom voice handler
function startVoiceChat() {
  const recognition = new SpeechRecognition();
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    console.log('You said:', transcript);
    
    // Send to API
    fetch('/api/chat/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript })
    })
    .then(r => r.json())
    .then(data => {
      console.log('AI said:', data.message);
      // Play audio
      const utterance = new SpeechSynthesisUtterance(data.message);
      speechSynthesis.speak(utterance);
    });
  };
  recognition.start();
}
```

### Example 3: Extend System Prompt
```javascript
// In chatController.js, customize AI behavior
const systemPrompt = `
You are Nirbhaya Shield AI, specialized in women's safety.

Your expertise includes:
- Personal safety tips
- Emergency response procedures
- Mental health support
- Relationship counseling
- Resource recommendations

Rules:
- Always prioritize user safety
- Be non-judgmental and supportive
- Escalate to professional help if needed
- Keep responses under 2 sentences
`;
```

---

## 📞 Support

### Getting Help
1. Check browser console for errors
2. Verify API key is configured
3. Test with simple messages first
4. Check backend logs in terminal
5. Refer to error messages above

### Reporting Issues
- Check `chatController.js` error handling
- Look for console warnings/errors
- Check network tab in browser DevTools
- Verify MongoDB connection
- Restart server: `npm start`

---

## ✅ Verification Checklist

- [x] Chat UI renders on dashboard
- [x] Text messages send to backend
- [x] OpenAI API integration working
- [x] Voice input recognized
- [x] AI responses display correctly
- [x] Auto-speak functionality works
- [x] Clear chat button clears history
- [x] Suggestions load and work
- [x] Responsive on mobile
- [x] Authentication protected
- [x] Error handling with fallbacks
- [x] CSS styling complete

---

## 🎉 Summary

The Nirbhaya Shield AI Chat feature is now fully operational and ready for users to:

✅ **Text Chat** - Ask questions, get AI assistance
✅ **Voice Chat** - Speak naturally, hear responses
✅ **Quick Suggestions** - One-click common questions
✅ **Chat Settings** - Auto-speak, clear history
✅ **Responsive UI** - Works on all devices
✅ **Secure** - JWT authenticated, privacy-first

**Start chatting with Nirbhaya AI today! 🛡️💬**
