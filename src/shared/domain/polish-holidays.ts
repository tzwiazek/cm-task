interface Holiday {
  date: Date;
  name: string;
}

// Lookup table for Easter Sunday dates (2025-2035), for production, consider using date-holidays library
const EASTER_DATES: Record<number, [month: number, day: number]> = {
  2025: [3, 20],
  2026: [3, 5],
  2027: [2, 28],
  2028: [3, 16],
  2029: [3, 1],
  2030: [3, 21],
  2031: [3, 13],
  2032: [2, 28],
  2033: [3, 17],
  2034: [3, 9],
  2035: [2, 25],
};

function getEasterSunday(year: number): Date {
  const easterDate = EASTER_DATES[year];
  if (!easterDate) {
    throw new Error(
      `Easter date not available for year ${year}. Please update EASTER_DATES lookup table.`,
    );
  }
  return new Date(year, easterDate[0], easterDate[1]);
}

export function getPolishHolidays(year: number): Holiday[] {
  const easter = getEasterSunday(year);

  const easterMonday = new Date(easter);
  easterMonday.setDate(easter.getDate() + 1);

  const corpusChristi = new Date(easter);
  corpusChristi.setDate(easter.getDate() + 60);

  return [
    { date: new Date(year, 0, 1), name: "New Year" },
    { date: new Date(year, 0, 6), name: "Epiphany" },
    { date: easter, name: "Easter Sunday" },
    { date: easterMonday, name: "Easter Monday" },
    { date: new Date(year, 4, 1), name: "Labour Day" },
    { date: new Date(year, 4, 3), name: "Constitution Day" },
    { date: corpusChristi, name: "Corpus Christi" },
    { date: new Date(year, 7, 15), name: "Assumption of Mary" },
    { date: new Date(year, 10, 1), name: "All Saints Day" },
    { date: new Date(year, 10, 11), name: "Independence Day" },
    { date: new Date(year, 11, 25), name: "Christmas Day" },
    { date: new Date(year, 11, 26), name: "Second Day of Christmas" },
  ];
}

export function isPolishHoliday(date: Date): boolean {
  const holidays = getPolishHolidays(date.getFullYear());
  return holidays.some(
    (holiday) =>
      holiday.date.getFullYear() === date.getFullYear() &&
      holiday.date.getMonth() === date.getMonth() &&
      holiday.date.getDate() === date.getDate(),
  );
}

export function isBlackFriday(date: Date): boolean {
  if (date.getMonth() !== 10) return false;

  const year = date.getFullYear();
  const november = new Date(year, 10, 1);
  let thursdayCount = 0;

  for (let d = new Date(november); d.getMonth() === 10; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 4 && ++thursdayCount === 4) {
      const blackFriday = new Date(d);
      blackFriday.setDate(d.getDate() + 1);
      return date.toDateString() === blackFriday.toDateString();
    }
  }

  return false;
}

export function isHolidaySeason(date: Date): boolean {
  const month = date.getMonth();
  const day = date.getDate();

  return month === 11 && day >= 24 && day <= 26;
}
