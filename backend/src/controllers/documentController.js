const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const Message = require('../models/Message');
const DocumentChunk = require('../models/DocumentChunk');
const Reminder = require('../models/Reminder');
const { enqueueProcessingJob, processingQueue } = require('../jobs/processingJob');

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
    return res.status(400).json({
      success: false,
      message: 'No file uploaded',
      code: 'NO_FILE'
    });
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
      errorMessage: null,
      failureReason: null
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

    // Enqueue document into background text extraction & analysis queue
    enqueueProcessingJob(doc._id);

    // Return immediately with document ID
    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      documentId: doc._id,
      data: {
        document: {
          id: doc._id,
          documentId: doc._id,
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
    
    const formattedDocs = docs.map((doc) => {
      const risks = doc.analysis?.risks || doc.analysisResults?.risks || [];
      const highRiskCount = Array.isArray(risks)
        ? risks.filter((r) => r.severity === 'high').length
        : 0;
      const hasHighRisk = highRiskCount > 0;

      return {
        id: doc._id,
        title: doc.title,
        originalFileName: doc.originalFileName,
        fileType: doc.fileType,
        fileSize: doc.fileSize,
        documentType: doc.documentType,
        language: doc.language,
        status: doc.status,
        pageCount: doc.pageCount,
        failureReason: doc.failureReason || doc.errorMessage || null,
        errorMessage: doc.errorMessage || doc.failureReason || null,
        highRiskCount,
        hasHighRisk,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt
      };
    });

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

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document ID format',
        code: 'INVALID_ID'
      });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or access denied',
        code: 'DOCUMENT_NOT_FOUND'
      });
    }

    const effectiveFailureReason = doc.failureReason || doc.errorMessage || null;

    res.json({
      success: true,
      status: doc.status,
      failureReason: effectiveFailureReason,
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
          extractedText: doc.extractedText,
          extractionMethod: doc.extractionMethod,
          aiProvider: doc.aiProvider || doc.analysis?._meta?.provider || null,
          isSimulated: Boolean(doc.isSimulated || doc.analysis?._meta?.isSimulated),
          failureReason: effectiveFailureReason,
          errorMessage: effectiveFailureReason,
          analysis: doc.analysis || doc.analysisResults || null,
          analysisResults: doc.analysisResults || doc.analysis || null,
          createdAt: doc.createdAt,
          updatedAt: doc.updatedAt
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

const getDocumentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document ID format',
        code: 'INVALID_ID'
      });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or access denied',
        code: 'DOCUMENT_NOT_FOUND'
      });
    }

    const effectiveFailureReason = doc.failureReason || doc.errorMessage || null;

    res.json({
      success: true,
      status: doc.status,
      failureReason: effectiveFailureReason,
      data: {
        id: doc._id,
        status: doc.status,
        failureReason: effectiveFailureReason,
        errorMessage: effectiveFailureReason,
        extractionMethod: doc.extractionMethod,
        pageCount: doc.pageCount,
        updatedAt: doc.updatedAt
      }
    });
  } catch (err) {
    next(err);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document ID format',
        code: 'INVALID_ID'
      });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or access denied',
        code: 'DOCUMENT_NOT_FOUND'
      });
    }

    // Remove physical file directory if exists (uploads/userId/documentId/)
    const docDir = path.join(__dirname, '../../uploads', req.user.id.toString(), doc._id.toString());
    if (fs.existsSync(docDir)) {
      try {
        fs.rmSync(docDir, { recursive: true, force: true });
      } catch (rmErr) {
        console.error('File cleanup warning:', rmErr.message);
      }
    }

    // 2. Delete MongoDB document record (containing extractedText and analysis)
    await Document.findByIdAndDelete(id);

    // 3. Delete associated chunks & embeddings
    await DocumentChunk.deleteMany({ documentId: id });

    // 4. Delete associated chat messages
    await Message.deleteMany({ documentId: id });

    // 5. Delete associated reminders
    await Reminder.deleteMany({ documentId: id });

    res.json({
      success: true,
      message: 'Document and all associated records deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

const processDocument = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document ID format',
        code: 'INVALID_ID'
      });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or access denied',
        code: 'DOCUMENT_NOT_FOUND'
      });
    }

    if (processingQueue.isProcessing(doc._id) || doc.status === 'extracting' || doc.status === 'analyzing') {
      return res.status(400).json({
        success: false,
        message: 'Document is already being processed.',
        code: 'ALREADY_PROCESSING'
      });
    }

    // Reset status and failureReason for processing/retry
    doc.status = 'uploaded';
    doc.failureReason = null;
    doc.errorMessage = null;
    doc.processingStartedAt = new Date();
    await doc.save();

    enqueueProcessingJob(doc._id);

    res.json({
      success: true,
      message: 'Document processing initiated.',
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

const exportDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const format = (req.query.format || 'pdf').toLowerCase();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document ID format',
        code: 'INVALID_ID'
      });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user.id });
    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or access denied',
        code: 'DOCUMENT_NOT_FOUND'
      });
    }

    const safeTitle = (doc.title || doc.originalFileName || 'LegalMitra_Report')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .substring(0, 50);

    const { generateMarkdownReport, generatePdfReport } = require('../services/exportService');

    if (format === 'md' || format === 'markdown') {
      const markdown = generateMarkdownReport(doc);
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}_Report.md"`);
      return res.send(markdown);
    }

    // Default to PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeTitle}_Report.pdf"`);
    generatePdfReport(doc, res);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  getDocumentStatus,
  deleteDocument,
  processDocument,
  exportDocument,
};
