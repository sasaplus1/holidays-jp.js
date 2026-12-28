import japanesePublicHolidays from 'japanese-public-holidays';

export type HolidayInfo = {
  date: string;
  endDate: Date;
  name: string;
  startDate: Date;
};

export type HolidayMap = {
  [key: string]: {
    [key: string]: {
      [key: string]: HolidayInfo;
    };
  };
};

const { holidays: baseHolidays } = japanesePublicHolidays;

// NOTE: JST is UTC+9:00
const jstOffsetMs = 1000 * 60 * 60 * 9;
const msPerDay = 1000 * 60 * 60 * 24;

// NOTE: copy before reversing, so importing this package does not
// reorder the array owned by japanese-public-holidays.
// The exported order (newest first) is unchanged.
export const holidays: HolidayInfo[] = baseHolidays
  .slice()
  .reverse()
  .map(toHolidayInfo);

export const holidayMap: HolidayMap = holidays.reduce(function (
  result: HolidayMap,
  holiday
) {
  const [year, month, day] = holiday.date.split('-');

  if (year === undefined || month === undefined || day === undefined) {
    return result;
  }

  const yearObject = ensureKey(result, year);
  const monthObject = ensureKey(yearObject, month);

  monthObject[day] = holiday;

  return result;
}, {});

// NOTE: flat index for lookups, keyed by `YYYY-MM-DD` in JST.
// Reading from it never mutates the exported holidayMap above.
const holidayByDate = new Map<string, HolidayInfo>(
  holidays.map(function (holiday) {
    return [holiday.date, holiday];
  })
);

/**
 * get holiday info
 *
 * @param date - target date
 * @returns return holiday info if date is holiday, otherwise return null
 */
export function getHolidayInfo(date: Date): HolidayInfo | null {
  if (!isDate(date)) {
    throw new TypeError('date must be a Date: ' + date);
  }

  const result = holidayByDate.get(toJstDateKey(date));

  return result === undefined ? null : result;
}

/**
 * return true if date is holiday
 *
 * @param date - target date
 * @returns return true if date is holiday
 */
export function isHoliday(date: Date): boolean {
  return getHolidayInfo(date) !== null;
}

/**
 * convert a base holiday to HolidayInfo with JST start/end dates
 *
 * @param holiday - base holiday from japanese-public-holidays
 * @returns holiday info
 */
function toHolidayInfo(holiday: { date: string; name: string }): HolidayInfo {
  const { date, name } = holiday;

  const [year, month, day] = date.split('-').map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return {
      date,
      endDate: new Date(''),
      name,
      startDate: new Date('')
    };
  }

  const startDate = new Date(
    Date.UTC(year, month - 1, day, 0, 0, 0, 0) - jstOffsetMs
  );
  const endDate = new Date(startDate.getTime() + msPerDay - 1);

  return {
    date,
    endDate,
    name,
    startDate
  };
}

/**
 * format a date as a `YYYY-MM-DD` key in JST
 *
 * @param date - target date
 * @returns date key in JST
 */
function toJstDateKey(date: Date): string {
  const jstDate = new Date(date.getTime() + jstOffsetMs);

  const year = String(jstDate.getUTCFullYear());
  const month = String(jstDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jstDate.getUTCDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/** cache of Object.prototype.toString */
const toString = Object.prototype.toString;

/**
 * return true if date is Date instance
 *
 * @param value - target value
 * @returns return true if value is date
 */
function isDate(value: unknown): value is Date {
  return toString.call(value) === '[object Date]';
}

/**
 * for TS2532
 *
 * @param object - target object
 * @returns object
 */
function ensureKey<T>(object: Record<string, T | undefined>, key: string): T {
  if (!object[key]) {
    object[key] = {} as T;
  }

  return object[key]!;
}
