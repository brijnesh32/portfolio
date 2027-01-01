import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";
import { fullName, profile } from "./profile";

export const metadata: Metadata = {
  title: `${fullName} | ${profile.role}`,
  description: `The Developer’s Quest. Explore ${fullName}’s web and mobile projects, skills, and experience.`,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body id="top">{children}</body>
    </html>
  );
}
