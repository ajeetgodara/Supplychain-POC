import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, AlertTriangle, CheckCircle2, XCircle, ArrowLeft, RefreshCw, Plus, Minus, Info, Boxes } from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import StatCard from '../../components/StatCard';
import AnimatedPage from '../../components/AnimatedPage';

const MyStock = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'inStock' | 'lowStock' | 'outOfStock'>('all');

    // Update Stock Stats
    const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [updateQuantity, setUpdateQuantity] = useState<string>('');
    const [isUpdating, setIsUpdating] = useState(false);

    const fetchMyStock = async () => {
        setIsLoading(true);
        try {
            const response = await api.get(API_CONFIG.ROUTES.GET_MY_STOCK, {
                params: { callerId: user?.id }
            });
            setProducts(response.data || []);
        } catch (error) {
            console.error("Fetch Stock Error:", error);
            toast.error('Failed to load stock');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMyStock();
    }, [user]);

    const handleUpdateStock = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct || !updateQuantity) return;

        const qty = parseInt(updateQuantity);
        if (isNaN(qty)) {
            toast.error('Please enter a valid number');
            return;
        }

        setIsUpdating(true);
        try {
            await api.post(API_CONFIG.ROUTES.UPDATE_STOCK, {
                callerId: user?.id,
                productID: selectedProduct.ID,
                quantity: qty
            });

            toast.success('Stock updated successfully');
            setSelectedProduct(null);
            setUpdateQuantity('');
            fetchMyStock(); // Refresh list
        } catch (error: any) {
            console.error("Update Stock Error:", error);
            const errorMsg = error.response?.data?.error || 'Failed to update stock';
            toast.error(errorMsg);
        } finally {
            setIsUpdating(false);
        }
    };

    const filteredProducts = products.filter((p: any) => {
        const qty = p.Quantity || 0;
        if (filter === 'inStock') return qty > 10;
        if (filter === 'lowStock') return qty > 0 && qty <= 10;
        if (filter === 'outOfStock') return qty === 0;
        return true;
    });

    const counts = {
        total: products.length,
        inStock: products.filter((p: any) => (p.Quantity || 0) > 10).length,
        lowStock: products.filter((p: any) => (p.Quantity || 0) > 0 && (p.Quantity || 0) <= 10).length,
        outOfStock: products.filter((p: any) => (p.Quantity || 0) === 0).length,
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
                            <h1 className="hidden md:block text-xl font-bold text-white">My Inventory</h1>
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
                        {/* Summary Tabs */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div
                                onClick={() => setFilter('all')}
                                className={`cursor-pointer transition-all ${filter === 'all' ? 'ring-2 ring-blue-500/50 scale-[1.02]' : 'opacity-70 hover:opacity-100'}`}
                            >
                                <StatCard
                                    title="Total Products"
                                    value={counts.total}
                                    icon={Boxes}
                                    description="All your listed products"
                                    color="blue"
                                />
                            </div>
                            <div
                                onClick={() => setFilter('inStock')}
                                className={`cursor-pointer transition-all ${filter === 'inStock' ? 'ring-2 ring-emerald-500/50 scale-[1.02]' : 'opacity-70 hover:opacity-100'}`}
                            >
                                <StatCard
                                    title="Healthy Stock"
                                    value={counts.inStock}
                                    icon={CheckCircle2}
                                    description="Stock is okay"
                                    color="teal"
                                />
                            </div>
                            <div
                                onClick={() => setFilter('lowStock')}
                                className={`cursor-pointer transition-all ${filter === 'lowStock' ? 'ring-2 ring-amber-500/50 scale-[1.02]' : 'opacity-70 hover:opacity-100'}`}
                            >
                                <StatCard
                                    title="Low Inventory"
                                    value={counts.lowStock}
                                    icon={AlertTriangle}
                                    description="Restock recommended"
                                    color="amber"
                                />
                            </div>
                            <div
                                onClick={() => setFilter('outOfStock')}
                                className={`cursor-pointer transition-all ${filter === 'outOfStock' ? 'ring-2 ring-rose-500/50 scale-[1.02]' : 'opacity-70 hover:opacity-100'}`}
                            >
                                <StatCard
                                    title="Out of Stock"
                                    value={counts.outOfStock}
                                    icon={XCircle}
                                    description="Restock immediately"
                                    color="rose"
                                />
                            </div>
                        </div>

                        {/* List Section */}
                        <div className="glass-card overflow-hidden">
                            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                                        <Package className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-white">Inventory List</h2>
                                        <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">
                                            {filter === 'all' ? 'Full Inventory' : `${filter} units only`}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={fetchMyStock}
                                    disabled={isLoading}
                                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-50"
                                    title="Refresh Data"
                                >
                                    <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                                </button>
                            </div>

                            {isLoading ? (
                                <div className="py-32 text-center">
                                    <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
                                    <p className="mt-4 text-slate-400 font-medium tracking-wide">Loading inventory...</p>
                                </div>
                            ) : filteredProducts.length === 0 ? (
                                <div className="py-32 text-center">
                                    <div className="mx-auto w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                                        <Boxes className="w-10 h-10 text-slate-700" />
                                    </div>
                                    <h3 className="text-xl font-bold text-white">No Assets Found</h3>
                                    <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                                        Try adjusting your filters or record new products to see them in this ledger.
                                    </p>
                                    {filter !== 'all' && (
                                        <button
                                            onClick={() => setFilter('all')}
                                            className="mt-6 text-blue-400 font-medium hover:text-blue-300 transition-colors underline underline-offset-4"
                                        >
                                            Clear all filters
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-white/[0.02]">
                                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Product Name & ID</th>
                                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Description</th>
                                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Quantity</th>
                                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Health Status</th>
                                                {user?.role === 'manufacturer' && (
                                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Operations</th>
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {filteredProducts.map((product: any, index) => (
                                                <tr key={index} className="group hover:bg-white/[0.02] transition-colors">
                                                    <td className="px-6 py-5">
                                                        <div className="flex flex-col">
                                                            <span className="text-white font-bold">{product.Name}</span>
                                                            <span className="text-[10px] font-mono text-slate-600 mt-1 uppercase tracking-tighter">
                                                                {product.ID}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <p className="text-sm text-slate-400 line-clamp-1 max-w-xs">
                                                            {product.Description}
                                                        </p>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-lg font-black text-white">{product.Quantity || 0}</span>
                                                            <span className="text-[10px] font-bold text-slate-600 uppercase">units</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-sm">
                                                        <span className={`badge-glow ${(product.Quantity || 0) > 10 ? 'badge-success' :
                                                            (product.Quantity || 0) > 0 ? 'badge-warning' : 'badge-danger'
                                                            }`}>
                                                            {(product.Quantity || 0) > 10 ? 'In Stock' : (product.Quantity || 0) > 0 ? 'Low Stock' : 'Out of Stock'}
                                                        </span>
                                                    </td>
                                                    {user?.role === 'manufacturer' && (
                                                        <td className="px-6 py-5 text-right">
                                                            <button
                                                                onClick={() => setSelectedProduct(product)}
                                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 hover:border-blue-500/40 transition-all text-xs font-bold uppercase tracking-wider"
                                                            >
                                                                <RefreshCw className="w-3.5 h-3.5" />
                                                                Modify
                                                            </button>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Info Section */}
                        <div className="glass-card p-6 border-l-4 border-blue-500 bg-blue-500/5">
                            <div className="flex items-start gap-4">
                                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                                    <Info className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-white tracking-tight uppercase">Inventory Tracking</h4>
                                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-2xl">
                                        All stock changes are recorded on the secure supply chain network for transparency.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Update Stock Modal */}
                {selectedProduct && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-all animate-in fade-in">
                        <div className="glass-card p-8 w-full max-w-md shadow-2xl border-white/10 transform transition-all animate-in zoom-in-95 slide-in-from-bottom-5">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-white tracking-tight">Update Inventory</h3>
                                <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                    <Package className="w-5 h-5 text-blue-400" />
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Product</p>
                                    <p className="text-white font-bold">{selectedProduct.Name}</p>
                                    <p className="text-[10px] font-mono text-slate-600 mt-1 uppercase truncate">{selectedProduct.ID}</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Adjustment Quantity</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            autoFocus
                                            value={updateQuantity}
                                            onChange={(e) => setUpdateQuantity(e.target.value)}
                                            placeholder="Enter amount (e.g. 100 or -50)"
                                            className="input-field pl-12"
                                        />
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                                            {parseInt(updateQuantity) >= 0 ? <Plus className="w-5 h-5 text-emerald-400" /> : <Minus className="w-5 h-5 text-rose-400" />}
                                        </div>
                                    </div>
                                    <p className="text-[10px] text-slate-500 mt-3 flex items-center gap-1.5 px-1">
                                        <Info className="w-3 h-3" />
                                        Positive values add to stock, negative values subtract.
                                    </p>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        onClick={() => {
                                            setSelectedProduct(null);
                                            setUpdateQuantity('');
                                        }}
                                        className="flex-1 btn-secondary"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        onClick={handleUpdateStock}
                                        disabled={isUpdating || !updateQuantity}
                                        className="flex-[2] btn-primary"
                                    >
                                        {isUpdating ? (
                                            <>
                                                <RefreshCw className="w-4 h-4 animate-spin" />
                                                Committing...
                                            </>
                                        ) : (
                                            'Update Stock'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AnimatedPage>
    );
};

export default MyStock;
