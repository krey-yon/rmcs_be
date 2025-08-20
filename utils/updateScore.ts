import type { User } from "../types.ts";

export const updateUserScore = (user: User | undefined, points: number) => {
  try {
    if (user) {
      user.score + points;
    }
  } catch (error) {
    console.log(error);
  }
};
