const usd0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const int = new Intl.NumberFormat("en-US");

/** Whole dollars for large values, cents for small ones. */
export function formatUsd(value: number): string {
  return Math.abs(value) >= 100 ? usd0.format(value) : usd2.format(value);
}
export function formatUsdExact(value: number): string {
  return usd2.format(value);
}
export function formatCompact(value: number): string {
  return compact.format(value);
}
export function formatInt(value: number): string {
  return int.format(value);
}
export function formatPercent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
