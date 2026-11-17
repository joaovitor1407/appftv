import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, MapPin, X } from "lucide-react";
import { dataExtenso, horarioFormatado } from "../lib/dates";
import type { Quadra, ReservaCriada } from "../types";
import { modoDemonstracao } from "../services/reservas";

interface BookingModalProps {
  quadra: Quadra;
  data: Date;
  hora: number;
  onFechar: () => void;
  onConfirmar: (nome: string, email: string) => Promise<ReservaCriada>;
}

export function BookingModal({ quadra, data, hora, onFechar, onConfirmar }: BookingModalProps) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [confirmada, setConfirmada] = useState<ReservaCriada | null>(null);
  const campoNome = useRef<HTMLInputElement>(null);

  useEffect(() => {
    campoNome.current?.focus();
    const fecharComEsc = (evento: KeyboardEvent) => {
      if (evento.key === "Escape" && !enviando) onFechar();
    };
    window.addEventListener("keydown", fecharComEsc);
    return () => window.removeEventListener("keydown", fecharComEsc);
  }, [onFechar, enviando]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (nome.trim().length < 2) {
      setErro("Informe seu nome para continuar.");
      return;
    }
    setErro("");
    setEnviando(true);
    try {
      const reserva = await onConfirmar(nome.trim(), email.trim().toLowerCase());
      setConfirmada(reserva);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível confirmar. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(evento) => { if (evento.target === evento.currentTarget && !enviando) onFechar(); }}>
      <div className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button type="button" className="modal-close" onClick={onFechar} disabled={enviando} aria-label="Fechar janela"><X size={20} /></button>
        {confirmada ? (
          <div className="success-screen" aria-live="polite">
            <span className="success-icon"><CheckCircle2 size={36} /></span>
            <h2 id="modal-title">{modoDemonstracao ? "Reserva de teste criada!" : "Reserva confirmada!"}</h2>
            <p>{modoDemonstracao ? "Esta reserva foi salva somente neste navegador, para demonstração." : "Tudo certo! Seu horário foi reservado."}</p>
            <div className="modal-summary">
              <strong>{quadra.nome}</strong>
              <span><CalendarDays size={17} /> {dataExtenso(data)}</span>
              <span><Clock3 size={17} /> {horarioFormatado(hora)} às {horarioFormatado(hora + 1)}</span>
              <small>Código: {confirmada.id}</small>
            </div>
            <button type="button" className="primary-button modal-submit" onClick={onFechar}>Voltar aos horários <ArrowRight size={18} /></button>
          </div>
        ) : (
          <>
            <div className="modal-eyebrow">ÚLTIMO PASSO</div>
            <h2 id="modal-title">Confirme seu jogo</h2>
            <p className="modal-intro">Só precisamos de dois dados para registrar sua reserva.</p>
            <div className="modal-summary">
              <strong><MapPin size={17} /> {quadra.nome}</strong>
              <span><CalendarDays size={17} /> {dataExtenso(data)}</span>
              <span><Clock3 size={17} /> {horarioFormatado(hora)} às {horarioFormatado(hora + 1)} · 1 hora</span>
            </div>
            <form onSubmit={enviar} className="booking-form">
              <label htmlFor="nome-reserva">Seu nome</label>
              <input ref={campoNome} id="nome-reserva" autoComplete="name" placeholder="Como podemos te chamar?" value={nome} onChange={(e) => setNome(e.target.value)} required minLength={2} maxLength={100} />
              <label htmlFor="email-reserva">Seu e-mail</label>
              <input id="email-reserva" type="email" autoComplete="email" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={255} />
              {erro && <p className="error-message" role="alert">{erro}</p>}
              <button className="primary-button modal-submit" type="submit" disabled={enviando}>{enviando ? "Confirmando..." : modoDemonstracao ? "Criar reserva de teste" : "Confirmar reserva"}<ArrowRight size={18} /></button>
            </form>
            <p className="privacy-note">Sem criar conta e sem pagamento online. {modoDemonstracao && "Esta é uma simulação."}</p>
          </>
        )}
      </div>
    </div>
  );
}
