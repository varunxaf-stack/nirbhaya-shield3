const VoiceSettings = require('../models/VoiceSettings');
const User = require('../models/User');

// Get voice settings
exports.getSettings = async (req, res) => {
  try {
    const userId = req.user.userId;
    let settings = await VoiceSettings.findOne({ userId });

    if (!settings) {
      settings = new VoiceSettings({ userId });
      await settings.save();
    }

    res.json({ success: true, settings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Update voice settings
exports.updateSettings = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { voiceSensitivity, triggerDuration, falseAlarmProtection, enableAutoCall, autoCallDelay, distressKeywords } = req.body;

    let settings = await VoiceSettings.findOne({ userId });
    if (!settings) {
      settings = new VoiceSettings({ userId });
    }

    if (voiceSensitivity !== undefined) settings.voiceSensitivity = voiceSensitivity;
    if (triggerDuration !== undefined) settings.triggerDuration = triggerDuration;
    if (falseAlarmProtection !== undefined) settings.falseAlarmProtection = falseAlarmProtection;
    if (enableAutoCall !== undefined) settings.enableAutoCall = enableAutoCall;
    if (autoCallDelay !== undefined) settings.autoCallDelay = autoCallDelay;
    if (distressKeywords && Array.isArray(distressKeywords)) settings.distressKeywords = distressKeywords;

    await settings.save();
    res.json({ success: true, message: 'Settings updated', settings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Set emergency PIN
exports.setEmergencyPin = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { pin } = req.body;

    if (!pin || pin.length < 4) {
      return res.status(400).json({ success: false, message: 'PIN must be at least 4 digits' });
    }

    const user = await User.findById(userId);
    user.emergencyPin = pin;
    await user.save();

    res.json({ success: true, message: 'Emergency PIN set' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
