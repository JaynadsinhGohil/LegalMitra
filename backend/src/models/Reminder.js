const mongoose = require('mongoose');

const ReminderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: [true, 'Document ID is required'],
    index: true
  },
  label: {
    type: String,
    required: [true, 'Reminder label is required'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Due date is required'],
    index: true
  },
  notified: {
    type: Boolean,
    default: false
  },
  dismissed: {
    type: Boolean,
    default: false
  },
  note: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Compound index for active upcoming reminders per user
ReminderSchema.index({ userId: 1, dismissed: 1, date: 1 });

module.exports = mongoose.model('Reminder', ReminderSchema);
