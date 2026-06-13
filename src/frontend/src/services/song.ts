import axios from 'axios';
import { SONGS_API_URL, getAuthHeaders } from '../config/api';

export async function getSongs(
  page: number = 1,
  limit: number = 20,
  search?: string,
  sortBy: "title" | "artist" = "title",
  order: "asc" | "desc" = "asc",
  genreId?: number | null,
  minDuration?: number,
  maxDuration?: number
) {
  try {
    const params: any = { page, limit, sortBy, order };

    if (search) params.search = search;
    if (genreId !== undefined && genreId !== null) params.genreId = genreId;
     if (minDuration != null) params.minDuration = minDuration;
     if (maxDuration != null) params.maxDuration = maxDuration;

    const response = await axios.get(`${SONGS_API_URL}`, {
      params,
      headers: getAuthHeaders(),
    });
    return response.data;

  } catch (err: any) {
    const backendMessage =
      err?.response?.data?.message ||
      err?.data?.message ||
      err?.message;

    if (Array.isArray(backendMessage)) return backendMessage[0];
    if (typeof backendMessage === "string") return backendMessage;

    return "An unknown error occurred";
  }
}

export async function getSongById(id: number) {
  try {
    const response = await axios.get(`${SONGS_API_URL}/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err: any) {
    const backendMessage =
    err?.response?.data?.message ||
    err?.data?.message ||
    err?.message;

  if (Array.isArray(backendMessage))
    return backendMessage[0];
  if (typeof backendMessage === "string")
    return backendMessage;

  return "An unknown error occurred";
  }
}
