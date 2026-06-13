import { API_BASE_URL, USERS_API_URL, FRIENDSHIPS_API_URL, INVITATIONS_API_URL, getAuthHeaders } from '../config/api';

export async function getRestOfUsers() {
  const response = await fetch(
    `${USERS_API_URL}/the-rest`,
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

export async function getOnlineUsers() {
  const response = await fetch(`${API_BASE_URL}/presence/online`, {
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

export async function getFriends(page = 1, limit = 40) {
  const response = await fetch(
    `${FRIENDSHIPS_API_URL}?page=${page}&limit=${limit}`,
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

export async function getSentInvitations(userId: string) {
  const response = await fetch(
    `${INVITATIONS_API_URL}/send/?page=1&limit=20&typeId=1`,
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

export async function getReceivedInvitations(userId: string) {
  const response = await fetch(
    `${INVITATIONS_API_URL}/received/?page=1&limit=20&typeId=1`,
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

export async function removeFriend(userId: string) {
  const response = await fetch(
    `${FRIENDSHIPS_API_URL}/${encodeURIComponent(userId)}`,
    {
      method: 'DELETE',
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

export async function createFriendship(userId2: string) {
  const response = await fetch(`${FRIENDSHIPS_API_URL}/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    credentials: 'include',
    body: JSON.stringify({
      user2Id: userId2,
    }),
  });

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}

export async function removeInvitation(invitationId: number) {
  const response = await fetch(
    `${INVITATIONS_API_URL}/${encodeURIComponent(invitationId)}`,
    {
      method: 'DELETE',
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

export async function areFriends(userId2: string) {
  const response = await fetch(
    `${FRIENDSHIPS_API_URL}/${encodeURIComponent(userId2)}`,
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
) {
  const response = await fetch(INVITATIONS_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    credentials: 'include',
    body: JSON.stringify({
      typeId,
      userIdInvitee,
    }),
  });

  if (!response.ok) {
    throw await response.json();
  }

  return response.json();
}
