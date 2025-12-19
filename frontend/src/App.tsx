import { Navigate, Route, Routes, useNavigate, useLocation } from 'react-router-dom';

import { useUser } from './context/UserContext';
import { HomePage } from './features/home/HomePage';
import { DashboardPage } from './features/dashboard/DashboardPage';

// Import Feature Sections
import { RegisterUserSection, GetUserSection } from './features/identity/IdentityPage';
import {
  CreateProductSection,
  GetAllProductsSection,
  GetMyStockSection,
} from './features/products/ProductsPage';
import {
  CreateOrderSection,
  AssignCourierSection,
  ConfirmDeliverySection,
  GetAllOrdersSection,
  GetOrderSection,
} from './features/orders/OrdersPage';
import type { ReactNode } from 'react';

// Protected Route Component
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user } = useUser();
  if (!user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function App() {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-gray-950 text-white selection:bg-blue-500/30">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">

            {/* Logo */}
            <div
              className="flex cursor-pointer items-center gap-3 transition-opacity hover:opacity-80"
              onClick={() => navigate(user ? '/dashboard' : '/')}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-900/20">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {/* Modern "Box" or "Chain" Icon */}
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-white">SupplyChain</span>
            </div>

            {/* Right Side: User Info or Nothing */}
            {user && (
              <div className="flex items-center gap-6">
                <div className="hidden text-right md:block">
                  <p className="text-sm font-medium text-white">{user.Name}</p>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-widest">{user.Role}</p>
                </div>
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-gray-700 hover:text-white"
                >
                  Logout
                </button>
              </div>
            )}

            {!user && !isHome && (
              <button
                onClick={() => navigate('/')}
                className="text-sm font-medium text-blue-400 hover:text-blue-300"
              >
                Login
              </button>
            )}

          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />

          {/* Protected Feature Routes */}
          <Route path="/register-user" element={<ProtectedRoute><RegisterUserSection /></ProtectedRoute>} />
          <Route path="/get-user" element={<ProtectedRoute><GetUserSection /></ProtectedRoute>} />

          <Route path="/create-product" element={<ProtectedRoute><CreateProductSection /></ProtectedRoute>} />
          <Route path="/get-all-products" element={<ProtectedRoute><GetAllProductsSection /></ProtectedRoute>} />
          <Route path="/get-my-stock" element={<ProtectedRoute><GetMyStockSection /></ProtectedRoute>} />

          <Route path="/create-order" element={<ProtectedRoute><CreateOrderSection /></ProtectedRoute>} />
          <Route path="/assign-courier" element={<ProtectedRoute><AssignCourierSection /></ProtectedRoute>} />
          <Route path="/confirm-delivery" element={<ProtectedRoute><ConfirmDeliverySection /></ProtectedRoute>} />
          <Route path="/get-all-orders" element={<ProtectedRoute><GetAllOrdersSection /></ProtectedRoute>} />
          <Route path="/get-order" element={<ProtectedRoute><GetOrderSection /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

    </div>
  );
}

export default App;
