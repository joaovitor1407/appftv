import { ArrowDownRight, CalendarCheck2, Clock3 } from 'lucide-react';

export function Hero() {
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-heading">
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> SUA ARENA, SEU HORÁRIO</div>
          <h1 id="hero-heading">A areia te espera.<br/><em>O resto é fácil.</em></h1>
          <p>Escolha a quadra, encontre um horário livre e confirme sua reserva em poucos passos.</p>
          <a href="#agendar" className="hero-link">Escolher meu horário <ArrowDownRight aria-hidden="true" size={19} /></a>
          <div className="hero-meta">
            <span><Clock3 size={16} aria-hidden="true"/> Escolha rápida</span>
            <span><CalendarCheck2 size={16} aria-hidden="true"/> Disponibilidade visível</span>
          </div>
        </div>
        <div className="court-illustration" aria-hidden="true">
          <div className="illustration-halo" />
          <div className="court-surface"><div className="court-net" /><div className="court-ball" /></div>
          <div className="hero-floating-label">É dia de jogo <span>✳</span></div>
        </div>
      </div>
    </section>
  );
}
