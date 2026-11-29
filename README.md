# Placar MVP

Aplicação simples de placar, desenvolvida com React, Vite e CSS.

## Requisitos
- Node.js 20.19+ ou 22.12+
- npm

## Executar localmente

```bash
npm install
npm run dev
```

Abra o endereço indicado pelo Vite (normalmente http://localhost:5173).

## Validar build de produção

```bash
npm run build
npm run preview
```

## Publicar na Vercel

1. Crie um repositório no GitHub e envie os arquivos deste projeto.
2. Entre em https://vercel.com e conecte sua conta GitHub.
3. Clique em **Add New > Project** e importe o repositório.
4. Mantenha o preset **Vite** e os comandos padrão:
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Clique em **Deploy**.

A Vercel fornecerá um endereço público `*.vercel.app`. Novos pushes na branch de produção serão publicados automaticamente.

Observação: o plano Hobby é destinado a projetos pessoais e não comerciais. Consulte os termos e limites atuais da Vercel antes de usar em produção comercial.
