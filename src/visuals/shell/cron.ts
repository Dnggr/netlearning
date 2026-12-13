// Reading the five time fields of a crontab line into plain words. Shared by the practice
// terminal's crontab command and the cron builder diagram. No React in here.

export type CronCheck = { ok: true; when: string; command: string } | { ok: false; problem: string };

const FIELDS = [
  { name: "minute", low: 0, high: 59 },
  { name: "hour", low: 0, high: 23 },
  { name: "day of the month", low: 1, high: 31 },
  { name: "month", low: 1, high: 12 },
  { name: "day of the week", low: 0, high: 7 },
];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORTCUTS: Record<string, string> = { "@reboot": "once, every time the machine starts", "@hourly": "at the start of every hour", "@daily": "every day at midnight", "@weekly": "every Sunday at midnight", "@monthly": "at midnight on the 1st of every month" };

// Each field is *, a number, a list (1,15), a range (1-5) or a step (*/15).
function valid(text: string, low: number, high: number): boolean {
  return text.split(",").every((part) => {
    const found = /^(\*|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/.exec(part);
    if (!found) return false;
    const [, , from, to, step] = found;
    if (step !== undefined && +step < 1) return false;
    if (from === undefined) return true;
    return +from >= low && +from <= high && (to === undefined || (+to >= +from && +to <= high));
  });
}

const two = (n: string) => n.padStart(2, "0");
const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
const named = (text: string, names: string[]) =>
  list(text.split(",").map((part) => (/^\d+-\d+$/.test(part) ? `${names[+part.split("-")[0]]} to ${names[+part.split("-")[1]]}` : names[+part] ?? part)));

// Plain words for the time fields of a line, such as "at 02:30, every day".
export function describe(fields: string[]): string {
  const [minute, hour, day, month, week] = fields;
  let time: string;
  if (/^\d+$/.test(minute) && /^\d+$/.test(hour)) time = `at ${two(hour)}:${two(minute)}`;
  else if (/^\d+$/.test(minute) && hour === "*") time = minute === "0" ? "at the start of every hour" : `at ${minute} minutes past every hour`;
  else if (/^\*\/\d+$/.test(minute) && hour === "*") time = `every ${minute.slice(2)} minutes`;
  else if (minute === "*" && hour === "*") time = "every minute";
  else if (/^\d+$/.test(minute) && /^\*\/\d+$/.test(hour)) time = `at ${minute} minutes past every ${hour.slice(2)} hours`;
  else if (/^\d+$/.test(minute) && /^[\d,-]+$/.test(hour)) time = `at ${two(minute)} minutes past hour ${hour}`;
  else time = `when the minute is ${minute} and the hour is ${hour}`;
  const days: string[] = [];
  if (day !== "*") days.push(`on day ${day} of the month`);
  if (week !== "*") days.push(`on ${named(week, DAYS)}`);
  if (month !== "*") days.push(`in ${named(month, MONTHS)}`);
  return `${time}, ${days.length ? days.join(", ") : "every day"}`;
}

export function checkLine(line: string): CronCheck {
  const words = line.trim().split(/\s+/);
  const shortcut = SHORTCUTS[words[0]];
  if (shortcut) return words.length > 1 ? { ok: true, when: shortcut, command: words.slice(1).join(" ") } : { ok: false, problem: `${words[0]} needs a command after it` };
  if (words.length < 6) return { ok: false, problem: "a line needs five time fields and then the command: minute hour day month weekday command" };
  for (let i = 0; i < 5; i++) {
    const field = FIELDS[i];
    if (!valid(words[i], field.low, field.high)) return { ok: false, problem: `bad ${field.name}: ${words[i]} (it must be *, or a number from ${field.low} to ${field.high})` };
  }
  return { ok: true, when: describe(words.slice(0, 5)), command: words.slice(5).join(" ") };
}

// The set of values a field allows, such as {0, 15, 30, 45} for */15 in the minute field.
function allowed(text: string, low: number, high: number): Set<number> {
  const out = new Set<number>();
  for (const part of text.split(",")) {
    const [, range, from, to, step] = /^(\*|(\d+)(?:-(\d+))?)(?:\/(\d+))?$/.exec(part) ?? [];
    if (!range) continue;
    const start = from === undefined ? low : +from;
    const end = from === undefined ? high : to === undefined ? (step ? high : start) : +to;
    for (let n = start; n <= end; n += step ? +step : 1) out.add(n === 7 && high === 7 ? 0 : n);
  }
  return out;
}

// The next times a schedule fires after a moment, found by stepping a minute at a time.
// When both day fields are restricted, cron runs on either one, so this does too.
export function nextRuns(fields: string[], from: Date, count = 3): Date[] {
  if (fields.length !== 5 || FIELDS.some((field, i) => !valid(fields[i], field.low, field.high))) return [];
  const [minutes, hours, days, months, weekdays] = fields.map((text, i) => allowed(text, FIELDS[i].low, FIELDS[i].high));
  const anyDay = fields[2] === "*";
  const anyWeekday = fields[4] === "*";
  const found: Date[] = [];
  const at = new Date(from);
  at.setSeconds(0, 0);
  for (let step = 0; step < 60 * 24 * 366 * 2 && found.length < count; step++) {
    at.setMinutes(at.getMinutes() + 1);
    if (!months.has(at.getMonth() + 1) || !hours.has(at.getHours()) || !minutes.has(at.getMinutes())) continue;
    const dayOk = days.has(at.getDate());
    const weekOk = weekdays.has(at.getDay());
    if (anyDay && anyWeekday ? true : anyDay ? weekOk : anyWeekday ? dayOk : dayOk || weekOk) found.push(new Date(at));
  }
  return found;
}
