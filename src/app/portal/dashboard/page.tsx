"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PortalShell from "@/components/PortalShell";
import {
  getUser,
  apiJson,
  type ListedCase,
  STATUS_COLORS,
  downloadCaseSummary,
  type User,
} from "@/lib/client";
import {
  UploadCloud,
  FolderOpen,
  Clock,
  CheckCircle2,
  MessageSquare,
  Download,
  Search,
  Inbox,
  FlaskConical,
  ArrowRight,
  FileStack,
  ImagePlus,
} from "lucide-react";

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [cases, setCases] = useState<ListedCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const router = useRouter();

  useEffect(() => {
    void getUser().then(async (user) => {
      if (!user) { router.replace("/portal/login"); return; }
      setUser(user);
      try {
        const data = await apiJson<{ cases: ListedCase[] }>("/api/cases");
        setCases(data.cases);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Unable to load your cases.");
      } finally { setLoading(false); }
    });
  }, [router]);

  if (!user) return null;
  const isLab = user.role === "lab";

  const filtered = cases.filter((c) => {
    const matchSearch =
      !search ||
      `${c.caseCode} ${c.patientRef} ${c.caseType} ${c.dentistName} ${c.clinic || ""} ${c.implantSites || ""}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchFilter =
      filter === "All" ||
      c.status === filter ||
      (filter === "Action Needed" &&
        (c.status === "Submitted" || c.status === "Ready for Your Approval"));
    return matchSearch && matchFilter;
  });

  const stats = isLab
    ? [
        { label: "Total Implant2Guide Cases", value: cases.length, icon: Inbox },
        {
          label: "New Dentist Uploads",
          value: cases.filter((c) => c.status === "Submitted").length,
          icon: UploadCloud,
        },
        {
          label: "Awaiting Dentist Approval",
          value: cases.filter((c) => c.status === "Ready for Your Approval").length,
          icon: CheckCircle2,
        },
        {
          label: "Delivered in Portal",
          value: cases.filter((c) => c.status === "Delivered in Portal").length,
          icon: FolderOpen,
        },
      ]
    : [
        { label: "My Submitted Cases", value: cases.length, icon: FolderOpen },
        {
          label: "In Review / Planning",
          value: cases.filter((c) =>
            [
              "Received & Checking Files",
              "In CBCT Review",
              "Planning in Progress",
            ].includes(c.status)
          ).length,
          icon: Clock,
        },
        {
          label: "Ready for Approval",
          value: cases.filter((c) => c.status === "Ready for Your Approval").length,
          icon: CheckCircle2,
        },
        {
          label: "Delivered in Portal",
          value: cases.filter((c) => c.status === "Delivered in Portal").length,
          icon: FolderOpen,
        },
      ];

  const filters = [
    "All",
    ...(isLab
      ? [
          "Submitted",
          "Received & Checking Files",
          "In CBCT Review",
          "Planning in Progress",
          "Ready for Your Approval",
          "Guide Design Approved",
          "Delivered in Portal",
        ]
      : [
          "Action Needed",
          "Submitted",
          "Planning in Progress",
          "Ready for Your Approval",
          "Delivered in Portal",
        ]),
  ];

  return (
    <PortalShell
      title={
        isLab
          ? "Implant2Guide Case Queue"
          : `Welcome, ${user.name}`
      }
      subtitle={
        isLab
          ? "Download dentist-uploaded CBCT & STL files, review anatomy, post planning summaries, and upload surgical guide deliverables."
          : "Implant2Guide Portal — Planned by a Dentist, For Dentists. Upload new cases, review Dr. Anitha's planning notes, and download surgical guide files."
      }
      action={
        !isLab ? (
          <Link
            href="/portal/cases/new"
            className="inline-flex items-center gap-2 bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold px-5 py-3.5 rounded-2xl shadow-md shadow-blue-900/10 shrink-0 transition"
          >
            <UploadCloud className="w-5 h-5" /> Upload New Case
          </Link>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Link
              href="/portal/branding"
              className="inline-flex items-center gap-2 bg-white border-2 border-blue-200 hover:border-[#0677B6] text-[#072852] font-bold px-4 py-3 rounded-2xl text-sm transition"
            >
              <ImagePlus className="w-4 h-4 text-[#0677B6]" /> Photo &amp; Brand Assets
            </Link>
            <span className="inline-flex items-center gap-2 bg-[#072852] text-white font-bold px-4 py-3 rounded-2xl text-sm shrink-0">
              <FlaskConical className="w-4 h-4 text-sky-300" /> Dr. Anitha Chesetti
            </span>
          </div>
        )
      }
    >
      {/* Dentist Quick Upload Steps */}
      {!isLab && (
        <div className="grid sm:grid-cols-3 gap-3.5 mb-6">
          {[
            [
              "1 · Enter Prescription",
              "Select case type, target sites, implant system, and clinical notes.",
              UploadCloud,
            ],
            [
              "2 · Upload Diagnostic Files",
              "Attach CBCT (DICOM), intraoral STL/PLY scans, and clinical photos.",
              FileStack,
            ],
            [
              "3 · Dentist-to-Dentist Review",
              "Receive Dr. Anitha's planning report & guide files inside your case.",
              MessageSquare,
            ],
          ].map(([t, d, Icon]: any) => (
            <Link
              key={t}
              href="/portal/cases/new"
              className="bg-white border-2 border-blue-100 hover:border-[#0677B6] rounded-2xl p-4 flex gap-3.5 transition group shadow-2xs"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EBF5FF] text-[#0677B6] grid place-items-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-sm text-[#072852] group-hover:text-[#0677B6]">
                  {t}
                </p>
                <p className="text-[13px] text-slate-600 leading-snug mt-0.5">{d}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-6">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-2xl border border-blue-100 p-4 sm:p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-extrabold uppercase tracking-wide text-slate-500 leading-tight">
                {s.label}
              </p>
              <s.icon className="w-5 h-5 text-[#0677B6] shrink-0" />
            </div>
            <p className="text-3xl font-extrabold mt-2 text-[#072852]">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Case List */}
      <div className="bg-white rounded-[24px] border border-blue-100 overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-blue-100">
          <div className="relative mb-3.5">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isLab
                  ? "Search by Case ID, patient reference, dentist name, practice, or tooth sites…"
                  : "Search your cases by Case ID, patient reference, or tooth sites…"
              }
              className="w-full border-2 border-blue-100 rounded-xl pl-11 pr-4 py-3 font-semibold text-[#072852]"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`whitespace-nowrap px-3.5 py-2 rounded-full text-[13px] font-extrabold border transition ${
                  filter === f
                    ? "bg-[#072852] text-white border-[#072852]"
                    : "bg-white text-[#072852] border-blue-100 hover:border-[#0677B6]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="p-12 text-center font-bold text-slate-500">
            Loading cases…
          </p>
        ) : loadError ? (
          <p role="alert" className="p-8 text-center font-bold text-red-800">{loadError}</p>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#EBF5FF] text-[#0677B6] grid place-items-center mx-auto">
              <FolderOpen className="w-7 h-7" />
            </div>
            <p className="font-extrabold text-xl text-[#072852] mt-4">
              {cases.length === 0
                ? isLab
                  ? "No dentist cases uploaded yet"
                  : "Welcome to Implant2Guide Portal"
                : "No cases match your current filter"}
            </p>
            <p className="text-slate-600 mt-1.5 max-w-md mx-auto text-sm leading-relaxed">
              {cases.length === 0
                ? isLab
                  ? "As soon as a dentist uploads a new case, it will appear here with downloadable CBCT & scan files."
                  : "Upload your first implant planning case by submitting your patient's CBCT and intraoral scan files."
                : "Try clearing your search term or selecting 'All' above."}
            </p>
            {!isLab && cases.length === 0 && (
              <Link
                href="/portal/cases/new"
                className="inline-flex mt-6 items-center gap-2 bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold px-6 py-3.5 rounded-xl transition"
              >
                <UploadCloud className="w-5 h-5" /> Upload Your First Case
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-blue-50">
            {filtered.map((c) => (
              <article
                key={c.id}
                className="p-4 sm:p-5 hover:bg-[#F4F8FD] transition"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/portal/cases/${c.id}`}
                        className="font-extrabold text-[#072852] hover:text-[#0677B6] text-[17px]"
                      >
                        {c.caseCode}
                      </Link>
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${
                          STATUS_COLORS[c.status] || "bg-blue-50 text-[#072852]"
                        }`}
                      >
                        {c.status}
                      </span>
                      {c.messageCount > 0 && (
                        <span className="text-[11px] font-extrabold bg-[#EBF5FF] text-[#0677B6] px-2.5 py-1 rounded-full flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />
                          {c.messageCount} {c.messageCount === 1 ? "message" : "messages"}
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-slate-400">
                        {new Date(c.createdAt || 0).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <p className="font-bold text-[#072852] mt-1.5">
                      {c.caseType} · {c.arch}
                      {c.implantSites ? ` · Sites: ${c.implantSites}` : ""}
                    </p>

                    <p className="text-sm text-slate-600 mt-0.5">
                      Patient Ref: <strong className="text-[#072852]">{c.patientRef}</strong>
                      {isLab && (
                        <>
                          {" "}
                          · Dentist:{" "}
                          <strong className="text-[#072852]">{c.dentistName}</strong> (
                          {c.clinic || "Practice"})
                        </>
                      )}
                      {" · "}
                      {(c.files || []).length} diagnostic file(s)
                      {(c.deliverables || []).length > 0 && (
                        <> · {(c.deliverables || []).length} deliverable(s) ready</>
                      )}
                    </p>

                    {c.lastMessage && (
                      <p className="text-[13px] text-slate-500 mt-1.5 line-clamp-1 italic">
                        Latest: “{c.lastMessage.body}” —{" "}
                        {c.lastMessage.senderName.split("·")[0]}
                      </p>
                    )}

                    <p className="text-[13px] font-bold text-[#0677B6] mt-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {c.turnaround || "Active in Implant2Guide portal"}
                    </p>
                  </div>

                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <Link
                      href={`/portal/cases/${c.id}`}
                      className="inline-flex items-center gap-1.5 bg-[#072852] hover:bg-[#0677B6] text-white font-bold text-sm px-4 py-2.5 rounded-xl transition"
                    >
                      Open Case <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => downloadCaseSummary(c)}
                      className="inline-flex items-center gap-1.5 border-2 border-blue-200 hover:border-[#0677B6] text-[#072852] font-bold text-sm px-4 py-2.5 rounded-xl transition bg-white"
                    >
                      <Download className="w-4 h-4 text-[#0677B6]" /> Summary
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PortalShell>
  );
}
