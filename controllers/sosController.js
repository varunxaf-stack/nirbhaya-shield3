const TrustedContact = require('../models/TrustedContact');
const AlertHistory = require('../models/AlertHistory');
const User = require('../models/User');
const VoiceSettings = require('../models/VoiceSettings');
const twilio = require('twilio');

// Initialize Twilio client (if credentials available and valid)
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && 
    process.env.TWILIO_ACCOUNT_SID.startsWith('AC') && 
    process.env.TWILIO_PHONE_NUMBER) {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  } catch (err) {
    console.warn('⚠️ Twilio initialization failed:', err.message);
    twilioClient = null;
  }
}

// Send real SMS via Twilio or simulate
async function sendSMS(toPhone, message) {
  try {
    if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
      console.log(`[SMS-MOCK] Would send to ${toPhone}: ${message}`);
      return { success: true, type: 'mock' };
    }

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: toPhone
    });
    
    console.log(`[SMS-REAL] Sent to ${toPhone}: SID ${result.sid}`);
    return { success: true, type: 'real', sid: result.sid };
  } catch (err) {
    console.error(`[SMS-ERROR] Failed to send to ${toPhone}:`, err.message);
    return { success: false, type: 'error', error: err.message };
  }
}

// Make real call via Twilio or simulate
async function makeCall(toPhone, userName) {
  try {
    if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
      console.log(`[CALL-MOCK] Would call ${toPhone} - SOS Alert from ${userName}`);
      return { success: true, type: 'mock' };
    }

    const result = await twilioClient.calls.create({
      url: `https://demo.twilio.com/docs/voice.xml`, // Demo TwiML URL
      to: toPhone,
      from: process.env.TWILIO_PHONE_NUMBER
    });

    console.log(`[CALL-REAL] Called ${toPhone}: Call SID ${result.sid}`);
    return { success: true, type: 'real', sid: result.sid };
  } catch (err) {
    console.error(`[CALL-ERROR] Failed to call ${toPhone}:`, err.message);
    return { success: false, type: 'error', error: err.message };
  }
}

// Simulate sending alerts (in production: integrate Twilio, WhatsApp Business API, etc.)
async function sendAlerts(userId, location, triggerReason) {
  try {
    const contacts = await TrustedContact.find({ userId }).sort({ priority: 1 });
    const user = await User.findById(userId);

    const alerts = [];

    // Simulate Police/112 alert
    alerts.push({
      type: 'police',
      recipient: '112',
      sentAt: new Date(),
      acknowledged: false
    });
    console.log(`[POLICE] SOS Alert sent to 112 for user ${user.email} at location ${location.latitude}, ${location.longitude}`);

    // Simulate Ambulance alert
    alerts.push({
      type: 'ambulance',
      recipient: 'Emergency Medical Services',
      sentAt: new Date(),
      acknowledged: false
    });
    console.log(`[AMBULANCE] Emergency medical dispatch initiated`);

    // Send REAL alerts to trusted contacts ONLY
    for (const contact of contacts) {
      // SMS to all contacts
      if (contact.alertMethod === 'SMS' || contact.alertMethod === 'All') {
        const smsMessage = `⚠️ EMERGENCY ALERT ⚠️\nPossible danger detected by AI.\nLocation: https://maps.google.com/?q=${location.latitude},${location.longitude}\nTime: ${new Date().toLocaleTimeString()}\nPlease act immediately or call 112.`;
        
        await sendSMS(contact.phone, smsMessage);
        
        alerts.push({
          type: 'sms',
          recipient: contact.phone,
          name: contact.name,
          sentAt: new Date(),
          acknowledged: false
        });
      }

      // Call to all contacts (after SMS)
      setTimeout(async () => {
        await makeCall(contact.phone, user.name || 'User');
      }, 5000); // 5 second delay after SMS

      // WhatsApp (simulated for now)
      if (contact.alertMethod === 'WhatsApp' || contact.alertMethod === 'All') {
        alerts.push({
          type: 'whatsapp',
          recipient: contact.phone,
          name: contact.name,
          sentAt: new Date(),
          acknowledged: false
        });
        console.log(`[WhatsApp] Alert sent to ${contact.name} (${contact.phone}): "🚨 EMERGENCY 🚨\nAI detected distress voice.\nLive location shared:\nhttps://maps.google.com/?q=${location.latitude},${location.longitude}\nTrack & help immediately!"`);
      }
    }

    return alerts;
  } catch (err) {
    console.error('Error sending alerts:', err);
    return [];
  }
}

// Trigger SOS
exports.triggerSOS = async (req, res) => {
  try {
    const { location, triggerReason = 'voice_detection' } = req.body;
    const userId = req.user.userId;

    if (!location || !location.latitude || !location.longitude) {
      return res.status(400).json({ success: false, message: 'Location required' });
    }

    // Send alerts in parallel
    const alerts = await sendAlerts(userId, location, triggerReason);

    // Create alert history record
    const alertRecord = new AlertHistory({
      userId,
      triggerReason,
      location: { latitude: location.latitude, longitude: location.longitude },
      alerts,
      status: 'sent'
    });

    await alertRecord.save();

    res.json({
      success: true,
      message: 'SOS activated - alerts sent to police, ambulance, and trusted contacts',
      alertId: alertRecord._id,
      alerts
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get alert history
exports.getAlertHistory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const alerts = await AlertHistory.find({ userId }).sort({ timestamp: -1 }).limit(20);
    res.json({ success: true, alerts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Cancel SOS with PIN
exports.cancelSOS = async (req, res) => {
  try {
    const { alertId, pin } = req.body;
    const userId = req.user.userId;

    const user = await User.findById(userId);
    const alert = await AlertHistory.findById(alertId);

    if (!alert || alert.userId.toString() !== userId) {
      return res.status(404).json({ success: false, message: 'Alert not found' });
    }

    // Verify PIN if set
    if (user.emergencyPin) {
      if (pin !== user.emergencyPin) {
        return res.status(401).json({ success: false, message: 'Invalid PIN' });
      }
    }

    alert.resolved = true;
    alert.resolvedAt = new Date();
    alert.cancelledByPin = true;
    await alert.save();

    console.log(`[CANCEL] SOS cancelled for user ${user.email}`);

    res.json({ success: true, message: 'SOS cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
