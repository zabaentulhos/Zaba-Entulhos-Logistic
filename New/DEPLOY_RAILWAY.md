# 🚀 Deploy no Railway (Gratuito/Ultra Barato)

## ⚡ Passo a Passo (5 minutos)

### 1️⃣ **Crie conta no Railway**
- Acesse: https://railway.app/
- Clique em **"Start Project"**
- Faça login com GitHub (conecta automaticamente)

### 2️⃣ **Conecte seu repositório**
- Clique em **"New Project"** → **"Deploy from GitHub"**
- Selecione seu repositório `Zaba_Entulhos`
- Autorize o acesso

### 3️⃣ **Configure o projeto**
- Railway auto-detecta o monorepo Node
- Ele vai instalar dependências automaticamente
- Clique em **"Deploy"**

### 4️⃣ **Defina variáveis de ambiente**
No painel do Railway:
1. Vá para **"Variables"**
2. Adicione:
```
FRONTEND_URL=https://seu-projeto.railway.app
BASE_URL=https://seu-projeto.railway.app
USE_IN_MEMORY_DB=true
NODE_ENV=production
```

(Deixe `GOOGLE_MAPS_API_KEY` em branco - o app funciona sem!)

### 5️⃣ **Espere o deploy** ✅
- Railway faz deployment automático
- Seu site fica live em ~2 minutos

---

## 💰 **CUSTOS**
- **$5/mês** por default (paga só o que usar)
- **Grátis** se usar muito pouco
- Inclui: Backend + Frontend + Hosting

---

## 🔗 **Próximos Passos**
Após deploy:

1. **Abra seu site**: `https://seu-projeto.railway.app`
2. Use Google Maps normalmente (links copy-paste funcionam!)
3. **Para banco de dados**: Se quiser dados persistentes depois, adicione uma DB PostgreSQL no Railway (+$15/mês)

---

## ❌ **Troubleshooting**

**"Build falhou"**
- Verifique se o `npm run build` funciona localmente
- Confirme que `package.json` está na raiz

**"Erro de porta"**
- Railway auto-define a porta via `PORT` env
- Código já está configurado ✅

**"Frontend não carrega"**
- A `FRONTEND_URL` deve apontar para seu domínio Railway
- As variáveis de ambiente precisam estar configuradas

---

## 📱 **Domínio customizado**
Se tiver domínio próprio:
1. Railway → Projeto → **Settings**
2. **"Domains"** → adicione seu domínio
3. Aponte DNS para Railway (instruções no painel)

Custo: **+$10/mês**
