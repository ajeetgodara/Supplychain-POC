import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../auth/AuthContext';

import Login from '../pages/Login';
import Register from '../pages/Register';
import HomePage from '../pages/HomePage';

import ManufacturerDashboard from '../pages/dashboards/ManufacturerDashboard';
import WholesalerDashboard from '../pages/dashboards/WholesalerDashboard';
import RetailerDashboard from '../pages/dashboards/RetailerDashboard';
import BuyerDashboard from '../pages/dashboards/BuyerDashboard';
import CourierDashboard from '../pages/dashboards/CourierDashboard';

import CreateProduct from '../pages/products/CreateProduct';
import MyStock from '../pages/products/MyStock';
import GlobalMarketplace from '../pages/products/GlobalMarketplace';

import CreateOrder from '../pages/orders/CreateOrder';
import OrdersList from '../pages/orders/OrdersList';
import AssignCourier from '../pages/orders/AssignCourier';

const ProtectedRoutes = () => {
    const { user } = useAuth();
    const location = useLocation();

    const DashboardRedirect = () => {
        if (!user) return <Navigate to="/login" />;
        switch (user.role) {
            case 'manufacturer': return <Navigate to="/manufacturer/dashboard" />;
            case 'wholesaler': return <Navigate to="/wholesaler/dashboard" />;
            case 'retailer': return <Navigate to="/retailer/dashboard" />;
            case 'buyer': return <Navigate to="/buyer/dashboard" />;
            case 'courier': return <Navigate to="/courier/dashboard" />;
            default: return <Navigate to="/login" />;
        }
    };

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route path="/dashboard" element={<DashboardRedirect />} />

                {/* Manufacturer Routes */}
                <Route path="/manufacturer/*" element={
                    <RoleGuard allowedRoles={['manufacturer']}>
                        <Routes>
                            <Route path="dashboard" element={<ManufacturerDashboard />} />
                            <Route path="global-marketplace" element={<GlobalMarketplace />} />
                            <Route path="create-product" element={<CreateProduct />} />
                            <Route path="my-stock" element={<MyStock />} />
                            <Route path="orders" element={<OrdersList />} />
                            <Route path="assign-courier" element={<AssignCourier />} />
                        </Routes>
                    </RoleGuard>
                } />

                {/* wholesaler Routes */}
                <Route path="/wholesaler/*" element={
                    <RoleGuard allowedRoles={['wholesaler']}>
                        <Routes>
                            <Route path="dashboard" element={<WholesalerDashboard />} />
                            <Route path="global-marketplace" element={<GlobalMarketplace />} />
                            <Route path="create-order" element={<CreateOrder />} />
                            <Route path="my-stock" element={<MyStock />} />
                            <Route path="orders" element={<OrdersList />} />
                            <Route path="assign-courier" element={<AssignCourier />} />
                        </Routes>
                    </RoleGuard>
                } />

                {/* Retailer Routes */}
                <Route path="/retailer/*" element={
                    <RoleGuard allowedRoles={['retailer']}>
                        <Routes>
                            <Route path="dashboard" element={<RetailerDashboard />} />
                            <Route path="global-marketplace" element={<GlobalMarketplace />} />
                            <Route path="create-order" element={<CreateOrder />} />
                            <Route path="my-stock" element={<MyStock />} />
                            <Route path="orders" element={<OrdersList />} />
                            <Route path="assign-courier" element={<AssignCourier />} />
                        </Routes>
                    </RoleGuard>
                } />

                {/* Buyer Routes */}
                <Route path="/buyer/*" element={
                    <RoleGuard allowedRoles={['buyer']}>
                        <Routes>
                            <Route path="dashboard" element={<BuyerDashboard />} />
                            <Route path="global-marketplace" element={<GlobalMarketplace />} />
                            <Route path="create-order" element={<CreateOrder />} />
                            <Route path="my-stock" element={<MyStock />} />
                            <Route path="my-orders" element={<OrdersList />} />
                        </Routes>
                    </RoleGuard>
                } />

                {/* Courier Routes */}
                <Route path="/courier/*" element={
                    <RoleGuard allowedRoles={['courier']}>
                        <Routes>
                            <Route path="dashboard" element={<CourierDashboard />} />
                            <Route path="assigned-orders" element={<OrdersList />} />
                            <Route path="confirm-delivery" element={<OrdersList />} />
                        </Routes>
                    </RoleGuard>
                } />
            </Routes>
        </AnimatePresence>
    );
};

export default ProtectedRoutes;
