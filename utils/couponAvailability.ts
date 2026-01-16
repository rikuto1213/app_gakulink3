import { Weekday } from '@/types';
import type { CouponSpecialDate, CouponWeeklyRule } from '@/types';

const JST_OFFSET_MINUTES = 9 * 60;

function pad2(v: number) {
  return v.toString().padStart(2, '0');
}

function toJstDate(date: Date) {
  return new Date(date.getTime() + JST_OFFSET_MINUTES * 60_000);
}

function getJstParts(date: Date) {
  const jst = toJstDate(date);
  const year = jst.getUTCFullYear();
  const month = jst.getUTCMonth() + 1;
  const day = jst.getUTCDate();
  const weekdayIndex = jst.getUTCDay(); // 0=Sun
  const hours = jst.getUTCHours();
  const minutes = jst.getUTCMinutes();
  const dateKey = `${year}-${pad2(month)}-${pad2(day)}`;
  return { dateKey, weekdayIndex, hours, minutes };
}

function weekdayFromIndex(idx: number): Weekday {
  switch (idx) {
    case 1:
      return Weekday.MON;
    case 2:
      return Weekday.TUE;
    case 3:
      return Weekday.WED;
    case 4:
      return Weekday.THU;
    case 5:
      return Weekday.FRI;
    case 6:
      return Weekday.SAT;
    default:
      return Weekday.SUN;
  }
}

function parseTimeToMinutes(time: string): number | null {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time.trim());
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function isWithinWindow(nowMinutes: number, startMinutes: number, endMinutes: number): boolean {
  if (startMinutes === endMinutes) return true;
  if (startMinutes < endMinutes) return nowMinutes >= startMinutes && nowMinutes <= endMinutes;
  return nowMinutes >= startMinutes || nowMinutes <= endMinutes;
}

function findSpecialDateRuleForToday(specialDates: CouponSpecialDate[], todayKey: string): CouponSpecialDate | null {
  for (const d of specialDates) {
    const key = getJstParts(new Date(d.date)).dateKey;
    if (key === todayKey) return d;
  }
  return null;
}

export type CouponAvailability = {
  isAvailable: boolean;
  message?: string;
};

export type CouponAvailabilityWindow = {
  windowText: string;
  source: 'special' | 'couponWeeklyRule' | 'storeWeeklyRule' | 'storeDefault' | 'none';
};

function windowTextFromStartEnd(start: string | null, end: string | null): string {
  if (start === null && end === null) return '終日';
  if (!start || !end) return '本日は利用できません';
  return `${start}〜${end}`;
}

/**
 * UI表示用: 「本日の利用可能時間」を文字列で返す（JST基準）。
 * - 特別日 > クーポン週次ルール > 店舗週次ルール > 店舗デフォルト時間 > いつでも
 */
export function getCouponAvailabilityWindowForToday(params: {
  now?: Date;
  couponWeeklyRules?: CouponWeeklyRule[];
  storeWeeklyRules?: CouponWeeklyRule[];
  storeSpecialDates?: CouponSpecialDate[];
  storeDefaultStartTime?: string | null;
  storeDefaultEndTime?: string | null;
}): CouponAvailabilityWindow {
  const now = params.now ?? new Date();
  const { dateKey, weekdayIndex } = getJstParts(now);
  const weekday = weekdayFromIndex(weekdayIndex);

  const specialDates = params.storeSpecialDates ?? [];
  const special = findSpecialDateRuleForToday(specialDates, dateKey);
  if (special) {
    return {
      windowText: windowTextFromStartEnd(special.startTime ?? null, special.endTime ?? null),
      source: 'special',
    };
  }

  const couponRule = (params.couponWeeklyRules ?? []).find((r) => r.weekday === weekday) ?? null;
  if (couponRule) {
    return {
      windowText: windowTextFromStartEnd(couponRule.startTime ?? null, couponRule.endTime ?? null),
      source: 'couponWeeklyRule',
    };
  }

  const storeRule = (params.storeWeeklyRules ?? []).find((r) => r.weekday === weekday) ?? null;
  if (storeRule) {
    return {
      windowText: windowTextFromStartEnd(storeRule.startTime ?? null, storeRule.endTime ?? null),
      source: 'storeWeeklyRule',
    };
  }

  const defStart = params.storeDefaultStartTime ?? null;
  const defEnd = params.storeDefaultEndTime ?? null;
  if (defStart && defEnd) {
    return { windowText: `${defStart}〜${defEnd}`, source: 'storeDefault' };
  }

  return { windowText: 'いつでも', source: 'none' };
}

export function getCouponAvailability(params: {
  now?: Date;
  // coupon.weeklyRules
  couponWeeklyRules?: CouponWeeklyRule[];
  // store weekly rules (store.couponWeeklyRules)
  storeWeeklyRules?: CouponWeeklyRule[];
  // store special dates (store.couponSpecialDates)
  storeSpecialDates?: CouponSpecialDate[];
  // store defaults (store.couponStartTime/EndTime)
  storeDefaultStartTime?: string | null;
  storeDefaultEndTime?: string | null;
}): CouponAvailability {
  const now = params.now ?? new Date();
  const { dateKey, weekdayIndex, hours, minutes } = getJstParts(now);
  const weekday = weekdayFromIndex(weekdayIndex);
  const nowMinutes = hours * 60 + minutes;

  const specialDates = params.storeSpecialDates ?? [];
  const special = findSpecialDateRuleForToday(specialDates, dateKey);
  if (special) {
    const start = special.startTime ?? null;
    const end = special.endTime ?? null;

    if (start === null && end === null) return { isAvailable: true };
    if (!start || !end) return { isAvailable: false, message: '本日は利用できません' };

    const startMin = parseTimeToMinutes(start);
    const endMin = parseTimeToMinutes(end);
    if (startMin === null || endMin === null) return { isAvailable: false, message: '利用時間の形式が不正です' };

    const ok = isWithinWindow(nowMinutes, startMin, endMin);
    return ok ? { isAvailable: true } : { isAvailable: false, message: `利用可能時間外（${start}〜${end}）` };
  }

  const couponRule = (params.couponWeeklyRules ?? []).find((r) => r.weekday === weekday) ?? null;
  const storeRule = (params.storeWeeklyRules ?? []).find((r) => r.weekday === weekday) ?? null;
  const rule = couponRule ?? storeRule;

  if (rule) {
    const start = rule.startTime ?? null;
    const end = rule.endTime ?? null;

    if (start === null && end === null) return { isAvailable: true };
    if (!start || !end) return { isAvailable: false, message: '本日は利用できません' };

    const startMin = parseTimeToMinutes(start);
    const endMin = parseTimeToMinutes(end);
    if (startMin === null || endMin === null) return { isAvailable: false, message: '利用時間の形式が不正です' };

    const ok = isWithinWindow(nowMinutes, startMin, endMin);
    return ok ? { isAvailable: true } : { isAvailable: false, message: `利用可能時間外（${start}〜${end}）` };
  }

  const defStart = params.storeDefaultStartTime ?? null;
  const defEnd = params.storeDefaultEndTime ?? null;
  if (defStart && defEnd) {
    const startMin = parseTimeToMinutes(defStart);
    const endMin = parseTimeToMinutes(defEnd);
    if (startMin === null || endMin === null) return { isAvailable: false, message: '利用時間の形式が不正です' };

    const ok = isWithinWindow(nowMinutes, startMin, endMin);
    return ok ? { isAvailable: true } : { isAvailable: false, message: `利用可能時間外（${defStart}〜${defEnd}）` };
  }

  return { isAvailable: true };
}
