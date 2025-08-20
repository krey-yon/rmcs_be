import { WebSocketServer, type WebSocket, type RawData } from "ws";
import type { Room, User } from "./types.ts";
import { v4 as uuidv4 } from "uuid";
import { createRoom } from "./utils/createRoom.ts";
import { joinRoom } from "./utils/joinRoom.ts";
import { leaveRoom } from "./utils/leaveRoom.ts";
import { sendLeaderBoardData } from "./gameLogic/leaderBoard.ts";
// import { startRound } from "./gameLogic/game.ts";

import {
  startRound,
  onKingAnnounce,
  onMinisterReveal,
  onMinisterGuess,
} from "./gameLogic/game2.ts";

const PORT = Number(process.env.PORT) || 8080;
const wss = new WebSocketServer({ port: PORT });

let rooms: Room[] = [];
const users: User[] = [];

wss.on("connection", (ws: WebSocket) => {
  const user: User = {
    id: uuidv4(),
    username: "guest",
    ws,
    room: null,
    role: null,
    score: 0,
  };
  users.push(user);

  ws.on("message", (message: RawData) => {
    const data = JSON.parse(message.toString());

    switch (data.type) {
      case "create":
        createRoom(rooms, user, data.name);
        break;
      case "join":
        joinRoom(rooms, user, data.payload.username, data.payload.roomId);
        break;
      case "leaderboard":
        sendLeaderBoardData(rooms, user);
        break;
      case "game:start":
        startRound(rooms, user, data.totalRounds);
        break;
      case "game:kingAnnounce":
        onKingAnnounce(rooms, user, data.payload.message);
        break;
      case "game:ministerReveal":
        onMinisterReveal(rooms, user);
        break;
      case "game:ministerGuess":
        onMinisterGuess(rooms, user, { guessedId: data.payload.guessedId });
        break;
      default:
        console.log("Unknown message type:", data.type);
        break;
    }
  });

  ws.on("close", () => {
    const index = users.findIndex((u) => u.id === user.id);
    if (index !== -1) {
      users.splice(index, 1);
    }
    if (user.room) {
      leaveRoom(rooms, user);
    }
  });

  ws.on("error", (err) => {
    console.error("WebSocket error:", err);
  });
});

wss.on("listening", () => {
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
});
