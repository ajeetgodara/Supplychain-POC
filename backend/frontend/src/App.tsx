import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import clsx from 'clsx';
import IdentityPage from './features/identity/IdentityPage';
import ProductsPage from './features/products/ProductsPage';
import OrdersPage from './features/orders/OrdersPage';

const tabs = [
  { path: '/identity', label: 'Identity' },
  { path: '/products', label: 'Products' },
  { path: '/orders', label: 'Orders' },
];

function App() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
      <p className="text-lg font-semibold text-slate-800">SupplyChain</p>
      <nav className="flex items-center gap-2 rounded-full bg-slate-100 p-1 text-sm font-medium">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              clsx(
                'rounded-full px-4 py-2 transition',
                isActive ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-900'
              )
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Navigate to="/identity" replace />} />
          <Route path="/identity" element={<IdentityPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

