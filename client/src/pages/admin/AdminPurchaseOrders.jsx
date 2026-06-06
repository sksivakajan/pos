import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import Badge from '../../components/common/Badge';
import api from '../../api/axiosInstance';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminPurchaseOrders = () => {
  const [orders, setOrders] = useState([]);

  const fetchOrders = () => api.get('/purchase-orders').then(({ data }) => setOrders(data));
  useEffect(() => { fetchOrders(); }, []);

  const handleReceive = async (id) => {
    await api.put(`/purchase-orders/${id}/receive`);
    fetchOrders();
    toast.success('PO received, stock updated');
  };

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Purchase Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-xl shadow-sm border p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-semibold">{order.poNumber}</p>
                <p className="text-sm text-gray-500">{order.supplier?.name} • {formatDateTime(order.orderedAt)}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={order.status === 'received' ? 'success' : 'warning'}>{order.status}</Badge>
                <span className="font-medium">{formatCurrency(order.totalAmount)}</span>
                {order.status === 'pending' && (
                  <button onClick={() => handleReceive(order._id)} className="px-3 py-1 bg-green-600 text-white rounded text-sm">Receive</button>
                )}
              </div>
            </div>
            <div className="text-sm text-gray-600">
              {order.items.map((item, i) => (
                <span key={i}>{item.name} x{item.quantity}{i < order.items.length - 1 ? ', ' : ''}</span>
              ))}
            </div>
          </div>
        ))}
        {orders.length === 0 && <p className="text-gray-500 text-center py-8">No purchase orders</p>}
      </div>
    </AdminLayout>
  );
};

export default AdminPurchaseOrders;
