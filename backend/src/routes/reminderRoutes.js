const express = require('express');
const router = express.Router();
const { getReminders, dismissReminder } = require('../controllers/reminderController');
const authMiddleware = require('../middleware/authMiddleware');
const { validate, objectIdParamSchema } = require('../middleware/validate');

router.get('/', authMiddleware, getReminders);
router.patch('/:id/dismiss', authMiddleware, validate(objectIdParamSchema), dismissReminder);
router.post('/:id/dismiss', authMiddleware, validate(objectIdParamSchema), dismissReminder);

module.exports = router;
