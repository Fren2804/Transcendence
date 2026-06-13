import React, { useState, useEffect } from 'react';
import './FriendsPage.css';
import { useTranslation } from "react-i18next";
import FriendCard from '@/components/FriendCard/FriendCard';
import { useFriends } from "@/context/FriendsContext";
import SearchBar from "@/components/SearchBar/SearchBar";
import { useAuth } from "@/context/AuthContext";
import { getRestOfUsers, getOnlineUsers, getFriends, getSentInvitations, getReceivedInvitations } from "../../services/friends";
import { removeFriend, createFriendship, removeInvitation, areFriends, createInvitation } from '../../services/friends';

import { useNavigate, generatePath } from "react-router-dom";
import { ROUTES } from "@/config/routes";

export default function Friends() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("all");
  const [inviteQuery, setInviteQuery] = useState("");
  const [restUsers, setRestUsers] = useState([]);
  const { user } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [friends, setFriends] = useState([]);
  const [invitationPending, setInvitationPending] = useState([]);
  const [invitationSending, setInvitationSending] = useState([]);
  const {pending, setPending} = useFriends();

  const getProfileUserId = (friend) => friend.user2?.id ?? friend.user2Id ?? friend.idUser ?? friend.id;

  useEffect(() => {
    if (!user?.id)
      return;

    async function refreshData() {

      try {

        const usersResult = await getRestOfUsers();
        setRestUsers(usersResult);

        const onlineUsersResult = await getOnlineUsers();
        setOnlineUsers(onlineUsersResult);

        const friendsResult = await getFriends();

        const friendsWithStatus = friendsResult.map(friend => ({
          ...friend,
          status: onlineUsersResult.includes(friend.user2Id)
            ? "online"
            : "offline",
        }));

        setFriends(friendsWithStatus);

        const receivedResponse = await getReceivedInvitations(user.id);
        const sentResponse = await getSentInvitations(user.id);

        const received = receivedResponse.data.map(invitation => ({
          id: invitation.id,
          idUser: invitation.userInviter?.id,
          requestType: "received",
          username: invitation.userInviter?.username,
          avatarUrl: invitation.userInviter?.avatarUrl,
        }));

        const sent = sentResponse.data.map(invitation => ({
          id: invitation.id,
          idUser: invitation.userInvitee?.id,
          requestType: "sent",
          username: invitation.userInvitee?.username,
          avatarUrl: invitation.userInvitee?.avatarUrl,
        }));

        setPending([...received, ...sent]);

      } catch (error) {
        console.error("Failed refreshing data:", error);
      }
    }

    refreshData();

    const interval = setInterval(() => {
      refreshData();
    }, 5000);

    return () => clearInterval(interval);

  }, [user?.id]);

  const handleAccept = async (friend, idUser) => {
  try {

    await createFriendship(idUser);
    await removeInvitation(friend.id);

    const updatedFriends = await getFriends();
    consol.log(updatedFriends);
    const onlineUsersResult = await getOnlineUsers();

    const friendsWithStatus = updatedFriends.map(friend => {
      const isOnline = onlineUsersResult.includes(idUser);

      return {
        ...friend,
        status: isOnline ? "online" : "offline",
      };
    });

    setFriends(friendsWithStatus);

    setPending(prev =>
      prev.filter(p => p.id !== friend.id)
    );

  } catch (error) {
    console.error("Failed accepting friend request:", error);
  }
};

  const handleDelete = async (id, idUser) => {
    await removeFriend(idUser);
    setFriends(prev => prev.filter(f => f.id !== id));
    // console.log("pending:", pending);
  };

  const handleReject = async (id, idUser) => {
    await removeInvitation(id);
    setPending(prev =>
      prev.filter(p => p.id !== id)
    );
  }

  const handleInviteSearch = async (e) => {
    if (e.key === "Enter") {
      const trimmed = inviteQuery.trim().toLowerCase();
      if (trimmed === "")
        return;

      if (trimmed === user?.username.toLowerCase()) {
        alert(t("friendsPage.cannotAddYourself"));
        return;
      }

      const userExists = restUsers.find(u => u.username.toLowerCase() === trimmed);

      if (!userExists) {
        alert(t("friendsPage.userNotFound"));
        return;
      }

      const isFriend = await areFriends(userExists.id);
      if (isFriend) {
        alert(t("friendsPage.alreadyFriends", { username: userExists.username }));
        return;
      }

      const pendingInvitation = pending.find(
        p => p.idUser === userExists.id
      );
      if (pendingInvitation) {
        if (pendingInvitation.requestType === "received")
        {
          alert(t("friendsPage.alreadyReceived", { username: userExists.username }));
        } else {
          alert(t("friendsPage.alreadySent", { username: userExists.username }));
        }
        return;
      }

      //if you can actually send the invite:

      setPending(prev => [...prev, {...userExists, requestType: "sent"}]);
      createInvitation(1, userExists.id);
      setActiveTab("pending");
      setInviteQuery("");
      alert(t("friendsPage.inviteSent", { username: userExists.username }));
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="title-group">
          <h1>{t("friendsPage.title")}</h1>
        </div>
        <SearchBar
          value={inviteQuery}
          onChange={setInviteQuery}
          onKeyDown={handleInviteSearch}
          placeholder={t("friendsPage.search.placeholder")}
        />
      </div>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "all" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("all")}
        >
          {t("friendsPage.tabs.all")}
        </button>
        <button
          className={`tab-btn ${activeTab === "online" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("online")}
        >
          {t("friendsPage.tabs.online")}
        </button>
        <button
          className={`tab-btn ${activeTab === "pending" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("pending")}
        >
          {t("friendsPage.tabs.pending")}
          {pending.filter(p => p.requestType === "received").length > 0 && <span className="pending-dot" />}
        </button>
      </div>

      {activeTab === "all" && (
        <div className="friends-list">
          {friends.map(friend => (
            <FriendCard
              key={friend.id}
              username={friend.user2?.username}
              avatarUrl={friend.user2?.avatarUrl}
              status={friend.status}
              onDelete={() => handleDelete(friend.id, friend.user2?.id)}
              onViewProfile={() => navigate(generatePath(ROUTES.PROFILE_ID, { id: getProfileUserId(friend) }),
                { state: { status: friend.status } }
              )}
            />
          ))}
        </div>
      )}

      {activeTab === "online" && (
        <div className="friends-list">
          {friends
            .filter(friend => friend.status === "online")
            .map(friend => (
              <FriendCard
                key={friend.id}
                username={friend.user2?.username}
                avatarUrl={friend.user2?.avatarUrl}
                status={friend.status}
                onDelete={() => handleDelete(friend.id, friend.user2?.id)}
                onViewProfile={() => navigate(generatePath(ROUTES.PROFILE_ID, { id: getProfileUserId(friend) }),
                  { state: { status: friend.status } }
                )}
              />
            ))}
        </div>
      )}

      {activeTab === "pending" && (
        <div className="friends-list">
            {pending.map(friend => (
              <FriendCard
                key={friend.id}
                username={friend.username}
                avatarUrl={friend.avatarUrl}
                status={friend.requestType}
                onAccept={() => handleAccept(friend, friend.idUser)}
                onReject={() => handleReject(friend.id, friend.idUser)}
                onViewProfile={() => navigate(generatePath(ROUTES.PROFILE_ID, { id: getProfileUserId(friend) }),
                  { state: { status: friend.requestType } }
                )}
              />
            ))}
        </div>
      )}
    </div>
  );
}
