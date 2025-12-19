import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { api } from '../../api/client';
import type { ChainUser, RegisterUserBody, SuccessResponse } from '../../api/types';
import { ROLES } from '../../lib/constants';

export function HomePage() {
    const { login } = useUser();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

    // Login State
    const [loginId, setLoginId] = useState('');
    const [loginError, setLoginError] = useState('');

    // Register State
    const [regName, setRegName] = useState('');
    const [regRole, setRegRole] = useState('');
    const [regError, setRegError] = useState('');

    // Login Mutation
    const loginMutation = useMutation({
        mutationFn: (id: string) => api.getUser(id),
        onSuccess: (data: ChainUser) => {
            login(data);
            navigate('/dashboard');
        },
        onError: (err: any) => {
            setLoginError(err.message || 'Login failed');
        }
    });

    // Register Mutation
    const registerMutation = useMutation({
        mutationFn: (data: RegisterUserBody) => api.registerUser(data),
        onSuccess: (data: SuccessResponse) => {
            // Auto login after register
            // We need to fetch the full user object or construct it
            const newUser: ChainUser = {
                ID: data.id || 'unknown',
                Name: regName,
                Role: regRole
            };
            login(newUser);
            navigate('/dashboard');
        },
        onError: (err: any) => {
            setRegError(err.message || 'Registration failed');
        }
    });

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!loginId.trim()) return;
        setLoginError('');
        loginMutation.mutate(loginId);
    };

    const handleRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!regName.trim() || !regRole) return;
        setRegError('');
        registerMutation.mutate({ name: regName, role: regRole });
    };

    return (
        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center p-4">
            <div className="grid w-full max-w-6xl grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">

                {/* Left Side: Hero Content */}
                <div className="space-y-8">
                    <div className="inline-flex items-center rounded-full bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-400 ring-1 ring-inset ring-blue-500/20">
                        Next Gen Logistics
                    </div>
                    <h1 className="text-5xl font-bold leading-tight tracking-tight text-white lg:text-6xl">
                        Revolutionizing <br />
                        <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                            Global Supply Chains
                        </span>
                    </h1>
                    <p className="text-lg text-gray-400">
                        Ensuring transparency, traceability, and trust across every step of the journey.
                        Connect manufacturers, wholesalers, retailers, and couriers on a unified blockchain network.
                    </p>

                    <div className="flex items-center gap-6 text-gray-400">
                        <div className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-800 ring-1 ring-white/10">
                                <svg className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                </svg>
                            </div>
                            <span className="font-medium">Real-time Tracking</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-800 ring-1 ring-white/10">
                                <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className="font-medium">Verified Authenticity</span>
                        </div>
                    </div>
                </div>

                {/* Right Side: Auth Card */}
                <div className="relative mx-auto w-full max-w-md">
                    {/* Glow Effect */}
                    <div className="absolute -inset-1 blur-2xl bg-gradient-to-r from-blue-600 to-purple-600 opacity-30"></div>

                    <div className="relative overflow-hidden rounded-2xl bg-gray-900 ring-1 ring-white/10 shadow-2xl">

                        {/* Tabs */}
                        <div className="flex border-b border-gray-800">
                            <button
                                onClick={() => setActiveTab('login')}
                                className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'login'
                                    ? 'bg-gray-800 text-white border-b-2 border-blue-500'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                                    }`}
                            >
                                Login
                            </button>
                            <button
                                onClick={() => setActiveTab('register')}
                                className={`flex-1 py-4 text-sm font-semibold transition-colors ${activeTab === 'register'
                                    ? 'bg-gray-800 text-white border-b-2 border-blue-500'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                                    }`}
                            >
                                Register
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-8">
                            {activeTab === 'login' ? (
                                <form onSubmit={handleLogin} className="space-y-6">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-300">
                                            User ID
                                        </label>
                                        <input
                                            type="text"
                                            value={loginId}
                                            onChange={(e) => setLoginId(e.target.value)}
                                            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 outline-none transition"
                                            placeholder="Enter your User ID (e.g. U1)"
                                        />
                                    </div>

                                    {loginError && (
                                        <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400 border border-red-500/20">
                                            {loginError}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loginMutation.isPending}
                                        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/20 disabled:opacity-50"
                                    >
                                        {loginMutation.isPending ? 'Authenticating...' : 'Access Dashboard'}
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleRegister} className="space-y-6">
                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-300">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            value={regName}
                                            onChange={(e) => setRegName(e.target.value)}
                                            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 outline-none transition"
                                            placeholder="John Doe"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-300">
                                            Role
                                        </label>
                                        <select
                                            value={regRole}
                                            onChange={(e) => setRegRole(e.target.value)}
                                            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 outline-none transition"
                                        >
                                            <option value="">Select a Role...</option>
                                            {ROLES.map((role) => (
                                                <option key={role} value={role}>
                                                    {role.charAt(0).toUpperCase() + role.slice(1)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {regError && (
                                        <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400 border border-red-500/20">
                                            {regError}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={registerMutation.isPending}
                                        className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 font-semibold text-white transition hover:from-blue-500 hover:to-indigo-500 hover:shadow-lg hover:shadow-blue-500/20 disabled:opacity-50"
                                    >
                                        {registerMutation.isPending ? 'Registering...' : 'Create Account'}
                                    </button>
                                </form>
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
