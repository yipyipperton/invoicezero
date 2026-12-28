import { pdf } from "@react-pdf/renderer";
import type { DateFormat, Invoice } from "../types/models";
import { InvoiceDocument } from "../pdf/InvoiceDocument";
import { registerPdfFonts } from "../pdf/registerFonts";
import { invoicePdfFilename } from "./filenames";

export async function renderInvoicePdfBlob(
  invoice: Invoice,
  dateFormat: DateFormat,
): Promise<Blob> {
  registerPdfFonts();
  return pdf(<InvoiceDocument invoice={invoice} dateFormat={dateFormat} />).toBlob();
}

export async function renderInvoicePdfBuffer(
  invoice: Invoice,
  dateFormat: DateFormat,
): Promise<Uint8Array> {
  registerPdfFonts();
  const instance = pdf(<InvoiceDocument invoice={invoice} dateFormat={dateFormat} />);
  const blob = await instance.toBlob();
  return new Uint8Array(await blob.arrayBuffer());
}

export async function downloadInvoicePdf(
  invoice: Invoice,
  dateFormat: DateFormat,
): Promise<void> {
  const blob = await renderInvoicePdfBlob(invoice, dateFormat);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = invoicePdfFilename(
    invoice.number,
    invoice.client.companyName || invoice.client.name,
  );
  link.click();
  URL.revokeObjectURL(url);
}
