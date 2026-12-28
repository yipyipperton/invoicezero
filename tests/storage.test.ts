import { beforeEach, describe, expect, it } from "vitest";
import { createBackup, parseBackup, serializeBackup } from "../src/lib/backup";
import { defaultSettings } from "../src/lib/defaults";
import { allocateInvoiceNumber } from "../src/lib/invoiceNumber";
import {
  loadInvoices,
  resetStorageForTests,
  saveInvoice,
  saveSettings,
  loadSettings,
} from "../src/lib/storage";
import { invoiceFixture } from "./helpers";

describe("local persistence and backups", () => {
  beforeEach(async () => {
    await resetStorageForTests();
  });

  it("saves and loads invoices from IndexedDB", async () => {
    const invoice = invoiceFixture({ id: "inv-1", number: "INV-001" });
    await saveInvoice(invoice);
    const loaded = await loadInvoices();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.number).toBe("INV-001");
  });

  it("auto-increments invoice numbers from existing records", () => {
    const invoices = [
      invoiceFixture({ number: "INV-001" }),
      invoiceFixture({ number: "INV-007" }),
    ];
    const allocated = allocateInvoiceNumber(invoices, "INV-", 1);
    expect(allocated.number).toBe("INV-008");
    expect(allocated.nextSequence).toBe(9);
  });

  it("round-trips a validated JSON backup", async () => {
    const invoice = invoiceFixture({ id: "inv-2" });
    const backup = createBackup({
      invoices: [invoice],
      businessProfiles: [],
      clientProfiles: [],
      settings: defaultSettings(),
    });
    const parsed = parseBackup(serializeBackup(backup));
    expect(parsed.invoices[0]?.id).toBe("inv-2");
    await saveSettings(parsed.settings);
    expect((await loadSettings()).invoicePrefix).toBe("INV-");
  });

  it("rejects invalid backup files", () => {
    expect(() => parseBackup("{")).toThrow(/JSON/);
    expect(() => parseBackup(JSON.stringify({ schemaVersion: 2 }))).toThrow(/schema/);
  });
});
