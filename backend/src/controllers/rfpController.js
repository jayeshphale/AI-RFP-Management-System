import RFP from '../models/RFP.js';
import { parseNaturalLanguageToRFP } from '../services/aiService.js';

export const createRFPFromNaturalLanguage = async (req, res) => {
  try {
    const { naturalLanguageInput } = req.body;

    if (!naturalLanguageInput || naturalLanguageInput.trim() === '') {
      return res.status(400).json({ error: 'Natural language input is required' });
    }

    // Parse using AI
    const parsedRFP = await parseNaturalLanguageToRFP(naturalLanguageInput);

    // Ensure budget is a number
    if (typeof parsedRFP.budget !== 'number') {
      parsedRFP.budget = parseInt(parsedRFP.budget) || 0;
    }

    // Create RFP document
    const rfp = new RFP({
      ...parsedRFP,
      rawNaturalLanguage: naturalLanguageInput,
      status: 'draft',
    });

    await rfp.save();

    res.status(201).json({
      success: true,
      message: 'RFP created successfully',
      rfp: rfp.toObject(),
    });
  } catch (error) {
    console.error('Error creating RFP:', error);
    res.status(500).json({ error: error.message || 'Failed to create RFP' });
  }
};

export const getRFPs = async (req, res) => {
  try {
    const rfps = await RFP.find().populate('vendorsSelected').sort({ createdAt: -1 });
    res.json({ success: true, rfps });
  } catch (error) {
    console.error('Error fetching RFPs:', error);
    res.status(500).json({ error: 'Failed to fetch RFPs' });
  }
};

export const getRFPById = async (req, res) => {
  try {
    const { id } = req.params;
    const rfp = await RFP.findById(id).populate('vendorsSelected');

    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    res.json({ success: true, rfp });
  } catch (error) {
    console.error('Error fetching RFP:', error);
    res.status(500).json({ error: 'Failed to fetch RFP' });
  }
};

export const updateRFP = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const rfp = await RFP.findByIdAndUpdate(id, updates, { new: true }).populate('vendorsSelected');

    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    res.json({ success: true, message: 'RFP updated successfully', rfp });
  } catch (error) {
    console.error('Error updating RFP:', error);
    res.status(500).json({ error: 'Failed to update RFP' });
  }
};

export const deleteRFP = async (req, res) => {
  try {
    const { id } = req.params;
    const rfp = await RFP.findByIdAndDelete(id);

    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    res.json({ success: true, message: 'RFP deleted successfully' });
  } catch (error) {
    console.error('Error deleting RFP:', error);
    res.status(500).json({ error: 'Failed to delete RFP' });
  }
};
