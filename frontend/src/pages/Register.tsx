import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Shield, Briefcase, Copy, Check, Loader2, ArrowLeft, Info } from 'lucide-react';
import NavbarLogo from '../components/NavbarLogo';
import AnimatedPage from '../components/AnimatedPage';

const schema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    role: z.enum(['manufacturer', 'wholesaler', 'retailer', 'buyer', 'courier']),
});

type RegisterFormData = z.infer<typeof schema>;

const Register = () => {
    const { register: registerUser } = useAuth();
    const navigate = useNavigate();
    const [successData, setSuccessData] = useState<{ id: string; message: string; status: string; role: string } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data: RegisterFormData) => {
        setError(null);
        try {
            const result = await registerUser(data.name, data.role);
            const res = result as any;
            setSuccessData({
                id: res.id || res.userId || JSON.stringify(res),
                message: res.message || 'Identity successfully provisioned.',
                status: res.status || 'Success',
                role: data.role
            });
        } catch (err: any) {
            setError(err?.message || 'Registration failed.');
        }
    };

    const copyToClipboard = () => {
        if (successData) {
            navigator.clipboard.writeText(successData.id);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <AnimatedPage>
            <div className="flex min-h-screen items-center justify-center px-4 relative py-20">
                <div className="absolute top-8 left-8">
                    <NavbarLogo />
                </div>

                <button
                    onClick={() => navigate('/')}
                    className="absolute top-8 right-8 btn-secondary p-2.5 rounded-xl flex items-center gap-2"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="hidden sm:inline">Back</span>
                </button>

                <div className="w-full max-w-md glass-card p-10 relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>

                    {successData ? (
                        <div className="text-center space-y-8 relative">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                                <Shield className="h-10 w-10 text-emerald-400" />
                            </div>

                            <div>
                                <h2 className="text-3xl font-black text-white tracking-tight">Identity Created</h2>
                                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 group">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                                        Blockchain Verified
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="text-left space-y-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                                        Your Wallet ID
                                    </label>
                                    <div className="flex gap-2">
                                        <div className="flex-1 bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-sm text-blue-400 break-all select-all">
                                            {successData.id}
                                        </div>
                                        <button
                                            onClick={copyToClipboard}
                                            className={`p-4 rounded-xl border transition-all ${copied
                                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                                                }`}
                                        >
                                            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-left bg-white/5 border border-white/5 rounded-xl p-4">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Role</label>
                                        <span className="text-sm font-bold text-white capitalize">{successData.role}</span>
                                    </div>
                                    <div className="text-left bg-white/5 border border-white/5 rounded-xl p-4">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Status</label>
                                        <span className="text-sm font-bold text-emerald-400 capitalize">{successData.status}</span>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 text-left">
                                    <Info className="w-5 h-5 text-amber-500 shrink-0" />
                                    <p className="text-xs text-slate-400 leading-relaxed font-medium">
                                        Store this ID securely. It's your bridge to the private blockchain network. You'll need it for every login.
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/login')}
                                className="btn-primary w-full h-12 text-base"
                            >
                                Access Dashboard
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="text-center relative">
                                <h2 className="text-4xl font-black text-white tracking-tight">Join Network</h2>
                                <p className="mt-2 text-slate-400 font-medium">Provision your digital supply chain ID</p>
                            </div>

                            {error && (
                                <div className="mt-6 rounded-xl bg-rose-500/10 p-4 border border-rose-500/20 animate-in fade-in slide-in-from-top-4">
                                    <div className="text-rose-400 font-bold text-sm">Registration Error: {error}</div>
                                </div>
                            )}

                            <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                                        <div className="relative group/input">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <User className="h-5 w-5 text-slate-500 group-focus-within/input:text-blue-500 transition-colors" />
                                            </div>
                                            <input
                                                id="name"
                                                type="text"
                                                {...register('name')}
                                                className="input-field pl-12"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        {errors.name && <p className="text-xs font-semibold text-rose-500 ml-1">{errors.name.message}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Select Network Role</label>
                                        <div className="relative group/input">
                                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <Briefcase className="h-5 w-5 text-slate-500 group-focus-within/input:text-blue-500 transition-colors" />
                                            </div>
                                            <select
                                                id="role"
                                                {...register('role')}
                                                className="input-field pl-12 pr-10 appearance-none cursor-pointer"
                                            >
                                                <option value="" className="bg-slate-900 text-slate-500">Choose your role...</option>
                                                <option value="manufacturer" className="bg-slate-900 text-white">Manufacturer (Factory)</option>
                                                <option value="wholesaler" className="bg-slate-900 text-white">Wholesaler (Distributor)</option>
                                                <option value="retailer" className="bg-slate-900 text-white">Retailer (Store)</option>
                                                <option value="buyer" className="bg-slate-900 text-white">Direct Buyer (Consumer)</option>
                                                <option value="courier" className="bg-slate-900 text-white">Courier (Logistics)</option>
                                            </select>
                                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                                                <ArrowLeft className="h-4 w-4 transform -rotate-90" />
                                            </div>
                                        </div>
                                        {errors.role && <p className="text-xs font-semibold text-rose-500 ml-1">{errors.role.message}</p>}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="btn-primary w-full h-12 text-base mt-2"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Provisioning Identity...
                                        </>
                                    ) : (
                                        'Create Digital Identity'
                                    )}
                                </button>
                            </form>

                            <div className="text-center mt-10 flex flex-col items-center gap-4 relative z-30">
                                <p className="text-sm text-slate-500 font-medium">
                                    Already registered?
                                </p>
                                <Link
                                    to="/login"
                                    className="text-white bg-white/5 hover:bg-white/10 border border-white/10 px-8 py-3 rounded-xl transition-all font-black uppercase tracking-widest text-[10px] hover:border-blue-500/50"
                                >
                                    Sign In to Wallet
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </AnimatedPage>
    );
};

export default Register;
