const express = require('express');
const { z } = require('zod');
const router = express.Router();
const { submitContactInquiry } = require('../controllers/contactController');
const { validate } = require('../middleware/validate');

const contactSchema = {
  body: z.object({
    name: z.string().trim().min(1, 'Name is required').max(120),
    email: z.string().trim().email('Valid email is required'),
    subject: z.string().trim().min(1, 'Subject is required').max(150),
    message: z.string().trim().min(5, 'Message must be at least 5 characters').max(5000)
  })
};

router.post('/', validate(contactSchema), submitContactInquiry);

module.exports = router;
