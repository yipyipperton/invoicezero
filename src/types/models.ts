export const INVOICE_STATUSES = ["draft", "sent", "paid", "overdue"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const TEMPLATE_IDS = [
  "minimal",
  "executive",
  "modern",
  "studio",
  "classic",
  "bold",
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const FONT_IDS = ["sans", "serif", "mono"] as const;
export type FontId = (typeof FONT_IDS)[number];

export const PAPER_SIZES = ["a4", "letter"] as const;
export type PaperSize = (typeof PAPER_SIZES)[number];

export const DATE_FORMATS = [
  "YYYY-MM-DD",
  "DD/MM/YYYY",
  "MM/DD/YYYY",
  "D MMM YYYY",
  "MMM D, YYYY",
] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

export const DISCOUNT_TYPES = ["percent", "fixed"] as const;
export type DiscountType = (typeof DISCOUNT_TYPES)[number];

export type ThemeMode = "light" | "dark" | "system";

export interface PartyInfo {
  businessName: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  taxId: string;
  logoDataUrl: string | null;
}

export interface ClientInfo {
  name: string;
  companyName: string;
  email: string;
  billingAddress: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  taxRate: string;
}

export interface FeeItem {
  id: string;
  label: string;
  amount: string;
  taxRate: string;
}

export interface Invoice {
  id: string;
  number: string;
  poNumber: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  currency: string;
  paymentTerms: string;
  business: PartyInfo;
  client: ClientInfo;
  lineItems: LineItem[];
  discountType: DiscountType;
  discountValue: string;
  invoiceTaxRate: string;
  fees: FeeItem[];
  amountPaid: string;
  paymentInstructions: string;
  bankDetails: string;
  notes: string;
  terms: string;
  footer: string;
  templateId: TemplateId;
  accentColor: string;
  fontId: FontId;
  paperSize: PaperSize;
  showPaidStamp: boolean;
  businessProfileId: string | null;
  clientProfileId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessProfile {
  id: string;
  name: string;
  business: PartyInfo;
  defaultCurrency: string;
  paymentInstructions: string;
  bankDetails: string;
  defaultTaxRate: string;
  defaultTemplateId: TemplateId;
  defaultAccentColor: string;
  defaultFontId: FontId;
  defaultPaperSize: PaperSize;
  createdAt: string;
  updatedAt: string;
}

export interface ClientProfile {
  id: string;
  client: ClientInfo;
  defaultPaymentTerms: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  theme: ThemeMode;
  invoicePrefix: string;
  nextInvoiceSequence: number;
  dateFormat: DateFormat;
  defaultCurrency: string;
  defaultTemplateId: TemplateId;
  defaultAccentColor: string;
  defaultFontId: FontId;
  defaultPaperSize: PaperSize;
  defaultPaymentTerms: string;
  defaultNotes: string;
  defaultTerms: string;
  sampleLoaded: boolean;
}

export interface WorkspaceBackup {
  schemaVersion: 1;
  exportedAt: string;
  invoices: Invoice[];
  businessProfiles: BusinessProfile[];
  clientProfiles: ClientProfile[];
  settings: AppSettings;
}

export interface LineCalculation {
  id: string;
  quantityMilli: bigint;
  unitPriceMinor: bigint;
  amountMinor: bigint;
  taxRateBps: bigint;
  taxMinor: bigint;
}

export interface FeeCalculation {
  id: string;
  amountMinor: bigint;
  taxRateBps: bigint;
  taxMinor: bigint;
}

export interface InvoiceTotals {
  currency: string;
  decimals: number;
  lines: LineCalculation[];
  fees: FeeCalculation[];
  subtotalMinor: bigint;
  discountMinor: bigint;
  taxableMinor: bigint;
  lineTaxMinor: bigint;
  invoiceTaxMinor: bigint;
  feeMinor: bigint;
  feeTaxMinor: bigint;
  taxMinor: bigint;
  grandTotalMinor: bigint;
  amountPaidMinor: bigint;
  balanceMinor: bigint;
}
