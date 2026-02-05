import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, Loader2, ArrowLeft } from 'lucide-react';
import NavbarLogo from '../components/NavbarLogo';
import AnimatedPage from '../components/AnimatedPage';

const schema = z.object({
    userId: z.string().min(1, 'User ID is required'),
});

type LoginFormData = z.infer<typeof schema>;

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (data: LoginFormData) => {
        setError(null);
        try {
            await login(data.userId);
            navigate('/dashboard');
        } catch (err: any) {
            // Handle Axios errors with specific status codes
            if (err.response?.status === 400) {
                setError('User ID not found. Please check your ID or register.');
            } else if (err.code === 'ERR_NETWORK') {
                setError('Network error. Cannot reach the server.');
            } else {
                // Fallback to error message or default
                setError(err.response?.data?.error || err.message || 'Login failed. User might not exist.');
            }
        }
    };

    return (
        <AnimatedPage>
            <div className="flex min-h-screen items-center justify-center px-4 relative">
                <div className="absolute top-8 left-8">
                    <NavbarLogo />
                </div>

                <button
                    onClick={() => navigate('/')}
                    className="absolute top-8 right-8 btn-secondary p-2.5 rounded-xl flex items-center gap-2"
                >
                    <ArrowLeft className="w-5 h-5" />
                    <span className="hidden sm:inline">Back to Home</span>
                </button>

                <div className="w-full max-w-md glass-card p-10 relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200"></div>

                    <div className="text-center relative">
                        <h2 className="text-4xl font-black text-white tracking-tight">
                            Welcome Back
                        </h2>
                        <p className="mt-2 text-slate-400 font-medium">
                            Access your digital supply chain identity
                        </p>
                    </div>

                    {error && (
                        <div className="mt-6 rounded-xl bg-rose-500/10 p-4 border border-rose-500/20 animate-in fade-in slide-in-from-top-4">
                            <div className="flex gap-3 text-rose-400">
                                <div className="mt-0.5 font-bold text-sm">Error: {error}</div>
                            </div>
                        </div>
                    )}

                    <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">
                                    Wallet Identity
                                </label>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-slate-500 group-focus-within/input:text-blue-500 transition-colors" />
                                    </div>
                                    <input
                                        id="userId"
                                        type="text"
                                        {...register('userId')}
                                        className="input-field pl-12"
                                        placeholder="e.g. USER-12345"
                                    />
                                </div>
                                {errors.userId && (
                                    <p className="mt-2 text-xs font-semibold text-rose-500 ml-1">
                                        {errors.userId.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary w-full h-12 text-base"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Verifying Wallet...
                                </>
                            ) : (
                                'Sign Into Network'
                            )}
                        </button>
                    </form>

                    <div className="text-center mt-10 flex flex-col items-center gap-4 relative z-30">
                        <p className="text-sm text-slate-500 font-medium">
                            New to the network?
                        </p>
                        <Link
                            to="/register"
                            className="text-white bg-white/5 hover:bg-white/10 border border-white/10 px-8 py-3 rounded-xl transition-all font-black uppercase tracking-widest text-[10px] hover:border-blue-500/50"
                        >
                            Request Access Identity
                        </Link>
                    </div>
                </div>
            </div>
        </AnimatedPage>
    );
};

export default Login;
