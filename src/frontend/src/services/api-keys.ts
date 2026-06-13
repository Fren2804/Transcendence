import { API_BASE_URL, getAuthHeaders } from '../config/api';

export type ApiKey = {
  id: string;
  name?: string;
  prefix?: string;
  createdAt: string;
  lastUsedAt?: string;
};

const BASE = `${API_BASE_URL}/api-keys`;

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export async function getApiKeys() {
  try {
    const response = await fetch(BASE, {
      method: 'GET',
      credentials: 'include',
      headers: {
        accept: 'application/json',
        ...getAuthHeaders(),
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || response.statusText);
    }

    const data = await response.json();
    return data || [];
  } catch (error) {
    console.error('Error en la petición:', error);
    throw error;
  }
}

export async function createApiKey(name?: string): Promise<ApiKey & { key?: string }> {
  const res = await fetch(BASE, {
    method: 'POST',
    credentials: 'include',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(name ? { name } : {}),
  });
  return handleResponse<ApiKey & { key?: string }>(res);
}

export async function revokeApiKey(id: string): Promise<{ id: string; revokedAt?: string }> {
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return handleResponse<{ id: string; revokedAt?: string }>(res);
}
