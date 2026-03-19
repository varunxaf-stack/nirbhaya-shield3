// Nirbhaya AI Chat System
class NirbhayaAIChat {
  constructor() {
    this.chatMessages = [];
    this.isListening = false;
    this.isSpeaking = false;
    this.recognition = null;
    this.synthesis = window.speechSynthesis;
    this.initSpeechRecognition();
    this.setupEventListeners();
  }

  // Initialize Speech Recognition for Voice Chat
  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'en-IN';
    this.recognition.continuous = false;
    this.recognition.interimResults = true;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.updateVoiceButton();
    };

    this.recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      if (event.isFinal) {
        this.handleVoiceMessage(transcript);
      }
    };

    this.recognition.onerror = (event) => {
      console.error('Speech Recognition Error:', event.error);
      this.isListening = false;
      this.updateVoiceButton();
    };

    this.recognition.onend = () => {
      this.isListening = false;
      this.updateVoiceButton();
    };
  }

  // Setup Event Listeners
  setupEventListeners() {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendChatBtn');
    const voiceBtn = document.getElementById('voiceChatBtn');
    const clearBtn = document.getElementById('clearChatBtn');
    const chatMessages = document.getElementById('chatMessages');
    const chatSection = document.querySelector('.chat-section');

    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.sendTextMessage());
    }

    if (chatInput) {
      chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendTextMessage();
        }
      });
    }

    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => this.toggleVoiceChat());
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearChat());
    }

    // Click on chat messages area → Scroll to chat section
    if (chatMessages) {
      chatMessages.addEventListener('click', () => this.scrollToChatSection());
    }

    // Click on chat input → Scroll to chat section
    if (chatInput) {
      chatInput.addEventListener('focus', () => this.scrollToChatSection());
    }
  }

  // Scroll to Chat Section
  scrollToChatSection() {
    const chatSection = document.querySelector('.chat-section');
    if (chatSection) {
      chatSection.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
    }
  }

  // Send Text Message
  async sendTextMessage() {
    const input = document.getElementById('chatInput');
    const message = input?.value?.trim();

    if (!message) return;

    // Add user message to chat UI
    this.addMessageToChat('user', message);
    input.value = '';

    try {
      const response = await fetch('/api/chat/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: message,
          userId: this.getCurrentUserId()
        })
      });

      const data = await response.json();

      if (data.success) {
        // Add AI response to chat UI
        this.addMessageToChat('ai', data.message);

        // Optionally speak the response
        if (document.getElementById('autoSpeakToggle')?.checked) {
          this.speakMessage(data.message);
        }
      } else {
        this.addMessageToChat('ai', 'Sorry, I encountered an error. Please try again.');
      }
    } catch (error) {
      console.error('Chat Error:', error);
      this.addMessageToChat('ai', 'Unable to connect. Please check your connection.');
    }
  }

  // Handle Voice Message
  async handleVoiceMessage(transcript) {
    if (!transcript.trim()) return;

    // Add user voice message to chat UI
    this.addMessageToChat('user', `🎤 ${transcript}`);

    try {
      const response = await fetch('/api/chat/voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          transcript: transcript,
          userId: this.getCurrentUserId()
        })
      });

      const data = await response.json();

      if (data.success) {
        // Add AI response to chat UI
        this.addMessageToChat('ai', data.message);

        // Automatically speak the response for voice chat
        this.speakMessage(data.message);
      }
    } catch (error) {
      console.error('Voice Chat Error:', error);
      this.addMessageToChat('ai', 'Sorry, I encountered an error.');
    }
  }

  // Toggle Voice Chat
  toggleVoiceChat() {
    const voiceBtn = document.getElementById('voiceChatBtn');
    const statusText = document.getElementById('voiceStatus');

    if (this.isListening) {
      this.recognition?.stop();
      this.isListening = false;
    } else {
      if (this.recognition) {
        this.recognition.start();
      } else {
        alert('Voice chat is not supported in your browser');
      }
    }

    this.updateVoiceButton();
  }

  // Update Voice Button UI
  updateVoiceButton() {
    const voiceBtn = document.getElementById('voiceChatBtn');
    if (!voiceBtn) return;

    if (this.isListening) {
      voiceBtn.classList.add('active');
      voiceBtn.innerHTML = '🎤 Listening...';
    } else {
      voiceBtn.classList.remove('active');
      voiceBtn.innerHTML = '🎤 Voice Chat';
    }
  }

  // Speak Message (Text-to-Speech)
  speakMessage(text) {
    if (!this.synthesis) return;

    // Cancel any ongoing speech
    this.synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      this.isSpeaking = true;
    };

    utterance.onend = () => {
      this.isSpeaking = false;
    };

    utterance.onerror = (event) => {
      console.error('Speech Synthesis Error:', event.error);
    };

    this.synthesis.speak(utterance);
  }

  // Add Message to Chat UI
  addMessageToChat(sender, message) {
    const chatBox = document.getElementById('chatMessages');
    if (!chatBox) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender === 'user' ? 'user-message' : 'ai-message'}`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = message;

    messageDiv.appendChild(contentDiv);
    chatBox.appendChild(messageDiv);

    // Auto-scroll to bottom
    chatBox.scrollTop = chatBox.scrollHeight;

    this.chatMessages.push({
      sender,
      message,
      timestamp: new Date()
    });
  }

  // Clear Chat
  async clearChat() {
    if (confirm('Clear all chat messages?')) {
      const chatBox = document.getElementById('chatMessages');
      if (chatBox) {
        chatBox.innerHTML = '';
      }
      this.chatMessages = [];

      try {
        await fetch('/api/chat/clear', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          }
        });
      } catch (error) {
        console.error('Clear Chat Error:', error);
      }
    }
  }

  // Get Current User ID (from cookie or session)
  getCurrentUserId() {
    // Extract from window object or session
    return window.currentUserId || 'guest';
  }

  // Load Chat Suggestions
  async loadSuggestions() {
    try {
      const response = await fetch('/api/chat/suggestions');
      const data = await response.json();

      const suggestionsDiv = document.getElementById('chatSuggestions');
      if (suggestionsDiv && data.suggestions) {
        suggestionsDiv.innerHTML = '';
        data.suggestions.forEach(suggestion => {
          const btn = document.createElement('button');
          btn.className = 'suggestion-btn';
          btn.textContent = suggestion;
          btn.addEventListener('click', () => {
            document.getElementById('chatInput').value = suggestion;
            this.sendTextMessage();
          });
          suggestionsDiv.appendChild(btn);
        });
      }
    } catch (error) {
      console.error('Load Suggestions Error:', error);
    }
  }

  // Initialize Chat on Page Load
  initialize() {
    this.loadSuggestions();
    this.addMessageToChat('ai', 'Hello! I\'m Nirbhaya AI. How can I help you stay safe today? 💪');
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('chatMessages')) {
    window.nirbhayaChat = new NirbhayaAIChat();
    window.nirbhayaChat.initialize();
  }
});
