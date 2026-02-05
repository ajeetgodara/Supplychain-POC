import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Package, ArrowLeft, Info, PlusCircle, Database, Shield } from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import AnimatedPage from '../../components/AnimatedPage';

const productSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().min(1, 'Quantity must be at least 1'),
});

type ProductFormData = z.infer<typeof productSchema>;

const CreateProduct = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProductFormData>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            quantity: 1,
        }
    });

    const onSubmit = async (data: ProductFormData) => {
        try {
            const response = await api.post(API_CONFIG.ROUTES.CREATE_PRODUCT, {
                creatorID: user?.id,
                name: data.name,
                description: data.description,
                status: 'In-stock',
                quantity: data.quantity,
            });

            toast.success(`Product created successfully! ID: ${response.data.id}`);
            navigate(-1);
        } catch (error: any) {
            console.error("Create Product Error:", error);
            toast.error(error.response?.data?.error || 'Failed to create product');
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
                            <h1 className="hidden md:block text-xl font-bold text-white">Add New Product</h1>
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
                                <Package className="w-48 h-48 text-blue-400" />
                            </div>

                            <div className="relative">
                                <div className="mb-10">
                                    <div className="h-14 w-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6">
                                        <PlusCircle className="w-8 h-8 text-blue-400" />
                                    </div>
                                    <h2 className="text-3xl font-black text-white tracking-tight italic">New <span className="text-blue-400">Product</span></h2>
                                    <p className="text-slate-400 font-medium mt-1">Add a new product to your factory inventory.</p>
                                </div>

                                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                                    <div className="space-y-6">
                                        {/* Product Name */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Product Name</label>
                                            <input
                                                {...register('name')}
                                                type="text"
                                                className="input-field"
                                                placeholder="e.g., Premium Silicone Gasket"
                                            />
                                            {errors.name && (
                                                <p className="mt-2 text-[10px] font-bold text-rose-400 uppercase tracking-tight italic">{errors.name.message}</p>
                                            )}
                                        </div>

                                        {/* Description */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Product Description</label>
                                            <textarea
                                                {...register('description')}
                                                rows={3}
                                                className="input-field resize-none"
                                                placeholder="Provide details about the product..."
                                            />
                                            {errors.description && (
                                                <p className="mt-2 text-[10px] font-bold text-rose-400 uppercase tracking-tight italic">{errors.description.message}</p>
                                            )}
                                        </div>

                                        {/* Quantity */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Quantity</label>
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
                                        className="w-full btn-primary py-4 text-base tracking-widest uppercase font-black"
                                    >
                                        {isSubmitting ? (
                                            <div className="flex items-center gap-3">
                                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-r-white"></div>
                                                Processing...
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Database className="w-5 h-5" />
                                                Add Product
                                            </div>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Validation Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="glass-card p-6 border-l-4 border-blue-500 bg-blue-500/5">
                                <div className="flex gap-4">
                                    <Shield className="w-6 h-6 text-blue-400 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Proof of Origin</h4>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            Submission creates a cryptographically signed record of your ownership and the item's specifications.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="glass-card p-6 border-l-4 border-slate-500 bg-white/5">
                                <div className="flex gap-4">
                                    <Info className="w-6 h-6 text-slate-400 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Default Status</h4>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            All new assets are automatically tagged as <strong className="text-blue-400">In-stock</strong> until assigned to a downstream order.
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

export default CreateProduct;
