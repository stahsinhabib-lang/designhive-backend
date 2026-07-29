const mongoose = require('mongoose');

const pricingSchema = new mongoose.Schema(
  {
    tier: { type: String, required: true, trim: true },
    amount: { type: String, required: true, trim: true },
    unit: { type: String, default: '/ project', trim: true },
    features: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Pricing', pricingSchema);
