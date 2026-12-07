import fs from 'fs';
import nodemailer from 'nodemailer';
import { ENV } from '../config/env.js';
import { isDbConnected, getMongoUri } from '../config/db.js';
import { EmailLog } from '../models/EmailLog.js';
import { WhatsAppLog } from '../models/WhatsAppLog.js';
import { ApiError } from '../utils/ApiError.js';
import { formatEmailHtml, htmlToPlainText, sleep } from '../utils/emailFormatter.js';
import { getDetectedResume } from './resumeService.js';

function createTransporter() {
  if (!ENV.EMAIL || !ENV.PASSKEY) {
    throw new ApiError(400, 'EMAIL and PASSKEY must be configured in your .env file.');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user: ENV.EMAIL, pass: ENV.PASSKEY }
  });
}

export async function getSystemStatus() {
  const resume = getDetectedResume();
  const emailConfigured = Boolean(ENV.EMAIL && ENV.PASSKEY);
  const mongoConnected = isDbConnected();

  let totalSentCount = 0;
  let totalWhatsAppCount = 0;
  if (mongoConnected) {
    try {
      const [distinctEmails, distinctPhones] = await Promise.all([
        EmailLog.distinct('email', { status: 'sent' }),
        WhatsAppLog.distinct('phone', { status: 'sent' })
      ]);
      totalSentCount = distinctEmails.length;
      totalWhatsAppCount = distinctPhones.length;
    } catch {
      totalSentCount = 0;
      totalWhatsAppCount = 0;
    }
  }

  return {
    mongoConnected,
    mongoUri: getMongoUri(),
    emailConfigured,
    senderEmail: ENV.EMAIL
      ? `${ENV.EMAIL.slice(0, 3)}***@${ENV.EMAIL.split('@')[1] || ''}`
      : null,
    resume,
    totalSentCount,
    totalWhatsAppCount
  };
}

export async function checkDuplicateEmails(emails) {
  if (emails.length === 0) {
    return { parsedCount: 0, newEmails: [], existingEmails: [] };
  }

  if (!isDbConnected()) {
    return {
      parsedCount: emails.length,
      newEmails: emails,
      existingEmails: [],
      warning: 'MongoDB is currently disconnected. Cannot check for duplicates.'
    };
  }

  const records = await EmailLog.find({
    email: { $in: emails },
    status: 'sent'
  }).select('email sentAt');

  const existingSet = new Set(records.map((r) => r.email.toLowerCase()));
  return {
    parsedCount: emails.length,
    newEmails: emails.filter((e) => !existingSet.has(e)),
    existingEmails: emails.filter((e) => existingSet.has(e))
  };
}

export async function sendBulkOutreach({ emails, subject, body }) {
  const transporter = createTransporter();
  const detectedResume = getDetectedResume();
  const attachments = [];

  if (detectedResume && fs.existsSync(detectedResume.path)) {
    attachments.push({
      filename: detectedResume.filename,
      path: detectedResume.path
    });
  }

  let newEmails = emails;
  let skippedDuplicates = [];
  const mongoConnected = isDbConnected();

  if (mongoConnected) {
    const alreadySent = await EmailLog.find({
      email: { $in: emails },
      status: 'sent'
    }).select('email');

    const sentSet = new Set(alreadySent.map((r) => r.email.toLowerCase()));
    skippedDuplicates = emails.filter((e) => sentSet.has(e));
    newEmails = emails.filter((e) => !sentSet.has(e));
  }

  if (newEmails.length === 0) {
    return {
      message: 'All provided emails have already been contacted previously. No emails sent.',
      sent: [],
      skippedDuplicates,
      failed: []
    };
  }

  const sent = [];
  const failed = [];
  const htmlContent = formatEmailHtml(body);
  const plainText = /<[a-z][\s\S]*>/i.test(body) ? htmlToPlainText(body) : body;
  const bodyPreview = plainText.slice(0, 150);

  for (let i = 0; i < newEmails.length; i++) {
    const targetEmail = newEmails[i];
    try {
      await transporter.sendMail({
        from: `"Suraj Nyavanandi" <${ENV.EMAIL}>`,
        to: targetEmail,
        subject: subject.trim(),
        text: plainText,
        html: htmlContent,
        attachments
      });

      sent.push(targetEmail);

      if (mongoConnected) {
        await EmailLog.findOneAndUpdate(
          { email: targetEmail, status: 'sent' },
          {
            email: targetEmail,
            subject: subject.trim(),
            bodyPreview,
            resumeAttached: detectedResume ? detectedResume.filename : null,
            status: 'sent',
            error: null,
            sentAt: new Date()
          },
          { upsert: true, new: true }
        );
      }
    } catch (sendError) {
      failed.push({ email: targetEmail, error: sendError.message });

      if (mongoConnected) {
        await EmailLog.create({
          email: targetEmail,
          subject: subject.trim(),
          bodyPreview,
          resumeAttached: detectedResume ? detectedResume.filename : null,
          status: 'failed',
          error: sendError.message,
          sentAt: new Date()
        });
      }
    }

    // Small delay between emails to reduce spam-filter triggers
    if (i < newEmails.length - 1) {
      await sleep(700);
    }
  }

  return {
    message: `Finished dispatching: ${sent.length} sent, ${skippedDuplicates.length} duplicates skipped, ${failed.length} failed.`,
    sent,
    skippedDuplicates,
    failed,
    resumeAttached: detectedResume ? detectedResume.filename : null
  };
}

export async function getOutreachHistory() {
  if (!isDbConnected()) {
    return { history: [], total: 0, mongoConnected: false };
  }

  const history = await EmailLog.find().sort({ sentAt: -1 });
  const distinctEmails = await EmailLog.distinct('email', { status: 'sent' });
  return { history, total: distinctEmails.length, mongoConnected: true };
}

export async function deleteOutreachLog(id) {
  if (!isDbConnected()) {
    throw new ApiError(400, 'MongoDB not connected.');
  }

  await EmailLog.findByIdAndDelete(id);
  return { success: true };
}

export async function checkDuplicatePhones(phones) {
  if (phones.length === 0) {
    return { parsedCount: 0, newPhones: [], existingPhones: [] };
  }

  if (!isDbConnected()) {
    return {
      parsedCount: phones.length,
      newPhones: phones,
      existingPhones: [],
      warning: 'MongoDB is currently disconnected. Cannot check for duplicate numbers.'
    };
  }

  const records = await WhatsAppLog.find({
    phone: { $in: phones },
    status: 'sent'
  }).select('phone sentAt');

  const existingSet = new Set(records.map((r) => r.phone));
  return {
    parsedCount: phones.length,
    newPhones: phones.filter((p) => !existingSet.has(p)),
    existingPhones: phones.filter((p) => existingSet.has(p))
  };
}

export async function logWhatsAppOutreach({ phones, message }) {
  const mongoConnected = isDbConnected();
  const messagePreview = (message || '').slice(0, 150);
  let newPhones = phones;
  let skippedDuplicates = [];

  if (mongoConnected) {
    const alreadySent = await WhatsAppLog.find({
      phone: { $in: phones },
      status: 'sent'
    }).select('phone');

    const sentSet = new Set(alreadySent.map((r) => r.phone));
    skippedDuplicates = phones.filter((p) => sentSet.has(p));
    newPhones = phones.filter((p) => !sentSet.has(p));

    await Promise.all(
      newPhones.map((phone) =>
        WhatsAppLog.findOneAndUpdate(
          { phone, status: 'sent' },
          { phone, messagePreview, status: 'sent', sentAt: new Date() },
          { upsert: true, new: true }
        )
      )
    );
  }

  return {
    logged: newPhones,
    skippedDuplicates
  };
}

export async function getWhatsAppHistory() {
  if (!isDbConnected()) {
    return { history: [], total: 0, mongoConnected: false };
  }

  const history = await WhatsAppLog.find().sort({ sentAt: -1 });
  const distinctPhones = await WhatsAppLog.distinct('phone', { status: 'sent' });
  return { history, total: distinctPhones.length, mongoConnected: true };
}

export async function deleteWhatsAppLog(id) {
  if (!isDbConnected()) {
    throw new ApiError(400, 'MongoDB not connected.');
  }

  await WhatsAppLog.findByIdAndDelete(id);
  return { success: true };
}
