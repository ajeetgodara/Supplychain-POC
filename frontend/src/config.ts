// Explicit configuration to resolve network issues
// Using port 3009 matching the backend server.js

export const API_CONFIG = {
    BASE_URL: 'http://192.168.10.13:3009',
    ROUTES: {
        REGISTER_USER: '/registerUser',
        GET_USER: '/getUser',
        CREATE_PRODUCT: '/createProduct',
        GET_ALL_PRODUCTS: '/getAllProducts',
        GET_MY_STOCK: '/getMyStock',
        CREATE_ORDER: '/createOrder',
        ASSIGN_COURIER: '/assignCourier',
        CONFIRM_DELIVERY: '/confirmDelivery',
        GET_ALL_ORDERS: '/getAllOrders',
        GET_ALL_COURIERS: '/getAllCouriers',
        UPDATE_STOCK: '/updateStock',
        GET_ORDER_HISTORY: '/getOrderHistory',
        DOWNLOAD_INVOICE: '/downloadInvoice',
    }
};
