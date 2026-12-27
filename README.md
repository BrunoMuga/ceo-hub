# CEO Hub

CEO Hub é uma plataforma open source de assistente executivo para centralizar prioridades, contas, conteúdo e indicadores de empresas e canais digitais.

## MVP atual

- Visão geral executiva
- Lista de prioridades com criação e conclusão de tarefas
- Contas e serviços conectados
- Indicadores de receita, YouTube, campanhas e economia de tempo
- Dashboard responsivo

## Stack

- Next.js
- React
- TypeScript
- Tailwind CSS

## Desenvolvimento

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Próximos passos

- Autenticação e dados persistentes com Supabase
- Integrações OAuth para YouTube, Google Ads e redes sociais
- Workflow de tarefas e notificações
- Relatórios exportáveis
- Agente executivo com ações sugeridas

## Conectar YouTube

1. Crie um projeto no Google Cloud Console.
2. Ative a **YouTube Data API v3**.
3. Configure uma credencial OAuth 2.0 do tipo aplicativo web.
4. Adicione `http://localhost:3000/api/auth/youtube/callback` como URI de redirecionamento autorizado.
5. Copie `.env.local.example` para `.env.local` e preencha as credenciais.
6. Gere um `SESSION_SECRET` longo e aleatório.

Os tokens são armazenados em um cookie HTTP-only criptografado. Para produção, use persistência server-side com um provedor como Supabase.
