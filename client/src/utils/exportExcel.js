import * as XLSX from 'xlsx';

export const exportToExcel = (data, columns, filename) => {
  const rows = data.map((row) => {
    const obj = {};
    columns.forEach((col) => {
      obj[col.header] = typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor];
    });
    return obj;
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

export const exportSalesReport = (sales) => {
  exportToExcel(
    sales,
    [
      { header: 'Receipt #', accessor: 'receiptNumber' },
      { header: 'Date', accessor: (r) => new Date(r.createdAt).toLocaleString('en-LK') },
      { header: 'Cashier', accessor: (r) => r.cashier?.name || '' },
      { header: 'Customer', accessor: (r) => r.customer?.name || 'Walk-in' },
      { header: 'Payment', accessor: 'paymentMethod' },
      { header: 'Total (LKR)', accessor: (r) => r.totalAmount.toFixed(2) },
    ],
    `sales-report-${new Date().toISOString().slice(0, 10)}`
  );
};

export const exportStockReport = (products) => {
  exportToExcel(
    products,
    [
      { header: 'Product', accessor: 'name' },
      { header: 'Barcode', accessor: 'barcode' },
      { header: 'Category', accessor: (r) => r.category || '' },
      { header: 'Stock', accessor: 'stock' },
      { header: 'Unit', accessor: 'unit' },
      { header: 'Cost (LKR)', accessor: (r) => r.costPrice.toFixed(2) },
      { header: 'Price (LKR)', accessor: (r) => r.price.toFixed(2) },
      { header: 'Stock Value (LKR)', accessor: (r) => r.stockValue.toFixed(2) },
    ],
    `stock-report-${new Date().toISOString().slice(0, 10)}`
  );
};

export const exportCashierReport = (cashiers) => {
  exportToExcel(
    cashiers,
    [
      { header: 'Cashier', accessor: 'name' },
      { header: 'Transactions', accessor: 'transactions' },
      { header: 'Total Sales (LKR)', accessor: (r) => r.totalSales.toFixed(2) },
    ],
    `cashier-report-${new Date().toISOString().slice(0, 10)}`
  );
};
