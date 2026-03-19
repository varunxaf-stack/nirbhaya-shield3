const mongoose = require('mongoose');

const TrustedContactSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, default: null },
  relationship: { type: String, enum: ['Mother', 'Father', 'Friend', 'Hostel', 'Guardian', 'Colleague', 'Other'], default: 'Friend' },
  alertMethod: { type: String, enum: ['SMS', 'WhatsApp', 'Call', 'All'], default: 'All' },
  priority: { type: Number, default: 99 }, // lower = higher priority
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TrustedContact', TrustedContactSchema);
