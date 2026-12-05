const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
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
 * 4. Run analysisService.analyzeDocument for structured legal analysis
 * 5. Mark status as 'completed'
 * On failure: Sets status as 'failed' with failureReason
 *
 * @param {string|mongoose.Types.ObjectId} documentId - ID of document to process
 */
async function executeProcessingJob(documentId) {
  // Gracefully skip if MongoDB connection is not open (e.g. during test teardown)
  if (mongoose.connection.readyState !== 1) {
    console.warn(`[ProcessingJob] Database is not connected (readyState: ${mongoose.connection.readyState}). Skipping job for ${documentId}.`);
    return;
  }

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

    const previousText = doc.extractedText || '';

    // Run real text extraction and normalization
    const extractionResult = await extractionService.extractText(
      targetFilePath,
      doc.fileType
    );

    doc.extractedText = extractionResult.text || '';
    doc.pageCount = extractionResult.pageCount || 1;
    doc.extractionMethod = extractionResult.method || 'unknown';

    // Embed and store document chunks (reuse existing embeddings if text is unchanged)
    if (doc.extractedText && doc.extractedText.trim().length > 0) {
      const existingChunks = previousText === doc.extractedText
        ? await DocumentChunk.countDocuments({ documentId: doc._id, userId: doc.userId })
        : 0;
      if (existingChunks > 0) {
        console.log(`[ProcessingJob] Document ${documentId}: reusing ${existingChunks} existing chunk embeddings.`);
      } else {
        console.log(`[ProcessingJob] Document ${documentId}: chunking and generating embeddings...`);
        await embeddingService.embedAndStoreDocumentChunks({
          documentId: doc._id,
          userId: doc.userId,
          text: doc.extractedText
        });
      }
    }

    // Step 2: Update status to 'analyzing'
    doc.status = 'analyzing';
    await doc.save();
    console.log(`[ProcessingJob] Document ${documentId}: status -> analyzing (method: ${doc.extractionMethod})`);

    // Step 3: Analysis Pipeline
    console.log(`[ProcessingJob] Document ${documentId}: running LLM document analysis...`);
    if (doc.extractedText && doc.extractedText.trim().length > 0) {
      const analysisOutput = await analysisService.analyzeDocument(doc.extractedText, {
        language: doc.language || 'English'
      });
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

    // Step 4: Generate Reminders from keyDates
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
    if (doc && mongoose.connection.readyState === 1) {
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
 * In-process asynchronous FIFO queue to process documents with active job tracking and graceful draining.
 */
class InProcessQueue {
  constructor(concurrency = 2) {
    this.queue = [];
    this.activeJobs = new Set();
    this.concurrency = concurrency;
    this.drainResolvers = [];
  }

  isProcessing(documentId) {
    const idStr = documentId.toString();
    return this.activeJobs.has(idStr) || this.queue.includes(idStr);
  }

  enqueue(documentId) {
    const idStr = documentId.toString();
    if (this.isProcessing(idStr)) {
      console.log(`[InProcessQueue] Document ${idStr} is already queued or active. Skipping duplicate enqueue.`);
      return;
    }
    this.queue.push(idStr);
    console.log(`[InProcessQueue] Enqueued document ${idStr}. Queue length: ${this.queue.length}`);
    this.processNext();
  }

  async processNext() {
    if (this.activeJobs.size >= this.concurrency || this.queue.length === 0) {
      if (this.activeJobs.size === 0 && this.queue.length === 0) {
        this.notifyDrain();
      }
      return;
    }

    const nextId = this.queue.shift();
    this.activeJobs.add(nextId);

    try {
      await executeProcessingJob(nextId);
    } catch (err) {
      console.error(`[InProcessQueue] Uncaught error processing ${nextId}:`, err);
    } finally {
      this.activeJobs.delete(nextId);
      if (this.activeJobs.size === 0 && this.queue.length === 0) {
        this.notifyDrain();
      }
      setImmediate(() => this.processNext());
    }
  }

  notifyDrain() {
    while (this.drainResolvers.length > 0) {
      const resolve = this.drainResolvers.shift();
      resolve();
    }
  }

  /**
   * Awaits completion of all queued and active jobs, bounded by timeoutMs.
   */
  async drain(timeoutMs = 5000) {
    if (this.activeJobs.size === 0 && this.queue.length === 0) {
      return;
    }
    return new Promise((resolve) => {
      let timer = null;
      const onDrain = () => {
        if (timer) clearTimeout(timer);
        resolve();
      };
      this.drainResolvers.push(onDrain);

      if (timeoutMs > 0) {
        timer = setTimeout(() => {
          const idx = this.drainResolvers.indexOf(onDrain);
          if (idx !== -1) this.drainResolvers.splice(idx, 1);
          console.warn(`[InProcessQueue] drain timed out after ${timeoutMs}ms (${this.activeJobs.size} active, ${this.queue.length} queued).`);
          resolve();
        }, timeoutMs);
      }
    });
  }

  clear() {
    this.queue = [];
  }
}

const processingQueue = new InProcessQueue(2);

function enqueueProcessingJob(documentId) {
  processingQueue.enqueue(documentId);
}

/**
 * Safely recovers documents interrupted during a previous server execution.
 * Finds documents stuck in transitional states and re-enqueues them,
 * ensuring no duplicate processing or corruption.
 */
async function recoverInterruptedJobs() {
  if (mongoose.connection.readyState !== 1) {
    console.warn('[ProcessingJob] Cannot recover jobs: database not connected.');
    return 0;
  }

  try {
    const stuckDocs = await Document.find({
      status: { $in: ['uploaded', 'extracting', 'analyzing', 'processing'] }
    }).select('_id status');

    let recoveredCount = 0;
    for (const doc of stuckDocs) {
      if (!processingQueue.isProcessing(doc._id)) {
        console.log(`[ProcessingJob] Recovering interrupted document ${doc._id} (previous status: ${doc.status})`);
        processingQueue.enqueue(doc._id);
        recoveredCount++;
      }
    }
    return recoveredCount;
  } catch (err) {
    console.error('[ProcessingJob] Error during startup recovery:', err.message);
    return 0;
  }
}

module.exports = {
  enqueueProcessingJob,
  executeProcessingJob,
  recoverInterruptedJobs,
  processingQueue,
  InProcessQueue
};
