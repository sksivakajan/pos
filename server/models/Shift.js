const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema(
  {
    cashier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    openedAt: { type: Date, default: Date.now },
    closedAt: { type: Date },
    openingCash: { type: Number, required: true, min: 0 },
    closingCash: { type: Number },
    expectedCash: { type: Number },
    discrepancy: { type: Number },
    totalSales: { type: Number, default: 0 },
    totalTransactions: { type: Number, default: 0 },
    cashSales: { type: Number, default: 0 },
    cardSales: { type: Number, default: 0 },
    payhereSales: { type: Number, default: 0 },
    cashIns: [{ amount: Number, note: String, time: { type: Date, default: Date.now } }],
    cashOuts: [{ amount: Number, note: String, time: { type: Date, default: Date.now } }],
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Shift', shiftSchema);
