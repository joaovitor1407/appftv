import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { Court } from '../types/booking';
import { BOOKING_CONFIG } from '../config/booking';
import { formatFullDate, formatHour } from '../lib/dates';

interface Props {
  court: Court;
  selectedDate: string;
  selectedHour: number;
  isSaving: boolean;
  error: string;
  onClose: () => void;
  onConfirm: (name: string, email: string) => Promise<void>;
}

export function ReservationModal({ court, selectedDate, selectedHour, isSaving, error, onClose, onConfirm }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    nameRef.current?.focus();
    return () => {
      document.body.style.overflow = oldOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSaving) onClose();
      if (event.key !== 'Tab') return;
      const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), input:not(:disabled)',
      ) ?? []);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSaving, onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || isSaving) return;
    await onConfirm(name.trim(), email.trim().toLowerCase());
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget && !isSaving) onClose();
    }}>
      <div ref={dialogRef} className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-subtitle">
        <button type="button" className="modal-close" aria-label="Fechar" disabled={isSaving} onClick={onClose}><X size={20}/></button>
        <span className="modal-eyebrow">ÚLTIMO PASSO</span>
        <h2 id="modal-title">Confirme sua reserva.</h2>
        <p id="modal-subtitle">Só precisamos de dois dados para identificar sua reserva.</p>
        <div className="modal-booking-label">
          <strong>{court.name}</strong><span>{formatFullDate(selectedDate)} · {formatHour(selectedHour)} às {formatHour(selectedHour + BOOKING_CONFIG.slotMinutes / 60)}</span>
        </div>
        <form className="modal-form" onSubmit={event => { void handleSubmit(event); }}>
          <label htmlFor="customer-name">Seu nome</label>
          <input id="customer-name" ref={nameRef} required maxLength={100} autoComplete="name"
            value={name} onChange={event => setName(event.target.value)} placeholder="Como podemos te chamar?" />
          <label htmlFor="customer-email">Seu e-mail</label>
          <input id="customer-email" type="email" required maxLength={254} autoComplete="email"
            value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@exemplo.com" />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" disabled={isSaving} className="primary-button modal-submit">
            {isSaving ? 'Confirmando...' : 'Confirmar reserva'} <ArrowRight size={18} aria-hidden="true" />
          </button>
          <p className="modal-footnote">Nenhum pagamento é realizado neste protótipo.</p>
        </form>
      </div>
    </div>
  );
}
