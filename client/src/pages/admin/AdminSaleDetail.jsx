import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Loader from '../../components/common/Loader';
import Badge from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import api from '../../api/axiosInstance';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import { generateReceiptPDF } from '../../utils/printReceipt';
import toast from 'react-hot-toast';

const AdminSaleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sale, setSale] = useState(null);
  const [voidConfirm, setVoidConfirm] = useState(false);

  useEffect(() => {
    api.get(`/sales/${id}`).then(({ data }) => setSale(data));
  }, [id]);

  const handleVoid = async () => {
    await api.put(`/sales/${id}/void`);
    toast.success('Sale voided');
    navigate('/admin/sales');
  };

  if (!sale) return <AdminLayout><Loader /></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{sale.receiptNumber}</h1>
        <div className="flex gap-2">
          <button onClick={() => generateReceiptPDF(sale)} className="px-4 py-2 border rounded-lg text-sm">Download PDF</button>
          {sale.status === 'completed' && (
            <button onClick={() => setVoidConfirm(true)} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm">Void Sale</button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6">
          <h2 className="font-semibold mb-4">Items</h2>
          <table className="w-full">
            <thead><tr className="border-b"><th className="text-left py-2">Product</th><th className="text-right py-2">Qty</th><th className="text-right py-2">Price</th><th className="text-right py-2">Total</th></tr></thead>
            <tbody>
              {sale.items.map((item, i) => (
                <tr key={i} className="border-b">
                  <td className="py-2">{item.name}</td>
                  <td className="text-right py-2">{item.quantity}</td>
                  <td className="text-right py-2">{formatCurrency(item.price)}</td>
                  <td className="text-right py-2">{formatCurrency(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 text-right space-y-1">
            <p>Subtotal: {formatCurrency(sale.subtotal)}</p>
            {sale.discountAmount > 0 && <p>Discount: -{formatCurrency(sale.discountAmount)}</p>}
            {sale.tax > 0 && <p>Tax: {formatCurrency(sale.tax)}</p>}
            <p className="text-xl font-bold">Total: {formatCurrency(sale.totalAmount)}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6 space-y-3">
          <p><span className="text-gray-500">Date:</span> {formatDateTime(sale.createdAt)}</p>
          <p><span className="text-gray-500">Cashier:</span> {sale.cashier?.name}</p>
          <p><span className="text-gray-500">Customer:</span> {sale.customer?.name || 'Walk-in'}</p>
          <p><span className="text-gray-500">Payment:</span> <span className="capitalize">{sale.paymentMethod}</span></p>
          <p><span className="text-gray-500">Status:</span> <Badge variant={sale.status === 'completed' ? 'success' : 'danger'}>{sale.status}</Badge></p>
        </div>
      </div>

      <ConfirmModal isOpen={voidConfirm} onClose={() => setVoidConfirm(false)} onConfirm={handleVoid} title="Void Sale" message="This will restore stock. Are you sure?" confirmText="Void" danger />
    </AdminLayout>
  );
};

export default AdminSaleDetail;
