"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { getUser, type User, apiJson } from "@/lib/client";
import BrandLogo from "@/components/BrandLogo";
import {
  UploadCloud,
  ShieldCheck,
  Lock,
  ArrowRight,
  Loader2,
  Check,
} from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const intent = searchParams.get("intent");

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    clinic: "",
    phone: "",
    specialty: "Implantologist",
    registrationNo: "",
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [customLogoUrl, setCustomLogoUrl] = useState("");

  useEffect(() => {
    void getUser().then((user) => {
      if (user) router.replace(intent === "upload" && user.role === "dentist" ? "/portal/cases/new" : "/portal/dashboard");
    });
    fetch("/api/branding")
      .then((r) => r.json())
      .then((d) => {
        if (d.brandLogoUrl) setCustomLogoUrl(d.brandLogoUrl);
      })
      .catch(() => {});
  }, [router, intent]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const data = await apiJson<{ user: User }>(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (intent === "upload" && data.user.role !== "lab") {
        router.push("/portal/cases/new");
      } else {
        router.push("/portal/dashboard");
      }
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Authentication failed");
    }
    setLoading(false);
  }

  const inputCls =
    "w-full border-2 border-blue-100 rounded-xl px-4 py-3.5 font-semibold bg-white text-[#072852] placeholder:text-slate-400";

  return (
    <div className="min-h-screen bg-[#F4F8FD] lg:grid lg:grid-cols-[1.05fr_520px]">
      {/* Left Brand & Workflow Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-white border-r border-blue-100 relative overflow-hidden">
        <Link href="/" className="relative z-10 inline-block">
          <BrandLogo size="lg" customLogoUrl={customLogoUrl} />
        </Link>

        <div className="relative z-10 max-w-xl my-auto py-10">
          <span className="inline-flex items-center gap-2 bg-[#EBF5FF] text-[#0677B6] border border-blue-200 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider">
            Implant2Guide Portal · By a Dentist, For Dentists
          </span>
          <h1 className="text-4xl xl:text-5xl font-extrabold leading-[1.08] tracking-tight text-[#072852] mt-5">
            Upload scans, review plans &amp;{" "}
            <span className="text-[#0677B6]">approve surgical guides.</span>
          </h1>
          <p className="mt-5 text-slate-600 text-lg leading-relaxed">
            Every case uploaded to <strong className="text-[#072852]">Implant2Guide</strong> is personally reviewed and planned by a fellow dentist —{" "}
            <strong className="text-[#072852]">
              Dr. Anitha Chesetti, BDS, MDS (Oral Medicine &amp; Radiology)
            </strong>
            . All diagnostic files, planning reports, and approvals stay organized in one secure portal thread.
          </p>

          <ul className="mt-8 space-y-3.5 text-[#072852]">
            {[
              "Guided 4-step upload for CBCT (DICOM), STL scans & clinical photos",
              "Live case tracking from CBCT review to surgical guide delivery",
              "Direct portal thread between dentist & Implant2Guide — zero scattered chats",
            ].map((t) => (
              <li key={t} className="flex gap-3 font-semibold text-[15px] items-start">
                <span className="w-6 h-6 rounded-full bg-[#0677B6] text-white grid place-items-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-slate-500 text-sm font-semibold relative z-10 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0677B6]" />
          Implant2Guide — Precision Begins Before Placement
        </p>
      </div>

      {/* Right Authentication Card */}
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-[#F4F8FD]">
        <div className="w-full max-w-[440px] bg-white border border-blue-100 rounded-[28px] p-6 sm:p-8 shadow-xl shadow-blue-950/5 animate-fadeUp">
          <div className="lg:hidden mb-6 flex justify-center">
            <Link href="/">
              <BrandLogo size="md" customLogoUrl={customLogoUrl} />
            </Link>
          </div>

          <h2 className="text-[26px] font-extrabold tracking-tight text-[#072852]">
            {mode === "login"
              ? "Dentist Login"
              : "Register as Dentist"}
          </h2>
          <p className="text-slate-600 text-sm mt-1.5">
            {mode === "login"
              ? "Sign in to your Implant2Guide portal to upload cases and review plans."
              : "Create your Implant2Guide dentist account to start uploading CBCT & scan cases."}
          </p>

          <div className="flex bg-[#F2F7FD] border border-blue-100 rounded-xl p-1 my-6">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setErr("");
                }}
                className={`flex-1 py-2.5 rounded-lg font-extrabold text-sm transition ${
                  mode === m
                    ? "bg-[#0677B6] text-white shadow-xs"
                    : "text-[#072852] hover:text-[#0677B6]"
                }`}
              >
                {m === "login" ? "Dentist Login" : "Register as Dentist"}
              </button>
            ))}
          </div>

          {err && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 font-semibold text-sm mb-4">
              {err}
            </div>
          )}

          <form onSubmit={submit} className="space-y-3.5">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-1">
                    Dentist Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Dr. Full Name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-1">
                    Dental Focus
                  </label>
                  <select
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    className={inputCls}
                  >
                    <option>Implantologist</option>
                    <option>Prosthodontist</option>
                    <option>General Dental Practitioner</option>
                    <option>Oral &amp; Maxillofacial Surgeon</option>
                    <option>Periodontist</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-1">
                    Practice / Hospital Name *
                  </label>
                  <input
                    required
                    value={form.clinic}
                    onChange={(e) => setForm({ ...form, clinic: e.target.value })}
                    placeholder="Dental Practice & City"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-1">
                    Mobile / Contact Number
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91"
                    className={inputCls}
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-1">
                Dentist Email *
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="doctor@email.com"
                autoComplete="username"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-1">
                Password *
              </label>
              <input
                required
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={mode === "register" ? "At least 12 characters" : "Enter password"}
                minLength={mode === "register" ? 12 : undefined}
                maxLength={128}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                className={inputCls}
              />
            </div>

            <button
              disabled={loading}
              className="w-full bg-[#0677B6] hover:bg-[#072852] disabled:opacity-60 text-white font-extrabold py-4 rounded-xl flex justify-center items-center gap-2 text-[16px] shadow-md shadow-blue-900/10 transition mt-2"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : mode === "login" ? (
                <>
                  <Lock className="w-4 h-4" /> Dentist Login
                </>
              ) : (
                <>
                  <UploadCloud className="w-5 h-5" /> Create Dentist Account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-5 font-semibold">
            {mode === "login" ? "New to Implant2Guide? " : "Already have a dentist account? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setErr("");
              }}
              className="text-[#0677B6] hover:text-[#072852] font-extrabold"
            >
              {mode === "login" ? "Register as Dentist" : "Dentist Login"}
            </button>
          </p>

          <p className="text-center mt-5 pt-4 border-t border-blue-50">
            <Link
              href="/"
              className="text-sm font-bold text-slate-500 hover:text-[#0677B6] inline-flex items-center gap-1"
            >
              Return to Implant2Guide website <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center font-bold text-[#072852] bg-[#F4F8FD]">
          Loading Implant2Guide Portal…
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
