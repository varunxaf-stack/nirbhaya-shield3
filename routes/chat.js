const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Text Chat
router.post('/send', chatController.sendMessage);

// Voice Chat
router.post('/voice', chatController.voiceChat);

// Clear History
router.post('/clear', chatController.clearHistory);

// Get Suggestions
router.get('/suggestions', chatController.getSuggestions);

module.exports = router;
