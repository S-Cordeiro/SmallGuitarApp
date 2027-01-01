import type { Metadata } from "next";
import { Tuner } from "@/components/tuner/Tuner";
import { PageHeader } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Accordeur" };

export default function TunerPage() {
  return (
    <>
      <PageHeader title="Accordeur" />
      <Tuner />
    </>
  );
}
