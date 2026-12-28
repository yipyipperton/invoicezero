import { Copy, GripVertical, Plus, Trash2 } from "lucide-react";
import type { Invoice } from "../../types/models";
import { CURRENCIES } from "../../lib/currency";
import { createFeeItem, createLineItem } from "../../lib/defaults";
import { compressLogo } from "../../lib/logo";
import { TEMPLATE_META } from "../../lib/templates";
import { calculateInvoice } from "../../lib/calculations";
import { formatMoney } from "../../lib/money";
import { FONT_IDS, PAPER_SIZES, TEMPLATE_IDS } from "../../types/models";
import { useEditor } from "../../store/editor";
import { useWorkspace } from "../../store/workspace";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { Input, Textarea } from "../ui/input";
import { Select } from "../ui/select";

export function InvoiceEditor() {
  const invoice = useEditor((state) => state.invoice);
  const patch = useEditor((state) => state.patch);
  const businessProfiles = useWorkspace((state) => state.businessProfiles);
  const clientProfiles = useWorkspace((state) => state.clientProfiles);
  const upsertBusinessProfile = useWorkspace((state) => state.upsertBusinessProfile);
  const upsertClientProfile = useWorkspace((state) => state.upsertClientProfile);

  if (!invoice) {
    return null;
  }

  const totals = calculateInvoice(invoice);
  const update = (recipe: (draft: Invoice) => void) => {
    patch((draft) => {
      recipe(draft);
      return draft;
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Profiles</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Business profile">
            <Select
              ariaLabel="Business profile"
              value={invoice.businessProfileId ?? "none"}
              onValueChange={(value) => {
                if (value === "none") {
                  return;
                }
                const profile = businessProfiles.find((item) => item.id === value);
                if (!profile) {
                  return;
                }
                update((draft) => {
                  draft.business = structuredClone(profile.business);
                  draft.currency = profile.defaultCurrency;
                  draft.paymentInstructions = profile.paymentInstructions;
                  draft.bankDetails = profile.bankDetails;
                  draft.templateId = profile.defaultTemplateId;
                  draft.accentColor = profile.defaultAccentColor;
                  draft.fontId = profile.defaultFontId;
                  draft.paperSize = profile.defaultPaperSize;
                  draft.businessProfileId = profile.id;
                  draft.lineItems = draft.lineItems.map((item) => ({
                    ...item,
                    taxRate: item.taxRate === "0" ? profile.defaultTaxRate : item.taxRate,
                  }));
                });
              }}
              options={[
                { value: "none", label: "Choose a business profile" },
                ...businessProfiles.map((profile) => ({
                  value: profile.id,
                  label: profile.name,
                })),
              ]}
            />
          </Field>
          <Field label="Client profile">
            <Select
              ariaLabel="Client profile"
              value={invoice.clientProfileId ?? "none"}
              onValueChange={(value) => {
                if (value === "none") {
                  return;
                }
                const profile = clientProfiles.find((item) => item.id === value);
                if (!profile) {
                  return;
                }
                update((draft) => {
                  draft.client = structuredClone(profile.client);
                  draft.paymentTerms = profile.defaultPaymentTerms;
                  draft.clientProfileId = profile.id;
                });
              }}
              options={[
                { value: "none", label: "Choose a client profile" },
                ...clientProfiles.map((profile) => ({
                  value: profile.id,
                  label: profile.client.companyName || profile.client.name,
                })),
              ]}
            />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void upsertBusinessProfile({
                id: invoice.businessProfileId ?? crypto.randomUUID(),
                name: invoice.business.businessName || "Business profile",
                business: structuredClone(invoice.business),
                defaultCurrency: invoice.currency,
                paymentInstructions: invoice.paymentInstructions,
                bankDetails: invoice.bankDetails,
                defaultTaxRate: invoice.lineItems[0]?.taxRate ?? "0",
                defaultTemplateId: invoice.templateId,
                defaultAccentColor: invoice.accentColor,
                defaultFontId: invoice.fontId,
                defaultPaperSize: invoice.paperSize,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
            }}
          >
            Save business profile
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void upsertClientProfile({
                id: invoice.clientProfileId ?? crypto.randomUUID(),
                client: structuredClone(invoice.client),
                defaultPaymentTerms: invoice.paymentTerms,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
            }}
          >
            Save client profile
          </Button>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">Business</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Business name" htmlFor="businessName">
            <Input id="businessName" value={invoice.business.businessName} onChange={(e) => update((d) => { d.business.businessName = e.target.value; })} />
          </Field>
          <Field label="Contact name" htmlFor="contactName">
            <Input id="contactName" value={invoice.business.contactName} onChange={(e) => update((d) => { d.business.contactName = e.target.value; })} />
          </Field>
          <Field label="Email" htmlFor="businessEmail">
            <Input id="businessEmail" type="email" value={invoice.business.email} onChange={(e) => update((d) => { d.business.email = e.target.value; })} />
          </Field>
          <Field label="Phone" htmlFor="businessPhone">
            <Input id="businessPhone" value={invoice.business.phone} onChange={(e) => update((d) => { d.business.phone = e.target.value; })} />
          </Field>
          <Field label="Website" htmlFor="website">
            <Input id="website" value={invoice.business.website} onChange={(e) => update((d) => { d.business.website = e.target.value; })} />
          </Field>
          <Field label="Tax registration number" htmlFor="taxId">
            <Input id="taxId" value={invoice.business.taxId} onChange={(e) => update((d) => { d.business.taxId = e.target.value; })} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Address" htmlFor="businessAddress">
            <Textarea id="businessAddress" value={invoice.business.address} onChange={(e) => update((d) => { d.business.address = e.target.value; })} />
          </Field>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <label className="text-xs font-medium text-muted-foreground">
            Logo
            <Input
              className="mt-1"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) {
                  return;
                }
                void compressLogo(file).then((logoDataUrl) => {
                  update((draft) => {
                    draft.business.logoDataUrl = logoDataUrl;
                  });
                });
              }}
            />
          </label>
          {invoice.business.logoDataUrl ? (
            <Button variant="ghost" size="sm" onClick={() => update((d) => { d.business.logoDataUrl = null; })}>
              Remove logo
            </Button>
          ) : null}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">Client</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Client name" htmlFor="clientName">
            <Input id="clientName" value={invoice.client.name} onChange={(e) => update((d) => { d.client.name = e.target.value; })} />
          </Field>
          <Field label="Company name" htmlFor="companyName">
            <Input id="companyName" value={invoice.client.companyName} onChange={(e) => update((d) => { d.client.companyName = e.target.value; })} />
          </Field>
          <Field label="Email" htmlFor="clientEmail">
            <Input id="clientEmail" type="email" value={invoice.client.email} onChange={(e) => update((d) => { d.client.email = e.target.value; })} />
          </Field>
        </div>
        <div className="mt-3">
          <Field label="Billing address" htmlFor="billingAddress">
            <Textarea id="billingAddress" value={invoice.client.billingAddress} onChange={(e) => update((d) => { d.client.billingAddress = e.target.value; })} />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">Invoice details</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Invoice number" htmlFor="invoiceNumber">
            <Input id="invoiceNumber" value={invoice.number} onChange={(e) => update((d) => { d.number = e.target.value; })} />
          </Field>
          <Field label="Purchase order" htmlFor="poNumber">
            <Input id="poNumber" value={invoice.poNumber} onChange={(e) => update((d) => { d.poNumber = e.target.value; })} />
          </Field>
          <Field label="Issue date" htmlFor="issueDate">
            <Input id="issueDate" type="date" value={invoice.issueDate} onChange={(e) => update((d) => { d.issueDate = e.target.value; })} />
          </Field>
          <Field label="Due date" htmlFor="dueDate">
            <Input id="dueDate" type="date" value={invoice.dueDate} onChange={(e) => update((d) => { d.dueDate = e.target.value; })} />
          </Field>
          <Field label="Currency">
            <Select
              ariaLabel="Currency"
              value={invoice.currency}
              onValueChange={(value) => update((d) => { d.currency = value; })}
              options={CURRENCIES.map((item) => ({ value: item.code, label: `${item.code} · ${item.name}` }))}
            />
          </Field>
          <Field label="Payment terms" htmlFor="paymentTerms">
            <Input id="paymentTerms" value={invoice.paymentTerms} onChange={(e) => update((d) => { d.paymentTerms = e.target.value; })} />
          </Field>
          <Field label="Status">
            <Select
              ariaLabel="Status"
              value={invoice.status}
              onValueChange={(value) => update((d) => { d.status = value as Invoice["status"]; d.showPaidStamp = value === "paid" ? true : d.showPaidStamp; })}
              options={[
                { value: "draft", label: "Draft" },
                { value: "sent", label: "Sent" },
                { value: "paid", label: "Paid" },
                { value: "overdue", label: "Overdue" },
              ]}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Line items</h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => update((d) => { d.lineItems.push(createLineItem()); })}
          >
            <Plus className="h-3.5 w-3.5" />
            Add item
          </Button>
        </div>
        <div className="space-y-3">
          {invoice.lineItems.map((item, index) => (
            <div key={item.id} className="rounded-lg border border-border p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <GripVertical className="h-4 w-4" />
                  <span className="text-xs">Item {index + 1}</span>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move item up"
                    disabled={index === 0}
                    onClick={() => update((d) => {
                      const next = d.lineItems[index - 1];
                      d.lineItems[index - 1] = d.lineItems[index];
                      d.lineItems[index] = next;
                    })}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Move item down"
                    disabled={index === invoice.lineItems.length - 1}
                    onClick={() => update((d) => {
                      const next = d.lineItems[index + 1];
                      d.lineItems[index + 1] = d.lineItems[index];
                      d.lineItems[index] = next;
                    })}
                  >
                    ↓
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Duplicate item"
                    onClick={() => update((d) => {
                      d.lineItems.splice(index + 1, 0, { ...item, id: crypto.randomUUID() });
                    })}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Remove item"
                    onClick={() => update((d) => {
                      d.lineItems = d.lineItems.filter((line) => line.id !== item.id);
                      if (d.lineItems.length === 0) {
                        d.lineItems = [createLineItem()];
                      }
                    })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-2 md:grid-cols-12">
                <div className="md:col-span-5">
                  <Field label="Description">
                    <Input value={item.description} onChange={(e) => update((d) => { d.lineItems[index].description = e.target.value; })} />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field label="Quantity">
                    <Input value={item.quantity} onChange={(e) => update((d) => { d.lineItems[index].quantity = e.target.value; })} />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field label="Unit price">
                    <Input value={item.unitPrice} onChange={(e) => update((d) => { d.lineItems[index].unitPrice = e.target.value; })} />
                  </Field>
                </div>
                <div className="md:col-span-1">
                  <Field label="Tax %">
                    <Input value={item.taxRate} onChange={(e) => update((d) => { d.lineItems[index].taxRate = e.target.value; })} />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field label="Amount">
                    <div className="flex h-11 items-center text-base sm:h-9 sm:text-sm">
                      {formatMoney(totals.lines[index]?.amountMinor ?? 0n, invoice.currency)}
                    </div>
                  </Field>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">Totals</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Discount type">
            <Select
              ariaLabel="Discount type"
              value={invoice.discountType}
              onValueChange={(value) => update((d) => { d.discountType = value as Invoice["discountType"]; })}
              options={[
                { value: "percent", label: "Percentage" },
                { value: "fixed", label: "Fixed amount" },
              ]}
            />
          </Field>
          <Field label="Discount value" htmlFor="discountValue">
            <Input id="discountValue" value={invoice.discountValue} onChange={(e) => update((d) => { d.discountValue = e.target.value; })} />
          </Field>
          <Field label="Invoice tax %" htmlFor="invoiceTaxRate">
            <Input id="invoiceTaxRate" value={invoice.invoiceTaxRate} onChange={(e) => update((d) => { d.invoiceTaxRate = e.target.value; })} />
          </Field>
          <Field label="Amount already paid" htmlFor="amountPaid">
            <Input id="amountPaid" value={invoice.amountPaid} onChange={(e) => update((d) => { d.amountPaid = e.target.value; })} />
          </Field>
        </div>
        <div className="mt-3 space-y-2">
          {invoice.fees.map((fee, index) => (
            <div key={fee.id} className="grid gap-2 md:grid-cols-12">
              <div className="md:col-span-5">
                <Input value={fee.label} onChange={(e) => update((d) => { d.fees[index].label = e.target.value; })} aria-label="Fee label" />
              </div>
              <div className="md:col-span-3">
                <Input value={fee.amount} onChange={(e) => update((d) => { d.fees[index].amount = e.target.value; })} aria-label="Fee amount" />
              </div>
              <div className="md:col-span-2">
                <Input value={fee.taxRate} onChange={(e) => update((d) => { d.fees[index].taxRate = e.target.value; })} aria-label="Fee tax" />
              </div>
              <div className="md:col-span-2">
                <Button variant="ghost" onClick={() => update((d) => { d.fees = d.fees.filter((item) => item.id !== fee.id); })}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={() => update((d) => { d.fees.push(createFeeItem()); })}>
            Add fee
          </Button>
        </div>
        <dl className="mt-4 grid gap-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMoney(totals.subtotalMinor, invoice.currency)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>{formatMoney(totals.discountMinor, invoice.currency)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{formatMoney(totals.taxMinor, invoice.currency)}</dd></div>
          <div className="flex justify-between"><dt>Fees</dt><dd>{formatMoney(totals.feeMinor, invoice.currency)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatMoney(totals.grandTotalMinor, invoice.currency)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Balance due</dt><dd>{formatMoney(totals.balanceMinor, invoice.currency)}</dd></div>
        </dl>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">Appearance</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Template">
            <Select
              ariaLabel="Template"
              value={invoice.templateId}
              onValueChange={(value) => update((d) => { d.templateId = value as Invoice["templateId"]; })}
              options={TEMPLATE_IDS.map((id) => ({ value: id, label: TEMPLATE_META[id].name }))}
            />
          </Field>
          <Field label="Font">
            <Select
              ariaLabel="Font"
              value={invoice.fontId}
              onValueChange={(value) => update((d) => { d.fontId = value as Invoice["fontId"]; })}
              options={FONT_IDS.map((id) => ({ value: id, label: id }))}
            />
          </Field>
          <Field label="Paper size">
            <Select
              ariaLabel="Paper size"
              value={invoice.paperSize}
              onValueChange={(value) => update((d) => { d.paperSize = value as Invoice["paperSize"]; })}
              options={PAPER_SIZES.map((id) => ({ value: id, label: id === "a4" ? "A4" : "US Letter" }))}
            />
          </Field>
          <Field label="Accent colour" htmlFor="accentColor">
            <Input id="accentColor" type="color" value={invoice.accentColor} onChange={(e) => update((d) => { d.accentColor = e.target.value; })} />
          </Field>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={invoice.showPaidStamp}
            onChange={(e) => update((d) => { d.showPaidStamp = e.target.checked; })}
          />
          Show PAID stamp
        </label>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold">Additional information</h2>
        <div className="grid gap-3">
          <Field label="Payment instructions" htmlFor="paymentInstructions">
            <Textarea id="paymentInstructions" value={invoice.paymentInstructions} onChange={(e) => update((d) => { d.paymentInstructions = e.target.value; })} />
          </Field>
          <Field label="Bank transfer details" htmlFor="bankDetails">
            <Textarea id="bankDetails" value={invoice.bankDetails} onChange={(e) => update((d) => { d.bankDetails = e.target.value; })} />
          </Field>
          <Field label="Notes" htmlFor="notes">
            <Textarea id="notes" value={invoice.notes} onChange={(e) => update((d) => { d.notes = e.target.value; })} />
          </Field>
          <Field label="Terms and conditions" htmlFor="terms">
            <Textarea id="terms" value={invoice.terms} onChange={(e) => update((d) => { d.terms = e.target.value; })} />
          </Field>
          <Field label="Custom footer" htmlFor="footer">
            <Input id="footer" value={invoice.footer} onChange={(e) => update((d) => { d.footer = e.target.value; })} />
          </Field>
        </div>
      </section>
    </div>
  );
}
