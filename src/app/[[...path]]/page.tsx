import Market from "../../market";
import { isAdmin } from "../../session";
import { redirect } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const admin = await isAdmin();
  if ((await params).path?.[0] === "admin" && !admin) redirect("/?login=1");
  return <Market verifiedAdmin={admin} />;
}
