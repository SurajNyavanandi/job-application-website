import { Router } from 'express';
import * as outreachController from '../controllers/outreachController.js';
import {
  validateCheckDuplicates,
  validateSendBulk,
  validateHistoryId,
  validateCheckWhatsAppDuplicates,
  validateLogWhatsApp
} from '../validators/outreachValidator.js';

const router = Router();

router.get('/status', outreachController.getStatus);
router.post('/check-duplicates', validateCheckDuplicates, outreachController.checkDuplicates);
router.post('/send-bulk', validateSendBulk, outreachController.sendBulk);
router.get('/history', outreachController.getHistory);
router.delete('/history/:id', validateHistoryId, outreachController.deleteHistoryItem);

router.post('/whatsapp/check-duplicates', validateCheckWhatsAppDuplicates, outreachController.checkWhatsAppDuplicates);
router.post('/whatsapp/log', validateLogWhatsApp, outreachController.logWhatsApp);
router.get('/whatsapp/history', outreachController.getWhatsAppHistory);
router.delete('/whatsapp/history/:id', validateHistoryId, outreachController.deleteWhatsAppHistoryItem);

export default router;
