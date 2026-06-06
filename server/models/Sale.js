const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  barcode: { type: String },
  price: { type: Number, required: true },
  costPrice: { type: Number, default: 0 },
  quantity: { type: Number, required: true, min: 1 },
  unit: { type: String, default: 'pcs' },
  itemDiscount: { type: Number, default: 0 },
  subtotal: { type: Number, required: true },
});

const saleSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, unique: true },
    cashier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift', required: true },
    items: [saleItemSchema],
    subtotal: { type: Number, required: true },
    discountType: { type: String, enum: ['percentage', 'fixed', 'none'], default: 'none' },
    discountValue: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: 'Coupon' },
    couponDiscount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'payhere', 'loyalty', 'store_credit', 'split'],
      required: true,
    },
    splitPayments: [{ method: String, amount: Number }],
    cashReceived: { type: Number, default: 0 },
    changeGiven: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ['paid', 'pending', 'refunded'], default: 'paid' },
    payhereOrderId: { type: String },
    loyaltyPointsEarned: { type: Number, default: 0 },
    loyaltyPointsRedeemed: { type: Number, default: 0 },
    status: { type: String, enum: ['completed', 'held', 'void', 'refunded'], default: 'completed' },
    note: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Sale', saleSchema);
