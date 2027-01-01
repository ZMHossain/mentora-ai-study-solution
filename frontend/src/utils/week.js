// Days are the student's own calendar days, written like 2027-01-04.
export function toDay(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// The seven days, Monday first, of the week that is `offset` weeks from `today`.
export function getWeek(today, offset = 0) {
  const sinceMonday = (today.getDay() + 6) % 7;
  return Array.from(
    { length: 7 },
    (_, index) =>
      new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - sinceMonday + offset * 7 + index,
      ),
  );
}
