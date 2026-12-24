import type { AuthorizedUser } from "@/lib/auth";

export async function getNotes({ supabase }: AuthorizedUser): Promise<string> {
  const { data, error } = await supabase.from("notes").select("content").maybeSingle();
  if (error) throw new Error(`Lecture des notes impossible : ${error.message}`);
  return data?.content ?? "";
}
