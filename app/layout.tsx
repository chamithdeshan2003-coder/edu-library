import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EDU LIBRARY | Sri Lankan Learning Resources",
  description: "Free notes, past papers, model papers and answers for Sri Lankan students in Grades 1–13."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
