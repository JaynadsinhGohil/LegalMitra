const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const extractionService = require('../services/extractionService');
const analysisService = require('../services/analysisService');
const { embeddingService } = require('../services/embeddingService');
const { reminderService } = require('../services/reminderService');

/**
 * Executes the complete text extraction and analysis pipeline for a document.
 *
 * Pipeline Steps:
 * 1. Mark status as 'extracting'
 * 2. Run extractionService.extractText to get clean text, page count, and method
 * 3. Mark status as 'analyzing'
 * 4. TODO: Hook for Phase 2 LLM analysis pipeline
 * 5. Mark status as 'completed'
 * On failure: Sets status as 'failed' with failureReason
 *
 * @param {string|mongoose.Types.ObjectId} documentId - ID of document to process
 */
async function executeProcessingJob(documentId) {
  let doc;
  try {
    doc = await Document.findById(documentId);
    if (!doc) {
      console.warn(`[ProcessingJob] Document ${documentId} not found in database.`);
      return;
    }

    // Step 1: Update status to 'extracting'
    doc.status = 'extracting';
    doc.processingStartedAt = new Date();
    doc.failureReason = null;
    doc.errorMessage = null;
    await doc.save();
    console.log(`[ProcessingJob] Document ${documentId}: status -> extracting`);

    // Locate physical file on disk: uploads/{userId}/{documentId}/{filename}
    const documentDir = path.join(
      __dirname,
      '../../uploads',
      doc.userId.toString(),
      doc._id.toString()
    );

    let targetFilePath = null;
    if (fs.existsSync(documentDir)) {
      const files = fs.readdirSync(documentDir);
      if (files.length > 0) {
        targetFilePath = path.join(documentDir, files[0]);
      }
    }

    if (!targetFilePath || !fs.existsSync(targetFilePath)) {
      throw new Error(`Document file not found on disk at ${documentDir}`);
    }

    // Run real text extraction and normalization
    const extractionResult = await extractionService.extractText(
      targetFilePath,
      doc.fileType
    );

    doc.extractedText = extractionResult.text || '';
    doc.pageCount = extractionResult.pageCount || 1;
    doc.extractionMethod = extractionResult.method || 'unknown';

    // Embed and store document chunks in DocumentChunk collection (Phase 3)
    if (doc.extractedText && doc.extractedText.trim().length > 0) {
      console.log(`[ProcessingJob] Document ${documentId}: chunking and generating embeddings...`);
      await embeddingService.embedAndStoreDocumentChunks({
        documentId: doc._id,
        userId: doc.userId,
        text: doc.extractedText
      });
    }

    // Step 2: Update status to 'analyzing'
    doc.status = 'analyzing';
    await doc.save();
    console.log(`[ProcessingJob] Document ${documentId}: status -> analyzing (method: ${doc.extractionMethod})`);

    // Step 3: Analysis Pipeline (Phase 2)
    console.log(`[ProcessingJob] Document ${documentId}: running LLM document analysis...`);
    if (doc.extractedText && doc.extractedText.trim().length > 0) {
      const analysisOutput = await analysisService.analyzeDocument(doc.extractedText);
      doc.analysis = analysisOutput;
      doc.analysisResults = analysisOutput;
    } else {
      const fallbackAnalysis = {
        documentType: doc.documentType || 'Legal Document',
        plainSummary: 'This document contains no readable text layer or text characters to analyze.',
        parties: [],
        keyDates: [],
        keyTakeaways: ['No readable legal text was found in this document.'],
        risks: [],
        actionItems: [
          {
            task: 'Please upload a clear scan or a PDF document with selectable text.',
            dueDate: null,
            priority: 'high'
          }
        ]
      };
      doc.analysis = fallbackAnalysis;
      doc.analysisResults = fallbackAnalysis;
    }

    // Step 4: Generate Reminders from keyDates (Phase 4)
    if (doc.analysis && Array.isArray(doc.analysis.keyDates)) {
      try {
        await reminderService.generateRemindersForDocument({
          userId: doc.userId,
          documentId: doc._id,
          keyDates: doc.analysis.keyDates
        });
      } catch (remErr) {
        console.warn(`[ProcessingJob] Warning generating reminders for doc ${documentId}:`, remErr.message);
      }
    }

    // Step 5: Mark as 'completed'
    doc.status = 'completed';
    doc.processingCompletedAt = new Date();
    await doc.save();
    console.log(`[ProcessingJob] Document ${documentId}: status -> completed`);

  } catch (err) {
    console.error(`[ProcessingJob] Error processing document ${documentId}:`, err.message);
    if (doc) {
      try {
        doc.status = 'failed';
        doc.failureReason = err.message || 'Processing failed during extraction.';
        doc.errorMessage = doc.failureReason;
        await doc.save();
      } catch (saveErr) {
        console.error(`[ProcessingJob] Failed to persist error state for ${documentId}:`, saveErr.message);
      }
    }
  }
}

/**
 * In-process asynchronous FIFO queue to process documents without external Redis broker.
 */
class InProcessQueue {
  constructor(concurrency = 2) {
    this.queue = [];
    this.activeCount = 0;
    this.concurrency = concurrency;
  }

  enqueue(documentId) {
    this.queue.push(documentId.toString());
    console.log(`[InProcessQueue] Enqueued document ${documentId}. Queue length: ${this.queue.length}`);
    this.processNext();
  }

  async processNext() {
    if (this.activeCount >= this.concurrency || this.queue.length === 0) {
      return;
    }

    const nextId = this.queue.shift();
    this.activeCount++;

    try {
      await executeProcessingJob(nextId);
    } catch (err) {
      console.error(`[InProcessQueue] Uncaught error processing ${nextId}:`, err);
    } finally {
      this.activeCount--;
      setImmediate(() => this.processNext());
    }
  }
}

const processingQueue = new InProcessQueue(2);

function enqueueProcessingJob(documentId) {
  processingQueue.enqueue(documentId);
}

module.exports = {
  enqueueProcessingJob,
  executeProcessingJob,
  processingQueue
};
