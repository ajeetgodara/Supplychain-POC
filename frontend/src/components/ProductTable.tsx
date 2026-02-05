import React from 'react';

// Define Product interface based on requirements
export interface Product {
    id: string;
    name: string;
    owner: string;
    quantity: number;
    status: string;
    description: string;
}

interface ProductTableProps {
    products: Product[];
    isLoading?: boolean;
}

const ProductTable: React.FC<ProductTableProps> = ({ products, isLoading }) => {
    if (isLoading) {
        return <div className="p-4 text-center">Loading products...</div>;
    }

    if (products.length === 0) {
        return <div className="p-4 text-center text-gray-500">No products found.</div>;
    }

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Owner</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {products.map((product: any) => {
                        // Normalize keys (Backend returns capitalized, Frontend expects lowercase)
                        const id = product.id || product.ID;
                        const name = product.name || product.Name;
                        const owner = product.owner || product.Owner;
                        const quantity = product.quantity || product.Quantity;
                        const status = product.status || product.Status;

                        return (
                            <tr key={id} className="hover:bg-gray-50">
                                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">{id}</td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{name}</td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{owner}</td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">{quantity}</td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm">
                                    <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${status === 'Available' ? 'bg-green-100 text-green-800' :
                                        status === 'Sold' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {status}
                                    </span>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default ProductTable;
