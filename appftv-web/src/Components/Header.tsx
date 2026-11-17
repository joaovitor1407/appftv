import { ArrowUpRight, Waves } from 'lucide-react';
import { isDemoMode } from '../services';

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#inicio" aria-label="Arena FTV, voltar ao início">
          <span className="brand-icon"><Waves aria-hidden="true" size={23} strokeWidth={2.4} /></span>
          <span>arena<span className="brand-accent">ftv</span><span className="brand-dot">.</span></span>
        </a>
        <nav className="header-links" aria-label="Navegação principal">
          <a className="nav-active" href="#agendar">Reservar quadra</a>
          <a href="#como-funciona">Como funciona</a>
        </nav>
        <a className="header-cta" href="#agendar">Agendar agora <ArrowUpRight aria-hidden="true" size={17}/></a>
      </div>
      {isDemoMode && <div className="demo-strip">Protótipo interativo · reservas salvas apenas neste navegador</div>}
    </header>
  );
}
