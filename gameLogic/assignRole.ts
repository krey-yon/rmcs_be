import type { User } from "../types.ts";

export const assignRole = (users: User[]) => {
  const roles = ["king", "thief", "soldier", "minister"];
  const shuffledRoles = [...roles].sort(() => Math.random() - 0.5);

  users.forEach((user, index) => {
    user.role = shuffledRoles[index] || null;
  });
};
