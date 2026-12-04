const ContactMessage = require('../models/ContactMessage');

const submitContactInquiry = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    const saved = await ContactMessage.create({ name, email, subject, message });

    res.status(201).json({
      success: true,
      message: 'Inquiry received successfully.',
      data: {
        id: saved._id,
        createdAt: saved.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitContactInquiry
};
