"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PortalShell from "@/components/PortalShell";
import { apiJson, getUser, uploadCaseFile, type CaseRecord, type User } from "@/lib/client";
import { CASE_FILE_ACCEPT, MAX_CASE_FILES } from "@/lib/store";
import type { CaseFileItem } from "@/db/schema";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  UploadCloud,
  FileUp,
  X,
  ShieldCheck,
  ClipboardList,
  FolderUp,
  Send,
  Loader2,
  AlertCircle,
} from "lucide-react";

const CASE_TYPES = [
  { label: "Single Implant", desc: "Single tooth implant positioning & guide" },
  { label: "Multiple Implants", desc: "Multi-unit crown or bridge restoration" },
  { label: "Full-Arch — All-on-4", desc: "Full-arch rehabilitation on 4 implants" },
  { label: "Full-Arch — All-on-6", desc: "Full-arch rehabilitation on 6 implants" },
  { label: "Pterygoid Implant", desc: "Posterior maxillary pterygoid anchorage" },
  { label: "Zygomatic Implant", desc: "Complex atrophic maxillary planning" },
  { label: "CBCT Evaluation Only", desc: "Radiological & anatomical report" },
];

const SYSTEMS = [
  "Nobel Biocare",
  "Straumann",
  "Dentsply Sirona (Astra Tech)",
  "BioHorizons",
  "Osstem",
  "Hiossen",
  "Megagen",
  "Recommend based on CBCT anatomy",
  "Other (specify in clinical notes)",
];

const FILE_SLOTS = [
  {
    key: "CBCT (DICOM)",
    label: "CBCT Scan (DICOM / ZIP)",
    hint: "Upload .dcm slice files or a compressed .zip DICOM folder",
    required: true,
    badge: "REQUIRED",
  },
  {
    key: "Intraoral Scan",
    label: "Intraoral / Model Scan (STL / PLY)",
    hint: "Upload .stl or .ply arch scans (include opposing/bite if available)",
    required: false,
    badge: "RECOMMENDED",
  },
  {
    key: "Clinical Photos",
    label: "Clinical Photographs",
    hint: "Occlusal, buccal/retracted, or smile photos (.jpg, .png)",
    required: false,
    badge: "OPTIONAL",
  },
  {
    key: "Prescription / Notes",
    label: "Additional Prescription / Lab Sheet",
    hint: "PDF or image attachment if you have a written sheet",
    required: false,
    badge: "OPTIONAL",
  },
];

const inputCls =
  "w-full border-2 border-blue-100 rounded-xl px-4 py-3.5 font-semibold bg-white text-[#072852] placeholder:text-slate-400";
const labelCls =
  "block text-[12px] font-extrabold uppercase tracking-wide text-slate-600 mb-1.5";

export default function NewCase() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [step, setStep] = useState(1);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [form, setForm] = useState({
    patientRef: "",
    patientAge: "",
    patientGender: "",
    caseType: "Single Implant",
    arch: "Upper",
    implantSites: "",
    implantSystem: "Nobel Biocare",
    urgency: "Standard (3–5 Working Days)",
    clinicalNotes: "",
    prostheticPlan: "",
    boneNotes: "",
  });
  const [files, setFiles] = useState<CaseFileItem[]>([]);
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    void getUser().then((user) => {
      if (!user) router.replace("/portal/login?intent=upload");
      else if (user.role !== "dentist") router.replace("/portal/dashboard");
      else setUser(user);
    });
  }, [router]);

  async function handleSlotUpload(slot: string, list: FileList | null) {
    if (!list?.length || !user || uploadingSlot || removing) return;
    if (files.length + list.length > MAX_CASE_FILES) {
      setError(`Attach up to ${MAX_CASE_FILES} files. You can put DICOM slices in one ZIP.`);
      if (fileRefs.current[slot]) fileRefs.current[slot]!.value = "";
      return;
    }
    setUploadingSlot(slot);
    setError("");
    try {
      for (const file of Array.from(list)) {
        const uploaded = await uploadCaseFile(file, slot);
        setFiles((current) => [...current, uploaded]);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "File upload failed.");
    } finally {
      setUploadingSlot(null);
      if (fileRefs.current[slot]) fileRefs.current[slot]!.value = "";
    }
  }

  async function removeFile(id: number) {
    setRemoving(id);
    setError("");
    try {
      await apiJson(`/api/files/${id}`, { method: "DELETE" });
      setFiles((current) => current.filter((file) => file.id !== id));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to remove the file.");
    } finally { setRemoving(null); }
  }

  const hasCBCT = files.some((f) => f.slot === "CBCT (DICOM)");
  const hasScan = files.some((f) => f.slot === "Intraoral Scan");

  function nextStep() {
    if (step === 1) {
      if (!form.patientRef.trim()) {
        setError(
          "Please enter a patient reference code or chart ID (for example: PT-104 or Clinic Chart #)."
        );
        return;
      }
    }
    if (uploadingSlot || removing || sending) return;
    if (step === 3 && !hasCBCT) {
      setError("Upload a CBCT scan or a ZIP of the DICOM series before continuing.");
      return;
    }
    setError("");
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    if (!agree) {
      setError("Please confirm the clinical submission declaration to submit your case.");
      return;
    }
    if (!user || uploadingSlot || removing || sending) return;
    setSending(true);
    setError("");
    try {
      const data = await apiJson<{ case: CaseRecord }>("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, agreed: agree, fileIds: files.map((file) => file.id) }),
      });
      router.push(`/portal/cases/${data.case.id}?new=1`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Submission failed");
      setSending(false);
    }
  }

  if (!user) return null;

  const stepsMeta = [
    { n: 1, label: "Case Prescription", icon: ClipboardList },
    { n: 2, label: "Clinical Notes", icon: ClipboardList },
    { n: 3, label: "Upload Scans", icon: FolderUp },
    { n: 4, label: "Review & Submit", icon: Send },
  ];

  return (
    <PortalShell
      title="Upload a New Implant Case"
      subtitle="Upload your patient prescription, CBCT volume, and intraoral scans directly to Implant2Guide."
    >
      {/* Stepper */}
      <div className="bg-white rounded-2xl border border-blue-100 p-4 mb-5 shadow-2xs">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          {stepsMeta.map((s, i) => (
            <div key={s.n} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                disabled={!!uploadingSlot || !!removing || sending}
                onClick={() => {
                  if (s.n < step) {
                    setStep(s.n);
                    setError("");
                  }
                }}
                className="flex flex-col items-center gap-1.5 shrink-0"
              >
                <span
                  className={`w-10 h-10 rounded-full grid place-items-center font-extrabold border-2 transition ${
                    step > s.n
                      ? "bg-[#0677B6] border-[#0677B6] text-white"
                      : step === s.n
                      ? "bg-[#072852] border-[#072852] text-white"
                      : "bg-white border-blue-200 text-slate-400"
                  }`}
                >
                  {step > s.n ? <Check className="w-5 h-5" /> : s.n}
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-extrabold text-center leading-tight ${
                    step === s.n ? "text-[#072852]" : "text-slate-400"
                  }`}
                >
                  {s.label}
                </span>
              </button>
              {i < 3 && (
                <span
                  className={`flex-1 h-1 mx-2 rounded-full mb-5 ${
                    step > s.n ? "bg-[#0677B6]" : "bg-blue-100"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-200 text-red-800 rounded-2xl px-5 py-4 font-semibold flex gap-2.5 mb-5 animate-fadeUp">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-[24px] border border-blue-100 p-5 sm:p-8 shadow-xs">
        {step === 1 && (
          <div className="animate-fadeUp">
            <h3 className="text-xl font-extrabold text-[#072852]">
              Step 1 — Patient Reference &amp; Implant Prescription
            </h3>
            <p className="text-slate-600 mt-1 text-sm">
              Use a practice reference code rather than the patient’s name, and select the treatment type and implant sites.
            </p>

            <div className="grid sm:grid-cols-[1.4fr_1fr_1fr] gap-4 mt-6">
              <div>
                <label className={labelCls}>Patient Reference / Chart ID *</label>
                <input
                  value={form.patientRef}
                  onChange={(e) => setForm({ ...form, patientRef: e.target.value })}
                  placeholder="e.g. PT-204-M or Chart ID"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Patient Age</label>
                <input
                  value={form.patientAge}
                  onChange={(e) => setForm({ ...form, patientAge: e.target.value })}
                  placeholder="e.g. 48"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Gender</label>
                <select
                  value={form.patientGender}
                  onChange={(e) =>
                    setForm({ ...form, patientGender: e.target.value })
                  }
                  className={inputCls}
                >
                  <option value="">Select…</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <label className={`${labelCls} mt-7`}>Select Case Category *</label>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CASE_TYPES.map((ct) => (
                <button
                  key={ct.label}
                  type="button"
                  onClick={() => setForm({ ...form, caseType: ct.label })}
                  className={`text-left border-2 rounded-2xl p-4 transition ${
                    form.caseType === ct.label
                      ? "border-[#0677B6] bg-[#EBF5FF] shadow-2xs"
                      : "border-blue-100 hover:border-[#0677B6] bg-white"
                  }`}
                >
                  <p className="font-extrabold text-[#072852] flex items-center justify-between">
                    {ct.label}
                    {form.caseType === ct.label && (
                      <Check className="w-5 h-5 text-[#0677B6]" />
                    )}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{ct.desc}</p>
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              <div>
                <label className={labelCls}>Arch / Region</label>
                <select
                  value={form.arch}
                  onChange={(e) => setForm({ ...form, arch: e.target.value })}
                  className={inputCls}
                >
                  <option>Upper</option>
                  <option>Lower</option>
                  <option>Upper Right</option>
                  <option>Upper Left</option>
                  <option>Lower Right</option>
                  <option>Lower Left</option>
                  <option>Both Arches</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Target Implant Sites (FDI Notation)</label>
                <input
                  value={form.implantSites}
                  onChange={(e) =>
                    setForm({ ...form, implantSites: e.target.value })
                  }
                  placeholder="e.g. 36, 37 or 16, 13, 11, 21, 23, 26"
                  className={inputCls}
                />
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  Leave blank if you would like Dr. Anitha to propose optimal sites from the CBCT.
                </p>
              </div>

              <div>
                <label className={labelCls}>Preferred Implant System</label>
                <select
                  value={form.implantSystem}
                  onChange={(e) =>
                    setForm({ ...form, implantSystem: e.target.value })
                  }
                  className={inputCls}
                >
                  {SYSTEMS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Requested Turnaround</label>
                <select
                  value={form.urgency}
                  onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                  className={inputCls}
                >
                  <option>Standard (3–5 Working Days)</option>
                  <option>Priority (2–3 Working Days)</option>
                  <option>Scheduled Surgery — Specify Date in Notes</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fadeUp">
            <h3 className="text-xl font-extrabold text-[#072852]">
              Step 2 — Clinical &amp; Prosthetic Details
            </h3>
            <p className="text-slate-600 mt-1 text-sm">
              Share relevant clinical background so the implant plan aligns with your surgical and restorative goals.
            </p>

            <div className="space-y-5 mt-6">
              <div>
                <label className={labelCls}>
                  Clinical History &amp; Surgical Notes
                </label>
                <textarea
                  rows={3}
                  value={form.clinicalNotes}
                  onChange={(e) =>
                    setForm({ ...form, clinicalNotes: e.target.value })
                  }
                  placeholder="Extraction timing, healing status, relevant medical history, immediate vs delayed placement preference, or scheduled surgery date…"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Intended Prosthetic Plan</label>
                <textarea
                  rows={2}
                  value={form.prostheticPlan}
                  onChange={(e) =>
                    setForm({ ...form, prostheticPlan: e.target.value })
                  }
                  placeholder="e.g. Screw-retained zirconia crown, 3-unit bridge, or All-on-6 fixed hybrid prosthesis…"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Specific Anatomical / Bone Questions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.boneNotes}
                  onChange={(e) => setForm({ ...form, boneNotes: e.target.value })}
                  placeholder="e.g. Please evaluate ridge width at 24, sinus floor proximity, or graft avoidance options…"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="bg-[#EBF5FF] border border-blue-200 rounded-2xl p-4 mt-6 flex gap-3 text-sm text-[#072852]">
              <ShieldCheck className="w-5 h-5 text-[#0677B6] shrink-0 mt-0.5" />
              <p>
                <strong>Confidentiality:</strong> All clinical notes and uploaded scans are accessible strictly to your dentist account and Implant2Guide.
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fadeUp">
            <h3 className="text-xl font-extrabold text-[#072852]">
              Step 3 — Upload Diagnostic Scans &amp; Photographs
            </h3>
            <p className="text-slate-600 mt-1 text-sm">
              Choose your files below. For larger CBCT studies, upload a ZIP of the DICOM series. The limit is 250 MB per file.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              {FILE_SLOTS.map((slot) => {
                const slotFiles = files.filter((f) => f.slot === slot.key);
                const done = slotFiles.length > 0;
                const isUploading = uploadingSlot === slot.key;

                return (
                  <div
                    key={slot.key}
                    className={`border-2 rounded-[20px] p-5 transition ${
                      done
                        ? "border-[#0677B6] bg-[#F4F8FD]"
                        : "border-dashed border-blue-200 bg-white hover:border-[#0677B6]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-extrabold text-[#072852]">{slot.label}</p>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              slot.required
                                ? "bg-[#072852] text-white"
                                : "bg-[#EBF5FF] text-[#0677B6]"
                            }`}
                          >
                            {slot.badge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{slot.hint}</p>
                      </div>
                      {done && (
                        <span className="w-7 h-7 rounded-full bg-[#0677B6] text-white grid place-items-center shrink-0">
                          <Check className="w-4 h-4" />
                        </span>
                      )}
                    </div>

                    <input
                      ref={(el) => {
                        fileRefs.current[slot.key] = el;
                      }}
                      type="file"
                      accept={CASE_FILE_ACCEPT}
                      multiple
                      className="hidden"
                      onChange={(e) => handleSlotUpload(slot.key, e.target.files)}
                    />

                    <button
                      type="button"
                      disabled={!!uploadingSlot || !!removing}
                      onClick={() => fileRefs.current[slot.key]?.click()}
                      className="mt-4 w-full bg-[#0677B6] hover:bg-[#072852] disabled:opacity-60 text-white font-extrabold py-3 rounded-xl flex justify-center items-center gap-2 text-sm transition"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Uploading file…
                        </>
                      ) : (
                        <>
                          <FileUp className="w-4 h-4" />{" "}
                          {done ? "Add Additional Files" : "Select Files to Upload"}
                        </>
                      )}
                    </button>

                    {slotFiles.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {slotFiles.map((f) => (
                          <li
                            key={f.id}
                            className="flex items-center justify-between gap-2 bg-white border border-blue-100 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#072852]"
                          >
                            <span className="truncate">
                              {f.name}{" "}
                              <span className="text-slate-400 font-bold">
                                · {f.size}
                              </span>
                            </span>
                            <button
                              type="button"
                              disabled={!!uploadingSlot || !!removing}
                              onClick={() => removeFile(f.id)}
                              className="text-red-500 hover:text-red-700 shrink-0 disabled:opacity-50"
                              aria-label={`Remove ${f.name}`}
                              title="Remove file"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 grid sm:grid-cols-2 gap-3 text-sm">
              <p
                className={`rounded-xl px-4 py-3 font-bold flex items-center gap-2 ${
                  hasCBCT
                    ? "bg-[#EBF5FF] text-[#072852] border border-blue-200"
                    : "bg-slate-50 border border-slate-200 text-slate-600"
                }`}
              >
                {hasCBCT ? (
                  <Check className="w-4 h-4 text-[#0677B6]" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#0677B6]" />
                )}
                CBCT (DICOM) {hasCBCT ? "uploaded & ready" : "— required to submit"}
              </p>
              <p
                className={`rounded-xl px-4 py-3 font-bold flex items-center gap-2 ${
                  hasScan
                    ? "bg-[#EBF5FF] text-[#072852] border border-blue-200"
                    : "bg-slate-50 border border-slate-200 text-slate-600"
                }`}
              >
                {hasScan ? (
                  <Check className="w-4 h-4 text-[#0677B6]" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-[#0677B6]" />
                )}
                Intraoral Scan {hasScan ? "uploaded & ready" : "— required for surgical guide design"}
              </p>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-fadeUp">
            <h3 className="text-xl font-extrabold text-[#072852]">
              Step 4 — Confirm Prescription &amp; Submit Case
            </h3>
            <p className="text-slate-600 mt-1 text-sm">
              Verify your case details below before submitting to Implant2Guide.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              <div className="bg-[#F4F8FD] rounded-2xl p-5 border border-blue-100">
                <p className="font-extrabold text-xs uppercase tracking-wide text-[#0677B6]">
                  Patient &amp; Prescription
                </p>
                <dl className="mt-3 space-y-2 text-[15px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 font-semibold">Patient Ref</dt>
                    <dd className="font-extrabold text-[#072852]">{form.patientRef}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 font-semibold">Age / Gender</dt>
                    <dd className="font-bold text-[#072852]">
                      {form.patientAge || "-"} / {form.patientGender || "-"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 font-semibold">Case Category</dt>
                    <dd className="font-bold text-right text-[#072852]">{form.caseType}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 font-semibold">Arch / Sites</dt>
                    <dd className="font-bold text-right text-[#072852]">
                      {form.arch} {form.implantSites ? `· ${form.implantSites}` : ""}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 font-semibold">Implant System</dt>
                    <dd className="font-bold text-right text-[#072852]">
                      {form.implantSystem}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 font-semibold">Turnaround</dt>
                    <dd className="font-bold text-right text-[#072852]">{form.urgency}</dd>
                  </div>
                </dl>
              </div>

              <div className="bg-[#F4F8FD] rounded-2xl p-5 border border-blue-100">
                <p className="font-extrabold text-xs uppercase tracking-wide text-[#0677B6]">
                  Clinical Notes
                </p>
                <p className="text-sm text-slate-700 leading-relaxed mt-2.5 whitespace-pre-wrap">
                  {form.clinicalNotes || "—"}
                </p>
                <p className="font-extrabold text-xs uppercase tracking-wide text-[#0677B6] mt-4">
                  Prosthetic Plan
                </p>
                <p className="text-sm text-slate-700 leading-relaxed mt-1.5 whitespace-pre-wrap">
                  {form.prostheticPlan || "—"}
                </p>
                {form.boneNotes && (
                  <>
                    <p className="font-extrabold text-xs uppercase tracking-wide text-[#0677B6] mt-4">
                      Anatomical Notes
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed mt-1.5">
                      {form.boneNotes}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="border-2 border-blue-100 bg-[#F4F8FD] rounded-2xl p-5 mt-4">
              <p className="font-extrabold text-[#072852] flex items-center gap-2">
                <UploadCloud className="w-5 h-5 text-[#0677B6]" />
                Uploaded Diagnostic Files ({files.length})
              </p>
              <ul className="mt-3 space-y-1.5 text-sm font-semibold">
                {files.map((f) => (
                  <li
                    key={f.id}
                    className="flex justify-between gap-3 bg-white rounded-lg px-3.5 py-2.5 border border-blue-100 text-[#072852]"
                  >
                    <span className="truncate">
                      [{f.slot}] {f.name}
                    </span>
                    <span className="text-slate-500 shrink-0">{f.size}</span>
                  </li>
                ))}
              </ul>
            </div>

            <label className="flex gap-3 items-start bg-white border-2 border-blue-100 rounded-2xl p-4 mt-4 cursor-pointer hover:border-[#0677B6] transition">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#0677B6]"
              />
              <span className="text-[15px] text-slate-700 leading-relaxed">
                I authorize <strong className="text-[#072852]">Implant2Guide</strong> to evaluate these diagnostic files for digital implant planning, and I acknowledge that all case communication, reviews, and approvals take place exclusively inside the Implant2Guide portal.
              </span>
            </label>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="flex flex-col-reverse sm:flex-row gap-3 mt-8 pt-6 border-t border-blue-100">
          {step > 1 ? (
            <button
              type="button"
              disabled={!!uploadingSlot || !!removing || sending}
              onClick={() => {
                setStep(step - 1);
                setError("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex justify-center items-center gap-2 border-2 border-blue-200 text-[#072852] font-extrabold px-6 py-3.5 rounded-xl hover:border-[#0677B6]"
            >
              <ArrowLeft className="w-4 h-4" /> Previous Step
            </button>
          ) : (
            <Link
              href="/portal/dashboard"
              className="inline-flex justify-center items-center gap-2 border-2 border-blue-200 text-[#072852] font-extrabold px-6 py-3.5 rounded-xl"
            >
              Cancel
            </Link>
          )}

          <div className="flex-1" />

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              disabled={!!uploadingSlot || !!removing}
              className="inline-flex justify-center items-center gap-2 bg-[#072852] hover:bg-[#0677B6] text-white font-extrabold px-7 py-3.5 rounded-xl transition"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={sending || !!uploadingSlot || !!removing}
              onClick={submit}
              className="inline-flex justify-center items-center gap-2 bg-[#0677B6] hover:bg-[#072852] disabled:opacity-60 text-white font-extrabold px-8 py-3.5 rounded-xl text-[16px] shadow-md shadow-blue-900/15 transition"
            >
              {sending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Submitting Case…
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" /> Submit Case to Implant2Guide
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
