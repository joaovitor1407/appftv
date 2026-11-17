import { useEffect, useState } from 'react';
import { bookingService } from '../services';
import type { Booking, Court, NewBooking } from '../types/booking';

type Status = 'loading' | 'ready' | 'error';

export function useBookings() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // O efeito só faz sincronização com o repositório. O cleanup evita
  // atualização de estado após desmontagem (incluindo Strict Mode).
  useEffect(() => {
    let active = true;

    bookingService.load()
      .then(data => {
        if (!active) return;
        setCourts(data.courts);
        setBookings(data.bookings);
        setStatus('ready');
        setError('');
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setStatus('error');
        setError(cause instanceof Error ? cause.message : 'Erro ao consultar horários.');
      });

    return () => { active = false; };
  }, [reloadKey]);

  function refresh() {
    setStatus('loading');
    setReloadKey(value => value + 1);
  }

  async function reserve(details: NewBooking) {
    setIsSaving(true);
    try {
      const booking = await bookingService.reserve(details);
      // A API já confirmou a escrita. Uma falha no refresh não desfaz essa reserva.
      setBookings(previous => [...previous, booking]);
      try {
        const updated = await bookingService.load();
        setCourts(updated.courts);
        setBookings(updated.bookings);
      } catch {
        // O horário confirmado permanece na interface mesmo sem atualizar a lista.
      }
      return booking;
    } catch (cause) {
      // Se outro cliente reservou antes, sincronizamos a disponibilidade.
      try {
        const updated = await bookingService.load();
        setBookings(updated.bookings);
      } catch {
        // A mensagem original da tentativa de reserva é mais útil.
      }
      throw cause;
    } finally {
      setIsSaving(false);
    }
  }

  return { courts, bookings, status, error, isSaving, refresh, reserve };
}
