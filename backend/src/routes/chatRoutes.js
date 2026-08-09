const express = require('express');
const router = express.Router();
const { getChatHistory, sendMessage } = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/history/:documentId', authMiddleware, getChatHistory);
router.post('/message', authMiddleware, sendMessage);

module.exports = router;
