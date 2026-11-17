import { ChevronLeft, ChevronRight } from "lucide-react";
import { adicionarDias, chaveDaData, diaDaSemana, inicioDoDia } from "../lib/dates";

interface DateStripProps {
  selecionada: string;
  semana: number;
  onSelecionar: (dia: string) => void;
  onMudarSemana: (semana: number) => void;
}

export function DateStrip({ selecionada, semana, onSelecionar, onMudarSemana }: DateStripProps) {
  const hoje = inicioDoDia(new Date());
  const dias = Array.from({ length: 7 }, (_, index) => adicionarDias(hoje, semana * 7 + index));

  return (
    <div className="date-section">
      <div className="date-bar">
        <span className="date-range">Próximos 14 dias</span>
        <div className="date-arrows">
          <button type="button" aria-label="Semana anterior" disabled={semana === 0} onClick={() => onMudarSemana(0)}>
            <ChevronLeft size={19} />
          </button>
          <button type="button" aria-label="Próxima semana" disabled={semana === 1} onClick={() => onMudarSemana(1)}>
            <ChevronRight size={19} />
          </button>
        </div>
      </div>
      <div className="date-grid" aria-label="Escolha um dia">
        {dias.map((dia) => {
          const chave = chaveDaData(dia);
          const ativo = selecionada === chave;
          return (
            <button
              type="button"
              key={chave}
              aria-pressed={ativo}
              className={`date-option${ativo ? " selected" : ""}`}
              onClick={() => onSelecionar(chave)}
            >
              <span className="date-weekday">{chave === chaveDaData(hoje) ? "Hoje" : diaDaSemana(dia)}</span>
              <span className="date-number">{dia.getDate()}</span>
              <span className="date-month">{new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(dia).replace(".", "")}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
