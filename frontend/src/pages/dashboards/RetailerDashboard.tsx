import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Store, Package, LogOut, Info, Zap, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import StatCard from '../../components/StatCard';
import AnimatedPage from '../../components/AnimatedPage';

const RetailerDashboard = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ total: 0, lowStock: 0, outOfStock: 0, globalMarketplace: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch owned stock
                const stockResponse = await api.get(API_CONFIG.ROUTES.GET_MY_STOCK, {
                    params: { callerId: user?.id }
                });
                const myProducts = stockResponse.data || [];

                // Fetch global marketplace count
                const globalResponse = await api.get(API_CONFIG.ROUTES.GET_ALL_PRODUCTS, {
                    params: { requesterId: user?.id }
                });
                const globalProducts = globalResponse.data || [];

                setStats({
                    total: myProducts.length,
                    lowStock: myProducts.filter((p: any) => (p.Quantity || 0) > 0 && (p.Quantity || 0) <= 10).length,
                    outOfStock: myProducts.filter((p: any) => (p.Quantity || 0) === 0).length,
                    globalMarketplace: globalProducts.length
                });
            } catch (error) {
                console.error("Fetch Stats Error:", error);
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
                            >
                                <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            </button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-6 pt-32 pb-20">
                    <div className="flex flex-col gap-10">
                        {/* Header Title */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div className="space-y-1">
                                <h1 className="text-4xl font-black text-white tracking-tight italic">
                                    Welcome <span className="bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent uppercase">{user?.name}</span>
                                </h1>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">ID - {user?.id}</p>
                            </div>
                        </div>

                        {/* Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div onClick={() => navigate('/retailer/global-marketplace')} className="cursor-pointer">
                                <StatCard
                                    title="Global Marketplace"
                                    value={stats.globalMarketplace}
                                    icon={Store}
                                    description="View products to buy"
                                    color="rose"
                                />
                            </div>
                            <div onClick={() => navigate('/retailer/my-stock')} className="cursor-pointer">
                                <StatCard
                                    title="My Inventory"
                                    value={stats.total}
                                    icon={Package}
                                    description="Items in store"
                                    color="blue"
                                />
                            </div>
                            <div onClick={() => navigate('/retailer/my-stock')} className="cursor-pointer">
                                <StatCard
                                    title="Out of Stock"
                                    value={stats.outOfStock}
                                    icon={Zap}
                                    description="Needs restock"
                                    color="amber"
                                    trend={stats.outOfStock > 0 ? { value: 2, isUp: true } : undefined}
                                />
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <button
                                onClick={() => navigate('/retailer/create-order')}
                                className="glass-card p-10 group text-left relative overflow-hidden transition-all hover:border-orange-500/30"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <ShoppingCart className="w-32 h-32 text-orange-400" />
                                </div>
                                <div className="relative">
                                    <div className="h-14 w-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mb-6">
                                        <ShoppingCart className="w-7 h-7 text-orange-400" />
                                    </div>
                                    <h3 className="text-2xl font-black text-white mb-3 italic">Buy <span className="text-orange-400">Inventory</span></h3>
                                    <p className="text-slate-400 font-medium leading-relaxed max-w-xs text-sm">
                                        Acquire inventory from validated wholesale hubs via smart contract execution.
                                    </p>
                                    <div className="mt-8 flex items-center gap-2 text-orange-400 font-black uppercase tracking-[0.2em] text-[10px]">
                                        New Order <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                            </button>

                            <div className="grid grid-cols-1 gap-6">
                                <button
                                    onClick={() => navigate('/retailer/my-stock')}
                                    className="glass-card p-6 group flex items-center justify-between hover:border-blue-500/30 transition-all"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                            <Zap className="w-6 h-6 text-blue-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold text-white">My Inventory</h4>
                                            <p className="text-xs text-slate-500 font-medium">View and check inventory</p>
                                        </div>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                                </button>

                                <button
                                    onClick={() => navigate('/retailer/orders')}
                                    className="glass-card p-6 group flex items-center justify-between hover:border-teal-500/30 transition-all"
                                >
                                    <div className="flex items-center gap-5">
                                        <div className="h-12 w-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                                            <Package className="w-6 h-6 text-teal-400" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold text-white tracking-tight uppercase">Track Packages</h4>
                                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Track Wholesale shipments</p>
                                        </div>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
                                </button>
                            </div>
                        </div>

                        {/* Informational Footer */}
                        <div className="glass-card p-6 border-l-4 border-rose-500 bg-rose-500/5">
                            <div className="flex items-start gap-4">
                                <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
                                    <Info className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white tracking-tight uppercase">Retail Transparency</h4>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-2xl">
                                        Every product in your store is linked to its blockchain origin. This builds trust with your
                                        customers who can verify the authenticity of their purchase instantly.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </AnimatedPage>
    );
};

export default RetailerDashboard;
