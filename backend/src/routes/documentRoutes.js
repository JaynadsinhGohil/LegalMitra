const express = require('express');
const router = express.Router();
const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  deleteDocument,
  processDocument,
} = require('../controllers/documentController');
const authMiddleware = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');

router.post('/upload', authMiddleware, uploadMiddleware, uploadDocument);
router.get('/', authMiddleware, getDocuments);
router.get('/:id', authMiddleware, getDocumentById);
router.post('/:id/process', authMiddleware, processDocument);
router.delete('/:id', authMiddleware, deleteDocument);

module.exports = router;
