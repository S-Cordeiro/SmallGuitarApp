import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  if (await requireUser()) redirect("/");
  const { erreur } = await searchParams;

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <h1 className="text-3xl font-bold">Guitare</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Connecte-toi pour retrouver tes morceaux.
      </p>
      {erreur === "lien" && (
        <p
          role="alert"
          className="mt-6 rounded-xl bg-red-50 p-3 text-red-800 dark:bg-red-950 dark:text-red-200"
        >
          Ce lien de connexion n&apos;est plus valable. Demande un nouvel e-mail.
        </p>
      )}
      <LoginForm />
    </main>
  );
}
