import { Image, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { DateFormat, Invoice, InvoiceTotals } from "../types/models";
import { calculateInvoice } from "../lib/calculations";
import { formatDate } from "../lib/dates";
import { formatMoney, formatQuantity } from "../lib/money";

export function pdfTotals(invoice: Invoice): InvoiceTotals {
  return calculateInvoice(invoice);
}

export function money(invoice: Invoice, minor: bigint): string {
  return formatMoney(minor, invoice.currency);
}

export function Logo({
  src,
  width = 92,
  height = 36,
}: {
  src: string | null;
  width?: number;
  height?: number;
}) {
  if (!src) {
    return null;
  }
  return (
    <Image
      src={src}
      style={{ width, height, objectFit: "contain" }}
    />
  );
}

export function Lines({ text }: { text: string }) {
  if (!text.trim()) {
    return null;
  }
  return (
    <View>
      {text.split("\n").map((line, index) => (
        <Text key={`${line}-${index}`}>{line}</Text>
      ))}
    </View>
  );
}

export function PaidStamp({ show }: { show: boolean }) {
  if (!show) {
    return null;
  }
  return (
    <View
      style={{
        position: "absolute",
        top: 220,
        right: 48,
        borderWidth: 2,
        borderColor: "#15803d",
        paddingVertical: 6,
        paddingHorizontal: 12,
        transform: "rotate(-12deg)",
      }}
    >
      <Text style={{ color: "#15803d", fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>
        PAID
      </Text>
    </View>
  );
}

export function TotalsBlock({
  invoice,
  totals,
  accent,
}: {
  invoice: Invoice;
  totals: InvoiceTotals;
  accent: string;
}) {
  const rows: [string, string][] = [
    ["Subtotal", money(invoice, totals.subtotalMinor)],
  ];
  if (totals.discountMinor !== 0n) {
    rows.push(["Discount", `-${money(invoice, totals.discountMinor)}`]);
  }
  if (totals.lineTaxMinor !== 0n) {
    rows.push(["Item tax", money(invoice, totals.lineTaxMinor)]);
  }
  if (totals.invoiceTaxMinor !== 0n) {
    rows.push([`Tax (${invoice.invoiceTaxRate}%)`, money(invoice, totals.invoiceTaxMinor)]);
  }
  if (totals.feeMinor !== 0n) {
    rows.push(["Fees", money(invoice, totals.feeMinor)]);
  }
  if (totals.feeTaxMinor !== 0n) {
    rows.push(["Fee tax", money(invoice, totals.feeTaxMinor)]);
  }
  rows.push(["Total", money(invoice, totals.grandTotalMinor)]);
  if (totals.amountPaidMinor !== 0n) {
    rows.push(["Paid", money(invoice, totals.amountPaidMinor)]);
  }
  rows.push(["Balance due", money(invoice, totals.balanceMinor)]);

  return (
    <View style={{ width: 220, marginLeft: "auto" }}>
      {rows.map(([label, value], index) => {
        const emphasize = label === "Total" || label === "Balance due";
        return (
          <View
            key={label}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              paddingVertical: 4,
              borderTopWidth: index === rows.length - 2 ? 1 : 0,
              borderTopColor: accent,
            }}
          >
            <Text style={{ fontSize: emphasize ? 10 : 9, fontWeight: emphasize ? 700 : 400 }}>
              {label}
            </Text>
            <Text style={{ fontSize: emphasize ? 10 : 9, fontWeight: emphasize ? 700 : 400 }}>
              {value}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function NotesBlock({ invoice }: { invoice: Invoice }) {
  const blocks = [
    ["Payment instructions", invoice.paymentInstructions],
    ["Bank details", invoice.bankDetails],
    ["Notes", invoice.notes],
    ["Terms", invoice.terms],
  ].filter(([, value]) => value.trim());
  if (blocks.length === 0 && !invoice.footer.trim()) {
    return null;
  }
  return (
    <View style={{ marginTop: 18 }}>
      {blocks.map(([label, value]) => (
        <View key={label} style={{ marginBottom: 8 }}>
          <Text style={{ fontSize: 8, fontWeight: 700, marginBottom: 2 }}>{label}</Text>
          <Lines text={value} />
        </View>
      ))}
      {invoice.footer.trim() ? (
        <Text style={{ marginTop: 8, fontSize: 8, color: "#666" }}>{invoice.footer}</Text>
      ) : null}
    </View>
  );
}

export function MetaLine({
  invoice,
  dateFormat,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
}) {
  return (
    <View>
      <Text>Invoice {invoice.number}</Text>
      {invoice.poNumber ? <Text>PO {invoice.poNumber}</Text> : null}
      <Text>Issued {formatDate(invoice.issueDate, dateFormat)}</Text>
      <Text>Due {formatDate(invoice.dueDate, dateFormat)}</Text>
      {invoice.paymentTerms ? <Text>{invoice.paymentTerms}</Text> : null}
    </View>
  );
}

export const tableStyles = StyleSheet.create({
  header: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#171717",
    paddingBottom: 4,
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e5e5",
  },
  desc: { width: "40%", paddingRight: 6, fontSize: 9 },
  qty: { width: "12%", fontSize: 9, textAlign: "right" },
  price: { width: "16%", fontSize: 9, textAlign: "right" },
  tax: { width: "12%", fontSize: 9, textAlign: "right" },
  amount: { width: "20%", fontSize: 9, textAlign: "right" },
});

export function TableHeader({ color = "#171717" }: { color?: string }) {
  return (
    <View style={[tableStyles.header, { borderBottomColor: color }]} fixed>
      <Text style={[tableStyles.desc, { fontWeight: 700 }]}>Description</Text>
      <Text style={[tableStyles.qty, { fontWeight: 700 }]}>Qty</Text>
      <Text style={[tableStyles.price, { fontWeight: 700 }]}>Price</Text>
      <Text style={[tableStyles.tax, { fontWeight: 700 }]}>Tax</Text>
      <Text style={[tableStyles.amount, { fontWeight: 700 }]}>Amount</Text>
    </View>
  );
}

export function TableRows({ invoice, totals }: { invoice: Invoice; totals: InvoiceTotals }) {
  return (
    <View>
      {invoice.lineItems.map((item, index) => {
        const line = totals.lines[index];
        return (
          <View key={item.id} style={tableStyles.row} wrap={false}>
            <Text style={tableStyles.desc}>{item.description || "Item"}</Text>
            <Text style={tableStyles.qty}>{formatQuantity(line?.quantityMilli ?? 0n)}</Text>
            <Text style={tableStyles.price}>{money(invoice, line?.unitPriceMinor ?? 0n)}</Text>
            <Text style={tableStyles.tax}>{item.taxRate || "0"}%</Text>
            <Text style={tableStyles.amount}>{money(invoice, line?.amountMinor ?? 0n)}</Text>
          </View>
        );
      })}
    </View>
  );
}
