import mongoose from 'mongoose';

const rfpSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    budget: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    items: [
      {
        description: String,
        quantity: Number,
        specifications: String,
      },
    ],
    deliveryTimeline: {
      type: String,
      default: '',
    },
    paymentTerms: {
      type: String,
      default: '',
    },
    warrantyRequirements: {
      type: String,
      default: '',
    },
    additionalRequirements: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'sent', 'closed'],
      default: 'draft',
    },
    vendorsSelected: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
      },
    ],
    rawNaturalLanguage: {
      type: String,
      default: '',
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

export default mongoose.model('RFP', rfpSchema);
