import { nextDays, overlaps, toDateKey, toSlotInterval } from '../lib/dates';
import type { Booking, BookingRepository, BookingSnapshot, NewBooking } from '../types/booking';

const STORAGE_KEY = 'arena-ftv-demo-bookings-v1';

const DEMO_COURTS = [
  { id: 'areia-01', name: 'Quadra 01', sport: 'Futevôlei' },
  { id: 'areia-02', name: 'Quadra 02', sport: 'Futevôlei' },
  { id: 'areia-03', name: 'Quadra 03', sport: 'Futevôlei' },
];

function exampleBookings(): Booking[] {
  const [today, tomorrow, after] = nextDays(3).map(toDateKey);
  return [
    { id: 'example-a', courtId: 'areia-01', ...toSlotInterval(today, 18) },
    { id: 'example-b', courtId: 'areia-01', ...toSlotInterval(tomorrow, 19) },
    { id: 'example-c', courtId: 'areia-02', ...toSlotInterval(today, 17) },
    { id: 'example-d', courtId: 'areia-03', ...toSlotInterval(after, 10) },
  ];
}

function readBookings(): Booking[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return exampleBookings();
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return exampleBookings();
    return parsed.filter((item): item is Booking =>
      typeof item === 'object' && item !== null
      && typeof item.id === 'string'
      && typeof item.courtId === 'string'
      && typeof item.startsAt === 'string'
      && typeof item.endsAt === 'string',
    );
  } catch {
    return exampleBookings();
  }
}

export const demoBookingService: BookingRepository = {
  async load(): Promise<BookingSnapshot> {
    return { courts: DEMO_COURTS, bookings: readBookings() };
  },

  async reserve(details: NewBooking): Promise<Booking> {
    const current = readBookings();
    const candidate = { startsAt: details.startsAt, endsAt: details.endsAt };

    if (Date.parse(details.startsAt) <= Date.now()) {
      throw new Error('Esse horário já passou. Escolha outro.');
    }
    if (current.some(item => item.courtId === details.courtId && overlaps(item, candidate))) {
      throw new Error('Esse horário acabou de ser ocupado. Selecione outro.');
    }

    const newBooking: Booking = {
      id: `demo-${crypto.randomUUID()}`,
      courtId: details.courtId,
      startsAt: details.startsAt,
      endsAt: details.endsAt,
    };
    // Apenas dados do horário: nome e e-mail NÃO são armazenados no modo demo.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...current, newBooking]));
    } catch {
      throw new Error('O navegador não permitiu salvar a reserva. Verifique o armazenamento local.');
    }
    return newBooking;
  },
};
