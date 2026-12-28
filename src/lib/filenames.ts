export function sanitizeFilenamePart(value: string): string {
  const cleaned = value
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
  return cleaned || "Client";
}

export function invoicePdfFilename(invoiceNumber: string, clientName: string): string {
  const number = sanitizeFilenamePart(invoiceNumber || "Invoice");
  const client = sanitizeFilenamePart(clientName || "Client");
  return `Invoice-${number}-${client}.pdf`;
}

export function backupFilename(date = new Date()): string {
  const stamp = date.toISOString().slice(0, 10);
  return `InvoiceZero-backup-${stamp}.json`;
}
