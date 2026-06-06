import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/layout/AdminLayout';
import Loader from '../../components/common/Loader';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import ConfirmModal from '../../components/common/ConfirmModal';
import ProductThumbnail from '../../components/common/ProductThumbnail';
import api from '../../api/axiosInstance';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Barcode } from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [deleteProduct, setDeleteProduct] = useState(null);

  const fetchProducts = () => {
    setLoading(true);
    api.get('/products', { params: { search, page, limit: 20 } }).then(({ data }) => {
      setProducts(data.products);
      setPages(data.pages);
      setLoading(false);
    });
  };

  useEffect(() => { fetchProducts(); }, [search, page]);

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${deleteProduct._id}`);
      setDeleteProduct(null);
      fetchProducts();
      toast.success('Product removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete product');
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <Link to="/admin/products/add" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          <Plus size={18} /> Add Product
        </Link>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
        />
      </div>

      {loading ? <Loader /> : (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Product</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Barcode</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Price</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Stock</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ProductThumbnail src={p.images?.[0]} name={p.name} size="sm" />
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Barcode size={14} className="text-gray-400" />
                      {p.barcode}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm">{formatCurrency(p.price)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={p.stock <= p.lowStockThreshold ? 'danger' : 'success'}>{p.stock} {p.unit}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/products/edit/${p._id}`}
                        title="Edit product"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteProduct(p)}
                        title="Delete product"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteProduct}
        onClose={() => setDeleteProduct(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        message={`Remove "${deleteProduct?.name}"? It will be hidden from the POS but past sales records are kept.`}
        confirmText="Delete"
        danger
      />
    </AdminLayout>
  );
};

export default AdminProducts;
