import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description?: string;
    trend?: {
        value: number;
        isUp: boolean;
    };
    color?: 'blue' | 'teal' | 'purple' | 'amber' | 'rose';
    onClick?: () => void;
}

const StatCard = ({ title, value, icon: Icon, description, trend, color = 'blue', onClick }: StatCardProps) => {
    const colorMap = {
        blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
        teal: 'text-teal-400 bg-teal-500/10 border-teal-500/20',
        purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
        amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        rose: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
    };

    return (
        <motion.div
            onClick={onClick}
            whileHover={{ y: -4 }}
            className={`glass-card glass-card-accent p-6 flex flex-col gap-4 ${onClick ? 'cursor-pointer hover:border-white/20' : ''}`}
        >
            <div className="flex items-start justify-between">
                <div className={`rounded-xl p-3 border ${colorMap[color].split(' ').slice(1).join(' ')}`}>
                    <Icon className={`w-6 h-6 ${colorMap[color].split(' ')[0]}`} />
                </div>
                {trend && (
                    <div className={`text-xs font-bold px-2 py-1 rounded-full ${trend.isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                        {trend.isUp ? '↑' : '↓'} {Math.abs(trend.value)}%
                    </div>
                )}
            </div>

            <div>
                <h3 className="text-slate-400 text-sm font-medium tracking-wide">{title}</h3>
                <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-bold text-white tracking-tight">{value}</span>
                </div>
                {description && <p className="text-slate-500 text-xs mt-2 leading-relaxed">{description}</p>}
            </div>
        </motion.div>
    );
};

export default StatCard;
