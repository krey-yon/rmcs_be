import type { WebSocket as WsWebSocket } from "ws";

export interface User {
  id: string;
  username: string;
  score: number;
  role: string | null;
  ws: WsWebSocket;
  room: string | null;
}

export interface Room {
  id: string;
  users: User[];
  gameState: GameState | null;
}

export interface GameState {
  currentRound: number;
  phase: "King" | "Minister" | "Guess";
  totalRounds: number;
  isActive: boolean;
}
