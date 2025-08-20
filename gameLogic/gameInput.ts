// // gameInputHandler.ts
// import type { Room, User } from "../types.ts";

// export const waitForInput = (
//   room: Room,
//   expectedType: string,
//   fromUserId: string | null,
//   callback: (user: User, payload: any) => void
// ) => {
//   if (!room.gameState) return;
//   room.gameState.awaitingInput = {
//     expectedType,
//     fromUserId,
//     callback,
//   };
// };

// export const handleGameInput = (room: Room, user: User, type: string, payload: any) => {
//   if (!room.gameState || !room.gameState.awaitingInput) return;

//   const { expectedType, fromUserId, callback } = room.gameState.awaitingInput;

//   if (type === expectedType && (fromUserId === null || fromUserId === user.id)) {
//     // Clear waiting state
//     room.gameState.awaitingInput = null;
//     callback(user, payload);
//   }
// };
