import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Change this to your Railway URL when deployed ──────────
const BASE_URL = 'http://localhost:8000';
// For local testing use your computer's IP not localhost
// Run ipconfig in terminal to find your IPv4 address
// Example: http://192.168.1.5:8000

const TOKEN_KEY = 'ecommerce_auth_token';

// ── Token helpers ─────────────────────────────────────────
export const saveToken = async (token: string) => {
  await AsyncStorage.setItem(TOKEN_KEY, token);
};

export const getToken = async () => {
  return AsyncStorage.getItem(TOKEN_KEY);
};

export const clearToken = async () => {
  await AsyncStorage.removeItem(TOKEN_KEY);
};

// ── Base request ──────────────────────────────────────────
const request = async <T>(
  path: string,
  options: RequestInit = {},
  includeAuth = false
): Promise<T> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...headers,
      ...((options.headers as Record<string, string>) || {}),
    },
  });

  const contentType = response.headers.get('Content-Type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    // FastAPI validation errors come as array in detail
    if (Array.isArray(data?.detail)) {
      const messages = data.detail
        .map((e: any) => `${e.loc?.join('.')}: ${e.msg}`)
        .join(', ');
      throw new Error(messages);
    }
    throw new Error(
      typeof data?.detail === 'string'
        ? data.detail
        : data?.message || `Error ${response.status}`
    );
  }

  return data as T;
};
// ── Auth ──────────────────────────────────────────────────
export const register = async (payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) => {
  const result = await request<{ access_token: string; user: any }>(
    '/auth/register',
    { method: 'POST', body: JSON.stringify(payload) }
  );
  await saveToken(result.access_token);
  return result;
};

export const login = async (email: string, password: string) => {
  const result = await request<{ access_token: string; user: any }>(
    '/auth/login',
    { method: 'POST', body: JSON.stringify({ email, password }) }
  );
  await saveToken(result.access_token);
  return result;
};

// ── Products ──────────────────────────────────────────────
export const getProducts = async (category?: string, search?: string) => {
  let path = '/products/';
  const params = [];
  if (category) params.push(`category=${encodeURIComponent(category)}`);
  if (search)   params.push(`search=${encodeURIComponent(search)}`);
  if (params.length) path += '?' + params.join('&');
  return request<any[]>(path);
};

export const getProduct = async (id: string) => {
  return request<any>(`/products/${id}`);
};

// ── Orders ────────────────────────────────────────────────
export const placeOrder = async (payload: {
  items: { product_id: string; quantity: number }[];
  payment_method: string;
  installments: number;
}) => {
  return request<any>('/orders/', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, true);
};

export const getMyOrders = async () => {
  return request<any[]>('/orders/my-orders', {}, true);
};

export const getOrder = async (id: string) => {
  return request<any>(`/orders/${id}`, {}, true);
};

// ── Admin ─────────────────────────────────────────────────
export const getSalesSummary = async () => {
  return request<any>('/admin/sales/summary');
};

export const getFraudSummary = async () => {
  return request<any>('/admin/fraud/summary');
};

export const getSalesReport = async () => {
  return request<any[]>('/admin/sales/report');
};

export const getFraudHighRisk = async () => {
  return request<any>('/admin/fraud/high-risk');
};

export const getDroppingSales = async () => {
  return request<any>('/admin/sales/dropping');
};

export const getTrendingSales = async () => {
  return request<any>('/admin/sales/trending');
};