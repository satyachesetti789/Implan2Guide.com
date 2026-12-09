import { pgTable, serial, text, integer, timestamp, jsonb, index } from "drizzle-orm/pg-core";

export type CaseFileItem = {
  id: number;
  name: string;
  size: string;
  sizeBytes?: number;
  slot: string;
  type: string;
  mimeType?: string;
  uploadedBy?: string;
  uploadedAt?: string;
};

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("dentist"), // "dentist" | "lab"
  clinic: text("clinic").default(""),
  phone: text("phone").default(""),
  specialty: text("specialty").default("General Dental Practitioner"),
  registrationNo: text("registration_no").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cases = pgTable("cases", {
  id: serial("id").primaryKey(),
  caseCode: text("case_code").notNull().unique(),
  dentistId: integer("dentist_id").notNull(),
  dentistName: text("dentist_name").notNull(),
  clinic: text("clinic").default(""),
  patientRef: text("patient_ref").notNull(),
  patientAge: text("patient_age").default(""),
  patientGender: text("patient_gender").default(""),
  caseType: text("case_type").notNull(),
  arch: text("arch").notNull().default("Upper"),
  implantSites: text("implant_sites").default(""),
  implantSystem: text("implant_system").default(""),
  urgency: text("urgency").default("Standard (3–5 Working Days)"),
  clinicalNotes: text("clinical_notes").default(""),
  prostheticPlan: text("prosthetic_plan").default(""),
  boneNotes: text("bone_notes").default(""),
  files: jsonb("files").$type<CaseFileItem[]>().default([]),
  deliverables: jsonb("deliverables").$type<CaseFileItem[]>().default([]),
  status: text("status").notNull().default("Submitted"),
  labNotes: text("lab_notes").default(""),
  planningSummary: text("planning_summary").default(""),
  turnaround: text("turnaround").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const uploadedFiles = pgTable("uploaded_files", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id"),
  uploaderId: integer("uploader_id"),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").notNull().default("application/octet-stream"),
  sizeBytes: integer("size_bytes").notNull().default(0),
  sizeLabel: text("size_label").notNull().default("0 KB"),
  slot: text("slot").notNull().default("CBCT (DICOM)"),
  uploadedByRole: text("uploaded_by_role").notNull().default("dentist"),
  uploadedByName: text("uploaded_by_name").default(""),
  diskPath: text("disk_path").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  caseId: integer("case_id").notNull(),
  senderId: integer("sender_id").notNull(),
  senderName: text("sender_name").notNull(),
  senderRole: text("sender_role").notNull(),
  body: text("body").notNull(),
  attachmentId: integer("attachment_id"),
  attachmentName: text("attachment_name").default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const portalSessions = pgTable("portal_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [index("portal_sessions_expiry_idx").on(table.expiresAt)]);
