const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const sosController = require('../controllers/sosController');

router.post('/trigger', authMiddleware, sosController.triggerSOS);
router.get('/history', authMiddleware, sosController.getAlertHistory);
router.post('/cancel', authMiddleware, sosController.cancelSOS);

module.exports = router;
