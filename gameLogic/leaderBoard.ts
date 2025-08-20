import type { Room, User } from "../types.ts";
import { broadcastToRoom } from "../utils/broadCastMessage.ts";

//flaw is with broadcast message to do it something better here we are currently annouceing everyone leaderboard once only ig
export const leaderBoard = (users: User[]) => {
  const scoreBoard = users
    .map((u) => ({
      id: u.id,
      username: u.username,
      score: u.score,
    }))
    .sort((a, b) => b.score - a.score);
  return scoreBoard;
};

export const sendLeaderBoardData = (rooms: Room[], user: User) => {
  if (!user.room) return;
  const room = rooms.find((r) => r.id === user.room);
  if (!room || room.users.length === 0) return;

  if (room) {
    broadcastToRoom(room, {
      type: "leaderBoardData",
      payload: leaderBoard(room.users),
    });
  }
};
