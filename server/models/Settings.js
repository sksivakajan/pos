const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    shopName: { type: String, default: 'ShopLK Supermarket' },
    address: { type: String, default: '123 Main Street, Colombo 03' },
    phone: { type: String, default: '+94 11 234 5678' },
    logo: { type: String },
    receiptFooter: { type: String, default: 'Thank you! Come again!' },
    taxPercentage: { type: Number, default: 0 },
    loyaltyPointsPerHundred: { type: Number, default: 1 },
    pointsValuePerHundred: { type: Number, default: 50 },
    lowStockThreshold: { type: Number, default: 5 },
    ownerWhatsApp: { type: String },
    ownerEmail: { type: String },
    thermalPrinterWidth: { type: String, enum: ['58mm', '80mm'], default: '80mm' },
    language: { type: String, enum: ['en', 'si', 'ta'], default: 'en' },
    tierDiscounts: {
      silver: { type: Number, default: 5 },
      gold: { type: Number, default: 10 },
      vip: { type: Number, default: 15 },
    },
    birthdayDiscountPercent: { type: Number, default: 10 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
