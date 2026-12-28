import type { DateFormat, Invoice } from "../types/models";
import { calculateInvoice } from "../lib/calculations";
import { formatDate } from "../lib/dates";
import { formatMoney, formatQuantity } from "../lib/money";
import { previewFontFamily } from "../lib/templates";

export function InvoicePreview({
  invoice,
  dateFormat,
  scale = 1,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  scale?: number;
}) {
  const totals = calculateInvoice(invoice);
  const paper = invoice.paperSize === "letter" ? "letter" : "a4";
  return (
    <div
      className={`invoice-paper ${paper} relative overflow-hidden p-10 text-[12px] leading-5`}
      style={{
        fontFamily: previewFontFamily(invoice.fontId),
        transform: scale === 1 ? undefined : `scale(${scale})`,
        transformOrigin: "top left",
      }}
    >
      {invoice.templateId === "minimal" ? (
        <Minimal invoice={invoice} dateFormat={dateFormat} totals={totals} />
      ) : null}
      {invoice.templateId === "executive" ? (
        <Executive invoice={invoice} dateFormat={dateFormat} totals={totals} />
      ) : null}
      {invoice.templateId === "modern" ? (
        <Modern invoice={invoice} dateFormat={dateFormat} totals={totals} />
      ) : null}
      {invoice.templateId === "studio" ? (
        <Studio invoice={invoice} dateFormat={dateFormat} totals={totals} />
      ) : null}
      {invoice.templateId === "classic" ? (
        <Classic invoice={invoice} dateFormat={dateFormat} totals={totals} />
      ) : null}
      {invoice.templateId === "bold" ? (
        <Bold invoice={invoice} dateFormat={dateFormat} totals={totals} />
      ) : null}
      {invoice.showPaidStamp || invoice.status === "paid" ? (
        <div className="pointer-events-none absolute top-52 right-12 rotate-[-12deg] border-2 border-green-700 px-3 py-1 text-lg font-bold tracking-[0.2em] text-green-700">
          PAID
        </div>
      ) : null}
    </div>
  );
}

type Totals = ReturnType<typeof calculateInvoice>;

function Logo({ src }: { src: string | null }) {
  if (!src) {
    return null;
  }
  return (
    <img
      src={src}
      alt=""
      className="max-h-12 max-w-[140px] object-contain object-left"
    />
  );
}

function Address({ text }: { text: string }) {
  if (!text.trim()) {
    return null;
  }
  return (
    <div className="whitespace-pre-line text-[12px] text-neutral-700">{text}</div>
  );
}

function Table({ invoice, totals, accent }: { invoice: Invoice; totals: Totals; accent: string }) {
  return (
    <table className="mt-4 w-full border-collapse text-left">
      <thead>
        <tr className="border-b" style={{ borderColor: accent }}>
          <th className="py-2 font-semibold">Description</th>
          <th className="py-2 text-right font-semibold">Qty</th>
          <th className="py-2 text-right font-semibold">Price</th>
          <th className="py-2 text-right font-semibold">Tax</th>
          <th className="py-2 text-right font-semibold">Amount</th>
        </tr>
      </thead>
      <tbody>
        {invoice.lineItems.map((item, index) => {
          const line = totals.lines[index];
          return (
            <tr key={item.id} className="border-b border-neutral-200">
              <td className="py-2 pr-3">{item.description || "Item"}</td>
              <td className="py-2 text-right">{formatQuantity(line?.quantityMilli ?? 0n)}</td>
              <td className="py-2 text-right">{formatMoney(line?.unitPriceMinor ?? 0n, invoice.currency)}</td>
              <td className="py-2 text-right">{item.taxRate || "0"}%</td>
              <td className="py-2 text-right">{formatMoney(line?.amountMinor ?? 0n, invoice.currency)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Totals({ invoice, totals, accent }: { invoice: Invoice; totals: Totals; accent: string }) {
  const rows: [string, string][] = [["Subtotal", formatMoney(totals.subtotalMinor, invoice.currency)]];
  if (totals.discountMinor !== 0n) {
    rows.push(["Discount", `-${formatMoney(totals.discountMinor, invoice.currency)}`]);
  }
  if (totals.lineTaxMinor !== 0n) {
    rows.push(["Item tax", formatMoney(totals.lineTaxMinor, invoice.currency)]);
  }
  if (totals.invoiceTaxMinor !== 0n) {
    rows.push([`Tax (${invoice.invoiceTaxRate}%)`, formatMoney(totals.invoiceTaxMinor, invoice.currency)]);
  }
  if (totals.feeMinor !== 0n) {
    rows.push(["Fees", formatMoney(totals.feeMinor, invoice.currency)]);
  }
  if (totals.feeTaxMinor !== 0n) {
    rows.push(["Fee tax", formatMoney(totals.feeTaxMinor, invoice.currency)]);
  }
  rows.push(["Total", formatMoney(totals.grandTotalMinor, invoice.currency)]);
  if (totals.amountPaidMinor !== 0n) {
    rows.push(["Paid", formatMoney(totals.amountPaidMinor, invoice.currency)]);
  }
  rows.push(["Balance due", formatMoney(totals.balanceMinor, invoice.currency)]);
  return (
    <div className="mt-5 ml-auto w-64">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className={`flex justify-between py-1 ${label === "Total" || label === "Balance due" ? "font-semibold" : ""}`}
          style={label === "Total" ? { borderTop: `1px solid ${accent}` } : undefined}
        >
          <span>{label}</span>
          <span>{value}</span>
        </div>
      ))}
    </div>
  );
}

function Notes({ invoice }: { invoice: Invoice }) {
  const blocks = [
    ["Payment instructions", invoice.paymentInstructions],
    ["Bank details", invoice.bankDetails],
    ["Notes", invoice.notes],
    ["Terms", invoice.terms],
  ].filter(([, value]) => value.trim());
  return (
    <div className="mt-8 space-y-3 text-[11px] text-neutral-700">
      {blocks.map(([label, value]) => (
        <div key={label}>
          <div className="font-semibold text-neutral-900">{label}</div>
          <div className="whitespace-pre-line">{value}</div>
        </div>
      ))}
      {invoice.footer ? <div className="pt-2 text-neutral-500">{invoice.footer}</div> : null}
    </div>
  );
}

function Meta({ invoice, dateFormat }: { invoice: Invoice; dateFormat: DateFormat }) {
  return (
    <div className="text-right text-[12px]">
      <div>Invoice {invoice.number}</div>
      {invoice.poNumber ? <div>PO {invoice.poNumber}</div> : null}
      <div>Issued {formatDate(invoice.issueDate, dateFormat)}</div>
      <div>Due {formatDate(invoice.dueDate, dateFormat)}</div>
      {invoice.paymentTerms ? <div>{invoice.paymentTerms}</div> : null}
    </div>
  );
}

function Minimal({
  invoice,
  dateFormat,
  totals,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  totals: Totals;
}) {
  const accent = invoice.accentColor;
  return (
    <div>
      <div className="mb-8 flex justify-between gap-6">
        <div>
          <Logo src={invoice.business.logoDataUrl} />
          <div className="mt-2 text-sm font-semibold">{invoice.business.businessName || "Your business"}</div>
          <Address text={invoice.business.address} />
          <div>{invoice.business.email}</div>
        </div>
        <div>
          <div className="mb-2 text-right text-lg tracking-[0.2em]">INVOICE</div>
          <Meta invoice={invoice} dateFormat={dateFormat} />
        </div>
      </div>
      <div className="mb-4">
        <div className="text-[10px] tracking-[0.16em] text-neutral-500">BILL TO</div>
        <div className="font-semibold">{invoice.client.companyName || invoice.client.name || "Client"}</div>
        {invoice.client.companyName && invoice.client.name ? <div>{invoice.client.name}</div> : null}
        <Address text={invoice.client.billingAddress} />
      </div>
      <Table invoice={invoice} totals={totals} accent={accent} />
      <Totals invoice={invoice} totals={totals} accent={accent} />
      <Notes invoice={invoice} />
    </div>
  );
}

function Executive({
  invoice,
  dateFormat,
  totals,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  totals: Totals;
}) {
  const accent = invoice.accentColor;
  return (
    <div>
      <div className="-mx-10 -mt-10 mb-6 flex justify-between px-10 py-6 text-white" style={{ background: accent }}>
        <div>
          <Logo src={invoice.business.logoDataUrl} />
          <div className="mt-2 text-base font-semibold">{invoice.business.businessName || "Your business"}</div>
          <div className="text-white/80">{invoice.business.email}</div>
        </div>
        <div className="text-right">
          <div className="text-lg font-semibold">INVOICE</div>
          <div>{invoice.number}</div>
        </div>
      </div>
      <div className="mb-5 grid grid-cols-2 gap-4">
        <div>
          <div className="font-semibold">From</div>
          <Address text={invoice.business.address} />
          <div>{invoice.business.phone}</div>
          {invoice.business.taxId ? <div>Tax ID {invoice.business.taxId}</div> : null}
        </div>
        <div className="bg-neutral-100 p-3">
          <div className="font-semibold">Summary</div>
          <div>Issued {formatDate(invoice.issueDate, dateFormat)}</div>
          <div>Due {formatDate(invoice.dueDate, dateFormat)}</div>
          <div>Amount due {formatMoney(totals.balanceMinor, invoice.currency)}</div>
        </div>
      </div>
      <div className="font-semibold">Bill to</div>
      <div>{invoice.client.companyName || invoice.client.name}</div>
      <Address text={invoice.client.billingAddress} />
      <Table invoice={invoice} totals={totals} accent={accent} />
      <Totals invoice={invoice} totals={totals} accent={accent} />
      <Notes invoice={invoice} />
    </div>
  );
}

function Modern({
  invoice,
  dateFormat,
  totals,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  totals: Totals;
}) {
  const accent = invoice.accentColor;
  return (
    <div>
      <div className="-mx-10 -mt-10 h-2" style={{ background: accent }} />
      <div className="mt-6 mb-5 flex items-start justify-between">
        <div>
          <Logo src={invoice.business.logoDataUrl} />
          <div className="mt-2 text-base font-semibold">{invoice.business.businessName || "Your business"}</div>
        </div>
        <div className="text-2xl font-semibold" style={{ color: accent }}>
          Invoice
        </div>
      </div>
      <div className="mb-4 grid grid-cols-2 gap-4">
        <div>
          <div className="text-neutral-500">Invoice number</div>
          <div>{invoice.number}</div>
          <div className="mt-2 text-neutral-500">Issue date</div>
          <div>{formatDate(invoice.issueDate, dateFormat)}</div>
        </div>
        <div>
          <div className="text-neutral-500">Due date</div>
          <div>{formatDate(invoice.dueDate, dateFormat)}</div>
          <div className="mt-2 text-neutral-500">Client</div>
          <div>{invoice.client.companyName || invoice.client.name}</div>
        </div>
      </div>
      <Table invoice={invoice} totals={totals} accent={accent} />
      <Totals invoice={invoice} totals={totals} accent={accent} />
      <Notes invoice={invoice} />
    </div>
  );
}

function Studio({
  invoice,
  dateFormat,
  totals,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  totals: Totals;
}) {
  const accent = invoice.accentColor;
  return (
    <div>
      <div className="mb-6 flex gap-4">
        <div className="w-2 self-stretch" style={{ background: accent }} />
        <div className="flex-1">
          <div className="text-[11px] tracking-[0.2em]" style={{ color: accent }}>
            STUDIO INVOICE
          </div>
          <div className="mt-1 text-2xl font-semibold">{invoice.business.businessName || "Your business"}</div>
          <div>{invoice.business.contactName}</div>
        </div>
        <Logo src={invoice.business.logoDataUrl} />
      </div>
      <div className="mb-4 flex justify-between">
        <div>
          <div className="font-semibold">Prepared for</div>
          <div>{invoice.client.companyName || invoice.client.name}</div>
          <Address text={invoice.client.billingAddress} />
        </div>
        <Meta invoice={invoice} dateFormat={dateFormat} />
      </div>
      <Table invoice={invoice} totals={totals} accent={accent} />
      <Totals invoice={invoice} totals={totals} accent={accent} />
      <Notes invoice={invoice} />
    </div>
  );
}

function Classic({
  invoice,
  dateFormat,
  totals,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  totals: Totals;
}) {
  const accent = invoice.accentColor;
  return (
    <div className="border p-5" style={{ borderColor: accent }}>
      <div className="mb-3 text-center">
        <div className="flex justify-center">
          <Logo src={invoice.business.logoDataUrl} />
        </div>
        <div className="mt-2 text-base font-semibold">{invoice.business.businessName || "Your business"}</div>
        <Address text={invoice.business.address} />
      </div>
      <div className="mb-4 border-y py-2 text-center tracking-[0.3em]" style={{ borderColor: accent }}>
        INVOICE
      </div>
      <div className="mb-4 flex justify-between">
        <div>
          <div className="font-semibold">Bill to</div>
          <div>{invoice.client.companyName || invoice.client.name}</div>
          <Address text={invoice.client.billingAddress} />
        </div>
        <Meta invoice={invoice} dateFormat={dateFormat} />
      </div>
      <Table invoice={invoice} totals={totals} accent={accent} />
      <Totals invoice={invoice} totals={totals} accent={accent} />
      <Notes invoice={invoice} />
    </div>
  );
}

function Bold({
  invoice,
  dateFormat,
  totals,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
  totals: Totals;
}) {
  const accent = invoice.accentColor;
  return (
    <div>
      <div className="text-5xl font-bold tracking-tight">INVOICE</div>
      <div className="mb-5 text-sm" style={{ color: accent }}>
        {invoice.number}
      </div>
      <div className="mb-5 flex justify-between">
        <div>
          <Logo src={invoice.business.logoDataUrl} />
          <div className="mt-2 font-semibold">{invoice.business.businessName || "Your business"}</div>
          <Address text={invoice.business.address} />
        </div>
        <div>
          <div className="font-semibold">Billed to</div>
          <div>{invoice.client.companyName || invoice.client.name}</div>
          <Address text={invoice.client.billingAddress} />
          <div className="mt-2">Due {formatDate(invoice.dueDate, dateFormat)}</div>
        </div>
      </div>
      <Table invoice={invoice} totals={totals} accent={accent} />
      <div className="mt-5 flex justify-between px-4 py-3 text-white" style={{ background: accent }}>
        <span className="font-semibold">Balance due</span>
        <span className="font-semibold">{formatMoney(totals.balanceMinor, invoice.currency)}</span>
      </div>
      <Totals invoice={invoice} totals={totals} accent={accent} />
      <Notes invoice={invoice} />
    </div>
  );
}
