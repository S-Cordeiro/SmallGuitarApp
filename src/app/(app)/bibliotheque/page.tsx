import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/actions/auth";
import { LibraryView } from "@/components/LibraryView";
import { SongDialog } from "@/components/SongDialog";
import { Button, buttonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/Section";
import { getAllTags, getSongs } from "@/data/songs";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Bibliothèque" };

export default async function LibraryPage() {
  const user = await requireUser();
  if (!user) redirect("/login");

  const [songs, tags] = await Promise.all([getSongs(user, "known"), getAllTags(user)]);

  return (
    <>
      <PageHeader
        title="Bibliothèque"
        action={
          <SongDialog
            status="known"
            tagSuggestions={tags}
            triggerLabel="+ Ajouter"
            title="Nouveau morceau"
          />
        }
      />
      <LibraryView songs={songs} allTags={tags} />

      <footer className="mt-12 flex flex-col gap-2 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        {/* A plain link: the browser downloads the file sent by the route. */}
        <a href="/api/export" download className={buttonClasses("secondary")}>
          Exporter mes données (JSON)
        </a>
        <form action={signOut}>
          <Button type="submit" variant="ghost" className="w-full">
            Se déconnecter
          </Button>
        </form>
      </footer>
    </>
  );
}
