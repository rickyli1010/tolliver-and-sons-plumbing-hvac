// Opening hours and arrival windows, worked out in Kansas City time.
// A "moment" is { day, minutes }: day 0 is Sunday, minutes count from midnight.

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function rowFor(hours, day) {
  const row = hours.week.find((entry) => entry.days.includes(day));
  if (!row) throw new Error(`hours.json has no row for day ${day}.`);
  return row;
}

// "7 am", "12:30 pm".
export function clockLabel(minutes) {
  const hours = Math.floor(minutes / 60) % 24;
  const rest = minutes % 60;
  const suffix = hours < 12 ? 'am' : 'pm';
  const shown = hours % 12 === 0 ? 12 : hours % 12;
  return rest ? `${shown}:${String(rest).padStart(2, '0')} ${suffix}` : `${shown} ${suffix}`;
}

// "7 to 9 am", "11 am to 1 pm".
export function rangeLabel(start, end) {
  const from = clockLabel(start);
  const to = clockLabel(end);
  const sameHalf = (start < 720) === (end < 720) && end !== 720;
  return sameHalf ? `${from.replace(/ [ap]m$/, '')} to ${to}` : `${from} to ${to}`;
}

export function hoursLabel(row) {
  return row.open ? rangeLabel(toMinutes(row.open), toMinutes(row.close)) : 'Closed';
}

// "Monday to Friday", "Saturday".
export function daysLabel(days) {
  if (days.length === 1) return DAY_NAMES[days[0]];
  return `${DAY_NAMES[days[0]]} to ${DAY_NAMES[days.at(-1)]}`;
}

export function windowsFor(hours, day) {
  const row = rowFor(hours, day);
  if (!row.open) return [];
  const close = toMinutes(row.close);
  const windows = [];
  for (let start = toMinutes(row.open); start + hours.windowMinutes <= close; start += hours.windowMinutes) {
    windows.push({ start, end: start + hours.windowMinutes });
  }
  return windows;
}

// The next arrival windows that start at least leadMinutes from now, up to a week ahead.
export function nextWindows(hours, now, count = 3) {
  const found = [];
  for (let ahead = 0; ahead < 7 && found.length < count; ahead += 1) {
    const day = (now.day + ahead) % 7;
    for (const window of windowsFor(hours, day)) {
      if (ahead === 0 && window.start < now.minutes + hours.leadMinutes) continue;
      const when = ahead === 0 ? 'Today' : ahead === 1 ? 'Tomorrow' : DAY_NAMES[day];
      found.push({ ...window, day, ahead, label: `${when}, ${rangeLabel(window.start, window.end)}` });
      if (found.length === count) break;
    }
  }
  return found;
}

export function isOpen(hours, now) {
  const row = rowFor(hours, now.day);
  return Boolean(row.open) && now.minutes >= toMinutes(row.open) && now.minutes < toMinutes(row.close);
}

// The current moment on the business's own clock, whatever the visitor's time zone.
export function momentIn(timeZone, date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(date)
      .map((part) => [part.type, part.value])
  );
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  return { day, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}
