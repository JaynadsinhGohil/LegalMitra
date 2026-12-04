const express = require('express');
const router = express.Router();
const { getChatHistory, sendMessage } = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');
const { validate, documentIdParamSchema, chatMessageSchema } = require('../middleware/validate');

router.get('/history/:documentId', authMiddleware, validate(documentIdParamSchema), getChatHistory);
router.post('/', authMiddleware, validate(chatMessageSchema), sendMessage);
router.post('/message', authMiddleware, validate(chatMessageSchema), sendMessage);
router.post('/send', authMiddleware, validate(chatMessageSchema), sendMessage);
router.post('/stream', authMiddleware, validate(chatMessageSchema), (req, res, next) => {
  res.locals.isStreaming = true;
  sendMessage(req, res, next);
});

module.exports = router;
