import { currencyDecimals, getCurrency, minorFactor } from "./currency";

const QUANTITY_SCALE = 1000n;
const BPS_SCALE = 10000n;

export function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value;
}

export function divRoundHalfUp(numerator: bigint, denominator: bigint): bigint {
  if (denominator === 0n) {
    throw new Error("Division by zero");
  }
  const negative = numerator < 0n !== denominator < 0n;
  const n = absBigInt(numerator);
  const d = absBigInt(denominator);
  const quotient = n / d;
  const remainder = n % d;
  const rounded = remainder * 2n >= d ? quotient + 1n : quotient;
  return negative ? -rounded : rounded;
}

function normalizeNumericInput(raw: string): string {
  return raw.trim().replace(/\s/g, "").replace(/,/g, "");
}

export function parseScaledInteger(
  raw: string,
  scaleDigits: number,
): bigint | null {
  const normalized = normalizeNumericInput(raw);
  if (normalized === "" || normalized === "-" || normalized === "." || normalized === "-.") {
    return 0n;
  }
  if (!/^-?\d*(\.\d*)?$/.test(normalized)) {
    return null;
  }
  const negative = normalized.startsWith("-");
  const unsigned = negative ? normalized.slice(1) : normalized;
  const [wholePart, fractionPart = ""] = unsigned.split(".");
  const whole = wholePart === "" ? "0" : wholePart;
  if (!/^\d+$/.test(whole)) {
    return null;
  }
  const padded = (fractionPart + "0".repeat(scaleDigits + 1)).slice(0, scaleDigits + 1);
  const kept = padded.slice(0, scaleDigits);
  const nextDigit = padded.slice(scaleDigits, scaleDigits + 1);
  let scaled = BigInt(whole) * 10n ** BigInt(scaleDigits) + BigInt(kept || "0");
  if (nextDigit && Number(nextDigit) >= 5) {
    scaled += 1n;
  }
  return negative ? -scaled : scaled;
}

export function parseMoneyToMinor(raw: string, currency: string): bigint {
  const decimals = currencyDecimals(currency);
  return parseScaledInteger(raw, decimals) ?? 0n;
}

export function parseQuantityToMilli(raw: string): bigint {
  return parseScaledInteger(raw, 3) ?? 0n;
}

export function parsePercentToBps(raw: string): bigint {
  return parseScaledInteger(raw, 2) ?? 0n;
}

export function minorToDecimalString(minor: bigint, currency: string): string {
  const decimals = currencyDecimals(currency);
  const negative = minor < 0n;
  const value = absBigInt(minor);
  const factor = 10n ** BigInt(decimals);
  const whole = value / factor;
  const fraction = value % factor;
  const fractionText =
    decimals === 0 ? "" : `.${fraction.toString().padStart(decimals, "0")}`;
  return `${negative ? "-" : ""}${whole.toString()}${fractionText}`;
}

export function formatMoney(minor: bigint, currency: string): string {
  const info = getCurrency(currency);
  const amount = Number(minor) / Number(minorFactor(currency));
  try {
    return new Intl.NumberFormat(info.locale, {
      style: "currency",
      currency: info.code,
      minimumFractionDigits: info.decimals,
      maximumFractionDigits: info.decimals,
    }).format(amount);
  } catch {
    return `${info.code} ${minorToDecimalString(minor, currency)}`;
  }
}

export function formatQuantity(milli: bigint): string {
  const negative = milli < 0n;
  const value = absBigInt(milli);
  const whole = value / QUANTITY_SCALE;
  const fraction = value % QUANTITY_SCALE;
  if (fraction === 0n) {
    return `${negative ? "-" : ""}${whole.toString()}`;
  }
  const fractionText = fraction.toString().padStart(3, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole.toString()}.${fractionText}`;
}

export function multiplyQuantityByPrice(
  quantityMilli: bigint,
  unitPriceMinor: bigint,
): bigint {
  return divRoundHalfUp(quantityMilli * unitPriceMinor, QUANTITY_SCALE);
}

export function applyBps(amountMinor: bigint, rateBps: bigint): bigint {
  return divRoundHalfUp(amountMinor * rateBps, BPS_SCALE);
}

export function clampNonNegative(value: bigint): bigint {
  return value < 0n ? 0n : value;
}

export { QUANTITY_SCALE, BPS_SCALE };
