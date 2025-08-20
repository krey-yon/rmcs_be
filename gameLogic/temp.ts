import type { Room, User } from "../types.ts";
import { broadcastToRoom } from "../utils/broadCastMessage.ts";
import { updateUserScore } from "../utils/updateScore.ts";

export const handleKingAnnouncement = (
  room: Room,
  user: User,
  message: string
) => {
  console.log(
    `[KING] handleKingAnnouncement called: room=${room?.id}, user=${user?.username}, role=${user?.role}`
  );
  // const room = rooms.find((r) => r.id === user.room);
  if (!room) return;

  if (user.role !== "king") {
    console.log(
      `[KING] Role check failed: ${user.username} has role ${user.role}, not king`
    );
    user.ws.send(
      JSON.stringify({ type: "error", message: "Only king can announce" })
    );
    return;
  }

  console.log(
    `[KING] Broadcasting announcement from ${user.username}: ${message}`
  );

  broadcastToRoom(room, {
    type: "kingAnnounced",
    payload: { king: user.username, message },
  });

  if (user.role == "king") {
    updateUserScore(user, 100);
    console.log(`[KING] Updated score for ${user.username} by +100 points`);
  }
};

export const handleMinisterReveal = (room: Room, user: User) => {
  console.log(
    `[MINISTER] handleMinisterReveal called: room=${room?.id}, user=${user?.username}, role=${user?.role}`
  );
  // const room = rooms.find((r) => r.id === user.room);
  if (!room) return;

  if (user.role !== "minister") {
    console.log(
      `[MINISTER] Role check failed: ${user.username} has role ${user.role}, not minister`
    );
    user.ws.send(
      JSON.stringify({ type: "error", message: "Only minister can reveal" })
    );
    return;
  }

  console.log(`[MINISTER] Broadcasting minister reveal: ${user.username}`);

  broadcastToRoom(room, {
    type: "ministerRevealed",
    payload: { minister: user.username },
  });
};

export const handleMinisterGuess = (
  room: Room,
  user: User,
  payload: { guessedId: string }
) => {
  console.log(
    `[GUESS] handleMinisterGuess called: room=${room?.id}, user=${user?.username}, guessedId=${payload?.guessedId}`
  );
  // const room = rooms.find((r) => r.id === user.room);
  if (!room) return;

  if (user.role !== "minister") {
    user.ws.send(
      JSON.stringify({ type: "error", message: "Only minister can guess" })
    );
    return;
  }

  const guessedUser = room.users.find((u) => u.id === payload.guessedId);
  const thief = room.users.find((u) => u.role === "thief");
  const soldier = room.users.find((u) => u.role === "soldier");

  if (!guessedUser) return;

  console.log(
    `[GUESS] Found guessed user: ${guessedUser?.username}, role=${guessedUser?.role}`
  );

  console.log(
    `[GUESS] Checking guess: minister=${user.username}, guessed=${guessedUser.username}`
  );

  if (guessedUser.role === "thief") {
    updateUserScore(user, 50); // minister gets points
    updateUserScore(soldier, 20);
    updateUserScore(thief, 10);
    console.log(
      `[GUESS] Correct guess! Updating scores: minister=${user.username}(+50), soldier=${soldier?.username}(+20), thief=${thief?.username}(+10)`
    );
    broadcastToRoom(room, {
      type: "guessResult",
      payload: {
        minister: user.username,
        guessed: guessedUser.username,
        correct: true,
      },
    });
  } else {
    // wrong guess → guessed person gets points
    updateUserScore(user, 25);
    updateUserScore(soldier, 40);
    updateUserScore(thief, 20);
    console.log(
      `[GUESS] Incorrect guess! Updating scores: minister=${user.username}(+25), soldier=${soldier?.username}(+40), thief=${thief?.username}(+20)`
    );
    broadcastToRoom(room, {
      type: "guessResult",
      payload: {
        minister: user.username,
        guessed: guessedUser.username,
        correct: false,
      },
    });
  }

  console.log(
    `[GUESS] Guess handling completed. Room ${room.id} current scores:`,
    room.users.map((u) => `${u.username}=${u.score}`).join(", ")
  );
};
