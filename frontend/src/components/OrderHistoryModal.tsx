import React, { useEffect, useState } from 'react';
import { X, Clock, CheckCircle2, Truck, Box, Hash, Calendar } from 'lucide-react';
import api from '../api/axios';
import { API_CONFIG } from '../config';

interface HistoryRecord {
    txId: string;
    timestamp: string;
    order: {
        Status: string;
        Courier?: string;
        Buyer: string;
        Seller: string;
    };
}

interface OrderHistoryModalProps {
    orderId: string;
    onClose: () => void;
}

const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({ orderId, onClose }) => {
    const [history, setHistory] = useState<HistoryRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await api.get(API_CONFIG.ROUTES.GET_ORDER_HISTORY, {
                    params: { orderID: orderId }
                });
                setHistory(response.data || []);
            } catch (error) {
                console.error('Failed to fetch order history:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchHistory();
    }, [orderId]);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Delivered': return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
            case 'Shipped': return <Truck className="w-5 h-5 text-blue-400" />;
            case 'Ordered': return <Clock className="w-5 h-5 text-amber-400" />;
            default: return <Box className="w-5 h-5 text-slate-400" />;
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-full max-w-2xl glass-card bg-slate-900 border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <div>
                        <h2 className="text-2xl font-black text-white italic tracking-tight">
                            Order <span className="text-blue-400 uppercase">Lifecycle</span>
                        </h2>
                        <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">ID: {orderId}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* History Timeline */}
                <div className="px-8 py-10 max-h-[60vh] overflow-y-auto custom-scrollbar">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20">
                            <div className="h-10 w-10 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
                            <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">Querying Ledger...</p>
                        </div>
                    ) : history.length === 0 ? (
                        <p className="text-center text-slate-500 py-10">No history found for this order.</p>
                    ) : (
                        <div className="space-y-10">
                            {history.map((record, index) => (
                                <div key={index} className="relative flex gap-6 group">
                                    {/* Line */}
                                    {index !== history.length - 1 && (
                                        <div className="absolute left-6 top-10 w-px h-10 bg-gradient-to-b from-blue-500/20 to-transparent"></div>
                                    )}

                                    {/* Icon */}
                                    <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-blue-500/30 transition-all shadow-glow shadow-blue-500/5">
                                        {getStatusIcon(record.order.Status)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 space-y-3 pt-1">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                                            <h4 className="text-lg font-black text-white uppercase italic tracking-tight">
                                                {record.order.Status}
                                            </h4>
                                            <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px]">
                                                <Calendar className="w-3 h-3" />
                                                {record.timestamp}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Transaction ID</span>
                                                <div className="flex items-center gap-2">
                                                    <Hash className="w-3 h-3 text-blue-400" />
                                                    <span className="text-[10px] font-mono text-slate-400 truncate">{record.txId}</span>
                                                </div>
                                            </div>
                                            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Details</span>
                                                <div className="text-[10px] text-slate-400 font-medium">
                                                    Seller: {record.order.Seller}
                                                    {record.order.Courier && <span className="block mt-1">Courier: {record.order.Courier}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-8 py-6 border-t border-white/5 bg-white/[0.02]">
                    <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10 flex items-center gap-4">
                        <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                            Every point in this lifecycle is a cryptographically signed transaction verified by multiple network peers.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderHistoryModal;
