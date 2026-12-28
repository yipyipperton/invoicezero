import type { Invoice, InvoiceTotals, LineCalculation } from "../types/models";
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

  const discountedLineAmounts = allocateDiscount(lines, discountMinor, subtotalMinor);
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
  lines: Pick<LineCalculation, "id" | "amountMinor" | "taxRateBps">[],
  discountMinor: bigint,
  subtotalMinor: bigint,
): bigint[] {
  if (discountMinor === 0n || subtotalMinor <= 0n) {
    return lines.map((line) => line.amountMinor);
  }

  // Largest-remainder allocation in integer minor units. Use mathematical
  // floor (not BigInt's truncation toward zero) to preserve proportional
  // signed shares for existing credit lines as well as positive lines.
  // Zero-amount lines have zero remainder and cannot receive any discount.
  const shares = lines.map((line, index) => {
    const numerator = discountMinor * line.amountMinor;
    const remainder = numerator % subtotalMinor;
    const floor = numerator / subtotalMinor - (remainder < 0n ? 1n : 0n);
    return {
      index,
      id: line.id,
      taxRateBps: line.taxRateBps,
      share: floor,
      remainder: remainder < 0n ? remainder + subtotalMinor : remainder,
    };
  });

  let remaining = discountMinor - shares.reduce((sum, line) => sum + line.share, 0n);
  const ranked = shares.filter((line) => line.remainder > 0n).sort((a, b) => {
    if (a.remainder !== b.remainder) return a.remainder > b.remainder ? -1 : 1;
    // Stable IDs break ties independently of the displayed line order.
    if (a.id !== b.id) return a.id < b.id ? -1 : 1;
    // Defensive tie-break for duplicate IDs from an imported invoice.
    if (a.taxRateBps !== b.taxRateBps) return a.taxRateBps < b.taxRateBps ? -1 : 1;
    return 0;
  });
  for (const line of ranked) {
    if (remaining === 0n) break;
    line.share += 1n;
    remaining -= 1n;
  }

  // The shares sum exactly to the discount, and each rounded share is within
  // one minor unit of its proportional share. Preserve original row order.
  return shares.map((line) => lines[line.index].amountMinor - line.share);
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
