import { ANALYTICS_API_URL, getAuthHeaders } from '../config/api';

export async function getCurrentMonthAnalytics() {
  const response = await fetch(`${ANALYTICS_API_URL}/current-month`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    credentials: 'include',
  });

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function postRequestEmailAnalytics() {
  const response = await fetch(`${ANALYTICS_API_URL}/request-data`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    credentials: 'include',
  });

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function requestDeleteHistorial() {
  const response = await fetch(`${ANALYTICS_API_URL}/request-delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    credentials: 'include',
  });

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function confirmDeleteHistorial(ping: string) {
  const response = await fetch(`${ANALYTICS_API_URL}/confirm-delete/${ping}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    credentials: 'include',
  });

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}
