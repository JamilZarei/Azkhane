import { cookies } from "next/headers";
import { randomBytes, timingSafeEqual } from "node:crypto";

const state = globalThis as typeof globalThis & {
  azSessions?: Map<string, number>;
};
const sessions = (state.azSessions ??= new Map<string, number>());
const name = "az_admin";
const lifetime = 60 * 60;
export function validCredentials(username: string, password: string) {
  const expected = process.env.AZ_ADMIN_PASSWORD;
  if (
    !expected ||
    !process.env.AZ_ADMIN_USERNAME ||
    username !== process.env.AZ_ADMIN_USERNAME
  )
    return false;
  const a = Buffer.from(password),
    b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export async function isAdmin() {
  const token = (await cookies()).get(name)?.value;
  return !!token && (sessions.get(token) ?? 0) > Date.now();
}
export async function rotateAdmin(start: boolean, https: boolean) {
  const jar = await cookies();
  const previous = jar.get(name)?.value;
  if (previous) sessions.delete(previous);
  for (const [key, end] of sessions)
    if (end <= Date.now()) sessions.delete(key);
  if (!start) {
    jar.delete(name);
    return;
  }
  const token = randomBytes(32).toString("base64url");
  sessions.set(token, Date.now() + lifetime * 1000);
  jar.set(name, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: https,
    path: "/",
    maxAge: lifetime,
  });
}
