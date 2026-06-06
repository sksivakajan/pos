import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-300">404</h1>
      <p className="text-xl text-gray-600 mt-4">Page not found</p>
      <Link to="/" className="inline-flex items-center gap-2 mt-6 text-blue-600 hover:text-blue-700">
        <Home size={18} /> Go Home
      </Link>
    </div>
  </div>
);

export default NotFound;
