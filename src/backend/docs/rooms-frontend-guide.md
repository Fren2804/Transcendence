socket.on('room.vote.ack', (ack) => {
# Integration Rooms — Guide détaillé pour développeur frontend

Ce guide explique, étape par étape, comment intégrer les fonctionnalités realtime "rooms" (chat, vote, écoute synchronisée) côté frontend. Contient les requêtes HTTP exactes, les payloads attendus et des exemples TypeScript prêts à copier-coller.

Prérequis
- Connaissances basiques en React et TypeScript.
- Token d'auth (JWT) pour les endpoints et le handshake Socket.IO.
- Backend disponible à `http://localhost:3000` (adapter l'URL si nécessaire).

Résumé des responsabilités
- Backend : source de vérité pour l'état (Postgres + Redis), gestion des cycles de lecture, polls, persistance des messages.
- Frontend : afficher l'UI, écouter les événements serveur, émettre les actions utilisateur (chat/vote/join/leave).

I. Endpoints HTTP importants (avec exemples)

1) Créer une room — `POST /rooms/create`
- Auth: header `Authorization: Bearer <JWT>`.
- Contenu: `multipart/form-data` avec champs:
  - `title` (string)
  - `playlistId` (string)
  - `frontImageFile` (fichier image)  <-- **le backend attend uniquement `frontImageFile`, ne pas envoyer `frontImage`**

Exemple fetch (création avec `FormData`):

```ts
const form = new FormData();
form.append('title', 'Soirée Chill');
form.append('playlistId', playlistId);
form.append('frontImageFile', fileInput.files[0]);

await fetch('http://localhost:3000/rooms/create', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: form,
});
```

Réponse attendue: JSON contenant la `channelId` et métadonnées de la room.

2) Récupérer le snapshot initial — `GET /rooms/:channelId/snapshot`
- Usage: chargement initial de la page (HTTP-first flow).
- Header: `Authorization: Bearer <JWT>`.

Exemple:
```ts
const res = await fetch(`http://localhost:3000/rooms/${channelId}/snapshot`, {
  headers: { Authorization: `Bearer ${token}` },
});
const snapshot = await res.json();
```

Le `snapshot` contient : metadata (title, owner), `nowPlaying` (sans signed URLs), `messages[]`, `activePoll` (métadonnées seulement), et `syncState` (autoritatif pour votes).
Notez : la réponse HTTP du `GET /rooms/:channelId/snapshot` ne contient pas d'URL signées — elles sont réservées aux flux internes ou au téléchargement direct depuis le backend. De plus, `syncState.voteOptions` n'inclut jamais la chanson en cours de lecture.

3) Autres endpoints utiles
- `GET /rooms` — liste des rooms.
- `POST /rooms/:channelId/members` — demander à être ajouté si l'accès est restreint.

II. Socket.IO — connexion et événements

Namespace: `/rooms` (connecter vers `http://host/rooms`).
Handshake: inclure le token en `auth` (Socket.IO client) :
```ts
import { io } from 'socket.io-client';
const socket = io('http://localhost:3000/rooms', {
  auth: { token: `Bearer ${token}` },
  transports: ['websocket'],
});
```

Événements canoniques (client → serveur):
- `room.join` : { channelId: string }
- `room.leave` : { channelId: string }
- `room.chat.send` : { channelId: string, content: string }
- `room.vote` : { channelId: string, songId: string }
- `room.state.request` : { channelId: string }
- `room.ping` : { payload? }

Événements serveur → client (à écouter):
- `room.joined` : { channelId }
- `room.snapshot` : full snapshot (utiliser pour initial render)
- `room.state` : léger, récurrent (serverNow, syncState, nowPlaying, listeningUsers...)
- `room.chat.message` : chat broadcast
- `room.chat.ack` : ack pour l'émetteur
- `room.vote.ack` : ack pour vote
- `room.presence.updated` : { channelId, listeningUsers }
- `room.error` : { code, message, details }

Nouveau comportement recommandé
- Si le frontend a besoin d'un état de synchronisation garanti après un join ou une reconnexion, il peut émettre `room.state.request` avec `{ channelId }`.
- Le backend renvoie alors un `room.state` frais, basé sur la source de vérité serveur.
- Le frontend doit lire `listeningUsers` depuis `room.presence.updated` et ne plus dépendre de `activeUsersCount` pour cet événement.

Important sur la forme des données concernant les polls/votes
- `activePoll` dans `room.snapshot` est une *vue publique* contenant uniquement des métadonnées (pollId, status, endsAt, totalVotes, labels...).
- Les comptes de votes effectifs se trouvent dans `room.state.syncState.voteOptions` (tableau d'objets { songId, votes }).
- Ne pas compter sur `activePoll` pour obtenir le détail des votes ni d'`optionId` internes.

III. Séquences recommandées (pas-à-pas)

A) HTTP-first (page load)
1. Appel `GET /rooms/:channelId/snapshot` avec JWT.
2. Rendu initial avec `snapshot` (afficher messages, nowPlaying, état du poll via `activePoll`).
3. Ouvrir la socket (si non déjà ouverte) et s'abonner aux événements.
4. Émettre `room.join` avec `{ channelId }`.
5. Si le frontend veut éviter un état partiel ou un timeout d'initial sync, émettre `room.state.request` avec `{ channelId }` juste après le join.
6. Attendre `room.joined`, `room.snapshot`, puis `room.state` pour la synchronisation playback.

B) WebSocket-only (navigation interne)
1. Ouvrir ou réutiliser la socket partagée.
2. Avant d'émettre `room.join`, enregistrer les handlers (`room.state`, `room.chat.message`, `room.error`).
3. Émettre `room.join`.
4. Recevoir `room.snapshot`, puis demander explicitement `room.state` si la UI a besoin d'un état garanti.
5. Basculer l'UI en mode realtime.

IV. Exemples de payloads et handlers (code TypeScript)

1) Service minimal Socket (src/frontend/src/services/rooms.ts)

```ts
import { io, Socket } from 'socket.io-client';

export type RoomSnapshot = any; // adapter avec types backend si souhaité
export type RoomState = any;

class RoomsService {
  socket?: Socket;

  init(token: string) {
    if (this.socket) return this.socket;
    this.socket = io(`${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/rooms`, {
      auth: { token: `Bearer ${token}` },
      transports: ['websocket'],
      reconnection: true,
    });
    return this.socket;
  }

  //things I can do (this.socket?.emit)
  join(channelId: string) {
    this.socket?.emit('room.join', { channelId });
  }

  leave(channelId: string) {
    this.socket?.emit('room.leave', { channelId });
  }

  sendChat(channelId: string, content: string) {
    this.socket?.emit('room.chat.send', { channelId, content });
  }

  vote(channelId: string, songId: string) {
    this.socket?.emit('room.vote', { channelId, songId });
  }

  //things the server can send me (this.socket?.on) //this one we call it when the user is already logged in (first we call the API from swagger)
  //snapshot solo lo recibes una vez al conectarte, pero state lo recibes cada vez que empieza una nueva canción
  //we receive the previous chat messages before you joined
  onSnapshot(fn: (snap: RoomSnapshot) => void) {
    this.socket?.on('room.snapshot', fn); //fn functions pending to create
  }

  //esto lo recibes todo el rato, es el tiempo donde empezamos la música (el campo que devuelve es startedAt y te dice el segundo por el que va la canción)
  onState(fn: (state: RoomState) => void) {
    this.socket?.on('room.state', fn);
  }

  //the backend sends me other users' messagesx
  onChatMessage(fn: (msg: any) => void) {
    this.socket?.on('room.chat.message', fn); //we listen at room.chat.message
  }

  //in case there's an error (like trying to connect to a room that does not exist)
  onError(fn: (err: any) => void) {
    this.socket?.on('room.error', fn);
  }
}

export default new RoomsService();
```

Notes:
- Réutiliser la même instance `RoomsService` depuis un `RoomsContext`.
- Enregistrer tous les handlers avant d'émettre `room.join` pour ne rien rater.

2) React Context (src/frontend/src/context/RoomsContext.tsx)

```tsx
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import RoomsService from '../services/rooms';

const RoomsContext = createContext(null as any);

export const RoomsProvider: React.FC<{ token: string }> = ({ token, children }) => {
  const [snapshot, setSnapshot] = useState<any>(null);
  const [state, setState] = useState<any>(null);
  const socketRef = useRef<any>(null);

  useEffect(() => {
    socketRef.current = RoomsService.init(token);

    RoomsService.onSnapshot((s) => setSnapshot(s));
    RoomsService.onState((st) => setState(st));
    RoomsService.onChatMessage((msg) => {
      setSnapshot(prev => ({ ...prev, messages: [...(prev?.messages||[]), msg] }));
    });
    RoomsService.onError((err) => {
      console.error('room error', err);
      // gérer codes: UNAUTHORIZED, CHANNEL_ACCESS_DENIED, etc.
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [token]);

  const join = (channelId: string) => RoomsService.join(channelId);
  const leave = (channelId: string) => RoomsService.leave(channelId);
  const sendChat = (channelId: string, content: string) => RoomsService.sendChat(channelId, content);
  const vote = (channelId: string, songId: string) => RoomsService.vote(channelId, songId);

  return (
    <RoomsContext.Provider value={{ snapshot, state, join, leave, sendChat, vote }}>
      {children}
    </RoomsContext.Provider>
  );
};

export const useRooms = () => useContext(RoomsContext);
```

V. Gestion du playhead (calcul local)
- Règle: `room.state` fournit `serverNow` (ms) et `syncState.startedAt` (ms depuis epoch quand la lecture a démarré sur le serveur).

Fonction utilitaire:
```ts
export function computePlayhead(serverNow: number, startedAt: number): number {
  const drift = Date.now() - serverNow; // temps local - temps serveur
  return Date.now() - drift - startedAt; // position (ms) dans la piste
}
```

VI. Scénarios courants et erreurs

A) User non autorisé
- Le serveur renverra `room.error` ou rejettera le `room.join`.
- Code: `UNAUTHORIZED` → rediriger vers login.

B) Accès restreint (membership required)
- Code: `CHANNEL_ACCESS_DENIED` → appeler `POST /rooms/:channelId/members` puis retenter `room.join`.

C) Vote invalide
- Code: `INVALID_VOTE_OPTION` ou `POLL_NOT_ACTIVE` → désactiver UI de vote et rafraîchir `room.snapshot` ou attendre `room.state`.

VII. Conseils d'implémentation pratiques
- Un seul socket global partagé via context.
- Toujours s'abonner aux events avant d'émettre `room.join`.
- Ne pas afficher les compteurs de votes depuis `activePoll` — utiliser `room.state.syncState.voteOptions`.
- Après reconnexion réseau, réémettre `room.join` pour se réabonner.
- Éviter l'optimistic UI pour les votes : attendre `room.state`.

VIII. Postman / Debug rapide (checklist)
1. Connectez l'onglet Socket.IO à `http://localhost:3000/rooms`.
2. Ajoutez `auth.token = Bearer <JWT>`.
3. Ecoutez `room.error`, `room.snapshot`, `room.state`, `room.chat.message`.
4. Emit `room.join` { channelId }.
5. Emit `room.chat.send` et vérifiez la diffusion.

IX. Exemple minimal complet — flow d'entrée + chat + vote

1) Page load:
- App appelle `GET /rooms/:channelId/snapshot` → affiche snapshot.
- Init socket, enregistre handlers.
- Emit `room.join`.

2) Envoyer un message:
- `socket.emit('room.chat.send', { channelId, content })`.
- Server renvoie `room.chat.ack` au client et diffuse `room.chat.message`.

3) Voter:
- `socket.emit('room.vote', { channelId, songId })`.
- Server renvoie `room.vote.ack` et diffuse `room.state` (nouveaux comptes dans `syncState.voteOptions`).

X. Prochaine étape
- Si vous voulez, je peux aussi :
  - scaffolder les fichiers `src/frontend/src/services/rooms.ts` et `src/frontend/src/context/RoomsContext.tsx` dans votre projet avec types détaillés et tests unitaires.
  - ajouter un petit composant `ChatBox` et `VotePanel` d'exemple.

---

Fichier mis à jour: `src/backend/docs/rooms-frontend-guide.md` — dites "Scaffold files" si vous souhaitez que je crée les fichiers TypeScript React prêt-à-lancer dans le dossier frontend.
