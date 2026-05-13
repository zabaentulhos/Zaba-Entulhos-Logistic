# Zaba Entulhos - Deploy Rápido 🚀

## ⚡ Forma MÃO NA MASSA de Fazer Deploy (5 min)

### PASSO 1: Acesse Railway
https://railway.app → Click "Start Project" → Login com GitHub

### PASSO 2: Conecte seu Repositório
"Deploy from GitHub" → Selecione `Zaba_Entulhos` → Autorize

### PASSO 3: Configure Variáveis
No painel Railway, vá para **Variables** e copia-cola:
```
FRONTEND_URL=https://seu-projeto.railway.app
BASE_URL=https://seu-projeto.railway.app
USE_IN_MEMORY_DB=true
NODE_ENV=production
```

(Deixa tudo mais em branco vazio - não precisa Google Maps API Key!)

### PASSO 4: Espera 2 minutos e Pronto! ✅

---

## 🎯 Seu site está rodar em:  
`https://seu-projeto.railway.app`

---

## 🗺️ Usando Google Maps (SEM API KEY)

1. Entra no seu site
2. Vai em **Atendimento**
3. Clica em **"Ver Roteiro no Google Maps"** 
4. Google Maps abre automaticamente
5. Copia e compartilha o link!

---

## 💰 Quanto Custa?

- **Railway**: $5/mês básico (muito barato!)
- **Domínio próprio**: +$10/mês
- **Banco PostgreSQL**: +$15/mês (se quiser dados persistentes)

---

## ❓ FAQ Importante

### "E se eu quiser dados que NÃO some?"
Depois de pronto, adiciona uma **Database PostgreSQL** no Railway. Mas por enquanto nem precisa!

### "Como adiciono meu logo?"
Edita `.env` do backend:
```
COMPANY_LOGO_URL=https://link-da-sua-imagem.png
```

### "Como mudo telefone, email, endereço?"
Edita `.env`:
```
COMPANY_PHONE=11999999999
COMPANY_EMAIL=contato@zaba.com
COMPANY_ADDRESS=Rua tal, 123
```

### "Minhas coordenadas pro Google Maps?"
```
COMPANY_ORIGIN_LAT=-23.5505
COMPANY_ORIGIN_LNG=-46.6333
```

---

## 🆘 Deu Erro?

**"Build failed"**
- Confirma que `npm install` roda sem erro no computador
- Que `package.json` está na raiz

**"Cannot find module X"**
- Rode `npm install` na raiz

**"Frontend não aparece"**  
- Espera 2-3 minutos
- Atualiza a página (Ctrl+Shift+Delete)

---

## 📱 Próximas Melhorias Futuras

Depois que rodar:
1. Adiciona banco permanente (PostgreSQL)
2. Integra com WhatsApp
3. Adiciona seu próprio domínio
4. Configurar certificado SSL (Railway faz automático)

---

**PRONTO! É SÓ ISSO! 🎉**
