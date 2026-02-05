import type {
  AssignCourierBody,
  ChainUser,
  ConfirmDeliveryBody,
  CreateOrderBody,
  CreateProductBody,
  Order,
  Product,
  RegisterUserBody,
  SuccessResponse,
} from './types';

const BASE_URL = import.meta.env.VITE_API_BASE ?? 'http://192.168.10.13:3009';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === 'string'
        ? payload
        : (payload as { error?: string })?.error ?? 'Unable to complete request';
    throw new Error(message);
  }

  return payload as T;
}

export const api = {
  enrollAdmin: () => request<string>('/enrollAdmin', { method: 'POST' }),
  registerRole: (role: string) => request<string>(`/registerRole/${encodeURIComponent(role)}`, { method: 'POST' }),
  registerUser: (body: RegisterUserBody) =>
    request<SuccessResponse>('/registerUser', { method: 'POST', body: JSON.stringify(body) }),
  getUser: (id: string) => request<ChainUser>(`/getUser?id=${encodeURIComponent(id)}`),
  createProduct: (body: CreateProductBody) =>
    request<SuccessResponse>('/createProduct', { method: 'POST', body: JSON.stringify(body) }),
  getAllProducts: (requesterId: string) =>
    request<Product[]>(`/getAllProducts?requesterId=${encodeURIComponent(requesterId)}`),
  getMyStock: (callerId: string) =>
    request<Product[]>(`/getMyStock?callerId=${encodeURIComponent(callerId)}`),
  createOrder: (body: CreateOrderBody) =>
    request<SuccessResponse>('/createOrder', { method: 'POST', body: JSON.stringify(body) }),
  assignCourier: (body: AssignCourierBody) =>
    request<SuccessResponse>('/assignCourier', { method: 'POST', body: JSON.stringify(body) }),
  confirmDelivery: (body: ConfirmDeliveryBody) =>
    request<SuccessResponse>('/confirmDelivery', { method: 'POST', body: JSON.stringify(body) }),
  getAllOrders: (callerId: string) =>
    request<Order[]>(`/getAllOrders?callerId=${encodeURIComponent(callerId)}`),
  getOrder: (callerId: string, orderID: string) =>
    request<Order>(
      `/getOrder?callerId=${encodeURIComponent(callerId)}&orderID=${encodeURIComponent(orderID)}`
    ),
};

