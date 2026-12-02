import { calculateCollegeTimings, formatCollegeClockTime, getDefaultCollegeTimings, usesDefaultCollegeTimetableLayout } from './college-timings.ts'
import type { CollegeTimings } from './college-timings.ts'

export const timetableRows = [
  { kind: 'period', label: 'P1', time: '8:50 am – 9:40 am' },
  { kind: 'period', label: 'P2', time: '9:40 am – 10:30 am' },
  { kind: 'break', label: 'Break', time: '10:30 am – 10:45 am' },
  { kind: 'period', label: 'P3', time: '10:45 am – 11:35 am' },
  { kind: 'period', label: 'P4', time: '11:35 am – 12:25 pm' },
  { kind: 'break', label: 'Lunch', time: '12:25 pm – 1:10 pm' },
  { kind: 'period', label: 'P5', time: '1:10 pm – 2:00 pm' },
  { kind: 'period', label: 'P6', time: '2:00 pm – 2:50 pm' },
  { kind: 'break', label: 'Tea Break', time: '2:50 pm – 3:00 pm' },
  { kind: 'period', label: 'P7', time: '3:00 pm – 3:50 pm' },
  { kind: 'period', label: 'P8', time: '3:50 pm – 4:40 pm' },
] as const

export type TimetableGridSlot = { kind: 'period'; label: string; period: number; time: string }
  | { kind: 'break'; label: string; time: string }

export function buildOfficialTimetableGrid(value?: CollegeTimings | null): { days: string[]; rows: TimetableGridSlot[] } {
  const timings = value ?? getDefaultCollegeTimings()
  const days = [...timings.workingWeekdays]
  if (usesDefaultCollegeTimetableLayout(timings)) {
    return {
      days,
      rows: timetableRows.map((slot) => ({
        ...slot,
        period: slot.kind === 'period' ? Number(slot.label.slice(1)) : undefined,
      } as TimetableGridSlot)),
    }
  }

  const derived = calculateCollegeTimings(timings)
  const breaksAfter = new Map(derived.breakTimings.map((entry) => [entry.afterPeriod, entry]))
  const rows: TimetableGridSlot[] = []
  for (const period of derived.periodTimings) {
    rows.push({
      kind: 'period', label: `P${period.period}`, period: period.period,
      time: `${formatCollegeClockTime(period.startTime)} – ${formatCollegeClockTime(period.endTime)}`,
    })
    const breakTiming = breaksAfter.get(period.period)
    if (breakTiming) rows.push({
      kind: 'break', label: breakTiming.name,
      time: `${formatCollegeClockTime(breakTiming.startTime)} – ${formatCollegeClockTime(breakTiming.endTime)}`,
    })
  }
  return { days, rows }
}

/** Height for each timetable day row in an export grid, in millimeters. */
export function getOfficialGridDayRowHeight(gridHeightMm: number, fixedGridHeightMm: number, dayCount: number): number {
  const safeDayCount = Math.max(1, dayCount)
  return Math.max(0, (gridHeightMm - fixedGridHeightMm) / safeDayCount)
}
