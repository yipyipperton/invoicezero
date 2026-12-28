import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { DateFormat, Invoice } from "../types/models";
import { formatDate } from "../lib/dates";
import { pdfFontFamily } from "../lib/templates";
import {
  Lines,
  Logo,
  MetaLine,
  NotesBlock,
  PaidStamp,
  TableHeader,
  TableRows,
  TotalsBlock,
  money,
  pdfTotals,
} from "./shared";

const pageBase = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingHorizontal: 40,
    fontSize: 9,
    color: "#171717",
  },
});

export function InvoiceDocument({
  invoice,
  dateFormat,
}: {
  invoice: Invoice;
  dateFormat: DateFormat;
}) {
  const totals = pdfTotals(invoice);
  const fontFamily = pdfFontFamily(invoice.fontId);
  const size = invoice.paperSize === "letter" ? "LETTER" : "A4";
  const accent = invoice.accentColor || "#171717";

  return (
    <Document
      title={`Invoice ${invoice.number}`}
      author={invoice.business.businessName || "Invoice"}
    >
      <Page size={size} style={[pageBase.page, { fontFamily }]}>
        {invoice.templateId === "minimal" ? (
          <Minimal invoice={invoice} dateFormat={dateFormat} accent={accent} totals={totals} />
        ) : null}
        {invoice.templateId === "executive" ? (
          <Executive invoice={invoice} dateFormat={dateFormat} accent={accent} totals={totals} />
        ) : null}
        {invoice.templateId === "modern" ? (
          <Modern invoice={invoice} dateFormat={dateFormat} accent={accent} totals={totals} />
        ) : null}
        {invoice.templateId === "studio" ? (
          <Studio invoice={invoice} dateFormat={dateFormat} accent={accent} totals={totals} />
        ) : null}
        {invoice.templateId === "classic" ? (
          <Classic invoice={invoice} dateFormat={dateFormat} accent={accent} totals={totals} />
        ) : null}
        {invoice.templateId === "bold" ? (
          <Bold invoice={invoice} dateFormat={dateFormat} accent={accent} totals={totals} />
        ) : null}
        <PaidStamp show={invoice.showPaidStamp || invoice.status === "paid"} />
      </Page>
    </Document>
  );
}

type TemplateProps = {
  invoice: Invoice;
  dateFormat: DateFormat;
  accent: string;
  totals: ReturnType<typeof pdfTotals>;
};

function Minimal({ invoice, dateFormat, accent, totals }: TemplateProps) {
  return (
    <View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 28 }}>
        <View>
          <Logo src={invoice.business.logoDataUrl} />
          <Text style={{ fontSize: 12, fontWeight: 700, marginTop: 8 }}>
            {invoice.business.businessName || "Your business"}
          </Text>
          <Lines text={invoice.business.address} />
          {invoice.business.email ? <Text>{invoice.business.email}</Text> : null}
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 18, letterSpacing: 2 }}>INVOICE</Text>
          <MetaLine invoice={invoice} dateFormat={dateFormat} />
        </View>
      </View>
      <View style={{ marginBottom: 18 }}>
        <Text style={{ fontSize: 8, letterSpacing: 1, marginBottom: 4 }}>BILL TO</Text>
        <Text style={{ fontWeight: 700 }}>{invoice.client.companyName || invoice.client.name}</Text>
        {invoice.client.companyName && invoice.client.name ? <Text>{invoice.client.name}</Text> : null}
        <Lines text={invoice.client.billingAddress} />
      </View>
      <TableHeader color={accent} />
      <TableRows invoice={invoice} totals={totals} />
      <View style={{ marginTop: 16 }}>
        <TotalsBlock invoice={invoice} totals={totals} accent={accent} />
      </View>
      <NotesBlock invoice={invoice} />
    </View>
  );
}

function Executive({ invoice, dateFormat, accent, totals }: TemplateProps) {
  return (
    <View>
      <View
        style={{
          backgroundColor: accent,
          color: "white",
          padding: 16,
          marginHorizontal: -40,
          marginTop: -40,
          marginBottom: 20,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Logo src={invoice.business.logoDataUrl} />
          <Text style={{ fontSize: 13, fontWeight: 700, color: "white", marginTop: 6 }}>
            {invoice.business.businessName || "Your business"}
          </Text>
          <Text style={{ color: "white" }}>{invoice.business.email}</Text>
        </View>
        <View>
          <Text style={{ color: "white", fontSize: 16, fontWeight: 700 }}>INVOICE</Text>
          <Text style={{ color: "white" }}>{invoice.number}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 16 }}>
        <View style={{ width: "48%" }}>
          <Text style={{ fontWeight: 700, marginBottom: 4 }}>From</Text>
          <Lines text={invoice.business.address} />
          <Text>{invoice.business.phone}</Text>
          {invoice.business.taxId ? <Text>Tax ID {invoice.business.taxId}</Text> : null}
        </View>
        <View style={{ width: "48%", backgroundColor: "#f4f4f2", padding: 10 }}>
          <Text style={{ fontWeight: 700, marginBottom: 4 }}>Summary</Text>
          <Text>Issued {formatDate(invoice.issueDate, dateFormat)}</Text>
          <Text>Due {formatDate(invoice.dueDate, dateFormat)}</Text>
          <Text>Amount due {money(invoice, totals.balanceMinor)}</Text>
        </View>
      </View>
      <Text style={{ fontWeight: 700 }}>Bill to</Text>
      <Text>{invoice.client.companyName || invoice.client.name}</Text>
      <Lines text={invoice.client.billingAddress} />
      <View style={{ marginTop: 14 }}>
        <TableHeader color={accent} />
        <TableRows invoice={invoice} totals={totals} />
      </View>
      <View style={{ marginTop: 16 }}>
        <TotalsBlock invoice={invoice} totals={totals} accent={accent} />
      </View>
      <NotesBlock invoice={invoice} />
    </View>
  );
}

function Modern({ invoice, dateFormat, accent, totals }: TemplateProps) {
  return (
    <View>
      <View style={{ height: 6, backgroundColor: accent, marginHorizontal: -40, marginTop: -40 }} />
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 22, marginBottom: 18 }}>
        <View>
          <Logo src={invoice.business.logoDataUrl} />
          <Text style={{ fontSize: 14, fontWeight: 700, marginTop: 8 }}>
            {invoice.business.businessName || "Your business"}
          </Text>
        </View>
        <Text style={{ fontSize: 22, fontWeight: 700, color: accent }}>Invoice</Text>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 16 }}>
        <View style={{ width: "50%" }}>
          <Text style={{ color: "#666", marginBottom: 3 }}>Invoice number</Text>
          <Text>{invoice.number}</Text>
          <Text style={{ color: "#666", marginTop: 6, marginBottom: 3 }}>Issue date</Text>
          <Text>{formatDate(invoice.issueDate, dateFormat)}</Text>
        </View>
        <View style={{ width: "50%" }}>
          <Text style={{ color: "#666", marginBottom: 3 }}>Due date</Text>
          <Text>{formatDate(invoice.dueDate, dateFormat)}</Text>
          <Text style={{ color: "#666", marginTop: 6, marginBottom: 3 }}>Client</Text>
          <Text>{invoice.client.companyName || invoice.client.name}</Text>
        </View>
      </View>
      <TableHeader color={accent} />
      <TableRows invoice={invoice} totals={totals} />
      <View style={{ marginTop: 16 }}>
        <TotalsBlock invoice={invoice} totals={totals} accent={accent} />
      </View>
      <NotesBlock invoice={invoice} />
    </View>
  );
}

function Studio({ invoice, dateFormat, accent, totals }: TemplateProps) {
  return (
    <View>
      <View style={{ flexDirection: "row", marginBottom: 24 }}>
        <View style={{ width: 8, backgroundColor: accent, marginRight: 16 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, letterSpacing: 2, color: accent }}>STUDIO INVOICE</Text>
          <Text style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>
            {invoice.business.businessName || "Your business"}
          </Text>
          <Text style={{ marginTop: 4 }}>{invoice.business.contactName}</Text>
        </View>
        <Logo src={invoice.business.logoDataUrl} width={72} height={72} />
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 16 }}>
        <View>
          <Text style={{ fontWeight: 700 }}>Prepared for</Text>
          <Text>{invoice.client.companyName || invoice.client.name}</Text>
          <Lines text={invoice.client.billingAddress} />
        </View>
        <MetaLine invoice={invoice} dateFormat={dateFormat} />
      </View>
      <TableHeader color={accent} />
      <TableRows invoice={invoice} totals={totals} />
      <View style={{ marginTop: 16 }}>
        <TotalsBlock invoice={invoice} totals={totals} accent={accent} />
      </View>
      <NotesBlock invoice={invoice} />
    </View>
  );
}

function Classic({ invoice, dateFormat, accent, totals }: TemplateProps) {
  return (
    <View style={{ borderWidth: 1, borderColor: accent, padding: 16 }}>
      <View style={{ alignItems: "center", marginBottom: 12 }}>
        <Logo src={invoice.business.logoDataUrl} />
        <Text style={{ fontSize: 14, fontWeight: 700, marginTop: 6 }}>
          {invoice.business.businessName || "Your business"}
        </Text>
        <Lines text={invoice.business.address} />
      </View>
      <View
        style={{
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderColor: accent,
          paddingVertical: 6,
          marginBottom: 12,
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 13, letterSpacing: 3 }}>INVOICE</Text>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
        <View>
          <Text style={{ fontWeight: 700 }}>Bill to</Text>
          <Text>{invoice.client.companyName || invoice.client.name}</Text>
          <Lines text={invoice.client.billingAddress} />
        </View>
        <MetaLine invoice={invoice} dateFormat={dateFormat} />
      </View>
      <TableHeader color={accent} />
      <TableRows invoice={invoice} totals={totals} />
      <View style={{ marginTop: 16 }}>
        <TotalsBlock invoice={invoice} totals={totals} accent={accent} />
      </View>
      <NotesBlock invoice={invoice} />
    </View>
  );
}

function Bold({ invoice, dateFormat, accent, totals }: TemplateProps) {
  return (
    <View>
      <Text style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1 }}>INVOICE</Text>
      <Text style={{ fontSize: 12, marginBottom: 16, color: accent }}>{invoice.number}</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 18 }}>
        <View>
          <Logo src={invoice.business.logoDataUrl} />
          <Text style={{ fontWeight: 700, marginTop: 6 }}>
            {invoice.business.businessName || "Your business"}
          </Text>
          <Lines text={invoice.business.address} />
        </View>
        <View>
          <Text style={{ fontWeight: 700 }}>Billed to</Text>
          <Text>{invoice.client.companyName || invoice.client.name}</Text>
          <Lines text={invoice.client.billingAddress} />
          <Text style={{ marginTop: 6 }}>Due {formatDate(invoice.dueDate, dateFormat)}</Text>
        </View>
      </View>
      <TableHeader color={accent} />
      <TableRows invoice={invoice} totals={totals} />
      <View
        style={{
          marginTop: 18,
          backgroundColor: accent,
          padding: 12,
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ color: "white", fontWeight: 700 }}>Balance due</Text>
        <Text style={{ color: "white", fontWeight: 700, fontSize: 12 }}>
          {money(invoice, totals.balanceMinor)}
        </Text>
      </View>
      <View style={{ marginTop: 12 }}>
        <TotalsBlock invoice={invoice} totals={totals} accent={accent} />
      </View>
      <NotesBlock invoice={invoice} />
    </View>
  );
}
