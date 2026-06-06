export const printReceipt = (sale, settings) => {
  const shopName = settings?.shopName || 'ShopLK Supermarket';
  const address = settings?.address || '';
  const phone = settings?.phone || '';
  const footer = settings?.receiptFooter || 'Thank you! Come again!';

  const existing = document.getElementById('receipt-print-container');
  if (existing) existing.remove();

  const container = document.createElement('div');
  container.id = 'receipt-print-container';
  container.innerHTML = `
    <div id="receipt-print" style="font-family: monospace; font-size: 12px; width: 80mm; padding: 10px;">
      <div style="text-align: center; border-bottom: 1px dashed #000; padding-bottom: 8px; margin-bottom: 8px;">
        <strong style="font-size: 16px;">${shopName}</strong><br/>
        ${address}<br/>
        ${phone}
      </div>
      <div style="margin-bottom: 8px;">
        Receipt: ${sale.receiptNumber}<br/>
        Date: ${new Date(sale.createdAt).toLocaleString('en-LK')}<br/>
        Cashier: ${sale.cashier?.name || 'N/A'}
      </div>
      <div style="border-top: 1px dashed #000; border-bottom: 1px dashed #000; padding: 8px 0; margin-bottom: 8px;">
        ${sale.items.map((item) => `
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>${item.name} x${item.quantity}</span>
            <span>${(item.subtotal || item.price * item.quantity).toFixed(2)}</span>
          </div>
        `).join('')}
      </div>
      <div style="margin-bottom: 8px;">
        <div style="display: flex; justify-content: space-between;"><span>Subtotal:</span><span>${sale.subtotal.toFixed(2)}</span></div>
        ${sale.discountAmount > 0 ? `<div style="display: flex; justify-content: space-between;"><span>Discount:</span><span>-${sale.discountAmount.toFixed(2)}</span></div>` : ''}
        ${sale.couponDiscount > 0 ? `<div style="display: flex; justify-content: space-between;"><span>Coupon:</span><span>-${sale.couponDiscount.toFixed(2)}</span></div>` : ''}
        ${sale.tax > 0 ? `<div style="display: flex; justify-content: space-between;"><span>Tax:</span><span>${sale.tax.toFixed(2)}</span></div>` : ''}
        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 14px; margin-top: 4px;">
          <span>TOTAL:</span><span>LKR ${sale.totalAmount.toFixed(2)}</span>
        </div>
      </div>
      ${sale.paymentMethod === 'cash' ? `
        <div style="border-top: 1px dashed #000; padding-top: 8px; margin-bottom: 8px;">
          <div style="display: flex; justify-content: space-between;"><span>Cash Received:</span><span>${sale.cashReceived.toFixed(2)}</span></div>
          <div style="display: flex; justify-content: space-between;"><span>Change:</span><span>${sale.changeGiven.toFixed(2)}</span></div>
        </div>
      ` : `<div style="margin-bottom: 8px;">Payment: ${sale.paymentMethod}</div>`}
      <div style="text-align: center; border-top: 1px dashed #000; padding-top: 8px;">
        ${footer}<br/>
        ${sale.loyaltyPointsEarned > 0 ? `Loyalty Points: ${sale.loyaltyPointsEarned} earned` : ''}
        ${sale.customer?.loyaltyPoints ? `<br/>Total Points: ${sale.customer.loyaltyPoints}` : ''}
      </div>
    </div>
  `;

  document.body.appendChild(container);

  try {
    window.print();
  } finally {
    setTimeout(() => container.remove(), 500);
  }
};

export const generateReceiptPDF = async (sale, settings) => {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF();
  const shopName = settings?.shopName || 'ShopLK Supermarket';

  doc.setFontSize(18);
  doc.text(shopName, 105, 20, { align: 'center' });
  doc.setFontSize(10);
  doc.text(settings?.address || '', 105, 28, { align: 'center' });
  doc.text(`Receipt: ${sale.receiptNumber}`, 14, 40);
  doc.text(`Date: ${new Date(sale.createdAt).toLocaleString('en-LK')}`, 14, 46);
  doc.text(`Cashier: ${sale.cashier?.name || 'N/A'}`, 14, 52);

  autoTable(doc, {
    startY: 60,
    head: [['Product', 'Qty', 'Price', 'Total']],
    body: sale.items.map((item) => [
      item.name,
      item.quantity,
      item.price.toFixed(2),
      (item.subtotal || item.price * item.quantity).toFixed(2),
    ]),
  });

  const finalY = doc.lastAutoTable.finalY + 10;
  doc.text(`Subtotal: LKR ${sale.subtotal.toFixed(2)}`, 140, finalY);
  doc.text(`Total: LKR ${sale.totalAmount.toFixed(2)}`, 140, finalY + 8);
  doc.text(`Payment: ${sale.paymentMethod}`, 140, finalY + 16);

  doc.save(`${sale.receiptNumber}.pdf`);
};
