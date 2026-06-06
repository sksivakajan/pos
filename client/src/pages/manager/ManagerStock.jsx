import { useEffect, useState } from 'react';
import ManagerLayout from '../../components/layout/ManagerLayout';
import Badge from '../../components/common/Badge';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/helpers';

const ManagerStock = () => {
  const [products, setProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  useEffect(() => {
    api.get('/reports/stock').then(({ data }) => setProducts(data.products));
    api.get('/products/low-stock').then(({ data }) => setLowStock(data));
  }, []);

  return (
    <ManagerLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Stock Overview</h1>
        <span className="text-sm text-gray-500">Contact admin to receive stock</span>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-red-700 mb-2">Low Stock ({lowStock.length})</h3>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((p) => <Badge key={p._id} variant="danger">{p.name}: {p.stock}</Badge>)}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Product</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Stock</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Value</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.barcode} className="border-b">
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3"><Badge variant={p.stock <= 5 ? 'danger' : 'success'}>{p.stock}</Badge></td>
                <td className="px-4 py-3 text-sm">{formatCurrency(p.stockValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ManagerLayout>
  );
};

export default ManagerStock;
