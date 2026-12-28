import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type {
  AppSettings,
  BusinessProfile,
  ClientProfile,
  Invoice,
} from "../types/models";
import { defaultSettings } from "./defaults";

const DB_NAME = "invoicezero";
const DB_VERSION = 1;
const DRAFT_KEY = "invoicezero.draft";
const SETTINGS_FALLBACK_KEY = "invoicezero.settings";

interface InvoiceZeroDb extends DBSchema {
  invoices: {
    key: string;
    value: Invoice;
    indexes: { "by-updated": string; "by-status": string };
  };
  businessProfiles: {
    key: string;
    value: BusinessProfile;
  };
  clientProfiles: {
    key: string;
    value: ClientProfile;
  };
  settings: {
    key: string;
    value: AppSettings;
  };
}

let dbPromise: Promise<IDBPDatabase<InvoiceZeroDb>> | null = null;
let dbInstance: IDBPDatabase<InvoiceZeroDb> | null = null;
let memoryFallback = false;
const memory = {
  invoices: new Map<string, Invoice>(),
  businessProfiles: new Map<string, BusinessProfile>(),
  clientProfiles: new Map<string, ClientProfile>(),
  settings: defaultSettings(),
};

function getDb(): Promise<IDBPDatabase<InvoiceZeroDb>> {
  if (!dbPromise) {
    dbPromise = openDB<InvoiceZeroDb>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const invoices = db.createObjectStore("invoices", { keyPath: "id" });
        invoices.createIndex("by-updated", "updatedAt");
        invoices.createIndex("by-status", "status");
        db.createObjectStore("businessProfiles", { keyPath: "id" });
        db.createObjectStore("clientProfiles", { keyPath: "id" });
        db.createObjectStore("settings");
      },
    }).then((db) => {
      dbInstance = db;
      return db;
    }).catch((error) => {
      memoryFallback = true;
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

export function isMemoryFallback(): boolean {
  return memoryFallback;
}

export async function loadInvoices(): Promise<Invoice[]> {
  try {
    const db = await getDb();
    const invoices = await db.getAll("invoices");
    return invoices.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    memoryFallback = true;
    return [...memory.invoices.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
}

export async function saveInvoice(invoice: Invoice): Promise<void> {
  try {
    const db = await getDb();
    await db.put("invoices", invoice);
  } catch {
    memoryFallback = true;
    memory.invoices.set(invoice.id, invoice);
  }
}

export async function deleteInvoiceRecord(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete("invoices", id);
  } catch {
    memoryFallback = true;
    memory.invoices.delete(id);
  }
}

export async function loadBusinessProfiles(): Promise<BusinessProfile[]> {
  try {
    const db = await getDb();
    return db.getAll("businessProfiles");
  } catch {
    memoryFallback = true;
    return [...memory.businessProfiles.values()];
  }
}

export async function saveBusinessProfile(profile: BusinessProfile): Promise<void> {
  try {
    const db = await getDb();
    await db.put("businessProfiles", profile);
  } catch {
    memoryFallback = true;
    memory.businessProfiles.set(profile.id, profile);
  }
}

export async function deleteBusinessProfile(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete("businessProfiles", id);
  } catch {
    memoryFallback = true;
    memory.businessProfiles.delete(id);
  }
}

export async function loadClientProfiles(): Promise<ClientProfile[]> {
  try {
    const db = await getDb();
    return db.getAll("clientProfiles");
  } catch {
    memoryFallback = true;
    return [...memory.clientProfiles.values()];
  }
}

export async function saveClientProfile(profile: ClientProfile): Promise<void> {
  try {
    const db = await getDb();
    await db.put("clientProfiles", profile);
  } catch {
    memoryFallback = true;
    memory.clientProfiles.set(profile.id, profile);
  }
}

export async function deleteClientProfile(id: string): Promise<void> {
  try {
    const db = await getDb();
    await db.delete("clientProfiles", id);
  } catch {
    memoryFallback = true;
    memory.clientProfiles.delete(id);
  }
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const db = await getDb();
    const stored = await db.get("settings", "app");
    return stored ? { ...defaultSettings(), ...stored } : defaultSettings();
  } catch {
    memoryFallback = true;
    const raw = safeLocalStorageGet(SETTINGS_FALLBACK_KEY);
    if (!raw) {
      return { ...defaultSettings(), ...memory.settings };
    }
    try {
      return { ...defaultSettings(), ...(JSON.parse(raw) as AppSettings) };
    } catch {
      return defaultSettings();
    }
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    const db = await getDb();
    await db.put("settings", settings, "app");
  } catch {
    memoryFallback = true;
    memory.settings = settings;
    safeLocalStorageSet(SETTINGS_FALLBACK_KEY, JSON.stringify(settings));
  }
}

export async function replaceWorkspace(data: {
  invoices: Invoice[];
  businessProfiles: BusinessProfile[];
  clientProfiles: ClientProfile[];
  settings: AppSettings;
}): Promise<void> {
  try {
    const db = await getDb();
    const tx = db.transaction(
      ["invoices", "businessProfiles", "clientProfiles", "settings"],
      "readwrite",
    );
    await tx.objectStore("invoices").clear();
    await tx.objectStore("businessProfiles").clear();
    await tx.objectStore("clientProfiles").clear();
    for (const invoice of data.invoices) {
      await tx.objectStore("invoices").put(invoice);
    }
    for (const profile of data.businessProfiles) {
      await tx.objectStore("businessProfiles").put(profile);
    }
    for (const profile of data.clientProfiles) {
      await tx.objectStore("clientProfiles").put(profile);
    }
    await tx.objectStore("settings").put(data.settings, "app");
    await tx.done;
  } catch {
    memoryFallback = true;
    memory.invoices = new Map(data.invoices.map((item) => [item.id, item]));
    memory.businessProfiles = new Map(data.businessProfiles.map((item) => [item.id, item]));
    memory.clientProfiles = new Map(data.clientProfiles.map((item) => [item.id, item]));
    memory.settings = data.settings;
  }
}

export function saveDraft(invoice: Invoice): void {
  safeLocalStorageSet(DRAFT_KEY, JSON.stringify(invoice));
}

export function loadDraft(): Invoice | null {
  const raw = safeLocalStorageGet(DRAFT_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as Invoice;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage access errors.
  }
}

function safeLocalStorageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalStorageSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore quota or access errors.
  }
}

export async function resetStorageForTests(): Promise<void> {
  memoryFallback = false;
  memory.invoices.clear();
  memory.businessProfiles.clear();
  memory.clientProfiles.clear();
  memory.settings = defaultSettings();
  try {
    const db = dbInstance ?? (dbPromise ? await dbPromise : null);
    if (db) {
      const tx = db.transaction(
        ["invoices", "businessProfiles", "clientProfiles", "settings"],
        "readwrite",
      );
      await Promise.all([
        tx.objectStore("invoices").clear(),
        tx.objectStore("businessProfiles").clear(),
        tx.objectStore("clientProfiles").clear(),
        tx.objectStore("settings").clear(),
      ]);
      await tx.done;
      return;
    }
  } catch {
    // Fall through to delete.
  }
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
  dbPromise = null;
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => resolve();
  });
}
