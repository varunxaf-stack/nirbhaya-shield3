// ============================================
// AI VOICE ASSISTANT INTERFACE
// ============================================

class AIVoiceAssistant {
  constructor() {
    this.conversationHistory = [];
    this.recognition = null;
    this.isListening = false;
    this.isSpeaking = false;
    this.initSpeechRecognition();
  }

  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onstart = () => {
        this.isListening = true;
        this.updateListeningUI(true);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.updateListeningUI(false);
      };

      this.recognition.onresult = async (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            await this.sendMessageToAI(transcript);
          } else {
            interimTranscript += transcript;
          }
        }
        if (interimTranscript) {
          this.updateTranscriptDisplay(interimTranscript);
        }
      };

      this.recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        this.displayError('Sorry, I didn\'t catch that. Please try again.');
      };
    }
  }

  startListening() {
    if (this.recognition && !this.isListening) {
      this.recognition.start();
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  async sendMessageToAI(message) {
    try {
      // Display user message
      this.displayMessage(message, 'user');

      // Add to history
      this.conversationHistory.push({
        role: 'user',
        content: message
      });

      // Send to backend
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message,
          conversationHistory: this.conversationHistory
        })
      });

      const data = await response.json();

      if (data.success) {
        const aiMessage = data.response;

        // Display AI response
        this.displayMessage(aiMessage, 'ai');

        // Add to history
        this.conversationHistory.push({
          role: 'assistant',
          content: aiMessage
        });

        // Speak response
        this.speak(aiMessage);
      } else {
        this.displayError('Error: ' + data.message);
      }
    } catch (err) {
      console.error('Chat error:', err);
      this.displayError('Connection error. Please try again.');
    }
  }

  speak(text) {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.lang = 'en-US';

      utterance.onstart = () => {
        this.isSpeaking = true;
      };

      utterance.onend = () => {
        this.isSpeaking = false;
      };

      window.speechSynthesis.speak(utterance);
    }
  }

  displayMessage(message, sender) {
    const chatBox = document.getElementById('ai-chat-box');
    if (!chatBox) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ${sender}`;
    messageDiv.innerHTML = `
      <div class="ai-message-content">
        <p>${this.escapeHtml(message)}</p>
      </div>
    `;

    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  displayError(error) {
    const chatBox = document.getElementById('ai-chat-box');
    if (!chatBox) return;

    const errorDiv = document.createElement('div');
    errorDiv.className = 'ai-message error';
    errorDiv.innerHTML = `
      <div class="ai-message-content">
        <p>❌ ${this.escapeHtml(error)}</p>
      </div>
    `;

    chatBox.appendChild(errorDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  updateTranscriptDisplay(text) {
    const transcript = document.getElementById('ai-transcript');
    if (transcript) {
      transcript.textContent = text || 'Listening...';
    }
  }

  updateListeningUI(isListening) {
    const btn = document.getElementById('ai-mic-btn');
    if (btn) {
      if (isListening) {
        btn.classList.add('listening');
        btn.textContent = '⏹️ Stop Listening';
      } else {
        btn.classList.remove('listening');
        btn.textContent = '🎤 Start Listening';
      }
    }
  }

  escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
}

// Initialize AI Assistant when DOM ready
let aiAssistant = null;

document.addEventListener('DOMContentLoaded', () => {
  aiAssistant = new AIVoiceAssistant();

  // Attach event listeners
  const micBtn = document.getElementById('ai-mic-btn');
  if (micBtn) {
    micBtn.addEventListener('click', () => {
      if (aiAssistant.isListening) {
        aiAssistant.stopListening();
      } else {
        aiAssistant.startListening();
      }
    });
  }

  const textInput = document.getElementById('ai-text-input');
  const sendBtn = document.getElementById('ai-send-btn');

  if (textInput && sendBtn) {
    sendBtn.addEventListener('click', () => {
      const message = textInput.value.trim();
      if (message) {
        aiAssistant.sendMessageToAI(message);
        textInput.value = '';
      }
    });

    textInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const message = textInput.value.trim();
        if (message) {
          aiAssistant.sendMessageToAI(message);
          textInput.value = '';
        }
      }
    });
  }

  // Welcome message
  setTimeout(() => {
    aiAssistant.displayMessage('👋 Hello! I\'m Nirbhaya Shield AI Assistant. I\'m here to help you stay safe. You can chat with me using text or voice. How can I help you today?', 'ai');
    aiAssistant.speak('Hello! I\'m Nirbhaya Shield AI Assistant. How can I help you today?');
  }, 500);
});
