import { Booking } from '@/types/booking';
import { BookingTimeOverlap } from './types';

export const WORK_START_MINUTES = 9 * 60;
export const WORK_END_MINUTES = 18 * 60;
export const STEP_MINUTES = 30;

export const DURATION_OPTIONS = [
  { value: 30, label: '30 минут' },
  { value: 60, label: '1 час' },
  { value: 90, label: '1,5 часа' },
  { value: 120, label: '2 часа' },
];

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function generateStartSlots(): string[] {
  const slots: string[] = [];
  for (let m = WORK_START_MINUTES; m < WORK_END_MINUTES; m += STEP_MINUTES) {
    slots.push(minutesToTime(m));
  }
  return slots;
}

export function hasBookingOverlap(
  startMin: number,
  endMin: number,
  roomBookings: Booking[]
): boolean {
  return roomBookings.some((b) => {
    const bookingStart = timeToMinutes(b.start);
    const bookingEnd = timeToMinutes(b.end);
    return startMin < bookingEnd && endMin > bookingStart;
  });
}

export function findBookingTimeOverlap(startTime: string, endTime: string, currentBookings: Booking[]): BookingTimeOverlap | null {
  if (currentBookings.length === 0) return null;

  const overlap = currentBookings.find((booking) => {
      const start = timeToMinutes(startTime);
      const end = timeToMinutes(endTime);
      const bookingStart = timeToMinutes(booking.start);
      const bookingEnd = timeToMinutes(booking.end);

      return start < bookingEnd && bookingStart < end;
  });
  if (!!overlap) {
      return { start: overlap.start, end: overlap.end };
  }

  return null;
}
