const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'error'],
    default: 'processing'
  },
  language: {
    type: String,
    default: 'en'
  },
  analysisResults: {
    title: { type: String },
    date: { type: String },
    summary: [String],
    risks: [{
      title: String,
      description: String,
      dueDate: String
    }],
    actionSteps: [{
      stepNumber: Number,
      title: String,
      description: String,
      actionText: String
    }]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Document', DocumentSchema);
