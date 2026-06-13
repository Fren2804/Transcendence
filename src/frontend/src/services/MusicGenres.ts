import { MUSICGENRES_API_URL, getAuthHeaders } from '../config/api';

function getErrorMessage(err: unknown) {
  const error = err as {
    response?: { data?: { message?: string | string[] } };
    data?: { message?: string | string[] };
    message?: string;
  };
  const backendMessage =
    error?.response?.data?.message ||
    error?.data?.message ||
    error?.message;

  if (Array.isArray(backendMessage)) return backendMessage[0];
  if (typeof backendMessage === 'string') return backendMessage;

  return 'An unknown error occurred';
}

export async function getAllGenre() {
  try {
    const response = await fetch(MUSICGENRES_API_URL, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw errorData;
    }

    return await response.json();
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}
