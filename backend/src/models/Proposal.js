import mongoose from 'mongoose';

const proposalSchema = new mongoose.Schema(
  {
    rfpId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RFP',
      required: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
    },
    emailContent: {
      type: String,
      default: '',
    },
    emailAttachments: [
      {
        filename: String,
        content: String,
      },
    ],
    parsedData: {
      price: Number,
      currency: String,
      paymentTerms: String,
      deliveryTimeline: String,
      warranty: String,
      technicalSpecs: String,
      notes: String,
      completeness: {
        type: Number,
        min: 0,
        max: 100,
      },
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    evaluation: {
      summary: String,
      strengths: [String],
      weaknesses: [String],
      recommendation: String,
    },
    status: {
      type: String,
      enum: ['received', 'parsed', 'evaluated', 'selected', 'rejected'],
      default: 'received',
    },
    receivedAt: {
      type: Date,
      default: Date.now,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Proposal', proposalSchema);
