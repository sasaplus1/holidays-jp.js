"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isHoliday = exports.getHolidayInfo = exports.holidayMap = exports.holidays = void 0;
const japanese_public_holidays_1 = __importDefault(require("japanese-public-holidays"));
const { holidays: baseHolidays } = japanese_public_holidays_1.default;
// NOTE: JST is UTC+9:00
const jstOffsetMs = 1000 * 60 * 60 * 9;
const msPerDay = 1000 * 60 * 60 * 24;
// NOTE: copy before reversing, so importing this package does not
// reorder the array owned by japanese-public-holidays.
// The exported order (newest first) is unchanged.
exports.holidays = baseHolidays
    .slice()
    .reverse()
    .map(toHolidayInfo);
exports.holidayMap = exports.holidays.reduce(function (result, holiday) {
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
const holidayByDate = new Map(exports.holidays.map(function (holiday) {
    return [holiday.date, holiday];
}));
/**
 * get holiday info
 *
 * @param date - target date
 * @returns return holiday info if date is holiday, otherwise return null
 */
function getHolidayInfo(date) {
    if (!isDate(date)) {
        throw new TypeError('date must be a Date: ' + date);
    }
    const result = holidayByDate.get(toJstDateKey(date));
    return result === undefined ? null : result;
}
exports.getHolidayInfo = getHolidayInfo;
/**
 * return true if date is holiday
 *
 * @param date - target date
 * @returns return true if date is holiday
 */
function isHoliday(date) {
    return getHolidayInfo(date) !== null;
}
exports.isHoliday = isHoliday;
/**
 * convert a base holiday to HolidayInfo with JST start/end dates
 *
 * @param holiday - base holiday from japanese-public-holidays
 * @returns holiday info
 */
function toHolidayInfo(holiday) {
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
    const startDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0) - jstOffsetMs);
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
function toJstDateKey(date) {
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
function isDate(value) {
    return toString.call(value) === '[object Date]';
}
/**
 * for TS2532
 *
 * @param object - target object
 * @returns object
 */
function ensureKey(object, key) {
    if (!object[key]) {
        object[key] = {};
    }
    return object[key];
}
//# sourceMappingURL=index.js.map