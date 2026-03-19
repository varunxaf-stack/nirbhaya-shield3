const mongoose = require('mongoose');

const VoiceSettingsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  voiceSensitivity: { type: Number, default: 0.6, min: 0.3, max: 0.9 }, // 0-1 confidence threshold
  triggerDuration: { type: Number, default: 10000 }, // milliseconds (10 seconds)
  falseAlarmProtection: { type: Boolean, default: true },
  enableAutoCall: { type: Boolean, default: true },
  autoCallDelay: { type: Number, default: 30000 }, // 30 seconds
  distressKeywords: { type: [String], default: ['bachao', 'help', 'chhod do', 'save me', 'madad'] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('VoiceSettings', VoiceSettingsSchema);
