import type { Room, User } from "../types.ts";
import { broadcastToRoom } from "../utils/broadCastMessage.ts";
import { assignRole } from "./assignRole.ts";
import {
  handleKingAnnouncement,
  handleMinisterGuess,
  handleMinisterReveal,
} from "./temp.ts";

type Phase = "King" | "Minister" | "Guess";

const getRoom = (rooms: Room[], user: User) =>
  rooms.find((r) => r.id === user.room) ?? null;

export const startRound = (rooms: Room[], user: User, totalRounds: number) => {
  const room = getRoom(rooms, user);
  if (!room) return;

  if (room.users.length !== 4) {
    broadcastToRoom(room, {
      type: "error",
      payload: { message: "Need exactly 4 players to start." },
    });
    return;
  }

  room.gameState = {
    currentRound: room.gameState?.currentRound ?? 1,
    totalRounds,
    isActive: true,
    phase: "King",
  };

  beginRound(room);
};

const beginRound = (room: Room) => {
  if (!room.gameState) return;

  // Assign roles fresh each round
  assignRole(room.users);
    console.log(room)
  room.users.forEach(user => {
    user.ws.send(JSON.stringify({
      type: 'roleAssignment',
      payload: { role: user.role, round: room.gameState.currentRound }
    }));
  });

  room.gameState.phase = "King";
  broadcastToRoom(room, {
    type: "phaseChange",
    payload: { phase: room.gameState.phase },
  });
};

// Action handlers to be triggered by client messages (see index.ts wiring below)
export const onKingAnnounce = (rooms: Room[], user: User, message: string) => {
  const room = getRoom(rooms, user);
  if (!room?.gameState || room.gameState.phase !== "King") return;

  handleKingAnnouncement(room, user, message);

  room.gameState.phase = "Minister";
  broadcastToRoom(room, {
    type: "phaseChange",
    payload: { phase: room.gameState.phase },
  });
};

export const onMinisterReveal = (rooms: Room[], user: User) => {
  const room = getRoom(rooms, user);
  if (!room?.gameState || room.gameState.phase !== "Minister") return;

  handleMinisterReveal(room, user);

  room.gameState.phase = "Guess";
  broadcastToRoom(room, {
    type: "phaseChange",
    payload: { phase: room.gameState.phase },
  });
};

export const onMinisterGuess = (
  rooms: Room[],
  user: User,
  payload: { guessedId: string }
) => {
  const room = getRoom(rooms, user);
  if (!room?.gameState || room.gameState.phase !== "Guess") return;

  handleMinisterGuess(room, user, payload);
  endRound(room);
};

export const endRound = (room: Room) => {
  if (!room.gameState) return;

  broadcastToRoom(room, {
    type: "roundEnd",
    payload: { round: room.gameState.currentRound },
  });

  if (room.gameState.currentRound < room.gameState.totalRounds) {
    room.gameState.currentRound += 1;
    room.gameState.phase = "King";
    setTimeout(() => beginRound(room), 500); // small gap between rounds
  } else {
    endGame(room);
  }
};

export const endGame = (room: Room) => {
  if (room.gameState) {
    room.gameState.isActive = false;
  }
  broadcastToRoom(room, {
    type: "gameOver",
    payload: "game is over",
  });
};