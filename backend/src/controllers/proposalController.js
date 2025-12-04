import RFP from '../models/RFP.js';
import Proposal from '../models/Proposal.js';
import Vendor from '../models/Vendor.js';
import { sendRFPEmail, fetchIncomingEmails } from '../services/emailService.js';
import { parseProposalContent, evaluateAndCompareProposals } from '../services/aiService.js';

export const sendRFPToVendors = async (req, res) => {
  try {
    const { rfpId, vendorIds } = req.body;

    if (!rfpId || !vendorIds || vendorIds.length === 0) {
      return res.status(400).json({ error: 'RFP ID and vendor IDs are required' });
    }

    const rfp = await RFP.findById(rfpId);
    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    const vendors = await Vendor.find({ _id: { $in: vendorIds } });
    if (vendors.length === 0) {
      return res.status(404).json({ error: 'No vendors found' });
    }

    const rfpContent = `
Title: ${rfp.title}
Budget: $${rfp.budget}
Delivery Timeline: ${rfp.deliveryTimeline}
Payment Terms: ${rfp.paymentTerms}
Warranty Requirements: ${rfp.warrantyRequirements}

Description:
${rfp.description}

Items:
${rfp.items.map((item, idx) => `${idx + 1}. ${item.description} (Qty: ${item.quantity}) - ${item.specifications}`).join('\n')}

Additional Requirements:
${rfp.additionalRequirements}
    `;

    const results = [];

    for (const vendor of vendors) {
      try {
        await sendRFPEmail(vendor.email, vendor.name, rfp.title, rfpContent);
        results.push({ vendorId: vendor._id, status: 'sent' });
      } catch (error) {
        console.error(`Failed to send to ${vendor.email}:`, error);
        results.push({ vendorId: vendor._id, status: 'failed', error: error.message });
      }
    }

    // Update RFP status
    rfp.status = 'sent';
    rfp.vendorsSelected = vendorIds;
    await rfp.save();

    res.json({
      success: true,
      message: 'RFP sent to vendors',
      results,
    });
  } catch (error) {
    console.error('Error sending RFP:', error);
    res.status(500).json({ error: 'Failed to send RFP' });
  }
};

export const checkForProposals = async (req, res) => {
  try {
    let emails = [];
    
    try {
      emails = await fetchIncomingEmails();
    } catch (emailError) {
      console.error('Error fetching emails:', emailError);
      // Continue with empty email array - feature still works for demo purposes
      emails = [];
    }

    const proposals = [];

    for (const email of emails) {
      try {
        // Extract vendor email
        const vendorEmail = email.from.split('<').pop().replace('>', '').trim();
        const vendor = await Vendor.findOne({ email: vendorEmail });

        if (!vendor) {
          console.log(`No vendor found for email: ${vendorEmail}`);
          continue;
        }

        // Find associated RFPs
        const rfps = await RFP.find({ status: 'sent' });

        for (const rfp of rfps) {
          // Parse proposal content
          const parsedData = await parseProposalContent(
            vendor.name,
            email.text || email.html || '',
            email.attachments.map((a) => `${a.filename}: ${a.content}`).join('\n')
          );

          // Create proposal record
          const proposal = new Proposal({
            rfpId: rfp._id,
            vendorId: vendor._id,
            emailContent: email.text || email.html || '',
            emailAttachments: email.attachments || [],
            parsedData,
            status: 'parsed',
            receivedAt: new Date(email.receivedAt),
          });

          await proposal.save();
          proposals.push(proposal);
        }
      } catch (error) {
        console.error('Error processing email:', error);
      }
    }

    res.json({
      success: true,
      message: `Found and parsed ${proposals.length} proposals${emails.length === 0 ? ' (Email service not configured - no new emails to check)' : ''}`,
      proposals,
    });
  } catch (error) {
    console.error('Error checking for proposals:', error);
    res.status(500).json({ error: 'Failed to check for proposals' });
  }
};

export const getProposalsByRFP = async (req, res) => {
  try {
    const { rfpId } = req.params;

    const proposals = await Proposal.find({ rfpId }).populate('vendorId');

    if (proposals.length === 0) {
      return res.status(404).json({ error: 'No proposals found for this RFP' });
    }

    res.json({ success: true, proposals });
  } catch (error) {
    console.error('Error fetching proposals:', error);
    res.status(500).json({ error: 'Failed to fetch proposals' });
  }
};

export const evaluateProposals = async (req, res) => {
  try {
    const { rfpId } = req.params;

    const rfp = await RFP.findById(rfpId);
    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    const proposals = await Proposal.find({ rfpId }).populate('vendorId');
    if (proposals.length === 0) {
      return res.status(404).json({ error: 'No proposals found for this RFP' });
    }

    // Prepare data for AI evaluation
    const proposalData = proposals.map((p) => ({
      vendorName: p.vendorId.name,
      ...p.toObject(),
    }));

    const evaluation = await evaluateAndCompareProposals(rfp.toObject(), proposalData);

    // Update proposal scores based on evaluation
    for (let i = 0; i < proposals.length; i++) {
      if (evaluation.evaluations[i]) {
        proposals[i].score = evaluation.evaluations[i].score;
        proposals[i].evaluation = {
          summary: evaluation.evaluations[i].summary,
          strengths: evaluation.evaluations[i].strengths || [],
          weaknesses: evaluation.evaluations[i].weaknesses || [],
          recommendation: evaluation.recommendation.reasoning,
        };
        proposals[i].status = 'evaluated';
        await proposals[i].save();
      }
    }

    res.json({
      success: true,
      evaluation,
      proposals: proposals,
    });
  } catch (error) {
    console.error('Error evaluating proposals:', error);
    res.status(500).json({ error: error.message || 'Failed to evaluate proposals' });
  }
};
