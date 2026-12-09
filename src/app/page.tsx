"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PublicNav from "@/components/PublicNav";
import BrandLogo from "@/components/BrandLogo";
import { getUser, type User } from "@/lib/client";
import {
  UploadCloud,
  ScanFace,
  Download,
  ShieldCheck,
  Check,
  ArrowRight,
  ChevronDown,
  Stethoscope,
  Bone,
  Layers,
  Sparkles,
  Clock,
  FileCheck2,
  MessageSquareLock,
  Award,
  GraduationCap,
  BadgeCheck,
  Crosshair,
  HeartPulse,
  UserCheck,
} from "lucide-react";

const clinicalServices = [
  {
    icon: Crosshair,
    title: "Single & Multiple Implant Planning",
    desc: "Prosthetically driven 3D positioning for single crowns and multi-unit restorations — angulation, depth, and restorative emergence planned by a fellow dentist before placement.",
  },
  {
    icon: Layers,
    title: "Full-Arch Rehabilitation — All-on-4 & All-on-6",
    desc: "Comprehensive full-arch digital planning with anteroposterior spread optimization, bone reduction evaluation, and fixed prosthetic alignment.",
  },
  {
    icon: Bone,
    title: "Pterygoid Implant Planning",
    desc: "Detailed CBCT trajectory evaluation of the pterygomaxillary region for severely resorbed posterior maxillae to support graftless rehabilitation where clinically suitable.",
  },
  {
    icon: Sparkles,
    title: "Zygomatic Implant Planning",
    desc: "Detailed maxillofacial anatomical assessment on CBCT for complex atrophic maxillary cases requiring zygomatic anchorage.",
  },
  {
    icon: ScanFace,
    title: "CBCT Evaluation & Anatomical Assessment",
    desc: "Dentist-led Oral Medicine & Radiology assessment — inferior alveolar nerve canal, maxillary sinus morphology, cortical plates, bone width, and anatomical findings.",
  },
  {
    icon: Crosshair,
    title: "Prosthetically Driven Implant Positioning",
    desc: "Merging intraoral scans with CBCT volumes so every fixture supports ideal screw-access channels, occlusal load distribution, and soft-tissue contours.",
  },
  {
    icon: FileCheck2,
    title: "Digital Implant Surgical Guide Design & Preparation",
    desc: "Precision CAD surgical guide design and preparation finalized only after dentist review and approval inside the Implant2Guide portal.",
  },
];

const faqs = [
  [
    "Who reviews and plans my implant cases at Implant2Guide?",
    "Every case is personally evaluated and planned by a fellow dentist — Dr. Anitha Chesetti, BDS, MDS (Oral Medicine & Radiology), Founder of Implant2Guide — never handed off to a technician-only lab queue.",
  ],
  [
    "What files do I upload for a new implant case?",
    "Upload: 1) CBCT volume in DICOM (.dcm or zipped DICOM folder), 2) Intraoral or model scan (.stl / .ply) of the arch being treated, 3) Clinical photographs if available, and 4) Your prescription notes (target tooth sites, preferred implant system, and prosthetic plan). Our guided 4-step upload form walks you through each slot.",
  ],
  [
    "Why does all communication happen only inside the Implant2Guide portal?",
    "Implant planning involves diagnostic scans, anatomical measurements, and restorative approvals. Keeping every upload, review note, question, and approval inside one dedicated portal case thread ensures complete clarity between dentist and Implant2Guide — with zero misplaced scans or scattered chat messages.",
  ],
  [
    "What is the typical turnaround time for planning?",
    "Initial file verification is confirmed inside your case thread within 1 working day. Standard implant planning reports are delivered within 3–5 working days depending on case complexity, with priority scheduling available when uploading.",
  ],
  [
    "How do surgical guide approval and delivery work?",
    "Once Dr. Anitha posts your CBCT evaluation and 3D implant planning summary in your Implant2Guide case thread, you review the proposed implant dimensions and positions. Only after your approval in the portal do we finalize the surgical guide design and upload your ready files.",
  ],
  [
    "Can general dental practitioners partner with Implant2Guide?",
    "Yes. Our mission is to partner with implantologists, prosthodontists, and general dental practitioners alike. Planning reports are written by a dentist for dentists — concise, practical, and clinically focused on bone dimensions, vital structure clearances, implant size, and surgical considerations.",
  ],
];

const dentistPartners = [
  {
    role: "Implantologists",
    focus: "Full-Arch, Pterygoid & Zygomatic Planning Support",
    desc: "Collaborate dentist-to-dentist on demanding rehabilitations to pre-verify trajectory clearances, A-P spread, cortical engagement, and multi-unit guide seating before surgery.",
  },
  {
    role: "Prosthodontists",
    focus: "Prosthetically Driven Emergence & Screw-Retained Predictability",
    desc: "Position every implant backwards from the planned tooth or prosthesis — protecting screw-channel access, interocclusal space, and esthetic emergence profiles.",
  },
  {
    role: "General Dental Practitioners",
    focus: "Clear, Confident Guided Implant Placement",
    desc: "Plan single and multiple implant cases with fellow-dentist support on nerve proximity, sinus floor height, implant sizing, and surgical guide design.",
  },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [founderPhoto, setFounderPhoto] = useState("/images/dr-anitha-chesetti.jpg");
  const [customLogoUrl, setCustomLogoUrl] = useState("");

  useEffect(() => {
    void getUser().then(setUser);
    fetch("/api/branding")
      .then((r) => r.json())
      .then((d) => {
        if (d.founderPhotoUrl) setFounderPhoto(d.founderPhotoUrl);
        if (d.brandLogoUrl) setCustomLogoUrl(d.brandLogoUrl);
      })
      .catch(() => {});
  }, []);

  const uploadHref = user ? "/portal/cases/new" : "/portal/login?intent=upload";
  const portalHref = user ? "/portal/dashboard" : "/portal/login";

  return (
    <div className="bg-white text-[#072852]">
      <PublicNav customLogoUrl={customLogoUrl} />

      {/* HERO — Crisp White & Blue · By a Dentist, For Dentists */}
      <section className="relative bg-gradient-to-b from-white via-[#F4F9FF] to-white overflow-hidden border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 pt-12 pb-16 lg:pt-16 lg:pb-24 grid lg:grid-cols-[1.08fr_0.92fr] gap-12 items-center">
          <div className="animate-fadeUp">
            <div className="inline-flex flex-wrap items-center gap-2 bg-[#EBF5FF] border border-blue-200 text-[#072852] rounded-full px-4 py-1.5 text-[13px] font-extrabold">
              <span className="w-2 h-2 rounded-full bg-[#0677B6] pulse-dot" />
              <span>Planned by a Dentist, For Dentists</span>
              <span className="text-[#0677B6]">•</span>
              <span className="text-[#0677B6]">Implant2Guide</span>
            </div>

            <h1 className="mt-6 text-[40px] leading-[1.06] sm:text-[54px] lg:text-[60px] font-extrabold tracking-tight text-[#072852]">
              Precision begins{" "}
              <span className="text-[#0677B6]">before placement.</span>
            </h1>

            <p className="mt-5 text-[17px] sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Digital implant planning{" "}
              <strong className="text-[#072852]">
                done by a dentist, for dentists
              </strong>
              . Your trusted planning partner for{" "}
              <strong className="text-[#072852]">
                implantologists, prosthodontists, and general dental practitioners
              </strong>{" "}
              — personally planned by{" "}
              <strong className="text-[#072852]">
                Dr. Anitha Chesetti, BDS, MDS (Oral Medicine &amp; Radiology)
              </strong>
              .
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <Link
                href={uploadHref}
                className="inline-flex justify-center items-center gap-2.5 bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold px-7 py-4 rounded-2xl text-[16px] shadow-lg shadow-blue-900/15 transition"
              >
                <UploadCloud className="w-5 h-5" />
                Upload Your Case
              </Link>
              <Link
                href={portalHref}
                className="inline-flex justify-center items-center gap-2 bg-white border-2 border-[#072852]/15 hover:border-[#0677B6] text-[#072852] font-bold px-7 py-4 rounded-2xl transition"
              >
                {user ? "Open Implant2Guide Portal" : "Dentist Login"}
                <ArrowRight className="w-4 h-4 text-[#0677B6]" />
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-3 max-w-lg divide-x divide-blue-200 bg-white border border-blue-100 rounded-2xl p-4 shadow-sm">
              {[
                ["Dentist-Led", "Never Technician-Only"],
                ["5+ Years", "CBCT Implant Planning"],
                ["1 Portal", "Upload · Review · Guide"],
              ].map(([n, l]) => (
                <div key={l} className="px-3 first:pl-1">
                  <p className="text-lg sm:text-xl font-extrabold text-[#072852]">{n}</p>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">{l}</p>
                </div>
              ))}
            </div>

            <p className="mt-5 flex items-center gap-2 text-sm text-slate-600 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#0677B6] shrink-0" />
              Every case communication happens exclusively inside the Implant2Guide portal — dentists upload cases, and our lab downloads and reviews them directly.
            </p>
          </div>

          {/* Right visual card */}
          <div className="relative">
            <div className="rounded-[28px] overflow-hidden border-2 border-blue-100 shadow-2xl shadow-blue-950/10 bg-[#072852]">
              <img
                src="/images/cbct-planning-blue.jpg"
                alt="3D CBCT Dental Implant Planning and Surgical Guide Visualization"
                className="w-full h-[380px] sm:h-[450px] object-cover"
              />
            </div>

            {/* Floating Live Workflow Card */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:left-5 sm:w-[345px] bg-white text-[#072852] rounded-2xl shadow-xl border border-blue-100 p-4">
              <div className="flex items-center justify-between">
                <p className="font-extrabold text-sm">Implant2Guide Portal</p>
                <span className="text-[11px] font-extrabold bg-[#EBF5FF] text-[#0677B6] px-2.5 py-1 rounded-full">
                  DENTIST TO DENTIST
                </span>
              </div>
              <div className="mt-3 space-y-2 text-[13px]">
                {[
                  "1. Dentist uploads CBCT & STL scan",
                  "2. Dr. Anitha evaluates anatomy & plans 3D position",
                  "3. Dentist reviews & approves inside portal",
                  "4. Surgical guide design prepared & delivered",
                ].map((t) => (
                  <p key={t} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#0677B6] text-white grid place-items-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                    <span className="font-semibold text-slate-700">{t}</span>
                  </p>
                ))}
              </div>
              <Link
                href={portalHref}
                className="mt-3.5 flex justify-center items-center gap-1.5 bg-[#072852] hover:bg-[#0677B6] text-white font-bold text-sm py-2.5 rounded-xl transition"
              >
                {user ? "Open Implant2Guide Portal" : "Dentist Login"}{" "}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Floating Founder Badge */}
            <a
              href="#doctor"
              className="hidden lg:flex absolute -top-5 -left-5 bg-white text-[#072852] rounded-2xl shadow-xl border border-blue-100 px-4 py-3 items-center gap-3 hover:border-[#0677B6] transition"
            >
              <img
                src={founderPhoto}
                className="w-12 h-12 rounded-full object-cover border-2 border-[#0677B6]"
                alt="Dr. Anitha Chesetti"
              />
              <div>
                <p className="font-extrabold text-sm leading-none">Dr. Anitha Chesetti</p>
                <p className="text-[11px] text-[#0677B6] font-bold mt-1">
                  BDS | MDS · Founder, Implant2Guide
                </p>
              </div>
              <BadgeCheck className="w-5 h-5 text-[#0677B6]" />
            </a>
          </div>
        </div>
      </section>

      {/* CLINICAL CAPABILITIES BAR */}
      <section className="bg-[#072852] text-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap justify-center gap-x-8 gap-y-2 text-[13px] sm:text-[14px] font-bold">
          {[
            "Planned by a Dentist, For Dentists",
            "CBCT Anatomical Assessment",
            "Prosthetically Driven Positioning",
            "All-on-4 • All-on-6 • Pterygoid • Zygomatic",
            "Digital Surgical Guide Design",
          ].map((t) => (
            <span key={t} className="flex items-center gap-2 text-blue-50">
              <Check className="w-4 h-4 text-sky-300 shrink-0" />
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* WHY BY A DENTIST, FOR DENTISTS */}
      <section className="bg-[#F4F8FD] border-b border-blue-100 py-14">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-white border-2 border-blue-100 rounded-[28px] p-6 sm:p-10 grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-center shadow-xs">
            <div>
              <span className="inline-flex items-center gap-2 bg-[#EBF5FF] text-[#0677B6] px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider">
                <UserCheck className="w-4 h-4" /> Why Dentists Partner With Implant2Guide
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#072852] mt-3 tracking-tight">
                Implant planning done by a Dentist, for Dentists.
              </h2>
              <p className="text-slate-600 mt-3 leading-relaxed">
                Unlike generic CAD queues run solely by technicians, every case at{" "}
                <strong className="text-[#072852]">Implant2Guide</strong> is personally reviewed and planned by{" "}
                <strong className="text-[#072852]">Dr. Anitha Chesetti (BDS, MDS)</strong>. When another dentist plans your case, clinical realities — mouth opening, surgical access, bone quality, vital anatomy, and the final crown emergence — always come first.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {[
                ["Dentist-to-Dentist Clarity", "Practical reports focused on clinical decisions you actually make chairside."],
                ["Radiology Foundation", "BDS & MDS in Oral Medicine & Radiology for thorough CBCT evaluation."],
                ["Prosthetic-First Thinking", "Implants positioned for ideal screw-access and final restoration."],
                ["Portal-Only Workflow", "Upload scans, discuss plans, and approve guides in one secure place."],
              ].map(([title, desc]) => (
                <div key={title} className="bg-[#F4F8FD] border border-blue-100 rounded-2xl p-4">
                  <p className="font-extrabold text-sm text-[#072852]">{title}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — Simple 3-Step Guided Navigation */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 py-16 lg:py-24 scroll-mt-24">
        <div className="max-w-3xl">
          <p className="text-[#0677B6] font-extrabold tracking-[0.18em] text-xs uppercase">
            Easy Navigation &amp; Case Upload for Busy Dentists
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-3 text-[#072852]">
            Upload your case. We review &amp; plan.{" "}
            <span className="text-[#0677B6]">All in the Implant2Guide portal.</span>
          </h2>
          <p className="text-lg text-slate-600 mt-4 leading-relaxed">
            Every communication between dentist and Implant2Guide happens exclusively inside your dedicated portal case thread — dentists upload the case, our lab downloads and reviews it, and you approve your implant plan with zero phone or chat confusion.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {[
            {
              n: "01",
              icon: UploadCloud,
              title: "Dentist Uploads the Case",
              desc: "Use Dentist Login, fill out the simple guided prescription, and upload your CBCT (DICOM), intraoral scan (STL/PLY), and clinical photos.",
              cta: "DICOM • STL / PLY • Photos",
            },
            {
              n: "02",
              icon: Stethoscope,
              title: "Lab Downloads & Dentist Reviews",
              desc: "Our lab downloads your scans and Dr. Anitha Chesetti evaluates CBCT anatomy and plans prosthetically driven 3D implant positions.",
              cta: "Reviewed by Dr. Anitha (BDS, MDS)",
            },
            {
              n: "03",
              icon: Download,
              title: "Approve in Portal & Receive Guide",
              desc: "Review concise planning reports in your case thread, discuss any adjustments dentist-to-dentist, approve, and download your surgical guide files.",
              cta: "Implant2Guide Portal Delivery",
            },
          ].map((s) => (
            <article
              key={s.n}
              className="rounded-[24px] border-2 border-blue-100 hover:border-[#0677B6] transition p-7 bg-white relative overflow-hidden group shadow-sm"
            >
              <span className="absolute right-5 top-3 text-[54px] font-extrabold text-[#F2F7FD] group-hover:text-blue-100 transition">
                {s.n}
              </span>
              <div className="w-14 h-14 rounded-2xl bg-[#072852] text-white grid place-items-center relative">
                <s.icon className="w-7 h-7 text-sky-300" />
              </div>
              <h3 className="text-xl font-extrabold mt-5 text-[#072852] relative">{s.title}</h3>
              <p className="text-slate-600 leading-relaxed mt-2.5 relative">{s.desc}</p>
              <p className="mt-5 inline-flex text-[12px] font-extrabold bg-[#EBF5FF] text-[#0677B6] px-3.5 py-1.5 rounded-full relative">
                {s.cta}
              </p>
            </article>
          ))}
        </div>

        {/* Dentist Case Upload Checklist */}
        <div className="mt-10 bg-[#F4F8FD] border-2 border-blue-100 rounded-[28px] p-6 sm:p-10 grid lg:grid-cols-[1.25fr_0.95fr] gap-8 items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0677B6]">
              Simple Upload Checklist
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#072852] mt-1.5">
              What dentists upload for a case
            </h3>
            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              {[
                [
                  "CBCT Scan (DICOM)",
                  "Uncompressed .dcm files or a zipped DICOM folder covering the arch or region.",
                ],
                [
                  "Intraoral / Cast Scan (STL / PLY)",
                  "Surface scan of the arch being treated, plus opposing arch & bite scan when available.",
                ],
                [
                  "Clinical Photographs",
                  "Intraoral occlusal, retracted, and smile photographs when available.",
                ],
                [
                  "Prescription Details",
                  "Target tooth sites (FDI), preferred implant system, and intended prosthetic design.",
                ],
              ].map(([t, d]) => (
                <div
                  key={t}
                  className="bg-white border border-blue-100 rounded-2xl p-4 shadow-xs"
                >
                  <p className="font-extrabold text-[#072852] flex gap-2 items-center">
                    <Check className="w-4 h-4 text-[#0677B6] shrink-0" />
                    {t}
                  </p>
                  <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#072852] text-white rounded-3xl p-7 shadow-xl">
            <p className="flex items-center gap-2 font-extrabold text-lg">
              <Clock className="w-5 h-5 text-sky-300" />
              What happens after you upload?
            </p>
            <ol className="mt-5 space-y-3.5 text-[15px] text-blue-50">
              {[
                "Instant Case ID (e.g. I2G-2601) in your Dentist Dashboard",
                "CBCT & STL scan alignment checked within 1 working day",
                "Concise planning report shared in your portal case thread",
                "Surgical guide design prepared after your approval",
              ].map((t, i) => (
                <li key={t} className="flex gap-3 items-start">
                  <span className="w-6 h-6 shrink-0 rounded-full bg-[#0677B6] text-white grid place-items-center text-xs font-extrabold mt-0.5">
                    {i + 1}
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
            <Link
              href={uploadHref}
              className="mt-6 flex justify-center items-center gap-2 bg-[#0677B6] hover:bg-sky-500 text-white font-extrabold py-3.5 rounded-xl transition"
            >
              Upload a Case in Implant2Guide <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CLINICAL SERVICES */}
      <section id="services" className="bg-[#F4F8FD] border-y border-blue-100 py-16 lg:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap justify-between items-end gap-4">
            <div>
              <p className="text-[#0677B6] font-extrabold tracking-[0.18em] text-xs uppercase">
                Planned by a Dentist, For Dentists
              </p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-3 text-[#072852]">
                Clinical implant planning<br />&amp; surgical guide services
              </h2>
            </div>
            <Link
              href={uploadHref}
              className="hidden sm:inline-flex items-center gap-2 font-extrabold text-[#0677B6] hover:text-[#072852] border-b-2 border-[#0677B6] pb-1 transition"
            >
              Upload a Case <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {clinicalServices.map((s, idx) => (
              <article
                key={s.title}
                className={`bg-white rounded-[24px] border border-blue-100 p-6 hover:border-[#0677B6] hover:shadow-xl hover:shadow-blue-900/5 transition ${
                  idx === 6 ? "sm:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-[#EBF5FF] text-[#0677B6] grid place-items-center">
                  <s.icon className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-lg mt-4 text-[#072852]">{s.title}</h3>
                <p className="text-slate-600 leading-relaxed mt-2 text-[15px]">{s.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MEET DR. ANITHA CHESETTI — Exact Unmodified LinkedIn Photo */}
      <section id="doctor" className="bg-white py-16 lg:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 grid lg:grid-cols-[380px_1fr] gap-12 items-start">
          <div>
            {/* Clean studio frame preserving the exact unmodified photograph */}
            <div className="rounded-[28px] border-2 border-blue-100 bg-gradient-to-b from-[#DCE3EC] via-[#EEF3F8] to-white p-6 shadow-xl shadow-blue-950/8 text-center">
              <div className="w-[220px] h-[220px] mx-auto rounded-2xl overflow-hidden border-2 border-white shadow-md bg-[#DCE3EC]">
                <img
                  src={founderPhoto}
                  alt="Dr. Anitha Chesetti — BDS, MDS Oral Medicine & Radiology, Founder of Implant2Guide"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-extrabold text-xl text-[#072852] mt-4">
                Dr. Anitha Chesetti
              </h3>
              <p className="text-sm font-bold text-[#0677B6] mt-0.5">
                BDS | MDS – Oral Medicine &amp; Radiology
              </p>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mt-1">
                Founder – Implant2Guide
              </p>
            </div>

            <div className="bg-[#072852] text-white rounded-2xl p-5 mt-4 flex gap-3.5 items-center shadow-md">
              <div className="w-11 h-11 rounded-xl bg-[#0677B6] grid place-items-center shrink-0">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-extrabold leading-tight">Blue Sky Bio — Certified Training</p>
                <p className="text-xs text-blue-100 font-medium mt-1">
                  Digital implant planning • 3D implant positioning • Surgical guide workflows
                </p>
              </div>
            </div>

            <div className="bg-[#F4F8FD] border border-blue-100 rounded-2xl p-5 mt-3 space-y-2.5 text-sm">
              <p className="font-extrabold text-[#072852] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#0677B6]" />
                Dental Qualifications
              </p>
              <p className="text-slate-700">
                <strong className="text-[#072852]">BDS:</strong> Government Dental College and Hospital, Hyderabad (Osmania)
              </p>
              <p className="text-slate-700">
                <strong className="text-[#072852]">MDS (Oral Medicine &amp; Radiology):</strong> GSL Dental College, Rajahmundry
              </p>
            </div>
          </div>

          <div>
            <p className="text-[#0677B6] font-extrabold tracking-[0.18em] text-xs uppercase">
              By a Dentist, For Dentists
            </p>
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-3 text-[#072852]">
              Meet Dr. Anitha Chesetti
            </h2>
            <p className="mt-2 font-extrabold text-[#0677B6] text-lg">
              BDS | MDS – Oral Medicine &amp; Radiology · Founder – Implant2Guide
            </p>

            <div className="mt-6 space-y-4 text-slate-700 leading-relaxed text-[16.5px]">
              <p>
                Dr. Anitha Chesetti is an Oral Medicine and Radiology dental specialist with over{" "}
                <strong className="text-[#072852]">
                  5 years of experience in CBCT-based dental implant planning
                </strong>
                , focusing on digital implantology and surgical guide solutions for fellow dentists.
              </p>
              <p>
                She completed her Bachelor of Dental Surgery (BDS) from{" "}
                <strong className="text-[#072852]">
                  Government Dental College and Hospital, Hyderabad (Osmania)
                </strong>{" "}
                and her Master of Dental Surgery (MDS) in Oral Medicine &amp; Radiology from{" "}
                <strong className="text-[#072852]">GSL Dental College, Rajahmundry</strong>.
              </p>
              <p>
                With a strong academic foundation in oral and maxillofacial radiology and extensive hands-on experience in CBCT-based implant planning, she combines detailed anatomical assessment with prosthetically driven digital workflows to support dentists in planning implant procedures with precision.
              </p>
              <p>
                She has also attended specialized certification courses conducted by{" "}
                <strong className="text-[#072852]">Blue Sky Bio</strong>, advancing her clinical work in digital implant planning, 3D implant positioning, and surgical guide workflows.
              </p>
            </div>

            <div className="mt-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500 mb-3">
                What Dr. Anitha Plans for Fellow Dentists
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  "Single & Multiple Implant Planning",
                  "Full-Arch – All-on-4 & All-on-6",
                  "Pterygoid Implant Planning",
                  "Zygomatic Implant Planning",
                  "CBCT Evaluation & Anatomical Assessment",
                  "Prosthetically Driven Positioning",
                  "Surgical Guide Design & Preparation",
                ].map((t) => (
                  <span
                    key={t}
                    className="bg-[#EBF5FF] text-[#072852] border border-blue-200 px-3.5 py-2 rounded-full text-sm font-bold"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 bg-[#F4F8FD] border-l-4 border-[#0677B6] rounded-r-2xl p-6">
              <p className="text-xl font-extrabold text-[#072852]">
                “At Implant2Guide, we believe that successful implant treatment begins with precise planning.”
              </p>
              <p className="text-sm font-bold uppercase tracking-widest text-[#0677B6] mt-2">
                — Dr. Anitha Chesetti · Founder, Implant2Guide
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* OUR APPROACH & OUR MISSION */}
      <section id="approach" className="bg-[#F4F8FD] border-y border-blue-100 py-16 lg:py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-7">
            {/* Our Approach */}
            <div className="bg-white border border-blue-100 rounded-[28px] p-7 sm:p-10 shadow-sm">
              <p className="text-[#0677B6] font-extrabold tracking-[0.18em] text-xs uppercase">
                Our Approach
              </p>
              <h3 className="text-3xl font-extrabold mt-3 text-[#072852]">
                Dentist-led oral radiology &amp; prosthetically driven accuracy.
              </h3>
              <p className="mt-4 text-slate-600 leading-relaxed">
                At Implant2Guide, we believe that successful implant treatment begins with precise planning. Done by a dentist for dentists, our approach combines oral radiological training, anatomical precision, and prosthetically driven implant positioning — providing concise, clinically relevant planning reports and practical surgical guide solutions that help dentists make informed surgical decisions.
              </p>
              <ul className="mt-6 space-y-4">
                {[
                  [
                    "Detailed Anatomical Assessment",
                    "Thorough CBCT evaluation of bone morphology, nerve canals, sinus boundaries, and cortical plates before selecting implant positions.",
                  ],
                  [
                    "Prosthetically Driven Positioning",
                    "Every implant trajectory is aligned with the planned tooth or prosthesis for predictable function, esthetics, and screw-access.",
                  ],
                  [
                    "Concise, Dentist-Focused Planning Reports",
                    "Clear, practical documentation detailing implant dimensions, bone clearances, and chairside surgical considerations.",
                  ],
                  [
                    "Practical Surgical Guide Solutions",
                    "Custom digital surgical guide designs prepared for stable intraoral seating and accurate osteotomy guidance.",
                  ],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-3">
                    <BadgeCheck className="w-6 h-6 text-[#0677B6] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-[#072852]">{t}</p>
                      <p className="text-slate-600 mt-0.5 text-sm leading-relaxed">{d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Our Mission */}
            <div className="bg-[#072852] text-white rounded-[28px] p-7 sm:p-10 flex flex-col justify-between shadow-xl">
              <div>
                <p className="font-extrabold tracking-[0.18em] text-xs uppercase text-sky-300">
                  Our Mission
                </p>
                <blockquote className="text-[24px] sm:text-[29px] leading-snug font-extrabold text-white mt-5">
                  “To become a trusted digital implant planning partner for implantologists, prosthodontists and general dental practitioners by delivering reliable, personalized and clinically focused implant planning solutions.”
                </blockquote>
              </div>

              <div className="mt-10 pt-7 border-t border-white/15 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#0677B6] grid place-items-center shrink-0">
                    <MessageSquareLock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-extrabold text-white">
                      100% Implant2Guide Portal Communication
                    </p>
                    <p className="text-blue-100/85 text-sm leading-relaxed mt-1">
                      Dentists upload the case, our lab downloads and reviews it, and every discussion, approval, and file delivery happens inside your secure Implant2Guide portal account.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    [Crosshair, "High Accuracy"],
                    [ShieldCheck, "Reduced Risk"],
                    [Clock, "Chairside Speed"],
                    [HeartPulse, "Predictability"],
                  ].map(([Icon, label]: any) => (
                    <div
                      key={label}
                      className="bg-white/10 border border-white/10 rounded-xl p-3 text-center"
                    >
                      <Icon className="w-5 h-5 text-sky-300 mx-auto" />
                      <p className="text-xs font-bold mt-1.5 text-blue-50">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* WHO WE PARTNER WITH */}
          <div className="mt-14">
            <p className="text-[#0677B6] font-extrabold tracking-[0.18em] text-xs uppercase text-center">
              By a Dentist, For Dentists
            </p>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-center mt-2.5 text-[#072852]">
              Built for fellow dental practitioners
            </h3>
            <div className="grid md:grid-cols-3 gap-6 mt-9">
              {dentistPartners.map((p) => (
                <div
                  key={p.role}
                  className="bg-white rounded-[24px] border border-blue-100 p-7 shadow-xs"
                >
                  <span className="inline-block text-xs font-extrabold uppercase tracking-wider bg-[#EBF5FF] text-[#0677B6] px-3 py-1 rounded-full">
                    {p.role}
                  </span>
                  <h4 className="font-extrabold text-lg text-[#072852] mt-4">{p.focus}</h4>
                  <p className="text-slate-600 text-sm leading-relaxed mt-2">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-4 py-16 lg:py-24 scroll-mt-24">
        <p className="text-[#0677B6] font-extrabold tracking-[0.18em] text-xs uppercase text-center">
          Frequently Asked Questions
        </p>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-center mt-3 text-[#072852]">
          Questions dentists ask before uploading a case
        </h2>
        <div className="mt-10 space-y-3">
          {faqs.map(([q, a], i) => (
            <div
              key={q}
              className="border-2 border-blue-100 rounded-2xl overflow-hidden bg-white"
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                className="w-full flex justify-between items-center gap-4 text-left px-6 py-4 font-extrabold text-[16px] sm:text-lg text-[#072852] hover:text-[#0677B6]"
              >
                {q}
                <ChevronDown
                  className={`w-5 h-5 shrink-0 text-[#0677B6] transition ${
                    openFaq === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === i && (
                <p className="px-6 pb-5 text-slate-600 leading-relaxed animate-fadeUp">
                  {a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* BOTTOM CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="bg-gradient-to-r from-[#072852] to-[#0677B6] text-white rounded-[32px] p-8 sm:p-14 text-center shadow-2xl shadow-blue-950/15">
          <p className="text-sky-200 font-extrabold uppercase tracking-[0.18em] text-xs">
            Implant2Guide – Precision Begins Before Placement
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-3">
            Ready to upload your next implant case?
          </h2>
          <p className="mt-4 text-blue-50 text-lg max-w-2xl mx-auto">
            Planned by a dentist, for dentists. Create your dentist account, upload your CBCT and intraoral scans, and collaborate directly with Dr. Anitha Chesetti inside the Implant2Guide portal.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3.5">
            <Link
              href={uploadHref}
              className="inline-flex justify-center items-center gap-2.5 bg-white text-[#072852] hover:bg-blue-50 font-extrabold px-8 py-4 rounded-2xl text-lg shadow-lg transition"
            >
              <UploadCloud className="w-5 h-5 text-[#0677B6]" />
              Upload a Case
            </Link>
            <Link
              href={portalHref}
              className="inline-flex justify-center items-center border-2 border-white/40 hover:bg-white/10 font-bold px-8 py-4 rounded-2xl transition"
            >
              {user ? "Open Implant2Guide Portal" : "Dentist Login"}
            </Link>
          </div>
        </div>
      </section>

      {/* CLEAN WHITE & BLUE FOOTER */}
      <footer className="bg-white border-t border-blue-100 text-slate-600">
        <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <BrandLogo size="md" customLogoUrl={customLogoUrl} />
            <p className="mt-4 leading-relaxed max-w-md text-sm text-slate-600">
              Digital implant planning done by a dentist, for dentists. Trusted planning partner for implantologists, prosthodontists, and general dental practitioners. Founded by{" "}
              <strong className="text-[#072852]">
                Dr. Anitha Chesetti, BDS, MDS (Oral Medicine &amp; Radiology)
              </strong>
              .
            </p>
          </div>

          <div>
            <p className="font-extrabold text-[#072852] mb-3">Quick Links</p>
            <ul className="space-y-2 text-sm font-semibold">
              <li>
                <a href="#how-it-works" className="hover:text-[#0677B6]">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#0677B6]">
                  Services
                </a>
              </li>
              <li>
                <a href="#doctor" className="hover:text-[#0677B6]">
                  Meet Dr. Anitha Chesetti
                </a>
              </li>
              <li>
                <a href="#approach" className="hover:text-[#0677B6]">
                  Our Approach &amp; Mission
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#0677B6]">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-extrabold text-[#072852] mb-3">Implant2Guide Portal</p>
            <ul className="space-y-2 text-sm font-semibold">
              <li>
                <Link href="/portal/login" className="hover:text-[#0677B6]">
                  Dentist Login
                </Link>
              </li>
              <li>
                <Link href="/portal/login?mode=register" className="hover:text-[#0677B6]">
                  Register as Dentist
                </Link>
              </li>
              <li>
                <Link href="/portal/login?intent=upload" className="hover:text-[#0677B6]">
                  Upload New Case
                </Link>
              </li>
            </ul>
            <p className="text-xs text-slate-500 mt-4 flex gap-1.5 items-center font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#0677B6] shrink-0" />
              All case communication stays inside Implant2Guide.
            </p>
          </div>
        </div>

        <div className="bg-[#072852] text-blue-100/85">
          <div className="max-w-7xl mx-auto px-4 py-4 text-xs sm:text-sm flex flex-wrap justify-between gap-2">
            <p>
              © {new Date().getFullYear()} Implant2Guide · Dr. Anitha Chesetti. All rights reserved.
            </p>
            <p>
              Implant2Guide – Precision Begins Before Placement · Final surgical decisions remain with the treating dentist.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
