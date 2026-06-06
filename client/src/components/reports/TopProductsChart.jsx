import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const TopProductsChart = ({ data }) => (
  <div className="bg-white rounded-xl shadow-sm border p-4">
    <h3 className="text-sm font-medium text-gray-500 mb-4">Top Products Today</h3>
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" tick={{ fontSize: 11 }} />
        <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10 }} />
        <Tooltip />
        <Bar dataKey="quantity" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export default TopProductsChart;
