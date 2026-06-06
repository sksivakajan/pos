const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    totalSpent: { type: Number, default: 0, min: 0 },
    visitCount: { type: Number, default: 0 },
    tier: { type: String, enum: ['regular', 'silver', 'gold', 'vip'], default: 'regular' },
    birthday: { type: Date },
    storeCredit: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

customerSchema.methods.updateTier = function () {
  if (this.loyaltyPoints >= 10000) this.tier = 'vip';
  else if (this.loyaltyPoints >= 5000) this.tier = 'gold';
  else if (this.loyaltyPoints >= 1000) this.tier = 'silver';
  else this.tier = 'regular';
};

module.exports = mongoose.model('Customer', customerSchema);
