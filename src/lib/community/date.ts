export function parseTehranDate(value: string | null | undefined) {
  if (!value) return null;
  const source = value.includes(" ") && !value.includes("T") ? value.replace(" ", "T") : value;
  const normalized = /(?:Z|[+-]\d{2}:\d{2})$/i.test(source)
    ? source
    : source.length === 10
      ? `${source}T00:00:00+03:30`
      : `${source.length === 16 ? `${source}:00` : source}+03:30`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatTehranDate(value: string, options: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" }) {
  const date = parseTehranDate(value);
  if (!date) return value;
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { ...options, timeZone: "Asia/Tehran" }).format(date);
}

export function formatTehranTime(value: string) {
  const date = parseTehranDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tehran" }).format(date);
}

export function formatGregorianKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

export function getPersianParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", year: "numeric", month: "long", day: "numeric" });
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value || "";
  return { year: get("year"), month: get("month"), day: get("day"), monthKey: `${get("year")}-${get("month")}` };
}
