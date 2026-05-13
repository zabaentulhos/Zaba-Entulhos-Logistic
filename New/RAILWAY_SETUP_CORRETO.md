# 🚀 Como Configurar Corretamente no Railway

## ⚠️ Problema Descoberto

Seu projeto é um **monorepo com frontend e backend separados**. Railway detecta isso e cria **2 serviços diferentes** (não um só).

Cada serviço:
- Frontend (port 5173)
- Backend (port 3333)

Precisam saber o URL um do outro!

---

## ✅ Solução: Configuração no Railway

### PASSO 1: Configure as 2 "Instances" (Serviços)

#### A) **BACKEND Service**

**Variables:**
```
PORT=3333
NODE_ENV=production
USE_IN_MEMORY_DB=true
FRONTEND_URL=https://seu-frontend-railway-url.railway.app
BASE_URL=https://seu-backend-railway-url.railway.app
COMPANY_NAME=Zaba Entulhos
```

**Start Command:** (deixa padrão ou deixa vazio)

---

#### B) **FRONTEND Service**

Após o build, você precisa servir os arquivos estáticos. Opções:

**Opção 1: Use Serve (mais fácil)**
```
npm install -g serve
serve -s dist
```

**Opção 2: Crie este arquivo `server.js` no frontend:**

```js
import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Servir arquivos estáticos
app.use(express.static(join(__dirname, 'dist')));

// Fallback para React Router
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Frontend rodando em http://localhost:${PORT}`);
});
```

Depois:

**package.json do frontend - adicione:**
```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview",
  "serve": "node server.js"
}
```

**Start Command:**
```
npm run serve
```

---

### PASSO 2: Variáveis de Ambiente do Frontend

Crie `frontend/.env.production`:
```
VITE_API_URL=https://seu-backend-railway-url.railway.app/api
VITE_COMPANY_LOGO_URL=/logo-zaba-real-transparent.png
```

> **Nota**: Em `frontend/src/api/client.js`, ele já usa:
> ```js
> baseURL: import.meta.env.VITE_API_URL || "http://localhost:3333/api"
> ```

---

### PASSO 3: Encontre os URLs Railway

No painel Railway:
1. Clica no serviço **"zaba-entulhos-backend"**
2. Em **"Settings"** → **"Domain"** → copia o URL público
3. Repete para **"zaba-entulhos-frontend"**

Algo como:
- Backend: `https://zaba-entulhos-backend-prod-xxxxx.railway.app`
- Frontend: `https://zaba-entulhos-frontend-prod-xxxxx.railway.app`

---

### PASSO 4: Coloca os URLs nas Variáveis

**No Backend Service - Variables:**
```
FRONTEND_URL=https://zaba-entulhos-frontend-prod-xxxxx.railway.app
BASE_URL=https://zaba-entulhos-backend-prod-xxxxx.railway.app
```

**No Frontend - cria arquivo `.env.production`:**
```
VITE_API_URL=https://zaba-entulhos-backend-prod-xxxxx.railway.app/api
```

Depois faz `git add` e `git push`.

---

### PASSO 5: Redeploy

1. Railway detecta a mudança no GitHub
2. Faz rebuild automático dos 2 serviços
3. Frontend acessa Backend pela URL correta ✅
4. Backend permite requisições do Frontend (CORS) ✅

---

## 🧪 Teste Local First

```bash
# Terminal 1
cd backend
npm install
npm run start

# Terminal 2
cd frontend
npm install
npm run dev
```

Deve funcionar em `http://localhost:5173`

---

## 🆘 Se Ainda Não Funcionar

Procure nos logs:
- **"Cannot find module"** → falta `npm install`
- **"CORS error"** → FRONTEND_URL errada no backend
- **"API not found"** → VITE_API_URL errada no frontend
