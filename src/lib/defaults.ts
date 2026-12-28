import type {
  AppSettings,
  BusinessProfile,
  ClientInfo,
  ClientProfile,
  FeeItem,
  Invoice,
  LineItem,
  PartyInfo,
} from "../types/models";
import { addDaysIso, createId, nowIso, todayIsoDate } from "./ids";

export const DEFAULT_ACCENT = "#1f2937";

export function emptyParty(): PartyInfo {
  return {
    businessName: "",
    contactName: "",
    email: "",
    phone: "",
    address: "",
    website: "",
    taxId: "",
    logoDataUrl: null,
  };
}

export function emptyClient(): ClientInfo {
  return {
    name: "",
    companyName: "",
    email: "",
    billingAddress: "",
  };
}

export function createLineItem(partial?: Partial<LineItem>): LineItem {
  return {
    id: createId("line"),
    description: "",
    quantity: "1",
    unitPrice: "0",
    taxRate: "0",
    ...partial,
  };
}

export function createFeeItem(partial?: Partial<FeeItem>): FeeItem {
  return {
    id: createId("fee"),
    label: "Fee",
    amount: "0",
    taxRate: "0",
    ...partial,
  };
}

export function defaultSettings(): AppSettings {
  return {
    theme: "system",
    invoicePrefix: "INV-",
    nextInvoiceSequence: 1,
    dateFormat: "D MMM YYYY",
    defaultCurrency: "USD",
    defaultTemplateId: "minimal",
    defaultAccentColor: DEFAULT_ACCENT,
    defaultFontId: "sans",
    defaultPaperSize: "a4",
    defaultPaymentTerms: "Due within 14 days",
    defaultNotes: "",
    defaultTerms: "Payment is due by the date shown. Late payments may incur a fee.",
    sampleLoaded: false,
  };
}

export function formatInvoiceNumber(prefix: string, sequence: number): string {
  return `${prefix}${String(sequence).padStart(3, "0")}`;
}

export function createEmptyInvoice(
  settings: AppSettings,
  sequence = settings.nextInvoiceSequence,
): Invoice {
  const issueDate = todayIsoDate();
  const timestamp = nowIso();
  return {
    id: createId("inv"),
    number: formatInvoiceNumber(settings.invoicePrefix, sequence),
    poNumber: "",
    status: "draft",
    issueDate,
    dueDate: addDaysIso(issueDate, 14),
    currency: settings.defaultCurrency,
    paymentTerms: settings.defaultPaymentTerms,
    business: emptyParty(),
    client: emptyClient(),
    lineItems: [createLineItem()],
    discountType: "percent",
    discountValue: "0",
    invoiceTaxRate: "0",
    fees: [],
    amountPaid: "0",
    paymentInstructions: "",
    bankDetails: "",
    notes: settings.defaultNotes,
    terms: settings.defaultTerms,
    footer: "",
    templateId: settings.defaultTemplateId,
    accentColor: settings.defaultAccentColor,
    fontId: settings.defaultFontId,
    paperSize: settings.defaultPaperSize,
    showPaidStamp: false,
    businessProfileId: null,
    clientProfileId: null,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createSampleInvoice(settings: AppSettings): Invoice {
  const invoice = createEmptyInvoice(settings, 1);
  invoice.number = formatInvoiceNumber(settings.invoicePrefix, 1);
  invoice.status = "sent";
  invoice.poNumber = "PO-4418";
  invoice.business = {
    businessName: "Northline Studio",
    contactName: "Alex Rivera",
    email: "hello@northline.example",
    phone: "+1 415 555 0148",
    address: "418 Market Street, Suite 200\nSan Francisco, CA 94111",
    website: "northline.example",
    taxId: "EIN 12-3456789",
    logoDataUrl: null,
  };
  invoice.client = {
    name: "Jordan Hale",
    companyName: "Harbor & Co.",
    email: "accounts@harbor.example",
    billingAddress: "90 King Street West\nToronto, ON M5H 1A1",
  };
  invoice.lineItems = [
    createLineItem({
      description: "Brand identity system",
      quantity: "1",
      unitPrice: "2400.00",
      taxRate: "0",
    }),
    createLineItem({
      description: "Website design — 6 pages",
      quantity: "1",
      unitPrice: "1800.00",
      taxRate: "0",
    }),
    createLineItem({
      description: "Art direction (hours)",
      quantity: "6.5",
      unitPrice: "120.00",
      taxRate: "0",
    }),
  ];
  invoice.discountType = "percent";
  invoice.discountValue = "5";
  invoice.invoiceTaxRate = "0";
  invoice.notes = "Thank you for the collaboration. Please include the invoice number with payment.";
  invoice.paymentInstructions = "Please pay by bank transfer within 14 days.";
  invoice.bankDetails = "Bank: Example National\nAccount name: Northline Studio\nAccount: 000123456\nRouting: 110000000";
  invoice.terms = "Work remains the property of Northline Studio until paid in full.";
  invoice.footer = "Northline Studio · northline.example";
  invoice.templateId = "studio";
  invoice.accentColor = "#0f766e";
  return invoice;
}

export function createSampleBusinessProfile(): BusinessProfile {
  const timestamp = nowIso();
  return {
    id: createId("biz"),
    name: "Northline Studio",
    business: {
      businessName: "Northline Studio",
      contactName: "Alex Rivera",
      email: "hello@northline.example",
      phone: "+1 415 555 0148",
      address: "418 Market Street, Suite 200\nSan Francisco, CA 94111",
      website: "northline.example",
      taxId: "EIN 12-3456789",
      logoDataUrl: null,
    },
    defaultCurrency: "USD",
    paymentInstructions: "Please pay by bank transfer within 14 days.",
    bankDetails: "Bank: Example National\nAccount name: Northline Studio\nAccount: 000123456\nRouting: 110000000",
    defaultTaxRate: "0",
    defaultTemplateId: "studio",
    defaultAccentColor: "#0f766e",
    defaultFontId: "sans",
    defaultPaperSize: "a4",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createSampleClientProfile(): ClientProfile {
  const timestamp = nowIso();
  return {
    id: createId("cli"),
    client: {
      name: "Jordan Hale",
      companyName: "Harbor & Co.",
      email: "accounts@harbor.example",
      billingAddress: "90 King Street West\nToronto, ON M5H 1A1",
    },
    defaultPaymentTerms: "Due within 14 days",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
