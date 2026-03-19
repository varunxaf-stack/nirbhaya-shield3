const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const contactsController = require('../controllers/contactsController');

router.get('/', authMiddleware, contactsController.getContacts);
router.post('/', authMiddleware, contactsController.addContact);
router.put('/:contactId', authMiddleware, contactsController.updateContact);
router.delete('/:contactId', authMiddleware, contactsController.deleteContact);

module.exports = router;
