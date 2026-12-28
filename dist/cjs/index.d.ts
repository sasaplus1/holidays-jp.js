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
export declare const holidays: {
    substituteFor?: {
        date: string;
        name: string;
    };
    date: string;
    endDate: Date;
    name: string;
    startDate: Date;
}[];
export declare const holidayMap: HolidayMap;
/**
 * get holiday info
 *
 * @param date - target date
 * @returns return holiday info if date is holiday, otherwise return null
 */
export declare function getHolidayInfo(date: Date): HolidayInfo | null;
/**
 * return true if date is holiday
 *
 * @param date - target date
 * @returns return true if date is holiday
 */
export declare function isHoliday(date: Date): boolean;
