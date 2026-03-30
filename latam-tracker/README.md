# LatAm News Tracker · SPX Capital

News tracker para cobertura internacional: Chile, Argentina e México.

## Deploy no Vercel (passo a passo)

### 1. Pré-requisitos
- Conta no [GitHub](https://github.com) (gratuita)
- Conta no [Vercel](https://vercel.com) (gratuita, entre com o GitHub)
- API Key da Anthropic → [console.anthropic.com](https://console.anthropic.com)

---

### 2. Subir o código no GitHub

1. Acesse [github.com/new](https://github.com/new)
2. Crie um repositório chamado `latam-tracker` (privado ou público)
3. Faça upload de todos os arquivos desta pasta

> **Alternativa mais fácil:** instale o [GitHub Desktop](https://desktop.github.com),
> arraste a pasta `latam-tracker` e clique em "Publish repository".

---

### 3. Deploy no Vercel

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Clique em **"Import Git Repository"** e selecione `latam-tracker`
3. Na tela de configuração, clique em **"Environment Variables"**
4. Adicione:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** sua chave (começa com `sk-ant-...`)
5. Clique em **Deploy**

Pronto. Em ~1 minuto o site estará no ar em uma URL tipo:
`https://latam-tracker.vercel.app`

---

### 4. Atualizar no futuro

Qualquer mudança no código: basta atualizar o arquivo no GitHub.
O Vercel detecta automaticamente e faz novo deploy.

---

## Estrutura do projeto

```
latam-tracker/
├── pages/
│   ├── index.jsx        ← interface do tracker
│   └── api/
│       └── news.js      ← proxy serverless (protege a API key)
├── package.json
└── README.md
```

## Segurança

A API key da Anthropic **nunca fica exposta no browser**.
Ela fica armazenada como variável de ambiente no Vercel e é usada
apenas pela função serverless `pages/api/news.js`.
