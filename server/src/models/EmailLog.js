import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  subject: { type: String, default: '' },
  bodyPreview: { type: String, default: '' },
  resumeAttached: { type: String, default: null },
  sentAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['sent', 'failed'], default: 'sent' },
  error: { type: String, default: null }
});

export const EmailLog = mongoose.model('EmailLog', emailLogSchema);
