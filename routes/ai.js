const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { authMiddleware } = require('../middleware/auth');

// All AI routes require authentication
router.use(authMiddleware);

// Chat with AI
router.post('/chat', aiController.chat);

// Text-to-Speech
router.post('/text-to-speech', aiController.textToSpeech);

// Speech-to-Text
router.post('/speech-to-text', aiController.speechToText);

module.exports = router;
