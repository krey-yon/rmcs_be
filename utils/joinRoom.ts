import type { Room, User } from "../types.ts";
import { broadcastToRoom } from "./broadCastMessage.ts";

export function joinRoom(
  rooms: Room[],
  user: User,
  username: string,
  roomId: string
) {
  const room = rooms.find((r) => r.id === roomId);
  if (room) {
    if (!room.users.some((u) => u.id === user.id)) {
      if (room.users.length >= 4) {
        user.ws.send(
          JSON.stringify({
            type: "error",
            payload: { message: "Room is full (max 4 players)" },
          })
        );
        return;
      }
      room.users.push(user);
    }
    user.room = roomId;
    user.username = username;
    user.ws.send(
      JSON.stringify({
        type: "roomJoined",
        payload: { roomId, username, user_id: user.id },
      })
    );
    broadcastToRoom(room, {
      type: "userJoined",
      payload: { users: room.users.map(u => ({id: u.id, username: u.username})) },
    });
  } else {
    user.ws.send(
      JSON.stringify({ type: "error", payload: { message: "Room not found" } })
    );
  }
}
