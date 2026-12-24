import { redirect } from "next/navigation";
import { TabBar } from "@/components/TabBar";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!(await requireUser())) redirect("/login");

  return (
    <>
      <main className="safe-top mx-auto max-w-2xl px-4 pb-32">{children}</main>
      <TabBar />
    </>
  );
}
