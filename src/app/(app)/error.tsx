"use client";

import { Button } from "@/components/ui/Button";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Oups, quelque chose s&apos;est mal passé</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Vérifie ta connexion internet, puis réessaie.
      </p>
      <Button type="button" className="mt-6" onClick={reset}>
        Réessayer
      </Button>
    </div>
  );
}
