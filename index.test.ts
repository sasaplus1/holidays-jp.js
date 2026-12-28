/* eslint-disable node/no-missing-import */
// TODO: migrate to eslint-plugin-n
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
/* eslint-enable node/no-missing-import */

import {
  getHolidayInfo,
  holidayMap,
  holidays,
  isHoliday
} from './dist/cjs/index.js';

describe('holidays-jp', function () {
  const jstOffset = 1000 * 60 * 60 * 9;

  describe('getHolidayInfo', function () {
    it('should return null if date is 2018-12-31 in JST', function () {
      // 2018-12-31T23:59:59+09:00
      const date = new Date(
        Date.UTC(2018, 12 - 1, 31, 23, 59, 59, 999) - jstOffset
      );

      assert(getHolidayInfo(date) === null);
    });
    it('should return object if date is 2019-01-01 in JST', function () {
      // 2019-01-01T00:00:00+09:00
      const date1 = new Date(Date.UTC(2019, 1 - 1, 1, 0, 0, 0, 0) - jstOffset);
      // 2019-01-01T23:59:59+09:00
      const date2 = new Date(
        Date.UTC(2019, 1 - 1, 1, 23, 59, 59, 999) - jstOffset
      );

      assert(getHolidayInfo(date1) !== null);
      assert(getHolidayInfo(date2) !== null);
    });
    it('should return null if date is 2019-01-02 in JST', function () {
      // 2019-01-02T00:00:00+09:00
      const date = new Date(Date.UTC(2019, 1 - 1, 2, 0, 0, 0, 0) - jstOffset);

      assert(getHolidayInfo(date) === null);
    });
  });

  describe('isHoliday', function () {
    it('should return false if date is 2018-12-31 in JST', function () {
      // 2018-12-31T23:59:59+09:00
      const date = new Date(
        Date.UTC(2018, 12 - 1, 31, 23, 59, 59, 999) - jstOffset
      );

      assert(!isHoliday(date));
    });
    it('should return true if date is 2019-01-01 in JST', function () {
      // 2019-01-01T00:00:00+09:00
      const date1 = new Date(Date.UTC(2019, 1 - 1, 1, 0, 0, 0, 0) - jstOffset);
      // 2019-01-01T23:59:59+09:00
      const date2 = new Date(
        Date.UTC(2019, 1 - 1, 1, 23, 59, 59, 999) - jstOffset
      );

      assert(isHoliday(date1));
      assert(isHoliday(date2));
    });
    it('should return false if date is 2019-01-02 in JST', function () {
      // 2019-01-02T00:00:00+09:00
      const date = new Date(Date.UTC(2019, 1 - 1, 2, 0, 0, 0, 0) - jstOffset);

      assert(!isHoliday(date));
    });
  });

  describe('lookup does not mutate exported data', function () {
    it('should not add keys to holidayMap for out-of-range dates', function () {
      const before = Object.keys(holidayMap).length;

      assert(getHolidayInfo(new Date(Date.UTC(1800, 0, 1))) === null);
      assert(!isHoliday(new Date(Date.UTC(1800, 0, 1))));

      assert(!('1800' in holidayMap));
      assert(Object.keys(holidayMap).length === before);
    });
    it('should return the same object as in holidays and holidayMap', function () {
      const date = new Date(Date.UTC(2019, 0, 1, 0, 0, 0, 0) - jstOffset);
      const info = getHolidayInfo(date);

      assert(info !== null);
      assert(holidays.includes(info));
      assert(holidayMap['2019']?.['01']?.['01'] === info);
    });
    it('should keep holidays newest first', function () {
      const first = holidays[0];
      const last = holidays[holidays.length - 1];

      assert(first !== undefined && last !== undefined);
      assert(first.date > last.date);
    });
    it('should throw TypeError for non-Date input', function () {
      const notDate = '2019-01-01' as unknown as Date;

      assert.throws(function () {
        getHolidayInfo(notDate);
      }, TypeError);
      assert.throws(function () {
        isHoliday(notDate);
      }, TypeError);
    });
  });
});
