export const STATUSES = [
  "Submitted",
  "Received & Checking Files",
  "In CBCT Review",
  "Planning in Progress",
  "Ready for Your Approval",
  "Guide Design Approved",
  "Delivered in Portal",
] as const;

export const DIAGNOSTIC_SLOTS = ["CBCT (DICOM)", "Intraoral Scan", "Clinical Photos", "Prescription / Notes", "Additional Scan / Note"] as const;
export const LAB_SLOTS = ["Planning Report (PDF / View)", "Surgical Guide Design (STL)", "Drilling Protocol Sheet", "Implant2Guide Attachment"] as const;
export const CASE_FILE_ACCEPT = ".dcm,.dicom,.zip,.stl,.ply,.pdf,.jpg,.jpeg,.png,.webp";
export const MAX_CASE_FILES = 50;
export const MAX_CASE_FILE_BYTES = 250 * 1024 * 1024;
