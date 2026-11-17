import { CalendarDays } from 'lucide-react';
import { BOOKING_CONFIG } from '../config/booking';
import { formatShortDate, formatWeekday, nextDays, toDateKey } from '../lib/dates';

interface Props {
  selectedDate: string;
  onSelect: (dayKey: string) => void;
}

export function DayPicker({ selectedDate, onSelect }: Props) {
  const days = nextDays(BOOKING_CONFIG.visibleDays);
  const minDate = toDateKey(new Date());

  return (
    <section className="booking-section" aria-labelledby="day-heading">
      <div className="section-heading"><span className="step-number">02</span><div>
        <h2 id="day-heading">Quando vamos jogar?</h2>
        <p>Escolha uma data ou abra o calendário.</p>
      </div></div>
      <div className="days-layout">
        <div className="day-list" aria-label="Próximos sete dias">
          {days.map((day, index) => {
            const key = toDateKey(day);
            return (
              <button type="button" key={key} onClick={() => onSelect(key)}
                aria-pressed={selectedDate === key}
                className={`day-card ${selectedDate === key ? 'is-selected' : ''}`}>
                <span className="day-weekday">{index === 0 ? 'Hoje' : formatWeekday(day)}</span>
                <strong>{day.getDate()}</strong>
                <span className="day-month">{formatShortDate(day)}</span>
              </button>
            );
          })}
        </div>
        <label className="calendar-field" title="Escolher outra data">
          <CalendarDays size={19} aria-hidden="true" />
          <span>Outra data</span>
          <input aria-label="Escolher data da reserva" type="date" min={minDate}
            value={selectedDate} onChange={event => {
              if (event.target.value >= minDate) onSelect(event.target.value);
            }} />
        </label>
      </div>
    </section>
  );
}
