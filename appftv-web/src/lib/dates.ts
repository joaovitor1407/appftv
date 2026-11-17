import { BOOKING_CONFIG } from '../config/booking.ts';
import type { Booking } from '../types/booking';

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric', month: 'long', year: 'numeric',
});

/** YYYY-MM-DD no fuso do navegador, sem o erro de usar toISOString().slice(). */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12); // meio-dia evita transições na meia-noite
}

export function nextDays(count: number, reference = new Date()): Date[] {
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate(), 12);
    day.setDate(day.getDate() + index);
    return day;
  });
}

export function formatFullDate(key: string): string {
  return dateFormatter.format(fromDateKey(key));
}

export function formatWeekday(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
    .format(date).replace('.', '');
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', { month: 'short' })
    .format(date).replace('.', '');
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

export function toSlotInterval(dayKey: string, hour: number): { startsAt: string; endsAt: string } {
  const [year, month, day] = dayKey.split('-').map(Number);
  const start = new Date(year, month - 1, day, hour);
  const end = new Date(start.getTime() + BOOKING_CONFIG.slotMinutes * 60_000);
  return { startsAt: start.toISOString(), endsAt: end.toISOString() };
}

/** Duas reservas conflitam quando uma começa antes do fim da outra e vice-versa. */
export function overlaps(
  first: Pick<Booking, 'startsAt' | 'endsAt'>,
  second: Pick<Booking, 'startsAt' | 'endsAt'>,
): boolean {
  return Date.parse(first.startsAt) < Date.parse(second.endsAt)
    && Date.parse(first.endsAt) > Date.parse(second.startsAt);
}

export function isSlotUnavailable(
  bookings: Booking[], courtId: string, dayKey: string, hour: number, now = new Date(),
): boolean {
  const slot = toSlotInterval(dayKey, hour);
  if (Date.parse(slot.startsAt) <= now.getTime()) return true;
  return bookings.some(booking => booking.courtId === courtId && overlaps(booking, slot));
}

export function getHours(): number[] {
  return Array.from(
    { length: BOOKING_CONFIG.closesAt - BOOKING_CONFIG.opensAt },
    (_, index) => BOOKING_CONFIG.opensAt + index,
  );
}
