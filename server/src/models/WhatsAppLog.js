import mongoose from 'mongoose';

const whatsAppLogSchema = new mongoose.Schema({
  phone: { type: String, required: true, trim: true, index: true },
  messagePreview: { type: String, default: '' },
  sentAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['sent', 'failed'], default: 'sent' }
});

export const WhatsAppLog = mongoose.model('WhatsAppLog', whatsAppLogSchema);
