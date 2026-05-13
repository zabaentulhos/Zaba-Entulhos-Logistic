# Zaba Entulhos

Aplicação full-stack em português para atendimento, ordens de serviço, geração de PDF, otimização de rotas e gestão financeira de uma empresa de remoção de entulho e locação de caçambas.

## 🚀 Colocar na Web (Rápido & Barato!)

⚡ **Clique em uma opção:**
- [Deploy Rápido no Railway (5 min)](./DEPLOY_RAPIDO.md) ← MAIS FÁCIL!
- [Todas as Opções de Deploy](./DEPLOY_OPCOES.md)
- [Instruções Detalhadas Railway](./DEPLOY_RAILWAY.md)

## Tecnologias

- `backend`: Node.js, Express, PostgreSQL, PDFKit
- `frontend`: React, Vite, Google Maps JavaScript API
- `banco`: PostgreSQL com schema SQL versionado no projeto

## Estrutura

```text
backend/
  schema.sql
  src/
    config/
    db/
    events/
    modules/
frontend/
  src/
    api/
    components/
    pages/
```

## Pré-requisitos

- Node.js 20+ ou superior
- PostgreSQL em execução
- Chave do Google Maps com `Places API`, `Directions API` e `Maps JavaScript API`

## Configuração local

1. Instale as dependências na raiz:

```bash
npm install
```

2. Crie o banco PostgreSQL:

```sql
CREATE DATABASE zaba_entulhos;
```

3. Execute o schema:

```bash
psql -U postgres -d zaba_entulhos -f backend/schema.sql
```

4. Copie os arquivos de ambiente:

```bash
copy backend\\.env.example backend\\.env
copy frontend\\.env.example frontend\\.env
```

5. Ajuste as variáveis:

- `backend/.env`
  - `DATABASE_URL`
  - `GOOGLE_MAPS_API_KEY`
  - `COMPANY_*`
- `frontend/.env`
  - `VITE_API_URL`
  - `VITE_GOOGLE_MAPS_API_KEY`
  - `VITE_COMPANY_LOGO_URL`

## Executar em desenvolvimento

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3333`
- Health check: `http://localhost:3333/api/health`
- Modo local atual: banco em memória habilitado por `USE_IN_MEMORY_DB=true` no `backend/.env`

## Principais endpoints

- `POST /api/services`: cria cliente, serviço, ordem de serviço e receita automática
- `GET /api/service-orders`: lista ordens
- `GET /api/service-orders/:id/pdf`: baixa o PDF da ordem
- `GET /api/route-optimization?date=YYYY-MM-DD`: otimiza a rota do dia
- `GET /api/finance/dashboard?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`: dashboard financeiro
- `POST /api/finance/expenses`: cadastra despesas
- `POST /api/events/pickup-reminders`: dispara lembretes de retirada para integração futura

## Eventos prontos para integração futura com WhatsApp

- `servico.criado`
- `servico.agendado`
- `coleta.lembrete`

Todos os eventos também são persistidos em `event_logs`, permitindo conectar um worker futuro para WhatsApp API sem reestruturar o domínio.

## Observações

- A renda é gerada automaticamente ao criar uma ordem de serviço.
- O PDF inclui logo, dados do cliente, endereço, datas, valor e localização.
- A otimização de rota usa a `Directions API` quando a chave estiver configurada; sem a chave, o sistema devolve uma sequência padrão com link clicável.
- Para usar a logo no painel e no PDF, aponte `VITE_COMPANY_LOGO_URL` e `COMPANY_LOGO_URL` para a mesma imagem da empresa.
- Para voltar ao PostgreSQL real, defina `DATABASE_URL` no `backend/.env` e altere `USE_IN_MEMORY_DB=false`.
