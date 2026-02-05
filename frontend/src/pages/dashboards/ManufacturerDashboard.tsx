import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, LogOut, Info, Zap, Box, ShieldCheck, ArrowRight, Plus } from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import StatCard from '../../components/StatCard';
import AnimatedPage from '../../components/AnimatedPage';

const ManufacturerDashboard = () => {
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
                    lowStock: myProducts.filter((p: any) => (p.Quantity || 0) > 0 && (p.Quantity || 0) <= 20).length,
                    outOfStock: myProducts.filter((p: any) => (p.Quantity || 0) === 0).length,
                    globalMarketplace: globalProducts.length
                });
            } catch (error) {
                console.error("Fetch stats error:", error);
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
                        {/* Title Section */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                            <div className="space-y-1">
                                <h1 className="text-4xl font-black text-white tracking-tight italic">
                                    Welcome <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent uppercase">{user?.name}</span>
                                </h1>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">ID - {user?.id}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => navigate('/manufacturer/create-product')}
                                    className="btn-primary group"
                                >
                                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                                    New Product
                                </button>
                            </div>
                        </div>

                        {/* Metrics Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div onClick={() => navigate('/manufacturer/global-marketplace')} className="cursor-pointer">
                                <StatCard
                                    title="Global Marketplace"
                                    value={stats.globalMarketplace}
                                    icon={Box}
                                    description="Network-wide listings"
                                    color="purple"
                                />
                            </div>
                            <div onClick={() => navigate('/manufacturer/my-stock')} className="cursor-pointer">
                                <StatCard
                                    title="My Inventory"
                                    value={stats.total}
                                    icon={Package}
                                    description="Items in factory"
                                    color="blue"
                                />
                            </div>
                            <div onClick={() => navigate('/manufacturer/my-stock')} className="cursor-pointer">
                                <StatCard
                                    title="Low Stock"
                                    value={stats.lowStock}
                                    icon={Zap}
                                    description="Needs replenishment"
                                    color="amber"
                                    trend={stats.lowStock > 0 ? { value: 15, isUp: true } : undefined}
                                />
                            </div>
                            <div onClick={() => navigate('/manufacturer/my-stock')} className="cursor-pointer">
                                <StatCard
                                    title="Supply Deficit"
                                    value={stats.outOfStock}
                                    icon={ShieldCheck}
                                    description="Depleted network stock"
                                    color="rose"
                                />
                            </div>
                        </div>


                        {/* Quick Actions Sidebar */}
                        <div className="flex flex-col gap-6">
                            <div className="glass-card p-6 border-l-4 border-blue-500">
                                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                    <Zap className="w-5 h-5 text-yellow-400" />
                                    Quick Actions
                                </h3>
                                <div className="space-y-3">
                                    <button
                                        onClick={() => navigate('/manufacturer/my-stock')}
                                        className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all text-left group"
                                    >
                                        <span className="text-sm font-bold text-slate-300">My Inventory</span>
                                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                                    </button>
                                    <button
                                        onClick={() => navigate('/manufacturer/orders')}
                                        className="w-full flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all text-left group"
                                    >
                                        <span className="text-sm font-bold text-slate-300">Track Packages</span>
                                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
                                    </button>
                                </div>
                            </div>

                            <div className="glass-card p-6 bg-blue-600/5 border-blue-600/20">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 rounded-lg bg-blue-600/20 text-blue-400">
                                        <Info className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-white">Ledger Integrity</h4>
                                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                                            All production events are cryptographically recorded, ensuring absolute transparency and traceability.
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

export default ManufacturerDashboard;
