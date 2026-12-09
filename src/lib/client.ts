import type { cases, messages, CaseFileItem } from "@/db/schema";
import type { PortalUser } from "@/lib/portal-auth";
import { MAX_CASE_FILE_BYTES } from "@/lib/store";

export type User = PortalUser;
type WireDates<T> = { [K in keyof T]: NonNullable<T[K]> extends Date ? string | Extract<T[K], null> : T[K] };
export type CaseRecord = WireDates<typeof cases.$inferSelect>;
export type CaseMessage = WireDates<typeof messages.$inferSelect>;
export type ListedCase = CaseRecord & { messageCount: number; lastMessage: CaseMessage | null };

export async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || (response.status === 413 ? "The file is too large to upload." : "Unable to complete this request. Please try again."));
  return data as T;
}

let pendingUser: Promise<User | null> | null = null;
export function getUser(): Promise<User | null> {
  if (!pendingUser) {
    try {
      for (const key of ["i2g_portal_user", "ips_portal_user", "i2g_user"]) window.localStorage.removeItem(key);
    } catch { /* Old browser storage is not used for authentication. */ }
    pendingUser = apiJson<{ user: User | null }>("/api/auth/session")
      .then(({ user }) => user).catch(() => null).finally(() => { pendingUser = null; });
  }
  return pendingUser;
}

export async function clearUser() {
  await apiJson("/api/auth/session", { method: "DELETE" });
  pendingUser = null;
}

export async function uploadCaseFile(file: File, slot: string, caseId?: string): Promise<CaseFileItem> {
  if (!file.size) throw new Error("The selected file is empty.");
  if (file.size > MAX_CASE_FILE_BYTES) throw new Error("Each file must be 250 MB or smaller.");
  const headers: Record<string, string> = {
    "Content-Type": "application/octet-stream", "X-Upload-Name": encodeURIComponent(file.name), "X-Upload-Slot": slot,
  };
  if (caseId) headers["X-Case-ID"] = caseId;
  const result = await apiJson<{ file: CaseFileItem }>("/api/files", { method: "POST", headers, body: file });
  return result.file;
}

export const STATUS_COLORS: Record<string, string> = {
  Submitted: "bg-sky-50 text-[#0677B6] border-sky-200",
  "Received & Checking Files": "bg-blue-50 text-blue-700 border-blue-200",
  "In CBCT Review": "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Planning in Progress": "bg-[#EBF5FF] text-[#072852] border-blue-300",
  "Ready for Your Approval": "bg-blue-600 text-white border-blue-600",
  "Guide Design Approved": "bg-[#072852] text-white border-[#072852]",
  "Delivered in Portal": "bg-[#0677B6] text-white border-[#0677B6]",
};

export function triggerFileDownload(file: CaseFileItem) {
  if (file.id) {
    const a = document.createElement("a");
    a.href = `/api/files/${file.id}`;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

export function downloadCaseSummary(c: CaseRecord) {
  const files = (c.files || [])
    .map((f, i) => `${i + 1}. [${f.slot}] ${f.name} (${f.size})`)
    .join("\n");
  const deliverables = (c.deliverables || [])
    .map((f, i) => `${i + 1}. [${f.slot}] ${f.name} (${f.size})`)
    .join("\n");

  const content = `IMPLANT2GUIDE — CASE SUMMARY (BY A DENTIST, FOR DENTISTS)
CBCT • PLANNING • SURGICAL GUIDES • IMPLANTS
Dr. Anitha Chesetti, BDS | MDS (Oral Medicine & Radiology)
${"=".repeat(64)}
Case ID:      ${c.caseCode}
Submitted:    ${c.createdAt ? new Date(c.createdAt).toLocaleString("en-IN") : "-"}
Status:       ${c.status}

DENTIST DETAILS
  Dentist:    ${c.dentistName}
  Practice:   ${c.clinic || "-"}

PATIENT REFERENCE
  Ref Code:   ${c.patientRef}
  Age/Gender: ${c.patientAge || "-"} / ${c.patientGender || "-"}

CASE PRESCRIPTION
  Case Type:  ${c.caseType}
  Arch:       ${c.arch}
  Sites:      ${c.implantSites || "To be evaluated on CBCT"}
  System:     ${c.implantSystem || "-"}
  Timeline:   ${c.urgency || "-"}

CLINICAL HISTORY & NOTES
${c.clinicalNotes || "-"}

PROSTHETIC PLAN
${c.prostheticPlan || "-"}

ANATOMICAL / BONE OBSERVATIONS
${c.boneNotes || "-"}

IMPLANT2GUIDE PLANNING SUMMARY (DR. ANITHA CHESETTI)
${c.planningSummary || "Pending dentist review."}

RADIOLOGICAL & PLANNING NOTES
${c.labNotes || "Pending dentist review."}

UPLOADED CASE FILES (${(c.files || []).length})
${files || "None attached"}

IMPLANT2GUIDE DELIVERABLES (${(c.deliverables || []).length})
${deliverables || "Pending"}

${"-".repeat(64)}
Implant2Guide — Precision Begins Before Placement.
All case files and communication stay inside the Implant2Guide portal.
`;
  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${c.caseCode}_Implant2Guide_Summary.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
