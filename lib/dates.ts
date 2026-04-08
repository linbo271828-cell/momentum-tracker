function pad(value: number) {
  return value.toString().padStart(2, '0');
}

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getTodayKey() {
  return toDateKey(new Date());
}

export function sortDateKeys(keys: string[]) {
  return [...keys].sort((a, b) => a.localeCompare(b));
}

export function getPastDateKeys(totalDays: number, endDate = new Date()) {
  const keys: string[] = [];
  const endDateAtMidnight = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());

  for (let offset = totalDays - 1; offset >= 0; offset -= 1) {
    const day = new Date(
      endDateAtMidnight.getFullYear(),
      endDateAtMidnight.getMonth(),
      endDateAtMidnight.getDate() - offset,
    );
    keys.push(toDateKey(day));
  }

  return keys;
}

export function formatDateForDisplay(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getMonthLabel(year: number, month: number) {
  const date = new Date(year, month);
  return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date);
}

export function getMonthGrid(year: number, month: number): (string | null)[][] {
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weeks: (string | null)[][] = [];
  let currentWeek: (string | null)[] = new Array(firstDay).fill(null);

  for (let d = 1; d <= daysInMonth; d++) {
    currentWeek.push(toDateKey(new Date(year, month, d)));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null);
    }
    weeks.push(currentWeek);
  }

  return weeks;
}
