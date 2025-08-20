import type { Room, User } from "../types.ts";
import generateRoomCode from "./roomID.ts";

export function createRoom(rooms: Room[], user: User, name: string) {
  const roomId = generateRoomCode();
  user.username = name;
  const room: Room = { id: roomId, users: [user], gameState: null };
  rooms.push(room);
  user.room = roomId;
  user.ws.send(JSON.stringify({ type: "roomCreated", payload: { roomId } }));
}
