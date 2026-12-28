import type { Invoice, InvoiceTotals } from "../types/models";
import { currencyDecimals } from "./currency";
import {
  applyBps,
  clampNonNegative,
  multiplyQuantityByPrice,
  parseMoneyToMinor,
  parsePercentToBps,
  parseQuantityToMilli,
} from "./money";

export function calculateInvoice(invoice: Invoice): InvoiceTotals {
  const currency = invoice.currency;
  const decimals = currencyDecimals(currency);

  const lines = invoice.lineItems.map((item) => {
    const quantityMilli = parseQuantityToMilli(item.quantity);
    const unitPriceMinor = parseMoneyToMinor(item.unitPrice, currency);
    const amountMinor = multiplyQuantityByPrice(quantityMilli, unitPriceMinor);
    const taxRateBps = parsePercentToBps(item.taxRate);
    return {
      id: item.id,
      quantityMilli,
      unitPriceMinor,
      amountMinor,
      taxRateBps,
      taxMinor: 0n,
    };
  });

  const subtotalMinor = lines.reduce((sum, line) => sum + line.amountMinor, 0n);

  let discountMinor = 0n;
  if (invoice.discountType === "percent") {
    discountMinor = applyBps(subtotalMinor, parsePercentToBps(invoice.discountValue));
  } else {
    discountMinor = parseMoneyToMinor(invoice.discountValue, currency);
  }
  if (discountMinor < 0n) {
    discountMinor = 0n;
  }
  if (subtotalMinor >= 0n && discountMinor > subtotalMinor) {
    discountMinor = subtotalMinor;
  }
  if (subtotalMinor < 0n) {
    discountMinor = 0n;
  }

  const taxableMinor = subtotalMinor - discountMinor;

  const discountedLineAmounts = allocateDiscount(lines.map((line) => line.amountMinor), discountMinor, subtotalMinor);
  let lineTaxMinor = 0n;
  lines.forEach((line, index) => {
    const taxableLine = discountedLineAmounts[index] ?? 0n;
    line.taxMinor = applyBps(taxableLine, line.taxRateBps);
    lineTaxMinor += line.taxMinor;
  });

  const invoiceTaxMinor = applyBps(taxableMinor, parsePercentToBps(invoice.invoiceTaxRate));

  const fees = invoice.fees.map((fee) => {
    const amountMinor = parseMoneyToMinor(fee.amount, currency);
    const taxRateBps = parsePercentToBps(fee.taxRate);
    return {
      id: fee.id,
      amountMinor,
      taxRateBps,
      taxMinor: applyBps(amountMinor, taxRateBps),
    };
  });

  const feeMinor = fees.reduce((sum, fee) => sum + fee.amountMinor, 0n);
  const feeTaxMinor = fees.reduce((sum, fee) => sum + fee.taxMinor, 0n);
  const taxMinor = lineTaxMinor + invoiceTaxMinor + feeTaxMinor;
  const grandTotalMinor = taxableMinor + taxMinor + feeMinor;
  const amountPaidMinor = clampNonNegative(parseMoneyToMinor(invoice.amountPaid, currency));
  const balanceMinor = grandTotalMinor - amountPaidMinor;

  return {
    currency,
    decimals,
    lines,
    fees,
    subtotalMinor,
    discountMinor,
    taxableMinor,
    lineTaxMinor,
    invoiceTaxMinor,
    feeMinor,
    feeTaxMinor,
    taxMinor,
    grandTotalMinor,
    amountPaidMinor,
    balanceMinor,
  };
}

function allocateDiscount(
  amounts: bigint[],
  discountMinor: bigint,
  subtotalMinor: bigint,
): bigint[] {
  if (discountMinor === 0n || subtotalMinor === 0n) {
    return amounts.slice();
  }
  const allocated: bigint[] = [];
  let remaining = discountMinor;
  amounts.forEach((amount, index) => {
    if (index === amounts.length - 1) {
      allocated.push(amount - remaining);
      return;
    }
    const share = (discountMinor * amount) / subtotalMinor;
    allocated.push(amount - share);
    remaining -= share;
  });
  return allocated;
}

export function totalsEqual(a: InvoiceTotals, b: InvoiceTotals): boolean {
  return (
    a.subtotalMinor === b.subtotalMinor &&
    a.discountMinor === b.discountMinor &&
    a.taxMinor === b.taxMinor &&
    a.grandTotalMinor === b.grandTotalMinor &&
    a.balanceMinor === b.balanceMinor
  );
}
