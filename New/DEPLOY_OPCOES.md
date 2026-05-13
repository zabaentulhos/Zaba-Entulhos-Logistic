# 🚀 3 Formas de Deploy (Escolha a Mais Simples para Você)

---

## **OPÇÃO 1: Railway (RECOMENDADO - Mais Fácil!) ⭐**

### ✅ Vantagens
- Grátis pra começar
- Deploy com GitHub automático
- 5 minutos de setup
- Interface visual

### 📋 Passo a Passo

1. Acesse https://railway.app
2. Clique **"Start Project"** → **"Deploy from GitHub"**
3. Selecione seu repositório
4. Configure variáveis em **Settings → Variables**:
```
FRONTEND_URL=https://seu-projeto.railway.app
BASE_URL=https://seu-projeto.railway.app
USE_IN_MEMORY_DB=true
NODE_ENV=production
```
5. Clique **Deploy** e pronto! ✅

**Custo**: $5/mês (ou grátis se usar pouco)

---

## **OPÇÃO 2: Vercel + Render (Gratuito, Mas com Limitações)**

### Frontend → Vercel
```bash
npm install -g vercel
cd frontend
vercel
```

### Backend → Render
1. Acesse https://render.com
2. **New → Web Service**
3. Conecte GitHub
4. Name: `zaba-entulhos-backend`
5. Build: `npm install && npm run build`
6. Start: `npm run start`
7. Variáveis iguais acima

**Custo**: Grátis (backend dorme depois de 15 min inativo)

---

## **OPÇÃO 3: Docker + DigitalOcean App Platform**

### Fazer build localmente
```bash
docker build -t zaba-entulhos .
docker run -p 3333:3333 zaba-entulhos
```

### Deploy no DigitalOcean
1. Acesse https://cloud.digitalocean.com
2. Apps → Create App
3. Selecione seu repositório
4. Configure como **Web Service**
5. Variáveis iguais acima

**Custo**: $5/mês

---

## 🌐 **Como Usar Depois de Deploy**

Seu site rodando em `https://seu-projeto.railroad.app/`

### Vale Google Maps SEM API KEY:
1. Vá para **Atendimento**
2. Clique em **"Ver Roteiro no Google Maps"** 
3. Link abre automaticamente no Google Maps
4. Copie a URL e compartilhe com o cliente

### Dados Vão Sumir Depois?
- Com `USE_IN_MEMORY_DB=true` → dados se perdem ao reiniciar
- Para dados persistentes → adicione PostgreSQL no Railway (+$15/mês)

---

## 🆘 **Troubleshooting**

| Erro | Solução |
|------|---------|
| **"Cannot find module"** | Rode `npm install` na raiz |
| **"Port already in use"** | Railway auto-configura porta |
| **Frontend não aparece** | Verifique `FRONTEND_URL` nas variáveis |
| **Banco vazio após redesploy** | Normal com `USE_IN_MEMORY_DB=true` - use PostgreSQL |

---

## 💡 **Dicas Finais**

✅ **Seu código já funciona sem Google Maps API Key!**
- Os links copy-paste do Google Maps funcionam offline
- Otimização de rotas usa OSRM (grátis)

✅ **Customize seu site:**
- Edite em `backend/.env`:
  - `COMPANY_NAME`
  - `COMPANY_PHONE`
  - `COMPANY_LOGO_URL`
  - `COMPANY_ORIGIN_LAT/LNG`

✅ **Depois, melhorias:**
- Adicione domínio próprio (+$10/mês no Railway)
- Adicione banco PostgreSQL (+$15/mês)
- Integre com WhatsApp

---

## 📞 **Precisa de mais ajuda?**
- Railway Docs: https://docs.railway.app
- Vercel Docs: https://vercel.com/docs
- Render Docs: https://render.com/docs
