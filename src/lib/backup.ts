import type {
  AppSettings,
  BusinessProfile,
  ClientProfile,
  Invoice,
  WorkspaceBackup,
} from "../types/models";
import {
  DATE_FORMATS,
  FONT_IDS,
  INVOICE_STATUSES,
  PAPER_SIZES,
  TEMPLATE_IDS,
} from "../types/models";
import { defaultSettings } from "./defaults";

export type ImportMode = "replace" | "merge";

export function createBackup(data: {
  invoices: Invoice[];
  businessProfiles: BusinessProfile[];
  clientProfiles: ClientProfile[];
  settings: AppSettings;
}): WorkspaceBackup {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    invoices: data.invoices,
    businessProfiles: data.businessProfiles,
    clientProfiles: data.clientProfiles,
    settings: data.settings,
  };
}

export function serializeBackup(backup: WorkspaceBackup): string {
  return JSON.stringify(backup, null, 2);
}

export function parseBackup(raw: string): WorkspaceBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("The file is not valid JSON.");
  }
  return validateBackup(parsed);
}

export function validateBackup(value: unknown): WorkspaceBackup {
  if (!isRecord(value)) {
    throw new Error("Backup file is missing a workspace object.");
  }
  if (value.schemaVersion !== 1) {
    throw new Error("Unsupported backup schema version.");
  }
  if (!Array.isArray(value.invoices) || !Array.isArray(value.businessProfiles) || !Array.isArray(value.clientProfiles)) {
    throw new Error("Backup file is missing invoices or profiles.");
  }
  const invoices = value.invoices.map((item, index) => validateInvoice(item, index));
  const businessProfiles = value.businessProfiles.map((item, index) =>
    validateBusinessProfile(item, index),
  );
  const clientProfiles = value.clientProfiles.map((item, index) =>
    validateClientProfile(item, index),
  );
  const settings = validateSettings(value.settings);
  return {
    schemaVersion: 1,
    exportedAt: typeof value.exportedAt === "string" ? value.exportedAt : new Date().toISOString(),
    invoices,
    businessProfiles,
    clientProfiles,
    settings,
  };
}

export function mergeWorkspace(
  current: {
    invoices: Invoice[];
    businessProfiles: BusinessProfile[];
    clientProfiles: ClientProfile[];
    settings: AppSettings;
  },
  incoming: WorkspaceBackup,
): {
  invoices: Invoice[];
  businessProfiles: BusinessProfile[];
  clientProfiles: ClientProfile[];
  settings: AppSettings;
} {
  return {
    invoices: mergeById(current.invoices, incoming.invoices),
    businessProfiles: mergeById(current.businessProfiles, incoming.businessProfiles),
    clientProfiles: mergeById(current.clientProfiles, incoming.clientProfiles),
    settings: { ...current.settings, ...incoming.settings },
  };
}

function mergeById<T extends { id: string; updatedAt: string }>(current: T[], incoming: T[]): T[] {
  const map = new Map(current.map((item) => [item.id, item]));
  for (const item of incoming) {
    const existing = map.get(item.id);
    if (!existing || item.updatedAt >= existing.updatedAt) {
      map.set(item.id, item);
    }
  }
  return [...map.values()];
}

function validateInvoice(value: unknown, index: number): Invoice {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.number !== "string") {
    throw new Error(`Invoice ${index + 1} is invalid.`);
  }
  if (!INVOICE_STATUSES.includes(value.status as Invoice["status"])) {
    throw new Error(`Invoice ${index + 1} has an invalid status.`);
  }
  if (!Array.isArray(value.lineItems)) {
    throw new Error(`Invoice ${index + 1} is missing line items.`);
  }
  return value as unknown as Invoice;
}

function validateBusinessProfile(value: unknown, index: number): BusinessProfile {
  if (!isRecord(value) || typeof value.id !== "string" || !isRecord(value.business)) {
    throw new Error(`Business profile ${index + 1} is invalid.`);
  }
  return value as unknown as BusinessProfile;
}

function validateClientProfile(value: unknown, index: number): ClientProfile {
  if (!isRecord(value) || typeof value.id !== "string" || !isRecord(value.client)) {
    throw new Error(`Client profile ${index + 1} is invalid.`);
  }
  return value as unknown as ClientProfile;
}

function validateSettings(value: unknown): AppSettings {
  if (!isRecord(value)) {
    return defaultSettings();
  }
  const settings = { ...defaultSettings(), ...(value as Partial<AppSettings>) };
  if (!DATE_FORMATS.includes(settings.dateFormat)) {
    settings.dateFormat = defaultSettings().dateFormat;
  }
  if (!TEMPLATE_IDS.includes(settings.defaultTemplateId)) {
    settings.defaultTemplateId = defaultSettings().defaultTemplateId;
  }
  if (!FONT_IDS.includes(settings.defaultFontId)) {
    settings.defaultFontId = defaultSettings().defaultFontId;
  }
  if (!PAPER_SIZES.includes(settings.defaultPaperSize)) {
    settings.defaultPaperSize = defaultSettings().defaultPaperSize;
  }
  return settings;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
