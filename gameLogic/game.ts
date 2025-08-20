import type { Room, User } from "../types.ts";
import { broadcastRoleToRoom, broadcastToRoom } from "../utils/broadCastMessage.ts";
import { assignRole } from "./assignRole.ts";
import {
  handleKingAnnouncement,
  handleMinisterGuess,
  handleMinisterReveal,
} from "./temp.ts";

export const startRound = (
  rooms: Room[],
  user: User,
  totalRounds: number,
  payload: any
) => {
  const room = rooms.find((r) => r.id === user.room);
  if (!room) return;

  room.gameState = {
    currentRound: 1,
    totalRounds,
    isActive: true,
    phase: "King",
  };
  runRound(room, user, payload);
};

export const runRound = (room: Room, user: User, payload: any) => {
  if (!room.gameState) return;
  const { currentRound } = room.gameState;

  broadcastToRoom(room, {
    type: "roundStart",
    payload: { round: currentRound },
  });

  //game logic
  assignRole(room.users);
  broadcastRoleToRoom(room);
  room.gameState.phase = "King";
  if ((payload.phase == "King")) {
    handleKingAnnouncement(
      room,
      user,
      `I am the king,{${user.username}}, Who is my minister`
    );
    room.gameState.phase = "Minister";
  }
  console.log(room);
  if ((payload.phase == "Minister")) {
    handleMinisterReveal(room, user);
    room.gameState.phase = "King";
  }
  console.log(room);
  if ((payload.phase == "King")) {
    handleKingAnnouncement(room, user, "guess who is thief and who is soldier");
    room.gameState.phase = "Guess";
  }
  console.log(room);
  room.gameState.phase = "Guess";
  if ((payload.phase == "Guess")) {
    handleMinisterGuess(room, user, payload);
  }
  console.log(room);
  endRound(room, user, payload);
};

export const endRound = (room: Room, user: User, payload: any) => {
  if (!room.gameState) return;
  broadcastToRoom(room, {
    type: "roundEnd",
    payload: { round: room.gameState.currentRound },
  });

  if (room.gameState.currentRound < room.gameState.totalRounds) {
    room.gameState.currentRound++;
    runRound(room, user, payload);
  } else {
    endGame(room);
  }
};

export const endGame = (room: Room) => {
  if (room.gameState) {
    room.gameState.currentRound = 1;
    room.gameState.isActive = false;
    room.gameState.phase = "King";
    room.gameState.isActive = false;
  }
  broadcastToRoom(room, {
    type: "gameOver",
    payload: "game is over",
  });
};
