import japanesePublicHolidays from 'japanese-public-holidays';

export type HolidayInfo = {
  date: string;
  endDate: Date;
  name: string;
  startDate: Date;
  /**
   * The original holiday this day substitutes for.
   *
   * Only present on a substitute holiday (振替休日): a `休日` that
   * follows a holiday falling on a Sunday. The original day remains
   * a holiday itself, so both days are holidays. A `休日` between
   * two holidays (国民の休日) has no `substituteFor`.
   */
  substituteFor?: {
    date: string;
    name: string;
  };
};

export type HolidayMap = {
  [key: string]: {
    [key: string]: {
      [key: string]: HolidayInfo;
    };
  };
};

const { holidays: baseHolidays } = japanesePublicHolidays;

const baseHolidayNames = new Map(
  baseHolidays.map(function (holiday) {
    return [holiday.date, holiday.name] as const;
  })
);

/**
 * Find the Sunday holiday a substitute holiday (振替休日) stands in for.
 *
 * In the source data a substitute holiday is named `休日`, the same as
 * a citizens' holiday (国民の休日) between two holidays. A `休日` is a
 * substitute only when walking back over consecutive holidays reaches
 * a named holiday on a Sunday.
 *
 * @param date - date string of the holiday, `YYYY-MM-DD`
 * @param name - name of the holiday
 * @returns the original holiday, or undefined if not a substitute
 */
function findSubstituteFor(
  date: string,
  name: string
): HolidayInfo['substituteFor'] {
  if (name !== '休日') {
    return undefined;
  }

  const [year, month, day] = date.split('-').map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return undefined;
  }

  let cursor = Date.UTC(year, month - 1, day);

  for (;;) {
    cursor -= 1000 * 60 * 60 * 24;

    const previous = new Date(cursor);
    const previousDate = previous.toISOString().slice(0, 10);
    const previousName = baseHolidayNames.get(previousDate);

    if (previousName === undefined) {
      return undefined;
    }

    if (previous.getUTCDay() === 0 && previousName !== '休日') {
      return {
        date: previousDate,
        name: previousName
      };
    }
  }
}

// NOTE: JST is UTC+9:00
const jstOffsetHour = 1000 * 60 * 60 * 9;

// NOTE: find backward is faster than find forward maybe
export const holidays = baseHolidays.reverse().map(function (holiday) {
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
    Date.UTC(year, month - 1, day, 0, 0, 0, 0) - jstOffsetHour
  );
  const endDate = new Date(
    Date.UTC(year, month - 1, day + 1, 0, 0, 0, 0) - jstOffsetHour - 1
  );

  const substituteFor = findSubstituteFor(date, name);

  return {
    date,
    endDate,
    name,
    startDate,
    ...(substituteFor === undefined ? {} : { substituteFor })
  };
});

export const holidayMap: HolidayMap = holidays.reduce(function (
  result: HolidayMap,
  holiday
) {
  const { date } = holiday;
  const [year, month, day] = date.split('-');

  if (year === undefined || month === undefined || day === undefined) {
    return result;
  }

  const yearObject = ensureKey(result, year);
  const monthObject = ensureKey(yearObject, month);

  monthObject[day] = holiday;

  return result;
}, {});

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

  const jstDate = new Date(date.getTime() + jstOffsetHour);

  const m = jstDate.getUTCMonth() + 1;
  const d = jstDate.getUTCDate();

  const year = String(jstDate.getUTCFullYear());
  const month = m < 10 ? `0${m}` : String(m);
  const day = d < 10 ? `0${d}` : String(d);

  const yearObject = ensureKey(holidayMap, year);
  const monthObject = ensureKey(yearObject, month);

  const result = monthObject[day];

  return result === undefined ? null : result;
}

/**
 * return true if date is holiday
 *
 * @param date - target date
 * @returns return true if date is holiday
 */
export function isHoliday(date: Date): boolean {
  if (!isDate(date)) {
    throw new TypeError('date must be a Date: ' + date);
  }

  return getHolidayInfo(date) !== null;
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
