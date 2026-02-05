import React, { useState } from 'react';
import { Package, User, Truck, CheckCircle2, Clock, XCircle, ChevronDown, UserCheck, ShieldCheck, FileText } from 'lucide-react';

// Define Order interface
export interface Order {
    orderId: string;
    productId: string;
    productName?: string;
    buyer: string;
    seller: string;
    courier?: string;
    status: string;
    quantity: number;
}

interface OrderTableProps {
    orders: Order[];
    isLoading?: boolean;
    onAssignCourier?: (order: Order) => void;
    onConfirmDelivery?: (order: Order) => void;
    onViewHistory?: (orderId: string) => void;
    onDownloadInvoice?: (orderId: string) => void;
    userRole?: string;
    currentUserId?: string;
}

const OrderTable: React.FC<OrderTableProps> = ({ orders, isLoading, onAssignCourier, onConfirmDelivery, onViewHistory, onDownloadInvoice, userRole, currentUserId }) => {
    const [showDeliveryOptions, setShowDeliveryOptions] = useState<string | null>(null);

    if (isLoading) {
        return (
            <div className="p-20 text-center">
                <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-blue-500 border-r-transparent"></div>
                <p className="mt-4 text-slate-400 font-medium tracking-wide">Syncing with blockchain ledger...</p>
            </div>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="p-20 text-center">
                <div className="mx-auto w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <Package className="w-10 h-10 text-slate-700" />
                </div>
                <h3 className="text-xl font-bold text-white">No Orders Found</h3>
                <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                    We couldn't find any transaction records for this identification.
                </p>
            </div>
        );
    }

    const handleDeliveryOptionClick = (orderId: string) => {
        setShowDeliveryOptions(showDeliveryOptions === orderId ? null : orderId);
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Delivered':
                return { icon: CheckCircle2, class: 'badge-success' };
            case 'Shipped':
                return { icon: Truck, class: 'bg-blue-500/10 text-blue-400 border border-blue-500/20' };
            case 'Ordered':
                return { icon: Clock, class: 'badge-warning' };
            case 'Cancelled':
                return { icon: XCircle, class: 'badge-danger' };
            default:
                return { icon: Package, class: 'bg-white/5 text-slate-400 border border-white/10' };
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="bg-white/[0.02] border-b border-white/5">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Product Details</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Quantity</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Participants</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Courier</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {orders.map((order: any, index: number) => {
                        const orderId = order.orderId || order.OrderId || order.OrderID;
                        const productId = order.productId || order.ProductId || order.ProductID;
                        const productName = order.productName || order.ProductName || `Product ${productId}`;
                        const buyer = order.buyer || order.Buyer;
                        const seller = order.seller || order.Seller;
                        const courier = order.courier || order.Courier;
                        const status = order.status || order.Status;

                        const normalizedOrder = {
                            orderId, productId, productName, buyer, seller, courier, status, quantity: order.quantity || order.Quantity
                        };

                        const statusInfo = getStatusStyle(status);
                        const StatusIcon = statusInfo.icon;

                        return (
                            <tr key={index} className="group hover:bg-white/[0.01] transition-colors">
                                <td className="px-6 py-5">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="text-white font-bold text-base">{normalizedOrder.productName}</span>
                                        </div>
                                        <span className="text-[10px] font-mono text-slate-500 mt-1 uppercase tracking-widest">ID: {orderId}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/5">
                                            <Package className="w-4 h-4 text-indigo-400" />
                                        </div>
                                        <span className="text-sm font-bold text-slate-300">{normalizedOrder.quantity} Units</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center gap-2">
                                            <User className="w-3 h-3 text-blue-400/60" />
                                            <span className="text-xs text-slate-300"><strong className="text-slate-500 pr-1">BUYER:</strong>{buyer}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <UserCheck className="w-3 h-3 text-emerald-400/60" />
                                            <span className="text-xs text-slate-300"><strong className="text-slate-500 pr-1">SELLER:</strong>{seller}</span>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    {courier ? (
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-white/5 text-slate-400">
                                                <Truck className="w-4 h-4" />
                                            </div>
                                            <span className="text-xs text-slate-300 font-medium">{courier}</span>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-slate-600 font-bold uppercase tracking-widest">Unassigned</span>
                                    )}
                                </td>
                                <td className="px-6 py-5">
                                    <span className={`badge-glow inline-flex gap-2 items-center ${statusInfo.class}`}>
                                        <StatusIcon className="w-3.5 h-3.5" />
                                        {status}
                                    </span>
                                </td>
                                <td className="px-6 py-5 text-right">
                                    <div className="inline-flex items-center justify-end gap-2">
                                        {/* History & Invoice Action Buttons */}
                                        <div className="flex items-center gap-2 mr-2 border-r border-white/10 pr-4">
                                            {onViewHistory && (
                                                <button
                                                    onClick={() => onViewHistory(orderId)}
                                                    className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 border border-white/10 transition-all group"
                                                    title="View Lifecycle History"
                                                >
                                                    <Clock className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                </button>
                                            )}
                                            {onDownloadInvoice && (
                                                <button
                                                    onClick={() => onDownloadInvoice(orderId)}
                                                    className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 border border-white/10 transition-all group"
                                                    title="Download Invoice"
                                                >
                                                    <FileText className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                </button>
                                            )}
                                        </div>

                                        {/* Role Specific Actions */}
                                        {['manufacturer', 'wholesaler', 'retailer', 'courier'].includes(userRole || '') && (
                                            <div className="inline-flex items-center gap-2">
                                                {(userRole === 'manufacturer' || userRole === 'wholesaler' || userRole === 'retailer') &&
                                                    status === 'Ordered' &&
                                                    onAssignCourier &&
                                                    currentUserId === seller && (
                                                        <button
                                                            onClick={() => onAssignCourier(normalizedOrder as any)}
                                                            className="btn-primary py-2 px-4 whitespace-nowrap"
                                                        >
                                                            <ShieldCheck className="w-4 h-4" />
                                                            Dispatch Courier
                                                        </button>
                                                    )}

                                                {userRole === 'courier' && status === 'Shipped' && onConfirmDelivery && (
                                                    <div className="relative">
                                                        <button
                                                            onClick={() => handleDeliveryOptionClick(orderId)}
                                                            className="inline-flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-xs font-bold text-blue-400 hover:bg-blue-500/20 transition-all uppercase tracking-widest"
                                                        >
                                                            Set Status
                                                            <ChevronDown className={`w-4 h-4 transition-transform ${showDeliveryOptions === orderId ? 'rotate-180' : ''}`} />
                                                        </button>

                                                        {showDeliveryOptions === orderId && (
                                                            <div className="absolute right-0 mt-3 w-44 glass-card bg-slate-900 border-white/10 z-50 overflow-hidden shadow-2xl p-1 animate-in slide-in-from-top-2">
                                                                <button
                                                                    onClick={() => {
                                                                        onConfirmDelivery({ ...normalizedOrder, status: 'Delivered' } as any);
                                                                        setShowDeliveryOptions(null);
                                                                    }}
                                                                    className="flex items-center gap-3 w-full text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-emerald-400 hover:bg-emerald-500/10 rounded-lg transition-colors"
                                                                >
                                                                    <CheckCircle2 className="w-4 h-4" />
                                                                    Delivered
                                                                </button>
                                                                <button
                                                                    onClick={() => {
                                                                        onConfirmDelivery({ ...normalizedOrder, status: 'Cancelled' } as any);
                                                                        setShowDeliveryOptions(null);
                                                                    }}
                                                                    className="flex items-center gap-3 w-full text-left px-4 py-3 text-xs font-bold uppercase tracking-widest text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                                                                >
                                                                    <XCircle className="w-4 h-4" />
                                                                    Cancelled
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default OrderTable;
