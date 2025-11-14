import { useAuth } from '../contexts/AuthContext';

const getHeaders = (token: string | null) => {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };
};

// A generic fetch wrapper
const apiFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('token'); // Direct access for simplicity
    const headers = getHeaders(token);

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
        throw new Error(errorData.message || 'API request failed');
    }
    return response.json();
};


// Client-specific API functions
export const getClients = () => apiFetch('/api/v1/clients');
export const createClient = (data: any) => apiFetch('/api/v1/clients', {
    method: 'POST',
    body: JSON.stringify(data),
});

// Report-specific API functions
export const getOutstandingBalances = () => apiFetch('/api/v1/reports/outstanding');
export const getAgingReport = () => apiFetch('/api/v1/reports/aging');

// Config-specific API functions
export const getConfig = () => apiFetch('/api/v1/config');
export const updateConfig = (data: any) => apiFetch('/api/v1/config', {
    method: 'PUT',
    body: JSON.stringify(data),
});

// Payment-specific API functions
export const recordPayment = (data: any) => apiFetch('/api/v1/payments', {
    method: 'POST',
    body: JSON.stringify(data),
});
// ... other client functions (update, delete) can be added here

// Item-specific API functions
export const getItems = () => apiFetch('/api/v1/items');

// Sale-specific API functions
export const getSales = () => apiFetch('/api/v1/sales');
export const getSaleById = (id: string) => apiFetch(`/api/v1/sales/${id}`);
export const createSale = (data: any) => apiFetch('/api/v1/sales', {
    method: 'POST',
    body: JSON.stringify(data),
});
