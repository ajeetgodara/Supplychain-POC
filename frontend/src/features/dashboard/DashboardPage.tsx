import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';

type ActionCardProps = {
    title: string;
    desc: string;
    path: string;
    color: string;
};

function ActionCard({ title, desc, path, color }: ActionCardProps) {
    const navigate = useNavigate();
    return (
        <div
            onClick={() => navigate(path)}
            className={`group cursor-pointer rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-all hover:-translate-y-1 hover:bg-gray-800 hover:shadow-xl hover:ring-1 hover:ring-${color}-500/50`}
        >
            <div className={`mb-4 inline-flex rounded-lg bg-${color}-500/10 p-3 text-${color}-400 group-hover:text-white group-hover:bg-${color}-500 transition-colors`}>
                {/* Simple box icon */}
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
            </div>
            <h3 className="mb-2 text-lg font-bold text-white group-hover:text-${color}-400">{title}</h3>
            <p className="text-sm text-gray-400 group-hover:text-gray-300">{desc}</p>
        </div>
    );
}

export function DashboardPage() {
    const { user } = useUser();
    const navigate = useNavigate();

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <h2 className="text-2xl font-bold text-white">Access Denied</h2>
                <button onClick={() => navigate('/')} className="mt-4 btn-primary">Go Home</button>
            </div>
        );
    }

    const role = user.Role.toLowerCase();

    const isManufacturer = role === 'manufacturer';
    // const isWholesaler = role === 'wholeseller';
    // const isRetailer = role === 'retailer';
    // const isBuyer = role === 'buyer';
    const isCourier = role === 'courier';

    // Everyone NOT a manufacturer or courier is logically a "buyer type" (Wholesaler, Retailer, Buyer)
    // But logic differs slightly.
    // Manufacturer: Create Product, My Stock, All Orders
    // Wholesaler/Retailer/Buyer: All Products, Create Order, My Stock, All Orders
    // Courier: Assign Courier, Confirm Delivery, All Orders

    return (
        <div className="mx-auto max-w-7xl px-4 py-8">
            <div className="mb-10 flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Welcome back, {user.Name}</h1>
                    <p className="mt-2 text-gray-400">
                        Role: <span className="rounded-md bg-gray-800 px-2 py-1 text-sm font-semibold uppercase text-blue-400 border border-gray-700">{user.Role}</span>
                        <span className="mx-3 text-gray-600">|</span>
                        User ID: <span className="font-mono text-gray-500">{user.ID}</span>
                    </p>
                </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                {/* MANUFACTURER ACTIONS */}
                {isManufacturer && (
                    <>
                        <ActionCard
                            title="Create Product"
                            desc="Manufacture new items and add them to the blockchain ledger."
                            path="/create-product"
                            color="blue"
                        />
                        <ActionCard
                            title="My Stock"
                            desc="View your current inventory and product status."
                            path="/get-my-stock"
                            color="indigo"
                        />
                    </>
                )}

                {/* BUYER / TRADER ACTIONS (Wholesaler, Retailer, Buyer) */}
                {!isManufacturer && !isCourier && (
                    <>
                        <ActionCard
                            title="Browse Products"
                            desc="View all available products from upstream suppliers."
                            path="/get-all-products"
                            color="blue"
                        />
                        <ActionCard
                            title="Create Order"
                            desc="Purchase products from suppliers."
                            path="/create-order"
                            color="green"
                        />
                        <ActionCard
                            title="My Stock"
                            desc="View your current inventory."
                            path="/get-my-stock"
                            color="indigo"
                        />
                    </>
                )}

                {/* COURIER ACTIONS */}
                {isCourier && (
                    <>
                        <ActionCard
                            title="Assign Courier"
                            desc="Assign yourself to ship an order."
                            path="/assign-courier"
                            color="orange"
                        />
                        <ActionCard
                            title="Confirm Delivery"
                            desc="Update shipping status to Delivered or Cancelled."
                            path="/confirm-delivery"
                            color="teal"
                        />
                    </>
                )}

                {/* COMMON ACTIONS */}
                <ActionCard
                    title="All Orders"
                    desc="Track all orders relevant to you."
                    path="/get-all-orders"
                    color="purple"
                />

                {/* <ActionCard
            title="Get Order"
            desc="Track a specific order by ID."
            path="/get-order"
            color="gray"
        /> */}

            </div>
        </div>
    );
}
