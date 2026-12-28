import { describe, expect, it } from "vitest";
import { calculateInvoice } from "../src/lib/calculations";
import {
  applyBps,
  divRoundHalfUp,
  formatMoney,
  multiplyQuantityByPrice,
  parseMoneyToMinor,
} from "../src/lib/money";
import { invoiceFixture } from "./helpers";

describe("money arithmetic", () => {
  it("rounds half up", () => {
    expect(divRoundHalfUp(5n, 2n)).toBe(3n);
    expect(divRoundHalfUp(4n, 2n)).toBe(2n);
    expect(divRoundHalfUp(-5n, 2n)).toBe(-3n);
  });

  it("parses USD and JPY minor units", () => {
    expect(parseMoneyToMinor("10.005", "USD")).toBe(1001n);
    expect(parseMoneyToMinor("10.004", "USD")).toBe(1000n);
    expect(parseMoneyToMinor("1500.4", "JPY")).toBe(1500n);
    expect(parseMoneyToMinor("1500.5", "JPY")).toBe(1501n);
  });

  it("multiplies quantity without floating point drift", () => {
    expect(multiplyQuantityByPrice(1500n, 1999n)).toBe(2999n);
    expect(applyBps(10000n, 825n)).toBe(825n);
  });
});

describe("invoice calculations", () => {
  it("computes subtotal, percent discount, tax, fees, and balance", () => {
    const invoice = invoiceFixture({
      lineItems: [
        { id: "a", description: "A", quantity: "2", unitPrice: "50.00", taxRate: "10" },
        { id: "b", description: "B", quantity: "1", unitPrice: "25.00", taxRate: "0" },
      ],
      discountType: "percent",
      discountValue: "10",
      invoiceTaxRate: "5",
      fees: [{ id: "f", label: "Shipping", amount: "8.00", taxRate: "0" }],
      amountPaid: "20.00",
    });
    const totals = calculateInvoice(invoice);
    expect(totals.subtotalMinor).toBe(12500n);
    expect(totals.discountMinor).toBe(1250n);
    expect(totals.taxableMinor).toBe(11250n);
    expect(totals.invoiceTaxMinor).toBe(563n);
    expect(totals.feeMinor).toBe(800n);
    expect(totals.grandTotalMinor).toBe(totals.taxableMinor + totals.taxMinor + totals.feeMinor);
    expect(totals.balanceMinor).toBe(totals.grandTotalMinor - 2000n);
  });

  it("caps a fixed discount at the subtotal", () => {
    const invoice = invoiceFixture({
      discountType: "fixed",
      discountValue: "999.00",
    });
    const totals = calculateInvoice(invoice);
    expect(totals.discountMinor).toBe(totals.subtotalMinor);
    expect(totals.taxableMinor).toBe(0n);
  });

  it("handles penny rounding on tax", () => {
    const invoice = invoiceFixture({
      lineItems: [{ id: "a", description: "A", quantity: "1", unitPrice: "0.01", taxRate: "10" }],
    });
    const totals = calculateInvoice(invoice);
    expect(totals.subtotalMinor).toBe(1n);
    expect(totals.lineTaxMinor).toBe(0n);
  });

  it("uses zero-decimal currency units for JPY", () => {
    const invoice = invoiceFixture({
      currency: "JPY",
      lineItems: [{ id: "a", description: "A", quantity: "3", unitPrice: "1200", taxRate: "10" }],
    });
    const totals = calculateInvoice(invoice);
    expect(totals.subtotalMinor).toBe(3600n);
    expect(totals.lineTaxMinor).toBe(360n);
    expect(formatMoney(totals.grandTotalMinor, "JPY")).toContain("3,960");
  });

  it("never allocates leftover discount to a free line, regardless of order", () => {
    const paid = Array.from({ length: 6 }, (_, index) => ({
      id: `paid-${index}`, description: "Sample", quantity: "1",
      unitPrice: "10.01", taxRate: "0",
    }));
    const free = { id: "free", description: "Free sample", quantity: "1", unitPrice: "0", taxRate: "13" };
    for (const lineItems of [[...paid, free], [free, ...paid]]) {
      const totals = calculateInvoice(invoiceFixture({
        currency: "CAD", lineItems, discountType: "fixed", discountValue: "0.05",
      }));
      expect(totals.subtotalMinor).toBe(6006n);
      expect(totals.discountMinor).toBe(5n);
      expect(totals.lines.find((line) => line.id === "free")?.taxMinor).toBe(0n);
      expect(totals.taxMinor).toBe(0n);
      expect(totals.grandTotalMinor).toBe(6001n);
      expect(totals.balanceMinor).toBe(6001n);
    }
  });

  it("uses stable line IDs to break equal remainders with different tax rates", () => {
    const a = { id: "a", description: "A", quantity: "1", unitPrice: "0.05", taxRate: "10" };
    const b = { id: "b", description: "B", quantity: "1", unitPrice: "0.05", taxRate: "0" };
    for (const lineItems of [[a, b], [b, a]]) {
      const totals = calculateInvoice(invoiceFixture({
        lineItems, discountType: "fixed", discountValue: "0.01",
      }));
      expect(totals.lineTaxMinor).toBe(0n);
      expect(totals.grandTotalMinor).toBe(9n);
    }
  });

  it("awards leftover units by largest fractional share, not row position", () => {
    const a = { id: "a", description: "A", quantity: "1", unitPrice: "0.05", taxRate: "10" };
    const b = { id: "b", description: "B", quantity: "1", unitPrice: "0.01", taxRate: "0" };
    for (const lineItems of [[a, b], [b, a]]) {
      const totals = calculateInvoice(invoiceFixture({
        lineItems, discountType: "fixed", discountValue: "0.01",
      }));
      expect(totals.lineTaxMinor).toBe(0n);
      expect(totals.grandTotalMinor).toBe(5n);
    }
  });

  it("keeps fully discounted positive lines at zero and leaves free lines untouched", () => {
    const lines = [
      { id: "paid", description: "Paid", quantity: "1", unitPrice: "0.03", taxRate: "100" },
      { id: "free", description: "Free", quantity: "1", unitPrice: "0", taxRate: "100" },
      { id: "tiny", description: "Tiny", quantity: "1", unitPrice: "0.01", taxRate: "100" },
    ];
    for (const lineItems of [lines, [...lines].reverse()]) {
      const totals = calculateInvoice(invoiceFixture({
        lineItems, discountType: "percent", discountValue: "100",
      }));
      expect(totals.taxableMinor).toBe(0n);
      expect(totals.lines.every((line) => line.taxMinor === 0n)).toBe(true);
      expect(totals.grandTotalMinor).toBe(0n);
    }
  });

  it("preserves signed proportional allocation for credits and rounds deterministically", () => {
    const lines = [
      { id: "a", description: "Work", quantity: "1", unitPrice: "0.10", taxRate: "100" },
      { id: "b", description: "Credit", quantity: "1", unitPrice: "-0.03", taxRate: "100" },
      { id: "c", description: "Free", quantity: "1", unitPrice: "0", taxRate: "100" },
    ];
    for (const lineItems of [lines, [...lines].reverse()]) {
      const totals = calculateInvoice(invoiceFixture({
        lineItems, discountType: "fixed", discountValue: "0.02",
      }));
      expect(totals.taxableMinor).toBe(5n);
      expect(totals.lines.find((line) => line.id === "a")?.taxMinor).toBe(7n);
      expect(totals.lines.find((line) => line.id === "b")?.taxMinor).toBe(-2n);
      expect(totals.lines.find((line) => line.id === "c")?.taxMinor).toBe(0n);
      expect(totals.lineTaxMinor).toBe(5n);
      expect(totals.grandTotalMinor).toBe(10n);
    }
  });

  it("allocates minor units consistently for zero- and three-decimal currencies", () => {
    for (const [currency, price, discount] of [["JPY", "5", "1"], ["BHD", "0.005", "0.001"]]) {
      const lines = [
        { id: "a", description: "A", quantity: "1", unitPrice: price, taxRate: "100" },
        { id: "b", description: "B", quantity: "1", unitPrice: price, taxRate: "0" },
      ];
      for (const lineItems of [lines, [...lines].reverse()]) {
        const totals = calculateInvoice(invoiceFixture({
          currency, lineItems, discountType: "fixed", discountValue: discount,
        }));
        expect(totals.taxableMinor).toBe(9n);
        expect(totals.lineTaxMinor).toBe(4n);
        expect(totals.grandTotalMinor).toBe(13n);
      }
    }
  });

  it("guards negative paid amounts", () => {
    const invoice = invoiceFixture({ amountPaid: "-12.00" });
    const totals = calculateInvoice(invoice);
    expect(totals.amountPaidMinor).toBe(0n);
  });
});
