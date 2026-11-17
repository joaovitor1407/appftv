import type { BookingRepository, BookingSnapshot, NewBooking, Booking } from '../types/booking';

const API_URL = import.meta.env.VITE_API_URL || '/graphql';

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

async function request<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Verifique se a API está ligada.');
  }

  if (!response.ok) throw new Error(`Falha ao falar com o servidor (HTTP ${response.status}).`);

  const payload = await response.json() as GraphQLResponse<T>;
  if (payload.errors?.length) throw new Error(payload.errors[0].message);
  if (!payload.data) throw new Error('O servidor retornou uma resposta vazia.');
  return payload.data;
}

interface CourtData { id: string; nome: string; tipo: string }
interface BookingData { id: string; quadraId: string; startsAt: string; endsAt: string }

export const graphqlBookingService: BookingRepository = {
  async load(): Promise<BookingSnapshot> {
    const result = await request<{
      getQuadrasList: CourtData[];
      getAgendamentosList: BookingData[];
    }>(`
      query AgendaDaArena {
        getQuadrasList { id nome tipo }
        getAgendamentosList { id quadraId startsAt endsAt }
      }
    `);

    return {
      courts: result.getQuadrasList.map(court => ({
        id: court.id, name: court.nome, sport: court.tipo,
      })),
      bookings: result.getAgendamentosList.map(booking => ({
        id: booking.id, courtId: booking.quadraId,
        startsAt: booking.startsAt, endsAt: booking.endsAt,
      })),
    };
  },

  async reserve(details: NewBooking): Promise<Booking> {
    const result = await request<{ createAgendamento: BookingData }>(`
      mutation ReservarQuadra($data: createAgendamentoInput!) {
        createAgendamento(data: $data) { id quadraId startsAt endsAt }
      }
    `, {
      data: {
        quadraId: details.courtId,
        startsAt: details.startsAt,
        endsAt: details.endsAt,
        clienteNome: details.customerName,
        email: details.customerEmail,
      },
    });

    return {
      id: result.createAgendamento.id,
      courtId: result.createAgendamento.quadraId,
      startsAt: result.createAgendamento.startsAt,
      endsAt: result.createAgendamento.endsAt,
    };
  },
};
