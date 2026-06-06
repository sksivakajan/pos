const Sale = require('../models/Sale');

const generateReceiptNumber = async () => {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
  const prefix = `POS-${dateStr}-`;

  const lastSale = await Sale.findOne({
    receiptNumber: { $regex: `^${prefix}` },
  })
    .sort({ receiptNumber: -1 })
    .select('receiptNumber');

  let sequence = 1;
  if (lastSale) {
    const lastSeq = parseInt(lastSale.receiptNumber.split('-')[2], 10);
    sequence = lastSeq + 1;
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`;
};

module.exports = generateReceiptNumber;
