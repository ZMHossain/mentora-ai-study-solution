import { expect, it } from "vitest";
import { getWeek, toDay } from "./week";

it("runs Monday to Sunday, across a new year", () => {
  const friday = new Date(2027, 0, 1, 23, 30);
  expect(getWeek(friday).map(toDay)).toEqual([
    "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31",
    "2027-01-01", "2027-01-02", "2027-01-03",
  ]);
  expect(toDay(getWeek(friday, 1)[0])).toBe("2027-01-04");
  expect(toDay(getWeek(new Date(2027, 0, 3))[6])).toBe("2027-01-03");
});
