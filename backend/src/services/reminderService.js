const cron = require('node-cron');
const nodemailer = require('nodemailer');
const Reminder = require('../models/Reminder');
const User = require('../models/User');

class ReminderService {
  constructor() {
    this.smtpHost = process.env.SMTP_HOST;
    this.smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
    this.smtpUser = process.env.SMTP_USER;
    this.smtpPass = process.env.SMTP_PASS;
    this.fromEmail = process.env.FROM_EMAIL || '"LegalMitra Alerts" <no-reply@legalmitra.com>';

    this.transporter = null;
    this.initTransporter();
  }

  initTransporter() {
    if (this.smtpHost && this.smtpUser) {
      try {
        this.transporter = nodemailer.createTransport({
          host: this.smtpHost,
          port: this.smtpPort,
          secure: this.smtpPort === 465,
          auth: {
            user: this.smtpUser,
            pass: this.smtpPass
          }
        });
      } catch (err) {
        console.warn('[ReminderService] Failed to initialize Nodemailer transporter:', err.message);
      }
    }
  }

  /**
   * Generates Reminder documents from analysis.keyDates for an analyzed document.
   * Skips invalid or past dates.
   */
  async generateRemindersForDocument({ userId, documentId, keyDates }) {
    if (!Array.isArray(keyDates) || keyDates.length === 0) return [];

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const createdReminders = [];

    for (const item of keyDates) {
      if (!item.date || typeof item.date !== 'string') continue;

      const parsedDate = new Date(item.date);
      if (isNaN(parsedDate.getTime())) {
        continue; // Skip invalid dates
      }

      // Skip dates in the past
      if (parsedDate < todayMidnight) {
        continue;
      }

      const label = item.label || 'Legal Deadline';

      // Avoid creating duplicates for the exact same reminder
      const existing = await Reminder.findOne({
        userId,
        documentId,
        label,
        date: parsedDate
      });

      if (!existing) {
        const reminder = await Reminder.create({
          userId,
          documentId,
          label,
          date: parsedDate,
          note: item.note || null,
          notified: false,
          dismissed: false
        });
        createdReminders.push(reminder);
      }
    }

    if (createdReminders.length > 0) {
      console.log(`[ReminderService] Generated ${createdReminders.length} upcoming reminders for doc ${documentId}`);
    }

    return createdReminders;
  }

  /**
   * Checks daily for active reminders due today, in 1 day, or in 7 days, and sends email alerts.
   */
  async checkAndSendDueReminders() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Calculate windows for today, 1 day, and 7 days
    const windowDays = [0, 1, 7];
    const targetDates = windowDays.map((d) => {
      const dt = new Date(today);
      dt.setDate(dt.getDate() + d);
      return {
        daysAhead: d,
        start: new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0),
        end: new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 23, 59, 59)
      };
    });

    for (const target of targetDates) {
      const dueReminders = await Reminder.find({
        dismissed: false,
        notified: false,
        date: { $gte: target.start, $lte: target.end }
      }).populate('userId documentId');

      for (const rem of dueReminders) {
        if (!rem.userId || !rem.userId.email) continue;

        const timingLabel = target.daysAhead === 0 ? 'TODAY' : target.daysAhead === 1 ? 'TOMORROW' : 'IN 7 DAYS';
        await this.dispatchReminderEmail({
          user: rem.userId,
          reminder: rem,
          timingLabel
        });

        // Mark notified so we don't spam
        rem.notified = true;
        await rem.save();
      }
    }
  }

  async dispatchReminderEmail({ user, reminder, timingLabel }) {
    const docTitle = reminder.documentId?.title || reminder.documentId?.originalFileName || 'Your Legal Document';
    const dueDateStr = reminder.date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const subject = `[LegalMitra Alert] Deadline Due ${timingLabel}: ${reminder.label}`;
    const textBody = `Hello ${user.name || 'there'},\n\nThis is an automated deadline reminder for your document "${docTitle}".\n\nDeadline: ${reminder.label}\nDate: ${dueDateStr} (${timingLabel})\n${reminder.note ? `Note: ${reminder.note}\n` : ''}\nPlease review this action item in your LegalMitra dashboard.\n\nBest regards,\nLegalMitra Team`;

    if (this.transporter) {
      try {
        await this.transporter.sendMail({
          from: this.fromEmail,
          to: user.email,
          subject,
          text: textBody
        });
        console.log(`[ReminderService] Sent reminder email to ${user.email} for "${reminder.label}"`);
      } catch (err) {
        console.error(`[ReminderService] Error sending email to ${user.email}:`, err.message);
      }
    } else {
      // Dev/Test mode logging (metadata only to prevent leaking document details)
      console.log(`[ReminderService / Dev Simulation] Notification dispatched: recipient=${user.email}, reminderId=${reminder._id}, label="${reminder.label}"`);
    }
  }

  /**
   * Initializes daily cron job at 9:00 AM.
   */
  startCron() {
    // Schedule check every day at 09:00 AM
    cron.schedule('0 9 * * *', async () => {
      console.log('[ReminderService] Running daily scheduled deadline checks...');
      try {
        await this.checkAndSendDueReminders();
      } catch (err) {
        console.error('[ReminderService] Daily cron check error:', err.message);
      }
    });
    console.log('[ReminderService] Daily deadline cron scheduler initialized (09:00 AM).');
  }
}

const reminderService = new ReminderService();

module.exports = {
  reminderService,
  ReminderService
};
