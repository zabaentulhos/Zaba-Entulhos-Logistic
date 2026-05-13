import { AtendimentoPage } from "./pages/AtendimentoPage";
import { FinanceiroPage } from "./pages/FinanceiroPage";
import { RotasPage } from "./pages/RotasPage";

export default function App() {
  const companyLogoUrl = import.meta.env.VITE_COMPANY_LOGO_URL || "";

  return (
    <div className="app-shell">
      <header className="hero">
        <div className="hero__copy">
          {companyLogoUrl ? (
            <div className="hero__brand">
              <img
                className="hero__logo"
                src={companyLogoUrl}
                alt="Logo da Zaba Entulhos"
              />
            </div>
          ) : null}
          <span className="hero__eyebrow">Sistema operacional completo</span>
          <h1>Zaba Entulhos</h1>
          <p>
            Atendimento, ordens de serviço, PDF, roteirização e financeiro em
            uma única aplicação preparada para integrações futuras com WhatsApp.
          </p>
        </div>

        <nav className="hero__nav">
          <a href="#atendimento">Atendimento</a>
          <a href="#rotas">Rotas</a>
          <a href="#financeiro">Financeiro</a>
        </nav>
      </header>

      <main className="main-layout">
        <div id="atendimento">
          <AtendimentoPage />
        </div>

        <div id="rotas">
          <RotasPage />
        </div>

        <div id="financeiro">
          <FinanceiroPage />
        </div>
      </main>
    </div>
  );
}
