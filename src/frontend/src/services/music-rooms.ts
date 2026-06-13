import { USERS_API_URL, ROOMS_API_URL, INVITATIONS_API_URL, API_BASE_URL, getAuthHeaders, getToken } from '../config/api';
import axios from 'axios';

const API_URL = API_BASE_URL;

//async means it takes time to complete (until the server responds)
export async function getLabels() {
  try {
    //asks the server to send the tags
    const response = await axios.get(`${API_URL}/tagsChannels`, {
      headers: getAuthHeaders(),
    });
    //testing purposes:
    //console.log(response.data);
    return response.data;
  } 
  
  catch (err: any) { //in case the try doesnt work (server down, etc) we return an error
      const backendMessage =
      err?.response?.data?.message ||
      err?.data?.message ||
      err?.message;

    if (Array.isArray(backendMessage)) //handles formatting of different error types (array, string or other)
      return backendMessage[0];
    if (typeof backendMessage === "string")
      return backendMessage;

    return "An unknown error occurred";
  }
}

/*  api call to create rooms */
export async function createRoom(formData: FormData) {
  try {
    const response = await axios.post(`${API_URL}/rooms/create`, formData, {
      headers: getAuthHeaders(),
    });
    //console.log("created room:", response.data);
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

export async function getRoomMemberStatus(channelId: string) {
  try {
    const response = await axios.get(`${API_URL}/rooms/${channelId}/member-status`, {
      headers: getAuthHeaders(),
    });
    //console.log(response.data);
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

/* Creating the request that gets the rooms, problem, TAGS are missing*/
export async function GetAllRooms(page: number= 1, limit: number = 20) {
  try{
    const response = await axios.get(`${API_URL}/rooms`, {
      params: {page, limit},
      headers: getAuthHeaders(),
    });
    return response.data;
  }
  catch(err){
    console.log(err);
  }
}
/* ----------------------------------------------------------------------- */

/* Adding the user to the room */
export async function joinRoom(channelId: string) {
  try {
    const response = await axios.post(`${API_URL}/rooms/${channelId}/members`, {}, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } 
  catch (err: any) {
    const backendMessage = err?.response?.data?.message || err?.message;
    if (Array.isArray(backendMessage)) return backendMessage[0];
    if (typeof backendMessage === "string") return backendMessage;
    return "An unknown error occurred";
  }
}

export async function updateRoomMetadata(
  channelId: string,
  data: {
    title?: string;
    playlistId?: number;
    frontImageFile?: File;
    tag1?: number;
    tag2?: number;
    tag3?: number;
  }
): Promise<void> {
  const formData = new FormData();
  if (data.title)         formData.append("title", data.title);
  if (data.playlistId)    formData.append("playlistId", String(data.playlistId));
  if (data.frontImageFile) formData.append("frontImageFile", data.frontImageFile);
  if (data.tag1)          formData.append("tag1", String(data.tag1));
  if (data.tag2)          formData.append("tag2", String(data.tag2));
  if (data.tag3)          formData.append("tag3", String(data.tag3));
  const response = await fetch(`${API_URL}/rooms/${channelId}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: formData,
  });

  if (!response.ok) throw new Error("Failed to update room metadata");
  return await response.json();
}
/* --------------------- */

// Cherche un userId à partir d'un username
export async function getUserByUsername(username: string) {
  try {
    const response = await axios.get(`${API_URL}/users`, {
      headers: getAuthHeaders(),
    });
    const users = response.data;
    return users.find((u: any) => u.username?.toLowerCase() === username.toLowerCase()) ?? null;
  } catch (err: any) {
    return null;
  }
}

// Expulse un user de la room
export async function kickUserFromRoom(channelId: string, userId: string) {
  try {
    const response = await axios.delete(`${API_URL}/user-channels/${channelId}/${userId}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (err: any) {
    const backendMessage = err?.response?.data?.message || err?.message;
    if (Array.isArray(backendMessage)) return backendMessage[0];
    if (typeof backendMessage === "string") return backendMessage;
    return "An unknown error occurred";
  }
}

export async function deleteRoom(channelId: string) {
  const response = await fetch(`${API_URL}/rooms/${channelId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) throw new Error("Failed to delete room");
  return await response.json();
}

export function getCurrentUser() {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload; // contient sub (userId), email, etc.
  } catch {
    return null;
  }
}

export async function getAllUsers() {
  const response = await fetch(`${USERS_API_URL}`, {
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

export async function getUserChannels(channelId: string, userId: string) {
  const response = await fetch(
    `${ROOMS_API_URL}/${channelId}/isMember/${userId}`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      credentials: 'include',
    },
  );

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function getInvitationsReceived(
  page: number = 1,
  limit: number = 20,
) {
  const response = await fetch(
    `${INVITATIONS_API_URL}/received/?page=${page}&limit=${limit}&typeId=2`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      credentials: 'include',
    },
  );

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function getInvitationsReceivedByUser(
  userId: string,
  page: number = 1,
  limit: number = 20,
) {
  const response = await fetch(
    `${INVITATIONS_API_URL}/received/${userId}?page=${page}&limit=${limit}&typeId=2`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      credentials: 'include',
    },
  );

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function createInvitation(
  typeId: number,
  userIdInvitee: string,
  channelId: string,
) {
  const response = await fetch(`${API_URL}/invitations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    credentials: 'include',
    body: JSON.stringify({
      typeId,
      userIdInvitee,
      channelId,
    }),
  });

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function obtainChannel(channelId: string) {
  const response = await fetch(`${API_URL}/rooms/${channelId}/channel`, {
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

export async function obtaintInvitations(
  page: number = 1,
  limit: number = 20,
) {
  const response = await fetch(
    `${INVITATIONS_API_URL}/received/?page=${page}&limit=${limit}&typeId=2`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      credentials: 'include',
    },
  );

  if (!response.ok) {
    throw await response.json();
  }

  const data = await response.json();

  const invitationsWithChannel = await Promise.all(
    data.data.map(async (invitation: any) => {
      const channel = await obtainChannel(invitation.channelId);

      return {
        ...invitation,
        channel,
      };
    }),
  );

  return {
    ...data,
    data: invitationsWithChannel,
  };
}

export async function deleteInvitationChannel(id: number) {
  const response = await fetch(`${INVITATIONS_API_URL}/${id}`, {
    method: 'DELETE',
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
