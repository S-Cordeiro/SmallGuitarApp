import { createClient } from "./supabase/server";

/** True when the e-mail matches ALLOWED_EMAIL (case insensitive). Fails closed if unset. */
export function isAllowedEmail(email: string | undefined | null): boolean {
  const allowed = process.env.ALLOWED_EMAIL?.trim().toLowerCase();
  if (!allowed || !email) return false;
  return email.trim().toLowerCase() === allowed;
}

export type AuthorizedUser = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
};

/**
 * Returns the Supabase client and user id if a valid session exists for ALLOWED_EMAIL,
 * otherwise null. Every page, Server Action and route handler must go through it.
 */
export async function requireUser(): Promise<AuthorizedUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims || typeof claims.email !== "string") return null;
  if (!isAllowedEmail(claims.email)) return null;
  return { supabase, userId: claims.sub };
}

export const UNAUTHORIZED_MESSAGE = "Ta session a expiré. Reconnecte-toi.";
