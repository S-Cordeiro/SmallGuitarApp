"use server";

import { redirect } from "next/navigation";
import { isAllowedEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  step: "email" | "code";
  email: string;
  message?: string;
  error?: string;
};

const EMAIL_SENT_MESSAGE =
  "Si cette adresse est autorisée, un e-mail vient de t'être envoyé avec un lien et un code.";

function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export async function sendLoginEmail(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  if (!email || !email.includes("@") || email.length > 254) {
    return { step: "email", email, error: "Saisis une adresse e-mail valide." };
  }

  // Unknown addresses get the same answer, without ever calling Supabase.
  if (!isAllowedEmail(email)) {
    return { step: "code", email, message: EMAIL_SENT_MESSAGE };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${siteUrl()}/auth/confirm` },
  });

  if (error) {
    const tooMany = error.status === 429;
    return {
      step: "email",
      email,
      error: tooMany
        ? "Trop de demandes. Attends quelques minutes avant de réessayer."
        : "L'envoi de l'e-mail a échoué. Réessaie dans un instant.",
    };
  }

  return { step: "code", email, message: EMAIL_SENT_MESSAGE };
}

export async function verifyLoginCode(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const rawEmail = formData.get("email");
  const rawCode = formData.get("code");
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const code = typeof rawCode === "string" ? rawCode.replace(/\s/g, "") : "";

  if (!/^\d{6,10}$/.test(code)) {
    return { step: "code", email, error: "Le code doit contenir uniquement des chiffres." };
  }
  if (!isAllowedEmail(email)) {
    return { step: "code", email, error: "Code incorrect ou expiré." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) {
    return { step: "code", email, error: "Code incorrect ou expiré." };
  }

  redirect("/");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
