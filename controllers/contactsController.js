const TrustedContact = require('../models/TrustedContact');

// Get all contacts
exports.getContacts = async (req, res) => {
  try {
    const userId = req.user.userId;
    const contacts = await TrustedContact.find({ userId }).sort({ priority: 1 });
    res.json({ success: true, contacts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Add contact
exports.addContact = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, phone, email, relationship, alertMethod } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Name and phone required' });
    }

    const contact = new TrustedContact({
      userId,
      name,
      phone,
      email,
      relationship,
      alertMethod,
      priority: 99
    });

    await contact.save();
    res.json({ success: true, message: 'Contact added', contact });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Update contact
exports.updateContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { name, phone, email, relationship, alertMethod, priority } = req.body;
    const userId = req.user.userId;

    const contact = await TrustedContact.findById(contactId);
    if (!contact || contact.userId.toString() !== userId) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }

    contact.name = name || contact.name;
    contact.phone = phone || contact.phone;
    contact.email = email || contact.email;
    contact.relationship = relationship || contact.relationship;
    contact.alertMethod = alertMethod || contact.alertMethod;
    if (priority !== undefined) contact.priority = priority;

    await contact.save();
    res.json({ success: true, message: 'Contact updated', contact });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Delete contact
exports.deleteContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    const userId = req.user.userId;

    const contact = await TrustedContact.findById(contactId);
    if (!contact || contact.userId.toString() !== userId) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }

    await TrustedContact.deleteOne({ _id: contactId });
    res.json({ success: true, message: 'Contact deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
