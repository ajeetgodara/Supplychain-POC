import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Truck, ArrowLeft, Info, UserCheck, ClipboardCheck, ShieldAlert, Network } from 'lucide-react';
import api from '../../api/axios';
import { API_CONFIG } from '../../config';
import { useAuth } from '../../auth/AuthContext';
import NavbarLogo from '../../components/NavbarLogo';
import AnimatedPage from '../../components/AnimatedPage';

const courierSchema = z.object({
    orderId: z.string().min(1, 'Order ID is required'),
    courierId: z.string().min(1, 'Courier ID is required'),
});

type AssignCourierFormData = z.infer<typeof courierSchema>;

const AssignCourier = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [couriers, setCouriers] = useState<any[]>([]);

    const initialOrderId = location.state?.orderId || '';

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AssignCourierFormData>({
        resolver: zodResolver(courierSchema),
        defaultValues: {
            orderId: initialOrderId
        }
    });

    useEffect(() => {
        const fetchCouriers = async () => {
            try {
                const response = await api.get(API_CONFIG.ROUTES.GET_ALL_COURIERS);
                setCouriers(response.data || []);
            } catch (error) {
                console.error("Fetch Couriers Error:", error);
                toast.error("Failed to load available couriers");
            }
        };
        fetchCouriers();
    }, []);

    const onSubmit = async (data: AssignCourierFormData) => {
        try {
            await api.post(API_CONFIG.ROUTES.ASSIGN_COURIER, {
                callerId: user?.id,
                orderID: data.orderId,
                courierID: data.courierId
            });

            toast.success('Courier assigned successfully!');
            navigate(-1);
        } catch (error: any) {
            console.error("Assign Courier Error:", error);
            toast.error(error.response?.data?.error || 'Failed to assign courier');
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
                            <h1 className="hidden md:block text-xl font-bold text-white">Assign Courier</h1>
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
                                <Truck className="w-48 h-48 text-amber-400" />
                            </div>

                            <div className="relative">
                                <div className="mb-10">
                                    <div className="h-14 w-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6">
                                        <Truck className="w-8 h-8 text-amber-400" />
                                    </div>
                                    <h2 className="text-3xl font-black text-white tracking-tight italic">Send <span className="text-amber-400">Order</span></h2>
                                    <p className="text-slate-400 font-medium mt-1">Assign a courier to deliver this order.</p>
                                </div>

                                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                                    <div className="space-y-6">
                                        {/* Order ID */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Order ID</label>
                                            <div className="relative">
                                                <input
                                                    {...register('orderId')}
                                                    type="text"
                                                    readOnly={!!initialOrderId}
                                                    className="input-field pl-12 font-mono bg-white/[0.01] border-white/5 text-slate-500 cursor-not-allowed"
                                                    placeholder="Enter order ID..."
                                                />
                                                <ClipboardCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                                            </div>
                                            {errors.orderId && (
                                                <p className="mt-2 text-[10px] font-bold text-rose-400 uppercase tracking-tight italic">{errors.orderId.message}</p>
                                            )}
                                        </div>

                                        {/* Courier ID */}
                                        <div>
                                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Select Courier</label>
                                            <div className="relative">
                                                <select
                                                    {...register('courierId')}
                                                    className="input-field pl-12 font-mono appearance-none"
                                                >
                                                    <option value="">Link a courier node...</option>
                                                    {couriers.map(c => (
                                                        <option key={c.ID} value={c.ID} className="bg-slate-900 text-white">
                                                            {c.Name} (ID: {c.ID})
                                                        </option>
                                                    ))}
                                                </select>
                                                <Network className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    <div className="w-2 h-2 border-r border-b border-slate-500 rotate-45"></div>
                                                </div>
                                            </div>
                                            {errors.courierId && (
                                                <p className="mt-2 text-[10px] font-bold text-rose-400 uppercase tracking-tight italic">{errors.courierId.message}</p>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full btn-primary py-4 text-base tracking-widest uppercase font-black bg-amber-600 hover:bg-amber-500 hover:shadow-amber-500/40 border-amber-400/20"
                                    >
                                        {isSubmitting ? (
                                            <div className="flex items-center gap-3">
                                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-r-white"></div>
                                                Updating Manifest...
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <UserCheck className="w-5 h-5" />
                                                Assign Courier
                                            </div>
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Smart Contract Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="glass-card p-6 border-l-4 border-amber-500 bg-amber-500/5">
                                <div className="flex gap-4">
                                    <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Security Protocol</h4>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            Only the current asset owner can authorize a courier assignment for this manifest.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="glass-card p-6 border-l-4 border-slate-500 bg-white/5">
                                <div className="flex gap-4">
                                    <Info className="w-6 h-6 text-slate-400 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">Blockchain Audit</h4>
                                        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            Assignment creates an immutable link between the order and the logistics provider on the chain.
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

export default AssignCourier;
