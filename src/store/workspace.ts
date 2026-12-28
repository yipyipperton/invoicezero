import { create } from "zustand";
import type {
  AppSettings,
  BusinessProfile,
  ClientProfile,
  Invoice,
} from "../types/models";
import {
  createBackup,
  mergeWorkspace,
  parseBackup,
  serializeBackup,
  type ImportMode,
} from "../lib/backup";
import {
  createEmptyInvoice,
  createSampleBusinessProfile,
  createSampleClientProfile,
  createSampleInvoice,
  defaultSettings,
} from "../lib/defaults";
import { backupFilename } from "../lib/filenames";
import { nowIso } from "../lib/ids";
import { allocateInvoiceNumber } from "../lib/invoiceNumber";
import {
  clearDraft,
  deleteBusinessProfile,
  deleteClientProfile,
  deleteInvoiceRecord,
  loadBusinessProfiles,
  loadClientProfiles,
  loadDraft,
  loadInvoices,
  loadSettings,
  replaceWorkspace,
  saveBusinessProfile,
  saveClientProfile,
  saveDraft,
  saveInvoice,
  saveSettings,
} from "../lib/storage";

interface WorkspaceState {
  ready: boolean;
  invoices: Invoice[];
  businessProfiles: BusinessProfile[];
  clientProfiles: ClientProfile[];
  settings: AppSettings;
  recoveredDraft: Invoice | null;
  hydrate: () => Promise<void>;
  persistSettings: (patch: Partial<AppSettings>) => Promise<void>;
  upsertInvoice: (invoice: Invoice) => Promise<void>;
  removeInvoice: (id: string) => Promise<void>;
  duplicateInvoice: (id: string) => Promise<Invoice | null>;
  createInvoice: () => Promise<Invoice>;
  upsertBusinessProfile: (profile: BusinessProfile) => Promise<void>;
  removeBusinessProfile: (id: string) => Promise<void>;
  upsertClientProfile: (profile: ClientProfile) => Promise<void>;
  removeClientProfile: (id: string) => Promise<void>;
  exportBackup: () => void;
  importBackup: (raw: string, mode: ImportMode) => Promise<void>;
  persistDraft: (invoice: Invoice) => void;
  discardDraft: () => void;
}

export const useWorkspace = create<WorkspaceState>((set, get) => ({
  ready: false,
  invoices: [],
  businessProfiles: [],
  clientProfiles: [],
  settings: defaultSettings(),
  recoveredDraft: null,

  hydrate: async () => {
    const [invoices, businessProfiles, clientProfiles, settings] = await Promise.all([
      loadInvoices(),
      loadBusinessProfiles(),
      loadClientProfiles(),
      loadSettings(),
    ]);
    let nextInvoices = invoices;
    let nextBusiness = businessProfiles;
    let nextClients = clientProfiles;
    let nextSettings = settings;
    if (!settings.sampleLoaded && invoices.length === 0) {
      const sample = createSampleInvoice(settings);
      const business = createSampleBusinessProfile();
      const client = createSampleClientProfile();
      sample.businessProfileId = business.id;
      sample.clientProfileId = client.id;
      await saveInvoice(sample);
      await saveBusinessProfile(business);
      await saveClientProfile(client);
      nextInvoices = [sample];
      nextBusiness = [business];
      nextClients = [client];
      nextSettings = {
        ...settings,
        sampleLoaded: true,
        nextInvoiceSequence: 2,
      };
      await saveSettings(nextSettings);
    }
    const draft = loadDraft();
    set({
      ready: true,
      invoices: nextInvoices,
      businessProfiles: nextBusiness,
      clientProfiles: nextClients,
      settings: nextSettings,
      recoveredDraft: draft,
    });
  },

  persistSettings: async (patch) => {
    const settings = { ...get().settings, ...patch };
    await saveSettings(settings);
    set({ settings });
  },

  upsertInvoice: async (invoice) => {
    const next = { ...invoice, updatedAt: nowIso() };
    await saveInvoice(next);
    const invoices = get().invoices.filter((item) => item.id !== next.id);
    invoices.unshift(next);
    invoices.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    set({ invoices });
    const sequence = get().settings.nextInvoiceSequence;
    const allocated = allocateInvoiceNumber(invoices, get().settings.invoicePrefix, sequence);
    if (allocated.nextSequence > sequence) {
      await get().persistSettings({ nextInvoiceSequence: allocated.nextSequence });
    }
  },

  removeInvoice: async (id) => {
    await deleteInvoiceRecord(id);
    set({ invoices: get().invoices.filter((item) => item.id !== id) });
  },

  duplicateInvoice: async (id) => {
    const source = get().invoices.find((item) => item.id === id);
    if (!source) {
      return null;
    }
    const allocated = allocateInvoiceNumber(
      get().invoices,
      get().settings.invoicePrefix,
      get().settings.nextInvoiceSequence,
    );
    const copy: Invoice = {
      ...structuredClone(source),
      id: crypto.randomUUID(),
      number: allocated.number,
      status: "draft",
      showPaidStamp: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    await get().upsertInvoice(copy);
    await get().persistSettings({ nextInvoiceSequence: allocated.nextSequence });
    return copy;
  },

  createInvoice: async () => {
    const allocated = allocateInvoiceNumber(
      get().invoices,
      get().settings.invoicePrefix,
      get().settings.nextInvoiceSequence,
    );
    const invoice = createEmptyInvoice(get().settings, get().settings.nextInvoiceSequence);
    invoice.number = allocated.number;
    const defaultBusiness = get().businessProfiles[0];
    if (defaultBusiness) {
      invoice.business = structuredClone(defaultBusiness.business);
      invoice.currency = defaultBusiness.defaultCurrency;
      invoice.paymentInstructions = defaultBusiness.paymentInstructions;
      invoice.bankDetails = defaultBusiness.bankDetails;
      invoice.templateId = defaultBusiness.defaultTemplateId;
      invoice.accentColor = defaultBusiness.defaultAccentColor;
      invoice.fontId = defaultBusiness.defaultFontId;
      invoice.paperSize = defaultBusiness.defaultPaperSize;
      invoice.businessProfileId = defaultBusiness.id;
      invoice.lineItems = invoice.lineItems.map((item) => ({
        ...item,
        taxRate: defaultBusiness.defaultTaxRate,
      }));
    }
    await get().upsertInvoice(invoice);
    await get().persistSettings({ nextInvoiceSequence: allocated.nextSequence });
    return invoice;
  },

  upsertBusinessProfile: async (profile) => {
    const next = { ...profile, updatedAt: nowIso() };
    await saveBusinessProfile(next);
    const businessProfiles = get().businessProfiles.filter((item) => item.id !== next.id);
    businessProfiles.unshift(next);
    set({ businessProfiles });
  },

  removeBusinessProfile: async (id) => {
    await deleteBusinessProfile(id);
    set({ businessProfiles: get().businessProfiles.filter((item) => item.id !== id) });
  },

  upsertClientProfile: async (profile) => {
    const next = { ...profile, updatedAt: nowIso() };
    await saveClientProfile(next);
    const clientProfiles = get().clientProfiles.filter((item) => item.id !== next.id);
    clientProfiles.unshift(next);
    set({ clientProfiles });
  },

  removeClientProfile: async (id) => {
    await deleteClientProfile(id);
    set({ clientProfiles: get().clientProfiles.filter((item) => item.id !== id) });
  },

  exportBackup: () => {
    const backup = createBackup({
      invoices: get().invoices,
      businessProfiles: get().businessProfiles,
      clientProfiles: get().clientProfiles,
      settings: get().settings,
    });
    const blob = new Blob([serializeBackup(backup)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = backupFilename();
    link.click();
    URL.revokeObjectURL(url);
  },

  importBackup: async (raw, mode) => {
    const incoming = parseBackup(raw);
    const current = {
      invoices: get().invoices,
      businessProfiles: get().businessProfiles,
      clientProfiles: get().clientProfiles,
      settings: get().settings,
    };
    const next = mode === "replace" ? incoming : mergeWorkspace(current, incoming);
    await replaceWorkspace(next);
    set({
      invoices: next.invoices,
      businessProfiles: next.businessProfiles,
      clientProfiles: next.clientProfiles,
      settings: next.settings,
    });
  },

  persistDraft: (invoice) => {
    saveDraft(invoice);
  },

  discardDraft: () => {
    clearDraft();
    set({ recoveredDraft: null });
  },
}));
