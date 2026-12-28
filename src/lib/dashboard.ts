import type { Invoice, InvoiceStatus } from "../types/models";
import { calculateInvoice } from "./calculations";
import { inDateRange, isOverdue, monthKey } from "./dates";
import { todayIsoDate } from "./ids";

export interface CurrencyTotals {
  currency: string;
  invoicedMinor: bigint;
  receivedMinor: bigint;
  outstandingMinor: bigint;
  overdueMinor: bigint;
  overdueCount: number;
  invoiceCount: number;
}

export interface MonthlyActivity {
  month: string;
  currency: string;
  invoicedMinor: bigint;
  count: number;
}

export interface DashboardFilters {
  from: string | null;
  to: string | null;
  currency: string | "all";
}

export function effectiveStatus(invoice: Invoice, today = todayIsoDate()): InvoiceStatus {
  if (invoice.status === "paid" || invoice.status === "draft") {
    return invoice.status;
  }
  if (invoice.status === "overdue" || isOverdue(invoice.dueDate, invoice.status, today)) {
    return "overdue";
  }
  return invoice.status;
}

export function filterInvoices(
  invoices: Invoice[],
  filters: DashboardFilters,
): Invoice[] {
  return invoices.filter((invoice) => {
    if (!inDateRange(invoice.issueDate, filters.from, filters.to)) {
      return false;
    }
    if (filters.currency !== "all" && invoice.currency !== filters.currency) {
      return false;
    }
    return true;
  });
}

export function aggregateByCurrency(
  invoices: Invoice[],
  today = todayIsoDate(),
): CurrencyTotals[] {
  const map = new Map<string, CurrencyTotals>();
  for (const invoice of invoices) {
    const totals = calculateInvoice(invoice);
    const current = map.get(invoice.currency) ?? {
      currency: invoice.currency,
      invoicedMinor: 0n,
      receivedMinor: 0n,
      outstandingMinor: 0n,
      overdueMinor: 0n,
      overdueCount: 0,
      invoiceCount: 0,
    };
    current.invoiceCount += 1;
    current.invoicedMinor += totals.grandTotalMinor;
    current.receivedMinor += totals.amountPaidMinor;
    if (invoice.status !== "draft") {
      current.outstandingMinor += totals.balanceMinor > 0n ? totals.balanceMinor : 0n;
    }
    if (effectiveStatus(invoice, today) === "overdue") {
      current.overdueCount += 1;
      current.overdueMinor += totals.balanceMinor > 0n ? totals.balanceMinor : 0n;
    }
    map.set(invoice.currency, current);
  }
  return [...map.values()].sort((a, b) => a.currency.localeCompare(b.currency));
}

export function monthlyActivity(invoices: Invoice[]): MonthlyActivity[] {
  const map = new Map<string, MonthlyActivity>();
  for (const invoice of invoices) {
    const month = monthKey(invoice.issueDate);
    const key = `${month}:${invoice.currency}`;
    const current = map.get(key) ?? {
      month,
      currency: invoice.currency,
      invoicedMinor: 0n,
      count: 0,
    };
    current.count += 1;
    current.invoicedMinor += calculateInvoice(invoice).grandTotalMinor;
    map.set(key, current);
  }
  return [...map.values()].sort((a, b) => a.month.localeCompare(b.month) || a.currency.localeCompare(b.currency));
}

export function searchInvoices(
  invoices: Invoice[],
  query: string,
  client: string,
  status: InvoiceStatus | "all",
  from: string | null,
  to: string | null,
  today = todayIsoDate(),
): Invoice[] {
  const needle = query.trim().toLowerCase();
  return invoices.filter((invoice) => {
    if (client && invoice.client.companyName !== client && invoice.client.name !== client) {
      return false;
    }
    if (!inDateRange(invoice.issueDate, from, to)) {
      return false;
    }
    const statusValue = effectiveStatus(invoice, today);
    if (status !== "all" && statusValue !== status) {
      return false;
    }
    if (!needle) {
      return true;
    }
    const haystack = [
      invoice.number,
      invoice.client.name,
      invoice.client.companyName,
      invoice.business.businessName,
      invoice.poNumber,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}
