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

  it("guards negative paid amounts", () => {
    const invoice = invoiceFixture({ amountPaid: "-12.00" });
    const totals = calculateInvoice(invoice);
    expect(totals.amountPaidMinor).toBe(0n);
  });
});
