import { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const AdminSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [waStatus, setWaStatus] = useState(null);

  useEffect(() => {
    api.get('/reports/settings').then(({ data }) => setSettings(data));
    api.get('/reports/whatsapp-sandbox').then(({ data }) => setWaStatus(data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/reports/settings', settings);
      setSettings(data);
      toast.success('Settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  if (!settings) return null;

  const fields = [
    { key: 'shopName', label: 'Shop Name' },
    { key: 'address', label: 'Address' },
    { key: 'phone', label: 'Phone' },
    { key: 'receiptFooter', label: 'Receipt Footer Message' },
    { key: 'ownerEmail', label: 'Owner Email' },
    { key: 'ownerWhatsApp', label: 'Owner WhatsApp (07... or +9477...)' },
  ];

  const numberFields = [
    { key: 'taxPercentage', label: 'Tax Percentage (%)' },
    { key: 'loyaltyPointsPerHundred', label: 'Points per LKR 100 spent' },
    { key: 'pointsValuePerHundred', label: 'LKR value per 100 points' },
    { key: 'lowStockThreshold', label: 'Default Low Stock Threshold' },
    { key: 'birthdayDiscountPercent', label: 'Birthday Discount (%)' },
  ];

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      {waStatus && !waStatus.ready && waStatus.hint && (
        <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900">
          <strong>WhatsApp sandbox:</strong> {waStatus.hint}
          {waStatus.joinedPhones?.length > 0 && (
            <span> Joined phone: <strong>{waStatus.joinedPhones[0]}</strong></span>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-6 max-w-2xl space-y-4">
        {fields.map(({ key, label }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input value={settings[key] || ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
        ))}
        {numberFields.map(({ key, label }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            <input type="number" value={settings[key] || 0} onChange={(e) => setSettings({ ...settings, [key]: Number(e.target.value) })} className="w-full px-3 py-2 border rounded-lg" />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Thermal Printer Width</label>
          <select value={settings.thermalPrinterWidth} onChange={(e) => setSettings({ ...settings, thermalPrinterWidth: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
            <option value="58mm">58mm</option>
            <option value="80mm">80mm</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
          <select value={settings.language} onChange={(e) => setSettings({ ...settings, language: e.target.value })} className="w-full px-3 py-2 border rounded-lg">
            <option value="en">English</option>
            <option value="si">Sinhala</option>
            <option value="ta">Tamil</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </AdminLayout>
  );
};

export default AdminSettings;
