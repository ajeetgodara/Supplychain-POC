import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Package, LogOut, Info, MapPin, Navigation, ArrowRight } from 'lucide-react';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import StatCard from '../../components/StatCard';
import AnimatedPage from '../../components/AnimatedPage';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';

const CourierDashboard = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({ active: 0, completed: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            if (!user?.id) return;
            try {
                const response = await api.get(API_CONFIG.ROUTES.GET_ALL_ORDERS, {
                    params: { callerId: user.id }
                });
                const orders = response.data?.orders || response.data || [];
                const active = orders.filter((o: any) => o.Status === 'Shipped' || o.status === 'Shipped').length;
                const completed = orders.filter((o: any) => o.Status === 'Delivered' || o.status === 'Delivered').length;
                setStats({ active, completed });
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            }
        };
        fetchStats();
    }, [user?.id]);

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
                                    Welcome <span className="bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent uppercase">{user?.name}</span>
                                </h1>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">ID - {user?.id}</p>
                            </div>
                        </div>

                        {/* Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatCard
                                title="Active Orders"
                                value={stats.active.toString()}
                                icon={Navigation}
                                description="Deliveries to complete"
                                color="amber"
                                onClick={() => navigate('/courier/assigned-orders', { state: { filterStatus: 'Shipped' } })}
                            />
                            <StatCard
                                title="Completed Orders"
                                value={stats.completed.toString()}
                                icon={Package}
                                description="Successfully delivered"
                                color="blue"
                                onClick={() => navigate('/courier/assigned-orders', { state: { filterStatus: 'Delivered' } })}
                            />
                            <StatCard
                                title="Status"
                                value="Active"
                                icon={Truck}
                                description="Ready for work"
                                color="teal"
                            />
                        </div>

                        {/* Main Action */}
                        <div className="max-w-3xl">
                            <button
                                onClick={() => navigate('/courier/assigned-orders')}
                                className="glass-card p-10 group text-left relative overflow-hidden transition-all hover:border-orange-500/30 w-full"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <Truck className="w-48 h-48 text-orange-400" />
                                </div>
                                <div className="relative">
                                    <div className="h-14 w-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mb-6 shadow-glow shadow-orange-500/10">
                                        <MapPin className="w-7 h-7 text-orange-400" />
                                    </div>
                                    <h3 className="text-3xl font-black text-white mb-3 italic">My <span className="text-orange-400">Deliveries</span></h3>
                                    <p className="text-slate-400 font-medium leading-relaxed max-w-md text-sm">
                                        View your assigned delivery tasks and mark them as completed when delivered.
                                    </p>
                                    <div className="mt-10 flex items-center gap-2 text-orange-400 font-black uppercase tracking-[0.2em] text-[10px]">
                                        View Tasks <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                            </button>
                        </div>

                        {/* Logistics Tip */}
                        <div className="glass-card p-6 border-l-4 border-orange-500 bg-orange-500/5">
                            <div className="flex items-start gap-4">
                                <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400">
                                    <Info className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white tracking-tight uppercase italic">Delivery <span className="text-orange-400">Help</span></h4>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-2xl">
                                        As a courier, your job is to deliver products safely. When you finish a delivery,
                                        mark it as done to update the owner and get paid.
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

export default CourierDashboard;
