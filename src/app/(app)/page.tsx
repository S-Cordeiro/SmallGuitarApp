import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DailySongs } from "@/components/DailySongs";
import { LearningSection } from "@/components/LearningSection";
import { NotesEditor } from "@/components/NotesEditor";
import { PageHeader, Section } from "@/components/ui/Section";
import { getDailySongs } from "@/data/daily";
import { getNotes } from "@/data/notes";
import { getAllTags, getSongs } from "@/data/songs";
import { requireUser } from "@/lib/auth";
import { formatLongParisDate, todayInParis } from "@/lib/dates";

export const metadata: Metadata = { title: "Accueil" };

export default async function HomePage() {
  const user = await requireUser();
  if (!user) redirect("/login");

  const now = new Date();
  const [dailySongs, learningSongs, tags, notes] = await Promise.all([
    getDailySongs(user, todayInParis(now)),
    getSongs(user, "learning"),
    getAllTags(user),
    getNotes(user),
  ]);

  return (
    <>
      <PageHeader title="Accueil" subtitle={formatLongParisDate(now)} />
      <DailySongs songs={dailySongs} />
      <LearningSection songs={learningSongs} tagSuggestions={tags} />
      <Section title="Notes">
        <NotesEditor initial={notes} />
      </Section>
    </>
  );
}
