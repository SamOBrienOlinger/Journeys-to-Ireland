import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Decision explanations | Journeys to Ireland",
  description: "Read fictional journey decisions, explanations and sources without changing your saved learning progress.",
};

export default function ExplanationLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
