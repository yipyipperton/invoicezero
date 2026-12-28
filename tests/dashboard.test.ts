import { describe, expect, it } from "vitest";
import { aggregateByCurrency } from "../src/lib/dashboard";
import { invoiceFixture } from "./helpers";

describe("dashboard aggregation", () => {
  it("never mixes currencies into one total", () => {
    const usd = invoiceFixture({
      id: "usd",
      currency: "USD",
      status: "sent",
      lineItems: [{ id: "1", description: "A", quantity: "1", unitPrice: "100.00", taxRate: "0" }],
    });
    const eur = invoiceFixture({
      id: "eur",
      currency: "EUR",
      status: "paid",
      amountPaid: "50.00",
      lineItems: [{ id: "2", description: "B", quantity: "1", unitPrice: "50.00", taxRate: "0" }],
    });
    const totals = aggregateByCurrency([usd, eur]);
    expect(totals).toHaveLength(2);
    expect(totals.find((item) => item.currency === "USD")?.invoicedMinor).toBe(10000n);
    expect(totals.find((item) => item.currency === "EUR")?.invoicedMinor).toBe(5000n);
    expect(totals.find((item) => item.currency === "EUR")?.receivedMinor).toBe(5000n);
  });
});
