export function formatNaira(amount) {
  const n = Number(amount || 0);
  return `\u20A6${n.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
