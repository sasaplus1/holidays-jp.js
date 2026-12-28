/* eslint-disable node/no-missing-import */
// TODO: migrate to eslint-plugin-n
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
/* eslint-enable node/no-missing-import */

import { getHolidayInfo, isHoliday } from './dist/cjs/index.js';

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
    it('should flag the original holiday of a substitute holiday', function () {
      // 2026-05-06 is a substitute holiday (振替休日) for 憲法記念日,
      // which fell on Sunday 2026-05-03; 05-04 and 05-05 are holidays too
      const date = new Date(Date.UTC(2026, 5 - 1, 6, 0, 0, 0, 0) - jstOffset);
      const info = getHolidayInfo(date);

      assert(info !== null);
      assert.deepEqual(info.substituteFor, {
        date: '2026-05-03',
        name: '憲法記念日'
      });

      // the original day remains a holiday itself
      const original = new Date(
        Date.UTC(2026, 5 - 1, 3, 0, 0, 0, 0) - jstOffset
      );

      assert(isHoliday(original));
    });
    it('should flag a substitute holiday on the next day', function () {
      // 2025-11-24 is a substitute holiday for 勤労感謝の日 on
      // Sunday 2025-11-23
      const date = new Date(Date.UTC(2025, 11 - 1, 24, 0, 0, 0, 0) - jstOffset);
      const info = getHolidayInfo(date);

      assert(info !== null);
      assert.deepEqual(info.substituteFor, {
        date: '2025-11-23',
        name: '勤労感謝の日'
      });
    });
    it('should not flag a citizens holiday as a substitute', function () {
      // 2026-09-22 is a citizens' holiday (国民の休日) between
      // 敬老の日 and 秋分の日, not a substitute holiday
      const date = new Date(Date.UTC(2026, 9 - 1, 22, 0, 0, 0, 0) - jstOffset);
      const info = getHolidayInfo(date);

      assert(info !== null);
      assert(info.name === '休日');
      assert(info.substituteFor === undefined);
    });
    it('should not flag an ordinary holiday as a substitute', function () {
      const date = new Date(Date.UTC(2026, 1 - 1, 1, 0, 0, 0, 0) - jstOffset);
      const info = getHolidayInfo(date);

      assert(info !== null);
      assert(info.substituteFor === undefined);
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
});
