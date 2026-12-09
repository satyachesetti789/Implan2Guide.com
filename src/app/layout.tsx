import type { Metadata } from "next";
import type { ReactNode } from "react";
import { existsSync } from "node:fs";
import path from "node:path";
import "./globals.css";

const archiveName = "Implant2Guide-Option-A.zip";

export const metadata: Metadata = {
  title: "Implant2Guide — By a Dentist, For Dentists | CBCT • Planning • Surgical Guides",
  description:
    "Implant2Guide — Digital implant planning done by a Dentist, for Dentists. Trusted partner for implantologists, prosthodontists and general dental practitioners by Dr. Anitha Chesetti, BDS, MDS (Oral Medicine & Radiology).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // Generated handoff files are excluded from the ZIP and Git, so this link
  // doesn't appear on a site deployed from the source package.
  const hasSourceArchive = existsSync(path.join(process.cwd(), "public", "downloads", archiveName));
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-[#072852] antialiased">
        {children}
        {hasSourceArchive && (
          <div className="border-t border-blue-100 bg-[#F4F8FD] p-4 text-center text-sm">
            <a href={`/downloads/${archiveName}`} download={archiveName} className="font-bold text-[#072852] underline underline-offset-4 hover:text-[#0677B6]">
              Download Option A ZIP (GitHub + Render)
            </a>
          </div>
        )}
      </body>
    </html>
  );
}
