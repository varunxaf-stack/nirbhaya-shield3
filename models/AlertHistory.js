const mongoose = require('mongoose');

const AlertHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  triggerReason: { type: String, enum: ['voice_detection', 'manual_override'], default: 'voice_detection' },
  location: { latitude: Number, longitude: Number },
  timestamp: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'sent', 'acknowledged'], default: 'sent' },
  alerts: [{
    type: { type: String, enum: ['police', 'ambulance', 'contact', 'whatsapp'], required: true },
    recipient: String,
    sentAt: { type: Date, default: Date.now },
    acknowledged: { type: Boolean, default: false }
  }],
  resolved: { type: Boolean, default: false },
  resolvedAt: { type: Date, default: null },
  cancelledByPin: { type: Boolean, default: false }
});

module.exports = mongoose.model('AlertHistory', AlertHistorySchema);
