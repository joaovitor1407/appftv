import { Check, Volleyball } from 'lucide-react';
import type { Court } from '../types/booking';

interface Props {
  courts: Court[];
  selectedCourtId: string | null;
  onSelect: (courtId: string) => void;
}

export function CourtPicker({ courts, selectedCourtId, onSelect }: Props) {
  return (
    <section className="booking-section" aria-labelledby="court-heading">
      <div className="section-heading"><span className="step-number">01</span><div>
        <h2 id="court-heading">Qual quadra você quer?</h2>
        <p>Selecione a quadra para visualizar os horários.</p>
      </div></div>
      {courts.length === 0 ? (
        <p className="empty-state">Nenhuma quadra cadastrada. Adicione uma quadra na sua API.</p>
      ) : (
        <div className="court-grid" aria-label="Quadras disponíveis">
          {courts.map(court => (
            <button key={court.id} type="button"
              className={`court-card ${selectedCourtId === court.id ? 'is-selected' : ''}`}
              aria-pressed={selectedCourtId === court.id}
              onClick={() => onSelect(court.id)}>
              <span className="court-card-icon"><Volleyball size={23} strokeWidth={1.7} aria-hidden="true" /></span>
              <span className="court-card-text"><strong>{court.name}</strong><small>{court.sport}</small></span>
              <span className="court-check">{selectedCourtId === court.id ? <Check size={17} aria-hidden="true" /> : null}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
