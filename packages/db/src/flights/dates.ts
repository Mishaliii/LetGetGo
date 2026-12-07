const KOLKATA_TIME_ZONE = "Asia/Kolkata";

function getKolkataDateParts(now: Date = new Date()): {
  year: number;
  month: number;
  day: number;
} {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: KOLKATA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  const iso = formatter.format(now);
  const [y, m, d] = iso.split("-").map((v) => parseInt(v, 10));
  return { year: y!, month: m!, day: d! };
}

export function getKolkataTodayIsoDate(now: Date = new Date()): string {
  const { year, month, day } = getKolkataDateParts(now);
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const utcMs = Date.UTC(
    parseInt(match[1]!, 10),
    parseInt(match[2]!, 10) - 1,
    parseInt(match[3]!, 10) + days
  );
  const d = new Date(utcMs);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function getKolkataTomorrowIsoDate(now: Date = new Date()): string {
  return addDaysToIsoDate(getKolkataTodayIsoDate(now), 1);
}

/**
 * Generates the 7-day Fare Calendar window starting at `selectedDate` or today
 * in Asia/Kolkata, whichever is later. Never emits a date before today (IST).
 */
export function getFareCalendarDates(
  selectedDate?: string | null,
  now: Date = new Date()
): string[] {
  const todayIso = getKolkataTodayIsoDate(now);
  const isValidIso =
    typeof selectedDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate);
  const startIso = isValidIso && selectedDate >= todayIso ? selectedDate : todayIso;

  return Array.from({ length: 7 }, (_, i) => addDaysToIsoDate(startIso, i));
}

/**
 * Formats an ISO date string (e.g. "2026-12-08") as readable text in
 * Asia/Kolkata, such as "Tue 8 Dec".
 */
export function formatFlightDateReadable(isoDate?: string | null): string {
  if (!isoDate) return "";
  const match = isoDate.match(/(\d{4}-\d{2}-\d{2})/);
  if (!match) return isoDate;
  const dateObj = new Date(`${match[1]}T00:00:00+05:30`);
  if (Number.isNaN(dateObj.getTime())) return isoDate;

  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: KOLKATA_TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short"
  }).formatToParts(dateObj);

  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const day = parts.find((p) => p.type === "day")?.value || "";
  const month = parts.find((p) => p.type === "month")?.value || "";
  return `${weekday} ${day} ${month}`.trim();
}
