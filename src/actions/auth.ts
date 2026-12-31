"use server";

import { redirect } from "next/navigation";
import { isAllowedEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { email: string; error?: string };

const WRONG_CREDENTIALS = "E-mail ou mot de passe incorrect.";

export async function signIn(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";

  if (!email || !email.includes("@") || email.length > 254 || !password) {
    return { email, error: "Saisis ton adresse e-mail et ton mot de passe." };
  }

  // Unknown addresses get the same answer, without ever calling Supabase.
  if (!isAllowedEmail(email) || password.length > 200) {
    return { email, error: WRONG_CREDENTIALS };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const tooMany = error.status === 429;
    return {
      email,
      error: tooMany
        ? "Trop de tentatives. Attends quelques minutes avant de réessayer."
        : WRONG_CREDENTIALS,
    };
  }

  redirect("/");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
