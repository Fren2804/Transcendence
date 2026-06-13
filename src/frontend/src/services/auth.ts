// src/services/auth.js
// Service pour gérer l'authentification avec le backend
import { AUTH_API_URL } from '../config/api';

export async function login(email: string, password: string) {
  const response = await fetch(`${AUTH_API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
    credentials: 'include',
  });
  if (!response.ok) {
    throw await response.json();
  }
  return response.json();
}

export async function register(email: string, password: string, username: string) {
  const response = await fetch(`${AUTH_API_URL}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, username })
  });

    if (!response.ok) {
        throw await response.json();
    }

  return response.json();
}
