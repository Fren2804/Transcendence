-- Ver todas las canciones
select "Song".title from "Song";

-- Ver favoritos de un usuario, a partir del username, se puede cambiar
SELECT s."title"
FROM "public"."User" u
JOIN "public"."PlaylistUser" pu ON u."id" = pu."userId"
JOIN "public"."Playlist" p ON pu."playlistId" = p."id"
JOIN "public"."PlaylistSong" ps ON p."id" = ps."playlistId"
JOIN "public"."Song" s ON ps."songId" = s."id"
WHERE u."username" = 'franmore'
AND pu."fav" = true;

-- Ver favoritos de un usuario, ordenados en orden descendentes por fecha de añadido
SELECT s."title", ps."addedAt"
FROM "public"."User" u
JOIN "public"."PlaylistUser" pu ON u."id" = pu."userId"
JOIN "public"."Playlist" p ON pu."playlistId" = p."id"
JOIN "public"."PlaylistSong" ps ON p."id" = ps."playlistId"
JOIN "public"."Song" s ON ps."songId" = s."id"
WHERE u."username" = 'franmore'
AND pu."fav" = true
ORDER BY ps."addedAt" DESC;

--Insertar cancion en playlist fav

insert into "PlaylistSong" ("playlistId", "songId") values ('99999999-1111-4444-3333-555555555555', 5);

--Borrar cancion de playlist fav

delete from "PlaylistSong" where "playlistId" = '99999999-1111-4444-3333-555555555555' and "songId" = 5;

--Todas las canciones de una playlist

select s.title 
from "PlaylistSong" ps
join "Song" s ON ps."songId" = s.id
where ps."playlistId" = '22222222-1111-4444-3333-555555555555';

--Ver amigos

select u.username
from "Friendship" fr 
join "User" u ON fr."user2Id" = u.id
where fr."user1Id" = (
  select "id"
  from "User"
  where "username" = 'franmore'
);

SELECT amigo."username"
FROM "Friendship" fr
JOIN "User" yo
  ON yo."username" = 'franmore'
JOIN "User" amigo
  ON amigo."id" = CASE
    WHEN fr."user1Id" = yo."id" THEN fr."user2Id"
    ELSE fr."user1Id"
  END
WHERE fr."user1Id" = yo."id"
   OR fr."user2Id" = yo."id";

--Ver invitaciones

select ty.type, u.username
from "Invitation" i
join "TypesInvitation" ty ON ty."id" = i."typeId"
join "User" u ON u."id" = i."userIdInviter"
where i."userIdInvitee" = (
  select "id"
  from "User"
  where "username" = 'franmore'
);

--Aceptar invitation ///Dando por echo solo invitaciones de amigos type 1
insert into "Friendship" ("user1Id", "user2Id") values ('44444444-4444-4444-4444-444444444444', '55555555-5555-5555-5555-555555555555');
delete from "Invitation" where "userIdInvitee" = '55555555-5555-5555-5555-555555555555' and "userIdInviter" = '44444444-4444-4444-4444-444444444444';

insert into "Friendship" ("user1Id", "user2Id") values ('55555555-5555-5555-5555-555555555555', '22222222-2222-2222-2222-222222222222');
delete from "Invitation" where "userIdInvitee" = '22222222-2222-2222-2222-222222222222' and "userIdInviter" = '55555555-5555-5555-5555-555555555555';

--Borrarme y comprobar que todo lo relacionado conmigo desaparece
delete from "User" where "username" = 'franmore'