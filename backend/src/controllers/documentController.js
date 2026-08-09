const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const Message = require('../models/Message');

// Helper to format clean document titles from filenames
const formatTitle = (filename) => {
  if (!filename) return 'Untitled Document';
  const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.')) || filename;
  return nameWithoutExt
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const uploadDocument = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const tempFilePath = req.file.path;

  try {
    const { documentType = 'other', language = 'English' } = req.body;
    const title = formatTitle(req.file.originalname);

    // Create MongoDB Document record
    const doc = new Document({
      userId: req.user.id,
      title,
      originalFileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      documentType,
      language,
      status: 'uploaded',
      pageCount: null,
      errorMessage: null
    });

    await doc.save();

    // Organize physical file under uploads/{userId}/{documentId}/
    const targetDir = path.join(__dirname, '../../uploads', req.user.id.toString(), doc._id.toString());
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const safeFilename = req.file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const targetPath = path.join(targetDir, safeFilename);

    // Move file from temporary staging to target directory
    fs.renameSync(tempFilePath, targetPath);

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: {
        document: {
          id: doc._id,
          title: doc.title,
          originalFileName: doc.originalFileName,
          fileType: doc.fileType,
          fileSize: doc.fileSize,
          documentType: doc.documentType,
          language: doc.language,
          status: doc.status,
          createdAt: doc.createdAt
        }
      }
    });

  } catch (err) {
    // Clean up temporary file if step fails
    if (fs.existsSync(tempFilePath)) {
      try { fs.unlinkSync(tempFilePath); } catch (unlinkErr) { /* ignore */ }
    }
    next(err);
  }
};

const getDocuments = async (req, res, next) => {
  try {
    const docs = await Document.find({ userId: req.user.id }).sort({ createdAt: -1 });
    
    const formattedDocs = docs.map((doc) => ({
      id: doc._id,
      title: doc.title,
      originalFileName: doc.originalFileName,
      fileType: doc.fileType,
      fileSize: doc.fileSize,
      documentType: doc.documentType,
      language: doc.language,
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt
    }));

    res.json({
      success: true,
      data: {
        documents: formattedDocs
      }
    });
  } catch (err) {
    next(err);
  }
};

const getDocumentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Step 4: Validate Document ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID' });
    }

    // Step 3: Check Document Ownership (Document must belong to authenticated user)
    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    
    // Step 5: Document Not Found (Return 404 if missing or unowned)
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    res.json({
      success: true,
      data: {
        document: {
          id: doc._id,
          title: doc.title,
          originalFileName: doc.originalFileName,
          fileType: doc.fileType,
          fileSize: doc.fileSize,
          documentType: doc.documentType,
          language: doc.language,
          status: doc.status,
          pageCount: doc.pageCount,
          errorMessage: doc.errorMessage,
          createdAt: doc.createdAt,
          updatedAt: doc.updatedAt
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Step 10: Validate Document ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID' });
    }

    // Step 8: Ownership Check (Document must exist and belong to authenticated user)
    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Step 9: Remove physical file directory if exists (uploads/userId/documentId/)
    const docDir = path.join(__dirname, '../../uploads', req.user.id.toString(), doc._id.toString());
    if (fs.existsSync(docDir)) {
      try {
        fs.rmSync(docDir, { recursive: true, force: true });
      } catch (rmErr) {
        console.error('File cleanup warning:', rmErr.message);
      }
    }

    // Delete MongoDB document record & associated messages
    await Document.findByIdAndDelete(id);
    await Message.deleteMany({ documentId: id });

    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (err) {
    next(err);
  }
};

const processDocument = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Step 7: Validate Document ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID' });
    }

    // Step 7: Ownership Check
    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Step 11: Duplicate processing guard
    if (doc.status === 'processing') {
      return res.status(400).json({ success: false, message: 'Document is already being processed.' });
    }

    // Step 12: Completed document guard
    if (doc.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Document has already been processed.' });
    }

    // Step 8: Transition to processing state & record timestamp
    doc.status = 'processing';
    doc.processingStartedAt = new Date();
    doc.errorMessage = null;

    await doc.save();

    res.json({
      success: true,
      message: 'Document processing started.',
      data: {
        document: {
          id: doc._id,
          title: doc.title,
          originalFileName: doc.originalFileName,
          status: doc.status,
          processingStartedAt: doc.processingStartedAt
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  deleteDocument,
  processDocument,
};
