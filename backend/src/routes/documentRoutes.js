const express = require('express');
const router = express.Router();
const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  getDocumentStatus,
  deleteDocument,
  processDocument,
  exportDocument,
} = require('../controllers/documentController');
const authMiddleware = require('../middleware/authMiddleware');
const uploadMiddleware = require('../middleware/uploadMiddleware');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { validate, objectIdParamSchema, uploadDocumentSchema } = require('../middleware/validate');

router.post('/upload', authMiddleware, uploadLimiter, uploadMiddleware, validate(uploadDocumentSchema), uploadDocument);
router.get('/', authMiddleware, getDocuments);
router.get('/:id', authMiddleware, validate(objectIdParamSchema), getDocumentById);
router.get('/:id/status', authMiddleware, validate(objectIdParamSchema), getDocumentStatus);
router.get('/:id/export', authMiddleware, validate(objectIdParamSchema), exportDocument);
router.post('/:id/process', authMiddleware, validate(objectIdParamSchema), processDocument);
router.delete('/:id', authMiddleware, validate(objectIdParamSchema), deleteDocument);

module.exports = router;
