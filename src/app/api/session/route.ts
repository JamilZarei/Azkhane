import { isAdmin, rotateAdmin, validCredentials } from "../../../session";
export async function GET() {
  return Response.json(
    { admin: await isAdmin() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    !origin ||
    new URL(origin).host !== request.headers.get("host") ||
    request.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  const payload = await request.json().catch(() => null);
  const { username, password, action } = payload ?? {};
  const https = origin.startsWith("https:");
  if (action === "logout") {
    await rotateAdmin(false, https);
    return Response.json({ user: 0 });
  }
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    password.length > 256
  )
    return new Response(null, { status: 400 });
  // No role supplied by the browser can grant management access.
  const user = validCredentials(username, password)
    ? 4
    : password === "demo1234"
      ? username === "buyer"
        ? 1
        : username === "seller"
          ? 2
          : 0
      : 0;
  if (!user) return new Response(null, { status: 401 });
  await rotateAdmin(user === 4, https);
  return Response.json({ user });
}
