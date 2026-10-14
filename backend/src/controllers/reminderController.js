const mongoose = require('mongoose');
const Reminder = require('../models/Reminder');

/**
 * Returns active (non-dismissed) reminders for the authenticated user.
 */
const getReminders = async (req, res, next) => {
  try {
    const reminders = await Reminder.find({
      userId: req.user.id,
      dismissed: false
    })
      .populate('documentId', 'title originalFileName documentType')
      .sort({ date: 1 })
      .lean();

    const now = new Date();
    const formatted = reminders.map((r) => {
      const diffMs = new Date(r.date).getTime() - now.getTime();
      const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      return {
        id: r._id,
        label: r.label,
        date: r.date,
        formattedDate: new Date(r.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }),
        daysRemaining,
        note: r.note,
        notified: r.notified,
        documentId: r.documentId,
        document: r.documentId
          ? {
              id: r.documentId._id,
              title: r.documentId.title || r.documentId.originalFileName,
              type: r.documentId.documentType
            }
          : null
      };
    });

    res.json({
      success: true,
      data: formatted,
      reminders: formatted
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Dismisses a reminder so it no longer appears in the dashboard or triggers alerts.
 */
const dismissReminder = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reminder ID',
        code: 'INVALID_ID'
      });
    }

    const reminder = await Reminder.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { dismissed: true },
      { returnDocument: 'after' }
    );

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found or access denied',
        code: 'NOT_FOUND'
      });
    }

    res.json({
      success: true,
      message: 'Reminder dismissed successfully',
      reminder
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getReminders,
  dismissReminder
};
