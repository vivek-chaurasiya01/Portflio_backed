const Contact = require('../models/Contact');

/**
 * Create a new contact inquiry.
 * POST /api/contacts
 */
const createContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    const contact = await Contact.create({
      name,
      email,
      phone,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Contact message saved successfully',
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * List all contact messages sorted by newest first.
 * GET /api/contacts
 */
const getContacts = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const contacts = await Contact.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update contact status (new | read | replied).
 * PATCH /api/contacts/:id
 */
const updateContactStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      res.status(404);
      throw new Error('Contact message not found');
    }

    res.status(200).json({
      success: true,
      message: 'Contact status updated',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a contact message by ID.
 * DELETE /api/contacts/:id
 */
const deleteContact = async (req, res, next) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);

    if (!deleted) {
      res.status(404);
      throw new Error('Contact message not found');
    }

    res.status(200).json({
      success: true,
      message: 'Contact message deleted',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createContact,
  getContacts,
  updateContactStatus,
  deleteContact,
};
