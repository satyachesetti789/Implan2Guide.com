"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, UploadCloud, Lock, ShieldCheck } from "lucide-react";
import { getUser, type User } from "@/lib/client";
import BrandLogo from "@/components/BrandLogo";

export default function PublicNav({ customLogoUrl }: { customLogoUrl?: string }) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    void getUser().then(setUser);
  }, []);

  const links = [
    ["How It Works", "#how-it-works"],
    ["Services", "#services"],
    ["Dr. Anitha Chesetti", "#doctor"],
    ["Our Approach", "#approach"],
    ["FAQ", "#faq"],
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-blue-100 shadow-sm">
      {/* Slim clinical blue top bar */}
      <div className="bg-[#072852] text-white text-[12px] sm:text-[13px]">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap justify-center sm:justify-between gap-2 items-center">
          <p className="flex items-center gap-1.5 font-semibold text-blue-50">
            <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
            Planned by a Dentist, For Dentists — All Case Uploads &amp; Reviews in the Implant2Guide Portal
          </p>
          <p className="hidden md:flex items-center gap-1.5 text-sky-200 font-semibold">
            <Lock className="w-3.5 h-3.5" />
            Implant2Guide – Precision Begins Before Placement
          </p>
        </div>
      </div>

      {/* Main white navigation bar */}
      <div className="max-w-7xl mx-auto px-4 h-[78px] flex items-center justify-between gap-4 bg-white">
        <Link href="/" className="shrink-0 py-1">
          <BrandLogo size="md" customLogoUrl={customLogoUrl} />
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-[15px] font-bold text-[#072852]">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="hover:text-[#0677B6] transition-colors"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-2.5">
          <Link
            href={user ? "/portal/dashboard" : "/portal/login"}
            className="px-4 py-2.5 rounded-xl border-2 border-[#072852]/15 text-[#072852] font-bold text-sm hover:border-[#0677B6] hover:text-[#0677B6] transition"
          >
            {user ? "Implant2Guide Portal" : "Dentist Login"}
          </Link>
          <Link
            href={user ? "/portal/cases/new" : "/portal/login?intent=upload"}
            className="px-5 py-2.5 rounded-xl bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold text-sm flex items-center gap-2 shadow-md shadow-blue-900/10 transition"
          >
            <UploadCloud className="w-4 h-4" />
            Upload a Case
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          aria-label="Toggle Menu"
          className="lg:hidden p-2 rounded-xl text-[#072852] hover:bg-blue-50"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-blue-100 px-4 py-5 space-y-3 bg-white shadow-lg">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block font-bold text-[#072852] hover:text-[#0677B6] py-1.5"
            >
              {label}
            </a>
          ))}
          <div className="pt-2 grid grid-cols-1 gap-2.5">
            <Link
              href={user ? "/portal/dashboard" : "/portal/login"}
              onClick={() => setOpen(false)}
              className="block text-center py-3 rounded-xl border-2 border-[#072852]/20 text-[#072852] font-bold"
            >
              {user ? "Open Implant2Guide Portal" : "Dentist Login"}
            </Link>
            <Link
              href={user ? "/portal/cases/new" : "/portal/login?intent=upload"}
              onClick={() => setOpen(false)}
              className="block text-center py-3 rounded-xl bg-[#0677B6] text-white font-extrabold"
            >
              Upload a Case
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
