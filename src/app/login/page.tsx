import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (await requireUser()) redirect("/");

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <h1 className="text-3xl font-bold">Guitare</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Connecte-toi pour retrouver tes morceaux.
      </p>
      <LoginForm />
    </main>
  );
}
