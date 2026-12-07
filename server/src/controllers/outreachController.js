import * as outreachService from '../services/outreachService.js';

export async function getStatus(req, res, next) {
  try {
    const status = await outreachService.getSystemStatus();
    res.json(status);
  } catch (err) {
    next(err);
  }
}

export async function checkDuplicates(req, res, next) {
  try {
    const result = await outreachService.checkDuplicateEmails(req.cleanedEmails);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function sendBulk(req, res, next) {
  try {
    const { subject, body } = req.body;
    const result = await outreachService.sendBulkOutreach({
      emails: req.cleanedEmails,
      subject,
      body
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req, res, next) {
  try {
    const result = await outreachService.getOutreachHistory();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteHistoryItem(req, res, next) {
  try {
    const result = await outreachService.deleteOutreachLog(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function checkWhatsAppDuplicates(req, res, next) {
  try {
    const result = await outreachService.checkDuplicatePhones(req.cleanedPhones);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function logWhatsApp(req, res, next) {
  try {
    const result = await outreachService.logWhatsAppOutreach({
      phones: req.cleanedPhones,
      message: req.body.message
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getWhatsAppHistory(req, res, next) {
  try {
    const result = await outreachService.getWhatsAppHistory();
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function deleteWhatsAppHistoryItem(req, res, next) {
  try {
    const result = await outreachService.deleteWhatsAppLog(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
