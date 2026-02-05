import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Search,
    ShoppingCart,
    Warehouse,
    Package,
    ArrowLeft,
    Globe,
    TrendingUp,
    Zap,
    Filter,
    Layers,
    Info
} from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import StatCard from '../../components/StatCard';
import AnimatedPage from '../../components/AnimatedPage';

interface Product {
    ID: string;
    Name: string;
    Description: string;
    Owner: string;
    Quantity: number;
    Status: string;
}

const GlobalMarketplace = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoading(true);
            try {
                const response = await api.get(API_CONFIG.ROUTES.GET_ALL_PRODUCTS, {
                    params: { requesterId: user?.id }
                });
                setProducts(response.data || []);
            } catch (error) {
                console.error("Fetch Products Error:", error);
                toast.error('Failed to synchronize marketplace data');
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, [user]);

    const filteredProducts = products.filter(p =>
        p.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.ID.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.Owner.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const stats = {
        totalProducts: products.length,
        totalInventory: products.reduce((acc, p) => acc + (p.Quantity || 0), 0),
        activeFacilities: new Set(products.map(p => p.Owner)).size
    };

    return (
        <AnimatedPage>
            <div className="min-h-screen">
                {/* Header */}
                <header className="fixed top-0 w-full z-40 border-b border-white/5 bg-black/40 backdrop-blur-xl">
                    <div className="mx-auto max-w-7xl px-6 h-20 flex items-center justify-between">
                        <div className="flex items-center gap-8">
                            <NavbarLogo />
                            <div className="h-8 w-px bg-white/10 hidden md:block"></div>
                            <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/5 border border-blue-500/10">
                                <Globe className="w-4 h-4 text-blue-400 animate-pulse" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                                    Global Network Sync: Live
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2.5 rounded-xl bg-white/5 text-slate-400 hover:bg-white/10 border border-white/10 transition-all group flex items-center gap-2"
                        >
                            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                            <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">Return to Dashboard</span>
                        </button>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-6 pt-32 pb-20">
                    <div className="flex flex-col gap-10">
                        {/* Title & Search */}
                        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                            <div className="space-y-1">
                                <h1 className="text-4xl font-black text-white tracking-tight italic">
                                    GLOBAL <span className="bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent uppercase">Marketplace</span>
                                </h1>
                                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">View Products • Real-time Catalog</p>
                            </div>

                            <div className="flex items-center gap-4 w-full lg:w-auto">
                                <div className="relative flex-1 lg:w-80 group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Search className="h-5 w-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Search by ID, Name or Facility..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="input-field pl-12 h-12 text-sm"
                                    />
                                </div>
                                <button className="p-3 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10 hover:text-white transition-all">
                                    <Filter className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Market Telemetry */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatCard
                                title="Market Listings"
                                value={stats.totalProducts}
                                icon={Layers}
                                description="Unique SKUs on ledger"
                                color="blue"
                            />
                            <StatCard
                                title="Available Units"
                                value={stats.totalInventory.toLocaleString()}
                                icon={Package}
                                description="Cumulative inventory stock"
                                color="teal"
                            />
                            <StatCard
                                title="Active Hubs"
                                value={stats.activeFacilities}
                                icon={Warehouse}
                                description="Distinct source facilities"
                                color="purple"
                            />
                        </div>

                        {/* Inventory Grid */}
                        <div className="min-h-[400px]">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-4">
                                    <div className="h-12 w-12 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin"></div>
                                    <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">Synchronizing Ledger...</p>
                                </div>
                            ) : filteredProducts.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 glass-card border-dashed">
                                    <Package className="w-16 h-16 text-slate-700 mb-4" />
                                    <h3 className="text-xl font-bold text-white">No Assets Found</h3>
                                    <p className="text-slate-500 mt-1">Refine your search parameters or check connection.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {filteredProducts.map((product, index) => (
                                        <motion.div
                                            key={product.ID}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="glass-card p-6 group hover:border-blue-500/30 transition-all relative overflow-hidden"
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                                                <Layers className="w-24 h-24 text-blue-400 group-hover:rotate-12 transition-transform" />
                                            </div>

                                            <div className="relative">
                                                <div className="flex items-start justify-between mb-6">
                                                    <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                                        <Package className="w-6 h-6 text-blue-400" />
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Product ID</span>
                                                        <span className="text-xs font-mono text-blue-400">{product.ID}</span>
                                                    </div>
                                                </div>

                                                <h3 className="text-xl font-black text-white italic truncate pr-8 group-hover:text-blue-400 transition-colors">
                                                    {product.Name}
                                                </h3>

                                                <p className="text-slate-400 text-sm mt-3 line-clamp-2 min-h-[40px] font-medium leading-relaxed">
                                                    {product.Description}
                                                </p>

                                                <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <Warehouse className="w-4 h-4 text-slate-500" />
                                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Source Facility</span>
                                                        </div>
                                                        <span className="text-xs font-bold text-slate-300 font-mono">{product.Owner}</span>
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <Zap className="w-4 h-4 text-emerald-500" />
                                                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Network Stock</span>
                                                        </div>
                                                        <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                                            <span className="text-xs font-black text-emerald-400">{product.Quantity} Units</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {user?.role !== 'manufacturer' && (
                                                    <button
                                                        onClick={() => {
                                                            const role = user?.role;
                                                            if (role === 'wholesaler' || role === 'retailer' || role === 'buyer') {
                                                                navigate(`/${role}/create-order`, {
                                                                    state: { productId: product.ID, sellerId: product.Owner }
                                                                });
                                                            }
                                                        }}
                                                        className="w-full mt-6 py-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-blue-500 hover:text-white transition-all flex items-center justify-center gap-2"
                                                    >
                                                        <ShoppingCart className="w-4 h-4" />
                                                        Place Order
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Info Section */}
                        <div className="glass-card p-8 border-l-4 border-blue-500 bg-blue-500/5 relative overflow-hidden">
                            <div className="absolute top-1/2 -right-10 -translate-y-1/2 opacity-5 pointer-events-none">
                                <TrendingUp className="w-40 h-40 text-blue-400 -rotate-12" />
                            </div>
                            <div className="relative flex items-start gap-6">
                                <div className="h-12 w-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                                    <Info className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-white tracking-widest uppercase">Network Liquidity Protocol</h4>
                                    <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-4xl">
                                        The Global Marketplace provides transparent visibility into the collective inventory of the
                                        Distributed Supply Chain. All listings are cryptographically signed by their respective
                                        source facilities, ensuring 100% data integrity and provenance for every asset on the network.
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

export default GlobalMarketplace;
