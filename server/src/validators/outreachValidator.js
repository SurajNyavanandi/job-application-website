import { ApiError } from '../utils/ApiError.js';
import { extractCleanEmails } from '../utils/emailParser.js';
import { extractCleanPhones } from '../utils/phoneParser.js';

export function validateCheckDuplicates(req, res, next) {
  req.cleanedEmails = extractCleanEmails(req.body?.recipients);
  next();
}

export function validateSendBulk(req, res, next) {
  const { recipients, subject, body } = req.body || {};

  if (!subject?.trim()) {
    return next(new ApiError(400, 'Subject is required.'));
  }
  if (!body?.trim()) {
    return next(new ApiError(400, 'Email content is required.'));
  }

  const emails = extractCleanEmails(recipients);
  if (emails.length === 0) {
    return next(new ApiError(400, 'Please provide at least one valid recipient email address.'));
  }

  req.cleanedEmails = emails;
  next();
}

export function validateHistoryId(req, res, next) {
  if (!req.params?.id) {
    return next(new ApiError(400, 'History entry ID is required.'));
  }
  next();
}

export function validateCheckWhatsAppDuplicates(req, res, next) {
  req.cleanedPhones = extractCleanPhones(req.body?.recipients);
  next();
}

export function validateLogWhatsApp(req, res, next) {
  const { recipients, message } = req.body || {};

  if (!message?.trim()) {
    return next(new ApiError(400, 'WhatsApp message is required.'));
  }

  const phones = extractCleanPhones(recipients);
  if (phones.length === 0) {
    return next(new ApiError(400, 'Please provide at least one valid mobile number.'));
  }

  req.cleanedPhones = phones;
  next();
}
