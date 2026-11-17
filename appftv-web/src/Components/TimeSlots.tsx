import { Clock3 } from 'lucide-react';
import { formatHour, getHours, isSlotUnavailable } from '../lib/dates';
import type { Booking } from '../types/booking';

interface Props {
  bookings: Booking[];
  courtId: string | null;
  selectedDate: string;
  selectedHour: number | null;
  onSelect: (hour: number) => void;
}

const groups = [
  { title: 'Manhã', hint: '07h — 11h', test: (hour: number) => hour < 12 },
  { title: 'Tarde', hint: '12h — 17h', test: (hour: number) => hour >= 12 && hour < 18 },
  { title: 'Noite', hint: '18h — 21h', test: (hour: number) => hour >= 18 },
];

export function TimeSlots({ bookings, courtId, selectedDate, selectedHour, onSelect }: Props) {
  return (
    <section className="booking-section" aria-labelledby="hour-heading">
      <div className="section-heading"><span className="step-number">03</span><div>
        <h2 id="hour-heading">Que horas fica melhor?</h2>
        <p>Horários de 1 hora. Os indisponíveis já estão bloqueados.</p>
      </div></div>
      <div className="slot-legend"><span><i className="legend-dot available" /> Livre</span>
        <span><i className="legend-dot reserved" /> Ocupado ou encerrado</span>
      </div>
      {groups.map(group => (
        <div className="hour-group" key={group.title}>
          <div className="hour-group-heading"><div><Clock3 size={16} aria-hidden="true" /><strong>{group.title}</strong></div><span>{group.hint}</span></div>
          <div className="slots-grid">
            {getHours().filter(group.test).map(hour => {
              const unavailable = !courtId || isSlotUnavailable(bookings, courtId, selectedDate, hour);
              const selected = selectedHour === hour && !unavailable;
              return (
                <button key={hour} type="button" disabled={unavailable}
                  aria-pressed={selected}
                  aria-label={`${formatHour(hour)}, ${unavailable ? 'indisponível' : selected ? 'selecionado' : 'livre'}`}
                  className={`time-slot ${selected ? 'is-selected' : ''} ${unavailable ? 'is-unavailable' : ''}`}
                  onClick={() => onSelect(hour)}>
                  <span>{formatHour(hour)}</span><small>{unavailable ? 'Indisponível' : selected ? 'Selecionado' : 'Livre'}</small>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
