import type { Invoice } from "../types/models";
import { formatInvoiceNumber } from "./defaults";

export function parseSequence(number: string, prefix: string): number | null {
  if (!number.startsWith(prefix)) {
    return null;
  }
  const rest = number.slice(prefix.length);
  if (!/^\d+$/.test(rest)) {
    return null;
  }
  return Number(rest);
}

export function nextSequenceFromInvoices(
  invoices: Invoice[],
  prefix: string,
  fallback: number,
): number {
  let max = fallback - 1;
  for (const invoice of invoices) {
    const sequence = parseSequence(invoice.number, prefix);
    if (sequence !== null && sequence > max) {
      max = sequence;
    }
  }
  return Math.max(fallback, max + 1);
}

export function allocateInvoiceNumber(
  invoices: Invoice[],
  prefix: string,
  fallback: number,
): { number: string; nextSequence: number } {
  const sequence = nextSequenceFromInvoices(invoices, prefix, fallback);
  return {
    number: formatInvoiceNumber(prefix, sequence),
    nextSequence: sequence + 1,
  };
}
