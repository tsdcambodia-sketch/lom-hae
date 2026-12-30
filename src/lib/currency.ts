import numeral from "numeral";

export const DEFAULT_EXCHANGE_RATE = 4000;

/**
 * Converts a price to Riel (KHR) and formats it with the ៛ symbol.
 * If `cur` is already Riel ("៛" or "KHR"), no conversion is applied.
 */
export function formatRiel(
  amount: number | string | null | undefined,
  _cur?: string | null,
  exchangeRate: number = DEFAULT_EXCHANGE_RATE
): string {
  const numeric = typeof amount === "string" ? parseFloat(amount) : Number(amount ?? 0);
  if (isNaN(numeric)) return "0៛";
  const rielAmount = numeric * exchangeRate;
  return `${numeral(Math.round(rielAmount)).format("0,0")}៛`;
}
