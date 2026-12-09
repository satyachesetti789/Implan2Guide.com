"use client";

import { Suspense, useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PortalShell from "@/components/PortalShell";
import {
  getUser,
  apiJson,
  uploadCaseFile,
  type CaseRecord,
  type CaseMessage,
  STATUS_COLORS,
  downloadCaseSummary,
  triggerFileDownload,
  type User,
} from "@/lib/client";
import type { CaseFileItem } from "@/db/schema";
import { CASE_FILE_ACCEPT, STATUSES as FLOW } from "@/lib/store";
import {
  ArrowLeft,
  Download,
  FileDown,
  Send,
  Check,
  FlaskConical,
  ShieldCheck,
  Clock,
  MessageSquareLock,
  BadgeCheck,
  Loader2,
  CheckCircle2,
  FileUp,
  Paperclip,
  Trash2,
} from "lucide-react";

function CaseDetailContent() {
  const params = useParams();
  const router = useRouter();
  const search = useSearchParams();
  const id = params.id as string;

  const [user, setUser] = useState<User | null>(null);
  const [c, setC] = useState<CaseRecord | null>(null);
  const [msgs, setMsgs] = useState<CaseMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [msgText, setMsgText] = useState("");
  const [sending, setSending] = useState(false);

  const [statusDraft, setStatusDraft] = useState("");
  const [turnaroundDraft, setTurnaroundDraft] = useState("");
  const [labNotesDraft, setLabNotesDraft] = useState("");
  const [planDraft, setPlanDraft] = useState("");
  const [savingLab, setSavingLab] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const [uploadingFile, setUploadingFile] = useState(false);
  const [deliverableSlot, setDeliverableSlot] = useState("Planning Report (PDF / View)");
  const [dentistExtraSlot, setDentistExtraSlot] = useState("Intraoral Scan");

  const labFileInputRef = useRef<HTMLInputElement | null>(null);
  const dentistFileInputRef = useRef<HTMLInputElement | null>(null);
  const threadAttachRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isNew = search.get("new") === "1";

  const load = useCallback(async () => {
    const data = await apiJson<{ case: CaseRecord; messages: CaseMessage[] }>(`/api/cases/${id}`);
    setC(data.case);
    setMsgs(data.messages);
    setStatusDraft(data.case.status);
    setTurnaroundDraft(data.case.turnaround || "");
    setLabNotesDraft(data.case.labNotes || "");
    setPlanDraft(data.case.planningSummary || "");
  }, [id]);

  useEffect(() => {
    void getUser().then(async (user) => {
      if (!user) { router.replace("/portal/login"); return; }
      setUser(user);
      try { await load(); }
      catch (err) { setError(err instanceof Error ? err.message : "Unable to load this case."); }
      finally { setLoading(false); }
    });
  }, [router, load]);

  useEffect(() => {
    const thread = bottomRef.current?.parentElement;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [msgs.length]);

  async function postMessage(body: string, attachmentId?: number) {
    return apiJson<{ message: CaseMessage }>(`/api/cases/${id}/messages`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body, attachmentId }),
    });
  }

  async function sendMsg(e: React.FormEvent) {
    e.preventDefault();
    if (!msgText.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const { message } = await postMessage(msgText.trim());
      setMsgs((previous) => [...previous, message]);
      setMsgText("");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to send your message."); }
    finally { setSending(false); }
  }

  async function handleThreadAttachment(list: FileList | null) {
    if (!list?.length || !user || sending || uploadingFile) return;
    setSending(true);
    setError("");
    try {
      const slot = user.role === "lab" ? "Implant2Guide Attachment" : "Additional Scan / Note";
      const item = await uploadCaseFile(list[0], slot, id);
      await postMessage(msgText.trim() || `Shared file: ${item.name}`, item.id);
      setMsgText("");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to share the attachment."); }
    finally {
      setSending(false);
      if (threadAttachRef.current) threadAttachRef.current.value = "";
    }
  }

  async function handleCaseFileUpload(list: FileList | null, slot: string) {
    if (!list?.length || !user || uploadingFile || sending) return;
    setUploadingFile(true);
    setError("");
    try {
      for (const file of Array.from(list)) {
        const item = await uploadCaseFile(file, slot, id);
        await postMessage(`Uploaded ${slot}: ${item.name}`, item.id);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload the file.");
      await load().catch(() => {});
    } finally {
      setUploadingFile(false);
      if (labFileInputRef.current) labFileInputRef.current.value = "";
      if (dentistFileInputRef.current) dentistFileInputRef.current.value = "";
    }
  }

  async function updateCase(details: Record<string, unknown>, fromLab = false) {
    if (savingLab) return;
    setSavingLab(true);
    setSavedOk(false);
    setError("");
    try {
      await apiJson(`/api/cases/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(details),
      });
      await load();
      setSavedOk(fromLab);
      if (fromLab) setTimeout(() => setSavedOk(false), 2500);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to update the case."); }
    finally { setSavingLab(false); }
  }

  async function deleteCase() {
    if (!c || !confirm(`Permanently remove case ${c.caseCode}?`)) return;
    setError("");
    try {
      await apiJson(`/api/cases/${id}`, { method: "DELETE" });
      router.push("/portal/dashboard");
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to remove the case."); }
  }

  if (!user || loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#F4F8FD] font-extrabold text-[#072852]">
        Opening secure case workspace…
      </div>
    );
  }

  if (!c) {
    return (
      <div className="p-10 text-center font-bold text-[#072852]">
        {error || "Case not found."}{" "}
        <Link className="text-[#0677B6] underline" href="/portal/dashboard">
          Return to dashboard
        </Link>
      </div>
    );
  }

  const isLab = user.role === "lab";
  const stepIdx = FLOW.findIndex((status) => status === c.status);
  const files: CaseFileItem[] = c.files || [];
  const deliverables: CaseFileItem[] = c.deliverables || [];

  return (
    <PortalShell
      title={`${c.caseCode} · ${c.caseType}`}
      subtitle={`Patient Ref: ${c.patientRef} · ${c.arch}${
        c.implantSites ? ` · Sites: ${c.implantSites}` : ""
      } · ${
        isLab
          ? `Dentist: ${c.dentistName} (${c.clinic || "Practice"})`
          : `Practice: ${c.clinic || user.name}`
      } · Submitted ${new Date(c.createdAt || 0).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`}
      action={
        <div className="flex gap-2 flex-wrap">
          <Link
            href="/portal/dashboard"
            className="inline-flex items-center gap-1.5 border-2 border-blue-200 bg-white text-[#072852] font-bold px-4 py-2.5 rounded-xl text-sm hover:border-[#0677B6]"
          >
            <ArrowLeft className="w-4 h-4" /> All Cases
          </Link>
          <button
            onClick={() => downloadCaseSummary(c)}
            className="inline-flex items-center gap-1.5 bg-[#072852] hover:bg-[#0677B6] text-white font-bold px-4 py-2.5 rounded-xl text-sm transition"
          >
            <FileDown className="w-4 h-4" /> Prescription Summary
          </button>
        </div>
      }
    >
      {error && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
      {isNew && (
        <div className="bg-[#0677B6] text-white rounded-2xl p-5 mb-5 flex gap-4 items-center animate-fadeUp shadow-md">
          <CheckCircle2 className="w-8 h-8 shrink-0 text-sky-200" />
          <div>
            <p className="font-extrabold text-lg">
              Case {c.caseCode} submitted to Implant2Guide
            </p>
            <p className="text-blue-50 text-sm mt-0.5">
              Your diagnostic files are securely stored in your Implant2Guide workspace. Dr. Anitha Chesetti will verify your files and update you directly in the case thread below.
            </p>
          </div>
        </div>
      )}

      {/* Progress Tracker */}
      <div className="bg-white rounded-[24px] border border-blue-100 p-5 sm:p-6 mb-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <p className="font-extrabold text-[#072852] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#0677B6]" /> Workflow Progress
          </p>
          <span
            className={`text-[12px] font-extrabold px-3 py-1.5 rounded-full border ${
              STATUS_COLORS[c.status] || "bg-blue-50 text-[#072852]"
            }`}
          >
            {c.status}
          </span>
        </div>

        <div className="flex items-start">
          {FLOW.map((s, i) => (
            <div
              key={s}
              className="flex-1 flex flex-col items-center text-center relative"
            >
              {i > 0 && (
                <span
                  className={`absolute top-4 right-1/2 w-full h-1 ${
                    i <= stepIdx ? "bg-[#0677B6]" : "bg-blue-100"
                  }`}
                />
              )}
              <span
                className={`relative z-10 w-8 h-8 rounded-full grid place-items-center font-extrabold text-xs border-2 ${
                  i < stepIdx
                    ? "bg-[#0677B6] border-[#0677B6] text-white"
                    : i === stepIdx
                    ? "bg-[#072852] border-[#072852] text-white ring-4 ring-blue-100"
                    : "bg-white border-blue-200 text-slate-400"
                }`}
              >
                {i < stepIdx ? <Check className="w-4 h-4" /> : i + 1}
              </span>
              <span
                className={`mt-2 text-[10px] sm:text-[11px] font-bold leading-tight px-0.5 ${
                  i <= stepIdx ? "text-[#072852]" : "text-slate-400"
                }`}
              >
                {s
                  .replace("Received & Checking Files", "File Check")
                  .replace("Ready for Your Approval", "Dentist Approval")
                  .replace("Guide Design Approved", "Guide Approved")
                  .replace("Delivered in Portal", "Delivered")}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-5 text-sm font-semibold text-[#072852] bg-[#F4F8FD] border border-blue-100 rounded-xl px-4 py-3 flex gap-2 items-center">
          <BadgeCheck className="w-4 h-4 shrink-0 text-[#0677B6]" />
          <span>{c.turnaround || "Updates are posted directly in this portal case."}</span>
        </p>

        {!isLab && c.status === "Ready for Your Approval" && (
          <button
            disabled={savingLab}
            onClick={() => updateCase({ action: "approve" })}
            className="mt-4 w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold px-6 py-3.5 rounded-xl shadow-md transition"
          >
            <Check className="w-5 h-5" /> Approve Plan &amp; Authorize Surgical Guide Design
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_390px] gap-5 items-start">
        {/* Left Column */}
        <div className="space-y-5 min-w-0">
          {/* Studio Deliverables Section (Visible whenever deliverables exist or for Lab) */}
          {(deliverables.length > 0 || isLab) && (
            <section className="bg-white rounded-[24px] border-2 border-[#0677B6]/30 p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0677B6]">
                    Implant2Guide Deliverables
                  </span>
                  <h3 className="font-extrabold text-lg text-[#072852] mt-0.5">
                    Planning Reports &amp; Surgical Guide Files ({deliverables.length})
                  </h3>
                </div>
              </div>

              {deliverables.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600 bg-[#F4F8FD] rounded-xl p-4">
                  Upload completed CBCT planning PDFs, screenshots, or surgical guide STL files below so the referring dentist can review and download them.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {deliverables.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-center gap-3 bg-[#F4F8FD] border border-blue-200 rounded-2xl p-3.5"
                    >
                      <span className="w-11 h-11 rounded-xl bg-[#072852] text-white grid place-items-center font-extrabold text-[11px] shrink-0">
                        {f.type || "FILE"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold text-[#072852] truncate">{f.name}</p>
                        <p className="text-xs text-slate-600 font-semibold">
                          {f.slot} · {f.size}
                        </p>
                      </div>
                      <button
                        onClick={() => triggerFileDownload(f)}
                        className="shrink-0 inline-flex items-center gap-1.5 bg-[#0677B6] hover:bg-[#072852] text-white text-sm font-extrabold px-4 py-2.5 rounded-xl transition"
                      >
                        <Download className="w-4 h-4" /> Download
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {isLab && (
                <div className="mt-4 pt-4 border-t border-blue-100 flex flex-col sm:flex-row gap-2.5">
                  <select
                    value={deliverableSlot}
                    onChange={(e) => setDeliverableSlot(e.target.value)}
                    className="border-2 border-blue-100 rounded-xl px-3.5 py-2.5 font-bold text-sm text-[#072852] bg-white"
                  >
                    <option>Planning Report (PDF / View)</option>
                    <option>Surgical Guide Design (STL)</option>
                    <option>Drilling Protocol Sheet</option>
                  </select>
                  <input
                    ref={labFileInputRef}
                    type="file"
                    accept={CASE_FILE_ACCEPT}
                    multiple
                    className="hidden"
                    onChange={(e) =>
                      handleCaseFileUpload(e.target.files, deliverableSlot)
                    }
                  />
                  <button
                    type="button"
                    disabled={sending || uploadingFile}
                    onClick={() => labFileInputRef.current?.click()}
                    className="inline-flex justify-center items-center gap-2 bg-[#0677B6] hover:bg-[#072852] text-white font-extrabold px-4 py-2.5 rounded-xl text-sm transition"
                  >
                    {uploadingFile ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Uploading…
                      </>
                    ) : (
                      <>
                        <FileUp className="w-4 h-4" /> Upload Deliverable File
                      </>
                    )}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Radiological & Planning Summary */}
          {(c.labNotes || c.planningSummary) && (
            <section className="bg-[#072852] text-white rounded-[24px] p-5 sm:p-6 shadow-md">
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-sky-300" />
                Dr. Anitha Chesetti — Radiological &amp; Implant Planning Review
              </h3>
              {c.planningSummary && (
                <div className="mt-4 bg-white/10 border border-white/15 rounded-2xl p-4">
                  <p className="text-[11px] font-extrabold tracking-widest uppercase text-sky-300">
                    Proposed Implant Plan
                  </p>
                  <p className="mt-1.5 leading-relaxed whitespace-pre-wrap">
                    {c.planningSummary}
                  </p>
                </div>
              )}
              {c.labNotes && (
                <p className="mt-4 leading-relaxed text-blue-50 whitespace-pre-wrap">
                  {c.labNotes}
                </p>
              )}
              <p className="text-xs text-blue-200/80 font-semibold mt-4 flex gap-1.5 items-center">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
                Final surgical verification and clinical decisions remain with the treating dentist.
              </p>
            </section>
          )}

          {/* Studio Lab Controls */}
          {isLab && (
            <section className="bg-[#F4F8FD] border-2 border-blue-200 rounded-[24px] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-extrabold text-lg flex items-center gap-2 text-[#072852]">
                  <FlaskConical className="w-5 h-5 text-[#0677B6]" />
                  Implant2Guide Lab Controls
                </h3>
                <button
                  type="button"
                  onClick={deleteCase}
                  className="text-xs font-bold text-red-600 hover:text-red-800 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Case
                </button>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Download the dentist&apos;s diagnostic files below, evaluate the CBCT, and publish your planning summary and workflow status.
              </p>

              <div className="grid sm:grid-cols-2 gap-3 mt-4">
                <div>
                  <label className="block text-[12px] font-extrabold uppercase tracking-wide text-[#072852] mb-1">
                    Case Status
                  </label>
                  <select
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value)}
                    className="w-full border-2 border-blue-200 rounded-xl px-3.5 py-3 font-bold bg-white text-[#072852]"
                  >
                    {FLOW.map((s) => (
                      <option key={s} disabled={s === "Guide Design Approved" && c.status !== s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-extrabold uppercase tracking-wide text-[#072852] mb-1">
                    Status Note / Estimated Timeline
                  </label>
                  <input
                    value={turnaroundDraft}
                    onChange={(e) => setTurnaroundDraft(e.target.value)}
                    placeholder="e.g. Planning report ready — awaiting your approval"
                    className="w-full border-2 border-blue-200 rounded-xl px-3.5 py-3 font-semibold bg-white text-[#072852]"
                  />
                </div>
              </div>

              <label className="block text-[12px] font-extrabold uppercase tracking-wide text-[#072852] mt-4 mb-1">
                Proposed Implant Sizing &amp; Positioning Summary
              </label>
              <textarea
                rows={2}
                value={planDraft}
                onChange={(e) => setPlanDraft(e.target.value)}
                placeholder="e.g. Site 36: 4.3 × 10 mm prosthetically centered; >2.5 mm safety margin above inferior alveolar canal…"
                className="w-full border-2 border-blue-200 rounded-xl px-4 py-3 font-semibold bg-white text-[#072852]"
              />

              <label className="block text-[12px] font-extrabold uppercase tracking-wide text-[#072852] mt-4 mb-1">
                Detailed Radiological &amp; Anatomical Notes
              </label>
              <textarea
                rows={3}
                value={labNotesDraft}
                onChange={(e) => setLabNotesDraft(e.target.value)}
                placeholder="Bone width, cortical thickness, sinus/nerve observations, and surgical recommendations…"
                className="w-full border-2 border-blue-200 rounded-xl px-4 py-3 font-semibold bg-white text-[#072852]"
              />

              <button
                disabled={savingLab}
                onClick={() => updateCase({ status: statusDraft, turnaround: turnaroundDraft, labNotes: labNotesDraft, planningSummary: planDraft }, true)}
                className="mt-4 inline-flex items-center gap-2 bg-[#072852] hover:bg-[#0677B6] text-white font-extrabold px-6 py-3.5 rounded-xl disabled:opacity-60 transition"
              >
                {savingLab ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : savedOk ? (
                  <>
                    <Check className="w-5 h-5" /> Published to Implant2Guide Portal
                  </>
                ) : (
                  "Save & Publish Review Update"
                )}
              </button>
            </section>
          )}

          {/* Clinician Diagnostic Files Vault */}
          <section className="bg-white rounded-[24px] border border-blue-100 p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="font-extrabold text-lg text-[#072852]">
                  Dentist Uploaded Diagnostic Files ({files.length})
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  {isLab
                    ? "Click Download on each file to save the dentist's uploaded DICOM, STL, or photo files directly to your workstation."
                    : "Diagnostic files submitted for this case."}
                </p>
              </div>
            </div>

            {files.length === 0 ? (
              <p className="mt-4 bg-[#F4F8FD] rounded-xl p-4 font-semibold text-slate-600">
                No diagnostic files attached yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {files.map((f, i) => (
                  <li
                    key={f.id || i}
                    className="flex items-center gap-3 border-2 border-blue-50 hover:border-blue-200 rounded-2xl p-3.5 transition"
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#EBF5FF] text-[#0677B6] grid place-items-center font-extrabold text-[11px] shrink-0">
                      {f.type || "FILE"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-[#072852] truncate">{f.name}</p>
                      <p className="text-xs text-slate-500 font-semibold">
                        {f.slot} · {f.size}
                      </p>
                    </div>
                    {f.id ? (
                      <button
                        onClick={() => triggerFileDownload(f)}
                        className="shrink-0 inline-flex items-center gap-1.5 bg-[#072852] hover:bg-[#0677B6] text-white text-sm font-bold px-4 py-2.5 rounded-xl transition"
                      >
                        <Download className="w-4 h-4" />
                        <span className="hidden sm:inline">Download</span>
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}

            {!isLab && (
              <div className="mt-4 pt-4 border-t border-blue-100 flex flex-col sm:flex-row gap-2.5">
                <select
                  value={dentistExtraSlot}
                  onChange={(e) => setDentistExtraSlot(e.target.value)}
                  className="border-2 border-blue-100 rounded-xl px-3.5 py-2.5 font-bold text-sm text-[#072852] bg-white"
                >
                  <option>CBCT (DICOM)</option>
                  <option>Intraoral Scan</option>
                  <option>Clinical Photos</option>
                  <option>Prescription / Notes</option>
                </select>
                <input
                  ref={dentistFileInputRef}
                  type="file"
                  accept={CASE_FILE_ACCEPT}
                  multiple
                  className="hidden"
                  onChange={(e) =>
                    handleCaseFileUpload(e.target.files, dentistExtraSlot)
                  }
                />
                <button
                  type="button"
                  disabled={sending || uploadingFile}
                  onClick={() => dentistFileInputRef.current?.click()}
                  className="inline-flex justify-center items-center gap-2 border-2 border-[#0677B6] text-[#0677B6] hover:bg-[#0677B6] hover:text-white font-extrabold px-4 py-2.5 rounded-xl text-sm transition"
                >
                  {uploadingFile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Uploading…
                    </>
                  ) : (
                    <>
                      <FileUp className="w-4 h-4" /> Upload Additional Scan / Photo
                    </>
                  )}
                </button>
              </div>
            )}
          </section>

          {/* Prescription Details */}
          <section className="bg-white rounded-[24px] border border-blue-100 p-5 sm:p-6 shadow-2xs">
            <h3 className="font-extrabold text-lg text-[#072852]">
              Clinical Prescription Details
            </h3>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3 mt-4 text-[15px]">
              {[
                ["Patient Reference", c.patientRef],
                ["Age / Gender", `${c.patientAge || "-"} / ${c.patientGender || "-"}`],
                ["Case Type", c.caseType],
                ["Arch / Region", c.arch],
                ["Implant Sites", c.implantSites || "Evaluate on CBCT"],
                ["Implant System", c.implantSystem || "-"],
                ["Requested Timeline", c.urgency || "-"],
                ["Referring Dentist", `${c.dentistName} · ${c.clinic || ""}`],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-3 border-b border-blue-50 pb-2.5"
                >
                  <span className="text-slate-500 font-semibold">{k}</span>
                  <span className="font-bold text-right text-[#072852]">{v}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#0677B6]">
                  Clinical History &amp; Notes
                </p>
                <p className="mt-1.5 leading-relaxed text-slate-700 whitespace-pre-wrap">
                  {c.clinicalNotes || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#0677B6]">
                  Intended Prosthetic Plan
                </p>
                <p className="mt-1.5 leading-relaxed text-slate-700 whitespace-pre-wrap">
                  {c.prostheticPlan || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#0677B6]">
                  Anatomical / Bone Observations
                </p>
                <p className="mt-1.5 leading-relaxed text-slate-700 whitespace-pre-wrap">
                  {c.boneNotes || "—"}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Dedicated Portal Case Thread */}
        <section className="bg-white rounded-[24px] border border-blue-100 overflow-hidden lg:sticky lg:top-6 flex flex-col shadow-xs">
          <div className="bg-[#072852] text-white px-5 py-4">
            <p className="font-extrabold flex items-center gap-2">
              <MessageSquareLock className="w-5 h-5 text-sky-300" />
              Implant2Guide Case Thread
            </p>
            <p className="text-[12.5px] text-blue-100/80 mt-1 font-medium">
              Dedicated portal communication between dentist &amp; Implant2Guide for {c.caseCode}.
            </p>
          </div>

          <div className="p-4 space-y-3.5 max-h-[500px] overflow-y-auto scrollbar-thin bg-[#F4F8FD]">
            {msgs.length === 0 && (
              <p className="text-center text-slate-400 font-semibold text-sm py-8">
                No messages yet. Post a clinical note or question below.
              </p>
            )}
            {msgs.map((m) => {
              const mine = m.senderId === user.id;
              const isLabMsg = m.senderRole === "lab";
              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-2xs ${
                      isLabMsg
                        ? "bg-[#072852] text-white rounded-bl-md"
                        : mine
                        ? "bg-[#0677B6] text-white rounded-br-md"
                        : "bg-white border border-blue-100 text-[#072852] rounded-bl-md"
                    }`}
                  >
                    <p
                      className={`text-[11px] font-extrabold uppercase tracking-wide ${
                        isLabMsg
                          ? "text-sky-300"
                          : mine
                          ? "text-blue-100"
                          : "text-[#0677B6]"
                      }`}
                    >
                      {m.senderName}
                    </p>
                    <p className="leading-relaxed mt-1 text-[14.5px] whitespace-pre-wrap">
                      {m.body}
                    </p>
                    {m.attachmentId && (
                      <a
                        href={`/api/files/${m.attachmentId}`}
                        download={m.attachmentName || "attachment"}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold underline opacity-95"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download {m.attachmentName || "Attachment"}
                      </a>
                    )}
                    <p
                      className={`text-[10px] font-semibold mt-1.5 ${
                        isLabMsg || mine ? "opacity-70" : "text-slate-400"
                      }`}
                    >
                      {new Date(m.createdAt || 0).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={sendMsg} className="p-3.5 border-t border-blue-100 bg-white">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-2 px-1">
              {isLab
                ? "Message Referring Dentist"
                : "Message Implant2Guide"}
            </p>
            <div className="flex gap-2">
              <input
                ref={threadAttachRef}
                type="file"
                accept={CASE_FILE_ACCEPT}
                className="hidden"
                onChange={(e) => handleThreadAttachment(e.target.files)}
              />
              <button
                type="button"
                disabled={sending || uploadingFile}
                onClick={() => threadAttachRef.current?.click()}
                aria-label="Attach file to thread"
                title="Attach file to thread"
                className="border-2 border-blue-100 hover:border-[#0677B6] text-[#072852] px-3 rounded-xl grid place-items-center shrink-0"
              >
                <Paperclip className="w-4 h-4 text-[#0677B6]" />
              </button>
              <input
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder={
                  isLab
                    ? "Write a planning note or update…"
                    : "Ask a question or confirm plan details…"
                }
                className="flex-1 border-2 border-blue-100 rounded-xl px-3.5 py-3 font-semibold text-sm text-[#072852] min-w-0"
              />
              <button
                disabled={sending || !msgText.trim()}
                aria-label="Send message"
                className="bg-[#0677B6] hover:bg-[#072852] disabled:opacity-50 text-white font-extrabold px-4 rounded-xl flex items-center gap-1.5 shrink-0 transition"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </PortalShell>
  );
}

export default function CaseDetail() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen grid place-items-center bg-[#F4F8FD] font-extrabold text-[#072852]">
          Loading case…
        </div>
      }
    >
      <CaseDetailContent />
    </Suspense>
  );
}
