"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  UploadCloud,
  FolderOpen,
  ShieldCheck,
  LogOut,
  FlaskConical,
  Home,
  CheckCircle2,
  ImagePlus,
} from "lucide-react";
import { getUser, clearUser, type User } from "@/lib/client";
import BrandLogo from "@/components/BrandLogo";

export default function PortalShell({
  children,
  title,
  subtitle,
  action,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [signOutError, setSignOutError] = useState("");
  const [customLogoUrl, setCustomLogoUrl] = useState("");

  useEffect(() => {
    void getUser().then((user) => {
      if (!user) router.replace("/portal/login");
      else { setUser(user); setLoading(false); }
    });

    fetch("/api/branding")
      .then((r) => r.json())
      .then((d) => {
        if (d.brandLogoUrl) setCustomLogoUrl(d.brandLogoUrl);
      })
      .catch(() => {});
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-[#072852] font-bold bg-[#F4F8FD]">
        Opening Implant2Guide Portal…
      </div>
    );
  }
  if (!user) return null;

  const isLab = user.role === "lab";
  const nav = isLab
    ? [
        { href: "/portal/dashboard", label: "Implant2Guide Queue", icon: FlaskConical },
        { href: "/portal/branding", label: "Photo & Brand Assets", icon: ImagePlus },
      ]
    : [
        { href: "/portal/dashboard", label: "Dentist Dashboard", icon: LayoutDashboard },
        { href: "/portal/cases/new", label: "Upload New Case", icon: UploadCloud },
      ];

  async function logout() {
    setSignOutError("");
    try {
      await clearUser();
      router.replace("/portal/login");
    } catch {
      setSignOutError("Unable to sign out. Please try again.");
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F8FD] flex">
      {/* Crisp White & Blue Sidebar */}
      <aside className="hidden md:flex flex-col w-[284px] shrink-0 bg-white border-r border-blue-100 sticky top-0 h-screen">
        <div className="p-5 border-b border-blue-100 bg-white">
          <Link href="/">
            <BrandLogo size="sm" customLogoUrl={customLogoUrl} showSubline={true} />
          </Link>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#0677B6] mt-2">
            Implant2Guide Portal
          </p>
        </div>

        <div className="p-4">
          <div className="bg-[#F2F7FD] border border-blue-100 rounded-2xl p-4">
            <p className="text-[11px] uppercase tracking-widest text-[#0677B6] font-extrabold">
              {isLab ? "Implant2Guide Planning Lab" : "Signed in as Dentist"}
            </p>
            <p className="font-extrabold text-[#072852] mt-1 leading-snug">{user.name}</p>
            <p className="text-xs text-slate-600 mt-0.5 break-words">
              {user.clinic || user.email}
            </p>
            <span className="inline-flex mt-3 items-center gap-1 text-[11px] font-extrabold bg-[#072852] text-white px-2.5 py-1 rounded-full uppercase tracking-wide">
              {isLab ? "Dentist · Dr. Anitha" : user.specialty || "Dentist"}
            </span>
          </div>
        </div>

        <nav className="px-3 space-y-1.5 flex-1">
          <p className="px-3 text-[11px] font-extrabold tracking-widest uppercase text-slate-400 py-1.5">
            Implant2Guide Portal
          </p>
          {nav.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href + n.label}
                href={n.href}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl font-bold text-[15px] transition ${
                  active
                    ? "bg-[#0677B6] text-white shadow-sm"
                    : "text-[#072852] hover:bg-[#F2F7FD] hover:text-[#0677B6]"
                }`}
              >
                <n.icon className="w-5 h-5" />
                {n.label}
              </Link>
            );
          })}

          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-3 rounded-xl font-semibold text-slate-600 hover:bg-[#F2F7FD] hover:text-[#072852]"
          >
            <Home className="w-5 h-5" />
            Main Website
          </Link>

          <div className="mx-2 mt-6 bg-[#EBF5FF] border border-blue-200 rounded-2xl p-4 text-sm">
            <p className="flex gap-2 font-extrabold text-[#072852]">
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[#0677B6]" />
              By a Dentist, For Dentists
            </p>
            <p className="text-slate-600 mt-1.5 leading-relaxed text-[13px]">
              All CBCT uploads, dentist-to-dentist notes, approvals, and surgical guide files stay inside your Implant2Guide portal thread.
            </p>
          </div>
        </nav>

        <div className="p-4 border-t border-blue-100">
          <button
            onClick={logout}
            className="flex items-center gap-2 font-bold text-slate-600 hover:text-[#072852] transition"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-blue-100 sticky top-0 z-40">
          <div className="px-4 h-16 flex items-center justify-between">
            <Link href="/">
              <BrandLogo size="sm" customLogoUrl={customLogoUrl} showSubline={false} />
            </Link>
            <button
              onClick={logout}
              className="text-sm font-bold text-[#072852] flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </div>
          <div className="px-3 pb-3 flex gap-2 overflow-x-auto">
            <Link
              href="/portal/dashboard"
              className="whitespace-nowrap px-3.5 py-2 rounded-xl bg-[#F2F7FD] text-[#072852] font-bold text-sm flex items-center gap-1.5 border border-blue-100"
            >
              <FolderOpen className="w-4 h-4 text-[#0677B6]" /> Cases
            </Link>
            {!isLab && (
              <Link
                href="/portal/cases/new"
                className="whitespace-nowrap px-3.5 py-2 rounded-xl bg-[#0677B6] text-white font-extrabold text-sm flex items-center gap-1.5"
              >
                <UploadCloud className="w-4 h-4" /> Upload Case
              </Link>
            )}
            {isLab && (
              <Link
                href="/portal/branding"
                className="whitespace-nowrap px-3.5 py-2 rounded-xl bg-[#0677B6] text-white font-extrabold text-sm flex items-center gap-1.5"
              >
                <ImagePlus className="w-4 h-4" /> Photo &amp; Logo
              </Link>
            )}
            <Link
              href="/"
              className="whitespace-nowrap px-3.5 py-2 rounded-xl bg-white border border-blue-100 text-slate-600 font-bold text-sm"
            >
              Website
            </Link>
          </div>
        </div>

        <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1">
          {(title || action) && (
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                {title && (
                  <h1 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight text-[#072852] leading-tight">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
              {action}
            </div>
          )}
          {signOutError && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{signOutError}</p>}
          {children}
        </main>

        <footer className="max-w-6xl w-full mx-auto px-6 pb-8 text-xs text-slate-500 flex flex-wrap gap-2 items-center">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#0677B6]" />
          Implant2Guide Portal — Planned by a Dentist, For Dentists · Precision Begins Before Placement
        </footer>
      </div>
    </div>
  );
}
