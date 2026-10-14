const mongoose = require('mongoose');

const CitationSchema = new mongoose.Schema({
  chunkId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DocumentChunk',
    default: null
  },
  page: {
    type: Number,
    default: 1
  },
  quote: {
    type: String,
    default: ''
  }
}, { _id: false });

const MessageSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  citations: {
    type: [CitationSchema],
    default: []
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

MessageSchema.index({ documentId: 1, timestamp: 1 });

module.exports = mongoose.model('Message', MessageSchema);
