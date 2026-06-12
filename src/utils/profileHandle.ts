import type { User } from "../types";

const slugifyHandle = (value?: string) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9._-]+/g, "")
    .replace(/^[._-]+|[._-]+$/g, "");

export const getProfileHandle = (user?: Partial<User> | null) => {
  const nickname = slugifyHandle(user?.nickname);
  if (nickname) return nickname;

  const username = slugifyHandle(user?.username);
  if (username) return username;

  const emailName = slugifyHandle(String(user?.email || "").split("@")[0]);
  if (emailName) return emailName;

  const fullName = slugifyHandle(user?.fullName);
  if (fullName) return fullName;

  return user?.idUser ? `user${user.idUser}` : "user";
};
