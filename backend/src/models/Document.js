const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  title: {
    type: String,
    required: [true, 'Document title is required'],
    trim: true
  },
  originalFileName: {
    type: String,
    required: [true, 'Original file name is required'],
    trim: true
  },
  fileType: {
    type: String,
    required: [true, 'File type is required'],
    trim: true
  },
  fileSize: {
    type: Number,
    required: [true, 'File size is required'],
    min: [0, 'File size cannot be negative']
  },
  documentType: {
    type: String,
    enum: {
      values: [
        'loan_agreement',
        'rental_agreement',
        'employment_contract',
        'insurance_policy',
        'government_notice',
        'land_agreement',
        'gst_notice',
        'property_tax_notice',
        'court_notice',
        'business_contract',
        'other'
      ],
      message: '{VALUE} is not a supported document type'
    },
    default: 'other'
  },
  language: {
    type: String,
    enum: {
      values: ['English', 'Hindi', 'Gujarati', 'Marathi', 'en', 'hi', 'gu', 'mr'],
      message: '{VALUE} is not a supported language'
    },
    default: 'English'
  },
  pageCount: {
    type: Number,
    default: null
  },
  status: {
    type: String,
    enum: {
      values: ['uploaded', 'processing', 'completed', 'failed'],
      message: '{VALUE} is not a valid document status'
    },
    default: 'uploaded',
    index: true
  },
  processingStartedAt: {
    type: Date,
    default: null
  },
  processingCompletedAt: {
    type: Date,
    default: null
  },
  errorMessage: {
    type: String,
    default: null
  },
  analysisResults: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  }
}, {
  timestamps: true
});

// Index for sorting by user and creation date
DocumentSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Document', DocumentSchema);
