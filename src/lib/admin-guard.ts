import { auth } from "@/lib/auth";

/** Returns the signed-in Super Admin's id, or null. */
export async function requireSuperAdmin(): Promise<string | null> {
  const session = await auth();
  const u = session?.user as { id?: string; role?: string } | undefined;
  return u?.id && u.role === "SUPER_ADMIN" ? u.id : null;
}
