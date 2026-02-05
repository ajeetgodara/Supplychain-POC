import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { ClipboardList, ArrowLeft, Info, HelpCircle } from 'lucide-react';
import NavbarLogo from '../../components/NavbarLogo';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import OrderTable from '../../components/OrderTable';
import type { Order } from '../../components/OrderTable';
import { toast } from 'react-hot-toast';
import AnimatedPage from '../../components/AnimatedPage';
import OrderHistoryModal from '../../components/OrderHistoryModal';

const OrdersList = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);

    const filterStatus = location.state?.filterStatus;

    const fetchOrders = async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            const response = await api.get(API_CONFIG.ROUTES.GET_ALL_ORDERS, {
                params: { callerId: user.id }
            });

            const ordersData = response.data?.orders || response.data || [];
            setOrders(Array.isArray(ordersData) ? ordersData : []);
        } catch (error: any) {
            console.error('[OrdersList] Error fetching orders:', error);
            toast.error('Failed to load orders');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [user]);

    const displayOrders = filterStatus
        ? orders.filter(o => (o.status || (o as any).Status) === filterStatus)
        : orders;

    const handleAssignCourier = (order: Order) => {
        const basePath = user?.role;
        if (basePath) {
            navigate(`/${basePath}/assign-courier`, { state: { orderId: order.orderId } });
        }
    };

    const handleConfirmDelivery = async (order: Order) => {
        if (!user) {
            toast.error('You must be logged in');
            return;
        }

        const payload = {
            callerId: user.id,
            orderID: order.orderId,
            status: order.status
        };

        try {
            await api.post(API_CONFIG.ROUTES.CONFIRM_DELIVERY, payload);
            toast.success(`Order status updated to ${order.status}!`);
            fetchOrders();
        } catch (error: any) {
            console.error("Confirm Delivery Error:", error);
            toast.error(error.response?.data?.error || 'Failed to update order');
        }
    };

    const handleViewHistory = (orderId: string) => {
        setSelectedHistoryId(orderId);
    };

    const handleDownloadInvoice = async (orderId: string) => {
        if (!user) return;

        const loadingToast = toast.loading('Generating invoice...');
        try {
            const response = await api.get(API_CONFIG.ROUTES.DOWNLOAD_INVOICE, {
                params: { callerId: user.id, orderID: orderId },
                responseType: 'blob'
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Invoice-${orderId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success('Invoice downloaded successfully', { id: loadingToast });
        } catch (error) {
            console.error('Invoice download failed:', error);
            toast.error('Failed to download invoice', { id: loadingToast });
        }
    };

    return (
        <AnimatedPage>
            <div className="min-h-screen">
                {/* Header */}
                <header className="fixed top-0 w-full z-40 border-b border-white/5 bg-black/40 backdrop-blur-xl">
                    <div className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <NavbarLogo />
                            <div className="hidden md:block h-8 w-px bg-white/10"></div>
                            <h1 className="hidden md:block text-xl font-bold text-white">All Orders</h1>
                        </div>
                        <button
                            onClick={() => navigate(-1)}
                            className="px-5 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2 group"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span>Back</span>
                        </button>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-6 pt-32 pb-20">
                    <div className="flex flex-col gap-10">
                        {/* Page Title */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-4">
                                    <div className={`p-2 rounded-xl ${filterStatus ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'}`}>
                                        <ClipboardList className="w-8 h-8" />
                                    </div>
                                    {filterStatus ? (
                                        <>
                                            {filterStatus} <span className="text-slate-500">Orders</span>
                                        </>
                                    ) : (
                                        <>
                                            My <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Orders</span>
                                        </>
                                    )}
                                </h1>
                                <p className="text-slate-400 mt-2 font-medium">
                                    {filterStatus
                                        ? `Showing only orders with status: ${filterStatus}`
                                        : "View and track your orders in the supply chain."}
                                </p>
                            </div>
                            {filterStatus && (
                                <button
                                    onClick={() => navigate(location.pathname, { replace: true, state: {} })}
                                    className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-white bg-white/5 rounded-lg border border-white/10 transition-colors"
                                >
                                    Clear Filter
                                </button>
                            )}
                        </div>

                        {/* Content Table */}
                        <div className="glass-card overflow-hidden">
                            <OrderTable
                                orders={displayOrders}
                                isLoading={isLoading}
                                onAssignCourier={handleAssignCourier}
                                onConfirmDelivery={handleConfirmDelivery}
                                onViewHistory={handleViewHistory}
                                onDownloadInvoice={handleDownloadInvoice}
                                userRole={user?.role}
                                currentUserId={user?.id}
                            />
                        </div>

                        {/* History Modal */}
                        {selectedHistoryId && (
                            <OrderHistoryModal
                                orderId={selectedHistoryId}
                                onClose={() => setSelectedHistoryId(null)}
                            />
                        )}

                        {/* Status Guide */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="glass-card p-6 border-l-4 border-amber-500 bg-amber-500/5">
                                <div className="flex gap-4">
                                    <HelpCircle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Status Definitions</h4>
                                        <ul className="mt-3 space-y-2">
                                            <li className="text-xs text-slate-400 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                                <strong>Ordered:</strong> Order placed, waiting for a courier.
                                            </li>
                                            <li className="text-xs text-slate-400 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                                <strong>Shipped:</strong> Order is on the way.
                                            </li>
                                            <li className="text-xs text-slate-400 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                <strong>Delivered:</strong> Item has been received.
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="glass-card p-6 border-l-4 border-blue-500 bg-blue-500/5">
                                <div className="flex gap-4">
                                    <Info className="w-6 h-6 text-blue-500 shrink-0 mt-1" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider italic">Order <span className="text-blue-400">History</span></h4>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            Every step of your order is tracked and saved securely.
                                            You can check the authenticity of any order at any time.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </AnimatedPage>
    );
};

export default OrdersList;
