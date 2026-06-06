import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/helpers';
import { exportStockReport } from '../../utils/exportExcel';

const AdminStock = () => {
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [expiring, setExpiring] = useState([]);

  useEffect(() => {
    api.get('/reports/stock').then(({ data }) => setProducts(data.products));
    api.get('/products/low-stock').then(({ data }) => setLowStock(data));
    api.get('/products/expiring').then(({ data }) => setExpiring(data));
  }, []);

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Stock Management</h1>
        <div className="flex gap-2">
          <button onClick={() => exportStockReport(products)} className="px-4 py-2 border rounded-lg text-sm">Export Excel</button>
          <Link to="/admin/stock/receive" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Receive Stock</Link>
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-red-700 mb-2">Low Stock Alert ({lowStock.length})</h3>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((p) => (
              <Badge key={p._id} variant="danger">{p.name}: {p.stock} left</Badge>
            ))}
          </div>
        </div>
      )}

      {expiring.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-yellow-700 mb-2">Expiring Soon ({expiring.length})</h3>
          <div className="flex flex-wrap gap-2">
            {expiring.map((p) => (
              <Badge key={p._id} variant="warning">{p.name}</Badge>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Product</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Stock</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Cost Value</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Retail Value</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.name + p.barcode} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3"><Badge variant={p.stock <= 5 ? 'danger' : 'success'}>{p.stock} {p.unit}</Badge></td>
                <td className="px-4 py-3 text-sm">{formatCurrency(p.stockValue)}</td>
                <td className="px-4 py-3 text-sm">{formatCurrency(p.retailValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminStock;
