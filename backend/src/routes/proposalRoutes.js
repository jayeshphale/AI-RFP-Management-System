import express from 'express';
import * as proposalController from '../controllers/proposalController.js';

const router = express.Router();

router.post('/send', proposalController.sendRFPToVendors);
router.post('/check', proposalController.checkForProposals);
router.get('/rfp/:rfpId', proposalController.getProposalsByRFP);
router.post('/evaluate/:rfpId', proposalController.evaluateProposals);

export default router;
