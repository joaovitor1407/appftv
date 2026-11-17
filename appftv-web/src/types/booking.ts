/** Tipos compartilhados entre interface, regras de negócio e acesso aos dados. */
export interface Court {
  id: string;
  name: string;
  sport: string;
}

export interface Booking {
  id: string;
  courtId: string;
  startsAt: string;
  endsAt: string;
}

export interface NewBooking {
  courtId: string;
  startsAt: string;
  endsAt: string;
  customerName: string;
  customerEmail: string;
}

export interface BookingSnapshot {
  courts: Court[];
  bookings: Booking[];
}

/** Contrato que tanto a API real quanto o modo demonstração implementam. */
export interface BookingRepository {
  load(): Promise<BookingSnapshot>;
  reserve(details: NewBooking): Promise<Booking>;
}
