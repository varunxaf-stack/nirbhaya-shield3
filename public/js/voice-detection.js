// ============================================
// VOICE DETECTION ENGINE
// Detects distress keywords + panic tone
// ============================================

class VoiceDetectionEngine {
    constructor() {
        this.isListening = false;
        this.audioContext = null;
        this.mediaStream = null;
        this.recognizer = null;
        this.distressKeywords = ['bachao', 'help', 'chhod do', 'save me', 'madad', 'छोड़ो'];
        this.distressWindow = [];
        this.triggerDuration = 10000; // 10 seconds
        this.voiceSensitivity = 0.6;
        this.onDistressDetected = null;
    }

    async initialize() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Setup Web Speech API
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                this.recognizer = new SpeechRecognition();
                this.recognizer.continuous = true;
                this.recognizer.interimResults = true;
                this.recognizer.lang = 'en-IN';
                this.setupSpeechRecognition();
            }

            console.log('✓ Voice detection engine initialized');
            return true;
        } catch (err) {
            console.error('✗ Microphone access denied:', err);
            return false;
        }
    }

    setupSpeechRecognition() {
        this.recognizer.onstart = () => {
            console.log('🎤 Microphone activated, listening for distress keywords...');
        };

        this.recognizer.onresult = (event) => {
            let interim_transcript = '';
            let final_transcript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript.toLowerCase().trim();
                const confidence = event.results[i][0].confidence;
                
                if (transcript.length > 0) {
                    console.log(`[Speech] ${event.results[i].isFinal ? '✓ Final' : '◆ Interim'}: "${transcript}" (${(confidence * 100).toFixed(0)}%)`);
                }
                
                if (event.results[i].isFinal && transcript.length > 0) {
                    final_transcript += transcript + ' ';
                } else {
                    interim_transcript += transcript;
                }
            }

            const combined = (final_transcript + interim_transcript).toLowerCase().trim();
            
            if (combined.length > 0 && this.detectDistressKeywords(combined)) {
                console.log(`🚨 DISTRESS KEYWORD DETECTED: "${combined}"`);
                this.recordDistressEvent('keyword', 0.9);
            }
        };

        this.recognizer.onerror = (event) => {
            console.warn(`⚠️ Speech recognition error: ${event.error}`);
            if (event.error === 'no-speech') {
                console.log('No speech detected - microphone may be blocked or quiet');
            } else if (event.error === 'audio-capture') {
                console.error('Audio capture error - microphone access issue');
            } else if (event.error === 'network') {
                console.warn('Network error - check internet connection');
            }
        };

        this.recognizer.onend = () => {
            console.log('🎤 Microphone session ended');
            if (this.isListening) {
                console.log('Attempting to restart listening...');
                setTimeout(() => {
                    if (this.isListening && this.recognizer) {
                        try {
                            this.recognizer.start();
                        } catch (e) {
                            console.error('Error restarting recognizer:', e);
                        }
                    }
                }, 500);
            }
        };
    }

    detectDistressKeywords(text) {
        for (let keyword of this.distressKeywords) {
            if (text.includes(keyword.toLowerCase())) {
                return true;
            }
        }
        return false;
    }

    recordDistressEvent(type, confidence) {
        const now = Date.now();
        this.distressWindow.push({ type, confidence, timestamp: now });
        
        // Prune window (keep events from last 15 seconds)
        this.distressWindow = this.distressWindow.filter(e => now - e.timestamp < 15000);

        // Check if we meet trigger criteria
        if (this.shouldTriggerSOS()) {
            if (this.onDistressDetected) {
                this.onDistressDetected({ type: 'distress_detected', confidence: this.getAverageConfidence() });
            }
            this.distressWindow = []; // Reset
        }
    }

    getAverageConfidence() {
        if (this.distressWindow.length === 0) return 0;
        const sum = this.distressWindow.reduce((acc, e) => acc + e.confidence, 0);
        return Math.min(1, sum / this.distressWindow.length);
    }

    shouldTriggerSOS() {
        // Trigger if we have 2+ events in window and average confidence > threshold
        if (this.distressWindow.length >= 2) {
            const avgConf = this.getAverageConfidence();
            return avgConf >= this.voiceSensitivity;
        }
        return false;
    }

    start() {
        if (this.isListening) return;
        this.isListening = true;
        if (this.recognizer) {
            this.recognizer.start();
        }
        console.log('🎤 Voice detection started');
    }

    stop() {
        if (!this.isListening) return;
        this.isListening = false;
        if (this.recognizer) {
            this.recognizer.stop();
        }
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
        }
        console.log('🛑 Voice detection stopped');
    }

    setSettings(voiceSensitivity, triggerDuration, keywords) {
        this.voiceSensitivity = voiceSensitivity;
        this.triggerDuration = triggerDuration;
        if (keywords && Array.isArray(keywords)) {
            this.distressKeywords = keywords.map(k => k.toLowerCase());
        }
    }
}

// Global instance
const voiceEngine = new VoiceDetectionEngine();
