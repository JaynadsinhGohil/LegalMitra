const mongoose = require('mongoose');

const DocumentChunkSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: [true, 'Document ID is required'],
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  chunkIndex: {
    type: Number,
    required: true,
    default: 0
  },
  page: {
    type: Number,
    required: true,
    default: 1
  },
  text: {
    type: String,
    required: [true, 'Chunk text is required']
  },
  embedding: {
    type: [Number],
    required: true,
    default: []
  }
}, {
  timestamps: true
});

// Compound index for tenant-scoped lookups
DocumentChunkSchema.index({ documentId: 1, userId: 1 });

module.exports = mongoose.model('DocumentChunk', DocumentChunkSchema);
