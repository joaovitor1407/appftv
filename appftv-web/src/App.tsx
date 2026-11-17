import { useCallback, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { BookingSummary } from './components/BookingSummary';
import { CourtPicker } from './components/CourtPicker';
import { DayPicker } from './components/DayPicker';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ReservationModal } from './components/ReservationModal';
import { SuccessNotice } from './components/SuccessNotice';
import { TimeSlots } from './components/TimeSlots';
import { BOOKING_CONFIG } from './config/booking';
import { useBookings } from './hooks/useBookings';
import { formatFullDate, formatHour, isSlotUnavailable, toDateKey, toSlotInterval } from './lib/dates';
import { isDemoMode } from './services';

export default function App() {
  const { courts, bookings, status, error, isSaving, refresh, reserve } = useBookings();
  const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const closeModal = useCallback(() => setIsConfirming(false), []);
  const [successMessage, setSuccessMessage] = useState('');

  // Não duplicamos o objeto da quadra no estado; derivamos a partir do ID.
  const court = courts.find(item => item.id === (selectedCourtId ?? courts[0]?.id)) ?? null;
  const courtId = court?.id ?? null;
  const selectedHourAvailable = selectedHour !== null && courtId !== null
    && !isSlotUnavailable(bookings, courtId, selectedDate, selectedHour);
  const hourForSummary = selectedHourAvailable ? selectedHour : null;

  function selectDate(day: string) {
    setSelectedDate(day);
    setSelectedHour(null);
    setSuccessMessage('');
    setBookingError('');
  }

  function selectCourt(id: string) {
    setSelectedCourtId(id);
    setSelectedHour(null);
    setSuccessMessage('');
    setBookingError('');
  }

  async function confirmReservation(name: string, email: string) {
    if (!court || hourForSummary === null) return;
    const interval = toSlotInterval(selectedDate, hourForSummary);
    setSubmitError('');
    try {
      await reserve({ courtId: court.id, ...interval, customerName: name, customerEmail: email });
      setSuccessMessage(`${court.name} · ${formatFullDate(selectedDate)} · ${formatHour(hourForSummary)} às ${formatHour(hourForSummary + BOOKING_CONFIG.slotMinutes / 60)}.`);
      setIsConfirming(false);
      setSelectedHour(null);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível reservar.';
      if (/ocupad|passou/i.test(message)) {
        setIsConfirming(false);
        setSelectedHour(null);
        setBookingError(message);
      } else {
        setSubmitError(message);
      }
    }
  }

  return (
    <>
      <Header />
      <main>
        <Hero />
        <section className="reservation-section" id="agendar" aria-labelledby="reservation-heading">
          <div className="container">
            <div className="intro-row"><div><span className="section-eyebrow">RESERVE SEU ESPAÇO</span>
              <h2 id="reservation-heading">Seu horário. <em>Seu jogo.</em></h2>
              <p>Sem cadastro complicado. Três escolhas e pronto.</p>
            </div><span className="quick-badge">✳ 3 passos simples</span></div>
            {successMessage && <SuccessNotice description={successMessage} onDismiss={() => setSuccessMessage('')} />}
            {bookingError && <div className="alert-error" role="alert"><p>{bookingError}</p><button type="button" onClick={() => setBookingError('')}>Entendi</button></div>}
            {status === 'error' && <div className="alert-error" role="alert"><p>{error}</p><button onClick={refresh} type="button"><RefreshCw size={16}/> Tentar novamente</button></div>}
            {status === 'loading' && <div className="loading-message" role="status">Carregando quadras e horários...</div>}
            {status === 'ready' && <div className="booking-layout">
              <div className="booking-main">
                <CourtPicker courts={courts} selectedCourtId={courtId} onSelect={selectCourt} />
                <DayPicker selectedDate={selectedDate} onSelect={selectDate} />
                <TimeSlots bookings={bookings} courtId={courtId} selectedDate={selectedDate}
                  selectedHour={hourForSummary} onSelect={setSelectedHour} />
              </div>
              <BookingSummary court={court} selectedDate={selectedDate} selectedHour={hourForSummary}
                onContinue={() => { setSubmitError(''); setIsConfirming(true); }} />
            </div>}
          </div>
        </section>
        <section className="how-section" id="como-funciona">
          <div className="container how-inner"><div><span className="section-eyebrow">SEM COMPLICAÇÃO</span>
            <h2>Mais jogo.<br/><em>Menos burocracia.</em></h2></div>
            <p>Selecione sua quadra, encontre um horário disponível e confirme com nome e e-mail. É só isso.</p>
            <a href="#agendar">Ver horários <ArrowRight size={17} aria-hidden="true"/></a>
          </div>
        </section>
      </main>
      <footer className="site-footer"><div className="container footer-inner"><strong>arena<span>ftv</span>.</strong>
        <span>{isDemoMode ? 'Demonstração: horários e quadras ilustrativos.' : 'Agendamentos conectados à API.'}</span>
        <span>Feito para facilitar o próximo jogo.</span>
      </div></footer>
      {status === 'ready' && hourForSummary !== null && court && (
        <div className="mobile-cta"><div><small>{court.name}</small><strong>{formatHour(hourForSummary)} · {formatFullDate(selectedDate)}</strong></div>
          <button type="button" onClick={() => { setSubmitError(''); setIsConfirming(true); }}>Continuar <ArrowRight size={16}/></button>
        </div>
      )}
      {isConfirming && court && hourForSummary !== null && (
        <ReservationModal court={court} selectedDate={selectedDate} selectedHour={hourForSummary}
          isSaving={isSaving} error={submitError} onClose={closeModal}
          onConfirm={confirmReservation} />
      )}
    </>
  );
}
