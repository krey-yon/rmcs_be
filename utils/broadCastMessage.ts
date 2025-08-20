import type { Room } from "../types.ts";

export function broadcastToRoom(room: Room, message: any) {
  room.users.forEach((user) => {
    user.ws.send(JSON.stringify(message));
  });
}

export function broadcastRoleToRoom(room: Room) {
  room.users.forEach((user) => {
    user.ws.send(
      JSON.stringify({ type: "role", payload: { role: user.role } })
    );
  });
}
