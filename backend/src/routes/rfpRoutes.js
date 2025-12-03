import express from 'express';
import * as rfpController from '../controllers/rfpController.js';

const router = express.Router();

router.post('/', rfpController.createRFPFromNaturalLanguage);
router.get('/', rfpController.getRFPs);
router.get('/:id', rfpController.getRFPById);
router.put('/:id', rfpController.updateRFP);
router.delete('/:id', rfpController.deleteRFP);

export default router;
