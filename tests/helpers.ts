import { createEmptyInvoice, defaultSettings } from "../src/lib/defaults";
import type { Invoice } from "../src/types/models";

export function invoiceFixture(overrides?: Partial<Invoice>): Invoice {
  const invoice = createEmptyInvoice(defaultSettings());
  invoice.currency = "USD";
  invoice.lineItems = [
    {
      id: "line-1",
      description: "Design",
      quantity: "2",
      unitPrice: "10.00",
      taxRate: "0",
    },
  ];
  return { ...invoice, ...overrides };
}
