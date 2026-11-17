import { ArrowRight, CalendarDays, CheckCircle2, Clock3, Timer, Volleyball } from 'lucide-react';
import { BOOKING_CONFIG } from '../config/booking';
import { formatFullDate, formatHour } from '../lib/dates';
import type { Court } from '../types/booking';

interface Props {
  court: Court | null;
  selectedDate: string;
  selectedHour: number | null;
  onContinue: () => void;
}

export function BookingSummary({ court, selectedDate, selectedHour, onContinue }: Props) {
  const canContinue = court !== null && selectedHour !== null;
  return (
    <aside className="summary-card" aria-labelledby="summary-heading">
      <div className="summary-top"><span className="summary-kicker">QUASE LÁ!</span><h2 id="summary-heading">Sua reserva</h2>
        <p>Confira os detalhes antes de confirmar.</p></div>
      <div className="summary-details">
        <div className="summary-detail"><span className="summary-detail-icon"><Volleyball size={19}/></span><div><small>Quadra</small><strong>{court?.name ?? 'Selecione uma quadra'}</strong></div></div>
        <div className="summary-detail"><span className="summary-detail-icon"><CalendarDays size={19}/></span><div><small>Data</small><strong>{formatFullDate(selectedDate)}</strong></div></div>
        <div className="summary-detail"><span className="summary-detail-icon"><Clock3 size={19}/></span><div><small>Horário</small><strong>{selectedHour === null ? 'Escolha um horário' : `${formatHour(selectedHour)} – ${formatHour(selectedHour + BOOKING_CONFIG.slotMinutes / 60)}`}</strong></div></div>
        <div className="summary-detail"><span className="summary-detail-icon"><Timer size={19}/></span><div><small>Duração</small><strong>{BOOKING_CONFIG.slotMinutes} minutos</strong></div></div>
      </div>
      <button className="primary-button summary-button" type="button" disabled={!canContinue} onClick={onContinue}>
        Continuar reserva <ArrowRight size={19} aria-hidden="true" />
      </button>
      <p className="summary-note"><CheckCircle2 size={16} aria-hidden="true"/> Você só confirma após informar seus dados.</p>
    </aside>
  );
}
