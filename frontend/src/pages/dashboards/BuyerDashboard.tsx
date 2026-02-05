import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, Package, ListOrdered, LogOut, Info, Star, Search, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import StatCard from '../../components/StatCard';
import AnimatedPage from '../../components/AnimatedPage';

const BuyerDashboard = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ marketplace: 0, inventory: 0, pending: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            if (!user?.id) return;

            try {
                // Fetch Global Marketplace Products - Needs requesterId for backend endpoint
                const marketplaceResponse = await api.get(API_CONFIG.ROUTES.GET_ALL_PRODUCTS, {
                    params: { requesterId: user.id }
                });
                const allProducts = marketplaceResponse.data || [];

                // Fetch My Stock (Owned/Delivered items)
                const stockResponse = await api.get(API_CONFIG.ROUTES.GET_MY_STOCK, {
                    params: { callerId: user.id }
                });
                const myStock = stockResponse.data || [];

                // Fetch orders
                const orderResponse = await api.get(API_CONFIG.ROUTES.GET_ALL_ORDERS, {
                    params: { callerId: user.id }
                });
                const orders = orderResponse.data?.orders || orderResponse.data || [];

                setStats({
                    marketplace: Array.isArray(allProducts) ? allProducts.length : 0,
                    inventory: Array.isArray(myStock) ? myStock.length : 0,
                    pending: Array.isArray(orders)
                        ? orders.filter((o: any) => o.status !== 'Delivered' && o.status !== 'Cancelled').length
                        : 0,
                });
            } catch (error) {
                console.error("Fetch Stats Error:", error);
                // Keep existing stats on error or set to 0 if needed
            }
        };
        fetchStats();
    }, [user]);

    return (
        <AnimatedPage>
            <div className="min-h-screen">
                {/* Header */}
                <header className="fixed top-0 w-full z-40 border-b border-white/5 bg-black/40 backdrop-blur-xl">
                    <div className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
                        <NavbarLogo />
                        <div className="flex items-center gap-6">
                            <button
                                onClick={logout}
                                className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 transition-all group"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            </button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-6 pt-32 pb-20">
                    <div className="flex flex-col gap-10">
                        {/* Greeting */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div className="space-y-1">
                                <h1 className="text-4xl font-black text-white tracking-tight italic">
                                    Welcome <span className="bg-gradient-to-r from-teal-400 to-blue-400 bg-clip-text text-transparent uppercase">{user?.name}</span>
                                </h1>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">ID - {user?.id}</p>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div onClick={() => navigate('/buyer/global-marketplace')} className="cursor-pointer">
                                <StatCard
                                    title="Global Marketplace"
                                    value={stats.marketplace}
                                    icon={Search}
                                    description="View all products"
                                    color="teal"
                                />
                            </div>
                            <div onClick={() => navigate('/buyer/my-stock')} className="cursor-pointer">
                                <StatCard
                                    title="My Inventory"
                                    value={stats.inventory}
                                    icon={Package}
                                    description="Items you own"
                                    color="blue"
                                />
                            </div>
                            <div onClick={() => navigate('/buyer/my-orders')} className="cursor-pointer">
                                <StatCard
                                    title="Track Packages"
                                    value={stats.pending}
                                    icon={ShoppingCart}
                                    description="Orders on the way"
                                    color="amber"
                                />
                            </div>
                        </div>

                        {/* Main Actions */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <button
                                onClick={() => navigate('/buyer/create-order')}
                                className="glass-card p-10 group text-left relative overflow-hidden transition-all hover:border-blue-500/30"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <ShoppingBag className="w-32 h-32 text-blue-400" />
                                </div>
                                <div className="relative">
                                    <div className="h-14 w-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 shadow-glow shadow-blue-500/10">
                                        <ShoppingCart className="w-7 h-7 text-blue-400" />
                                    </div>
                                    <h3 className="text-2xl font-black text-white mb-3 italic">Place <span className="text-blue-400">Order</span></h3>
                                    <p className="text-slate-400 font-medium leading-relaxed max-w-xs text-sm">
                                        Buy products securely from verified sellers and track their history.
                                    </p>
                                    <div className="mt-8 flex items-center gap-2 text-blue-400 font-black uppercase tracking-[0.2em] text-[10px]">
                                        New Order <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                            </button>

                            <div className="grid grid-cols-1 gap-6">
                                <button
                                    onClick={() => navigate('/buyer/my-stock')}
                                    className="glass-card p-6 group flex items-center justify-between hover:border-blue-500/30 transition-all"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                            <Package className="w-6 h-6 text-blue-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold text-white tracking-tight uppercase">My Inventory</h4>
                                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">View owned products</p>
                                        </div>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                                </button>

                                <button
                                    onClick={() => navigate('/buyer/my-orders')}
                                    className="glass-card p-6 group flex items-center justify-between hover:border-teal-500/30 transition-all"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="h-12 w-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                                            <ListOrdered className="w-7 h-7 text-teal-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold text-white tracking-tight uppercase">Track Packages</h4>
                                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Monitor asset telemetry</p>
                                        </div>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
                                </button>
                            </div>
                        </div>

                        {/* Trust Footer */}
                        <div className="glass-card p-8 border-l-4 border-emerald-500 bg-emerald-500/5 relative overflow-hidden">
                            <div className="absolute top-1/2 -right-10 -translate-y-1/2 opacity-5 pointer-events-none">
                                <Star className="w-40 h-40 text-emerald-400 rotate-12" />
                            </div>
                            <div className="relative flex items-start gap-6">
                                <div className="h-12 w-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                                    <Info className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-white tracking-widest uppercase italic">Safe <span className="text-emerald-400">Shopping</span></h4>
                                    <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-3xl">
                                        Every purchase is tracked on the blockchain. You can see the full history
                                        of your items, from factory to your doorstep, ensuring you always get the real thing.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div >
        </AnimatedPage >
    );
};

export default BuyerDashboard;
