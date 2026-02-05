import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ShoppingCart, ArrowLeft, Info, Search, User, Database, ShieldCheck } from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import AnimatedPage from '../../components/AnimatedPage';

const orderSchema = z.object({
    productId: z.string().min(1, 'Product ID is required'),
    sellerId: z.string().min(1, 'Seller ID is required'),
    quantity: z.number().min(1, 'Quantity must be at least 1'),
});

type OrderFormData = z.infer<typeof orderSchema>;

const CreateOrder = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    // Removed unused setError
    const { register, handleSubmit, setValue, clearErrors, formState: { errors, isSubmitting } } = useForm<OrderFormData>({
        resolver: zodResolver(orderSchema),
        defaultValues: { quantity: 1 }
    });

    const [products, setProducts] = useState<any[]>([]);
    const [lockedProduct, setLockedProduct] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    useEffect(() => {
        const init = async () => {
            if (!user?.id) return;
            try {
                const response = await api.get(API_CONFIG.ROUTES.GET_ALL_PRODUCTS, {
                    params: { requesterId: user?.id }
                });
                const allProducts = response.data || [];
                setProducts(allProducts);

                // Handle Navigation Locking from Marketplace
                const { productId, sellerId } = location.state || {};
                if (productId && sellerId) {
                    const match = allProducts.find((p: any) => p.ID === productId && p.Owner === sellerId);
                    if (match) {
                        setLockedProduct(match);
                        setValue('productId', productId);
                        setValue('sellerId', sellerId);
                    }
                }
            } catch (error) {
                console.error("Fetch Products Error:", error);
            }
        };
        init();
    }, [user?.id, location.state, setValue]);

    const filteredProducts = products.filter(p => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return p.Name.toLowerCase().includes(q) || p.ID.toLowerCase().includes(q);
    });

    const handleSelect = (product: any) => {
        setValue('productId', product.ID);
        setValue('sellerId', product.Owner);
        clearErrors('productId');
        setSearchQuery(product.Name);
        setIsDropdownOpen(false);
    };

    const onSubmit = async (data: OrderFormData) => {
        try {
            const response = await api.post(API_CONFIG.ROUTES.CREATE_ORDER, {
                callerId: user?.id,
                productID: data.productId,
                seller: data.sellerId,
                quantity: data.quantity
            });

            toast.success(`Order placed successfully! ID: ${response.data.orderId}`);
            navigate(-1);
        } catch (error: any) {
            console.error("Create Order Error:", error);
            toast.error(error.response?.data?.error || 'Failed to create order');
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
                            <h1 className="hidden md:block text-xl font-bold text-white">Place Order</h1>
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

                <main className="mx-auto max-w-2xl px-6 pt-32 pb-20">
                    <div className="flex flex-col gap-10">
                        {/* Form Card */}
                        <div className="glass-card p-10 relative overflow-hidden">
                            {/* Background Decorative Icon */}
                            <div className="absolute top-0 right-0 p-8 opacity-5">
                                <ShoppingCart className="w-48 h-48 text-indigo-400" />
                            </div>

                            <div className="relative">
                                <div className="mb-10">
                                    <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
                                        <ShoppingCart className="w-8 h-8 text-indigo-400" />
                                    </div>
                                    <h2 className="text-3xl font-black text-white tracking-tight italic">New <span className="text-indigo-400">Order</span></h2>
                                    <p className="text-slate-400 font-medium mt-1">Acquiring assets through the cryptographically secure supply chain.</p>
                                </div>

                                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                                    <div className="space-y-6">
                                        {/* Product Selection */}
                                        <div className="relative">
                                            {lockedProduct ? (
                                                <div className="relative p-6 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <label className="block text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                                            <ShieldCheck className="w-4 h-4" />
                                                            Locked Transaction Target
                                                        </label>
                                                    </div>
                                                    <div className="flex justify-between items-center group">
                                                        <div>
                                                            <div className="text-white font-black text-2xl italic tracking-tight group-hover:text-indigo-400 transition-colors">{lockedProduct.Name}</div>
                                                            <div className="text-slate-500 text-xs font-mono mt-1">ID: {lockedProduct.ID}</div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Seller Identity</div>
                                                            <div className="px-3 py-1 bg-white/5 rounded-lg border border-white/10 text-white font-mono font-bold text-xs">{lockedProduct.Owner}</div>
                                                        </div>
                                                    </div>
                                                    <input type="hidden" {...register('productId')} />
                                                </div>
                                            ) : (
                                                <div className="relative">
                                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Find Product</label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            className="input-field pl-12 font-bold text-white placeholder:text-slate-600 focus:ring-2 focus:ring-blue-500/50"
                                                            placeholder="Type to search (e.g. 'PS5' or 'Pro')..."
                                                            value={searchQuery}
                                                            onChange={(e) => {
                                                                setSearchQuery(e.target.value);
                                                                setIsDropdownOpen(true);
                                                                setValue('productId', '');
                                                                if (!e.target.value) {
                                                                    setIsDropdownOpen(false);
                                                                }
                                                            }}
                                                            onFocus={() => setIsDropdownOpen(true)}
                                                            onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
                                                        />
                                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />

                                                        {isDropdownOpen && searchQuery && (
                                                            <div className="absolute z-50 left-0 right-0 mt-2 max-h-60 overflow-y-auto bg-slate-900 border border-white/10 rounded-xl shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
                                                                {filteredProducts.length > 0 ? (
                                                                    filteredProducts.map((p) => (
                                                                        <button
                                                                            key={`${p.ID}-${p.Owner}`}
                                                                            type="button"
                                                                            onClick={() => handleSelect(p)}
                                                                            className="w-full text-left p-4 hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors group"
                                                                        >
                                                                            <div className="font-bold text-white group-hover:text-blue-400 transition-colors">{p.Name}</div>
                                                                            <div className="flex justify-between mt-1 text-xs text-slate-400">
                                                                                <span className="font-mono opacity-50">{p.ID}</span>
                                                                                <span className="font-mono text-slate-500">Seller: <span className="text-slate-300">{p.Owner}</span></span>
                                                                            </div>
                                                                        </button>
                                                                    ))
                                                                ) : (
                                                                    <div className="p-6 text-center text-slate-500 text-xs font-bold uppercase tracking-widest">
                                                                        No assets match query
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <input type="hidden" {...register('productId')} />
                                                </div>
                                            )}
                                            {errors.productId && (
                                                <p className="mt-2 text-[10px] font-bold text-rose-400 uppercase tracking-tight italic">{errors.productId.message}</p>
                                            )}
                                        </div>

                                        {/* Seller ID */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Seller Identification</label>
                                            <div className="relative">
                                                <input
                                                    {...register('sellerId')}
                                                    type="text"
                                                    readOnly
                                                    className="input-field pl-12 bg-white/[0.01] border-white/5 text-slate-500 cursor-not-allowed font-mono"
                                                    placeholder="Awaiting valid Product ID..."
                                                />
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                                            </div>
                                        </div>

                                        {/* Quantity */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Order Quantity</label>
                                            <input
                                                {...register('quantity', { valueAsNumber: true })}
                                                type="number"
                                                min="1"
                                                className="input-field"
                                            />
                                            {errors.quantity && (
                                                <p className="mt-2 text-[10px] font-bold text-rose-400 uppercase tracking-tight italic">{errors.quantity.message}</p>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full btn-primary py-4 text-base tracking-widest uppercase font-black bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/40"
                                    >
                                        {isSubmitting ? (
                                            <div className="flex items-center gap-3">
                                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-r-white"></div>
                                                Verifying Ledger...
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Database className="w-5 h-5" />
                                                Place Order Now
                                            </div>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Smart Contract Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="glass-card p-6 border-l-4 border-indigo-500 bg-indigo-500/5">
                                <div className="flex gap-4">
                                    <ShieldCheck className="w-6 h-6 text-indigo-400 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Escrow Logic</h4>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            Placement of this order triggers a smart contract state change, reserving the assets until delivery confirmation.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="glass-card p-6 border-l-4 border-slate-500 bg-white/5">
                                <div className="flex gap-4">
                                    <Info className="w-6 h-6 text-slate-400 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Next Step</h4>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            The seller will be notified of your request and must assign a verified courier to begin the shipment.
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

export default CreateOrder;
