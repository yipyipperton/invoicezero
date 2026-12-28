import { describe, expect, it } from "vitest";
import { renderInvoicePdfBuffer } from "../src/lib/downloadPdf";
import { TEMPLATE_IDS } from "../src/types/models";
import { invoiceFixture } from "./helpers";

describe("PDF generation", () => {
  it("renders a valid PDF for every template", async () => {
    for (const templateId of TEMPLATE_IDS) {
      const invoice = invoiceFixture({
        templateId,
        business: {
          businessName: "Northline Studio",
          contactName: "Alex Rivera",
          email: "hello@northline.example",
          phone: "",
          address: "418 Market Street",
          website: "",
          taxId: "",
          logoDataUrl: null,
        },
        client: {
          name: "Jordan Hale",
          companyName: "Harbor & Co.",
          email: "",
          billingAddress: "Toronto",
        },
      });
      const buffer = await renderInvoicePdfBuffer(invoice, "D MMM YYYY");
      const header = new TextDecoder().decode(buffer.slice(0, 5));
      expect(header).toBe("%PDF-");
      expect(buffer.byteLength).toBeGreaterThan(500);
    }
  }, 30000);

  it("renders a multi-page invoice", async () => {
    const invoice = invoiceFixture({
      lineItems: Array.from({ length: 40 }, (_, index) => ({
        id: `line-${index}`,
        description: `Line item ${index + 1} with a longer description for wrapping`,
        quantity: "1",
        unitPrice: "25.00",
        taxRate: "0",
      })),
    });
    const buffer = await renderInvoicePdfBuffer(invoice, "YYYY-MM-DD");
    expect(new TextDecoder().decode(buffer.slice(0, 5))).toBe("%PDF-");
    expect(buffer.byteLength).toBeGreaterThan(1500);
  }, 20000);
});
