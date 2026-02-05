import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Eye, Zap, ArrowRight } from 'lucide-react';
import ChainTraceLogo from '../components/ChainTraceLogo';
import NavbarLogo from '../components/NavbarLogo';
import AnimatedPage from '../components/AnimatedPage';

const HomePage = () => {
    const navigate = useNavigate();

    const features = [
        {
            icon: Shield,
            title: 'Immutable Security',
            desc: 'Blockchain-backed records ensure your data stays tamper-proof and authentic.',
            color: 'blue'
        },
        {
            icon: Eye,
            title: 'End-to-End Visibility',
            desc: 'Track every transition with 100% transparency across the entire supply chain.',
            color: 'indigo'
        },
        {
            icon: Zap,
            title: 'Digital Efficiency',
            desc: 'Smart-contract automation reduces friction, costs, and manual processing errors.',
            color: 'teal'
        }
    ];

    return (
        <AnimatedPage>
            <div className="relative min-h-screen flex flex-col items-center">
                {/* Navigation Bar */}
                <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/20 backdrop-blur-xl">
                    <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                        <NavbarLogo />
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate('/login')}
                                className="btn-secondary"
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => navigate('/register')}
                                className="btn-primary"
                            >
                                Join Network
                            </button>
                        </div>
                    </div>
                </nav>

                {/* Hero Section */}
                <section className="relative pt-40 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-center text-center">
                    <ChainTraceLogo />

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mt-12 space-y-6"
                    >
                        <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white leading-[1.1]">
                            The Future of <br />
                            <span className="bg-gradient-to-r from-blue-400 via-indigo-500 to-teal-400 bg-clip-text text-transparent">
                                Traceability
                            </span>
                        </h1>

                        <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto leading-relaxed">
                            Experience the next generation of supply chain intelligence powered by Hyperledger Fabric blockchain.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
                            <button
                                onClick={() => navigate('/register')}
                                className="btn-primary px-10 py-4 text-lg group"
                            >
                                Start Launching
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </motion.div>
                </section>

                {/* Features Grid */}
                <section className="py-20 px-6 max-w-7xl mx-auto w-full">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {features.map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="glass-card glass-card-accent p-8 group"
                            >
                                <div className={`h-14 w-14 rounded-2xl bg-${f.color}-500/10 border border-${f.color}-500/20 flex items-center justify-center mb-6 transition-colors group-hover:bg-${f.color}-500/20`}>
                                    <f.icon className={`w-7 h-7 text-${f.color}-400`} />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">{f.title}</h3>
                                <p className="text-slate-400 leading-relaxed font-medium">{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* Footer */}
                <footer className="mt-auto w-full border-t border-white/5 py-12 px-6">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-center gap-8 text-center">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                                © 2026 ChainTrace Systems
                            </span>
                        </div>
                    </div>
                </footer>
            </div>
        </AnimatedPage>
    );
};

export default HomePage;
