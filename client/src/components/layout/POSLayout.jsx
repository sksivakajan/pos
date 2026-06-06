import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useShift } from '../../hooks/useShift';
import { LogOut, Settings, Store, Circle } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const POSLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { current: shift } = useShift();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="h-screen flex flex-col bg-pos-bg text-white overflow-hidden">
      <header className="flex items-center justify-between px-5 py-3 bg-pos-surface/95 backdrop-blur border-b border-pos-border shadow-pos">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg">
              <Store size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white leading-none">ShopLK POS</h1>
              <p className="text-[11px] text-gray-400 mt-0.5">Point of Sale Terminal</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {shift && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30">
              <Circle size={8} className="fill-emerald-400 text-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-300 font-medium">Shift Active</span>
              <span className="text-xs text-white font-bold">{formatCurrency(shift.totalSales)}</span>
            </div>
          )}

          <div className="flex items-center gap-2 pl-3 border-l border-pos-border">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xs font-bold">
              {initials}
            </div>
            <span className="text-sm text-gray-300 hidden md:block">{user?.name}</span>
          </div>

          {(user?.role === 'admin' || user?.role === 'manager') && (
            <Link
              to={user.role === 'admin' ? '/admin' : '/manager'}
              className="p-2.5 hover:bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors"
              title="Admin Panel"
            >
              <Settings size={18} />
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="p-2.5 hover:bg-red-500/10 rounded-xl text-gray-400 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main className="flex-1 overflow-hidden">{children || <Outlet />}</main>
    </div>
  );
};

export default POSLayout;
