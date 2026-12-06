import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | Journeys to Ireland",
  description:
    "Learn about Journeys to Ireland, its educational purpose, learning approach and sources.",
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
