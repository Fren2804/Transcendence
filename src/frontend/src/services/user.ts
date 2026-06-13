// src/services/user.ts
// Ce fichier contient la logique pour les appels API liés à l'utilisateur (/user/me)

import axios from 'axios';
import { USER_ME_API_URL, USERS_API_URL, getAuthHeaders} from '../config/api';

export async function getMe(token?: string) {
  const response = await axios.get(USER_ME_API_URL, {
    withCredentials: !token,
    headers: token
      ? {
        Authorization: `Bearer ${token}`,
      }
      : undefined,
  });

  return response.data;
}

export async function deleteMe(token?: string) {
  const response = await axios.delete(USER_ME_API_URL, {
    withCredentials: !token,
    headers: token
      ? {
        Authorization: `Bearer ${token}`,
      }
      : undefined,
  });
  return response.data;
}

export async function patchMe(token: string | undefined, data: Partial<{ [key: string]: any }>) {
  const response = await axios.patch(USER_ME_API_URL, data, {
    withCredentials: !token,
    headers: token
      ? {
        Authorization: `Bearer ${token}`,
      }
      : undefined,
  });
  return response.data;
}

export async function patchMeAvatar(token: string | undefined, avatar: File) {
  const formData = new FormData();
  formData.append('avatar', avatar);

  const response = await axios.patch(USER_ME_API_URL, formData, {
    withCredentials: !token,
    headers: token
      ? {
        Authorization: `Bearer ${token}`,
      }
      : undefined,
  });

  return response.data;
}

///users/{id}
export async function getUsersId(userId?: string) {
  const response = await axios.get(`${USERS_API_URL}/${userId}`, {
    headers: getAuthHeaders(),
  });

  return response.data;
}
