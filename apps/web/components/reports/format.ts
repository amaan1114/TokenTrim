import { formatUsd } from "@/utils/format";

export const usdOrDash = (n: number | null | undefined) => (n === null || n === undefined ? "—" : formatUsd(n));
export const pctOrDash = (n: number | null | undefined, digits = 1) =>
  n === null || n === undefined ? "—" : `${n.toFixed(digits)}%`;
