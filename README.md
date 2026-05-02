# Sistema de Votos BBB

Projeto de votação assíncrona com Next.js, MySQL, Redis e BullMQ.

## Visão geral

- Frontend em Next.js
- API em rotas `app/api/*`
- Serviço de persistência com MySQL via Prisma
- Fila de processamento com BullMQ e Redis
- Worker separado processando votos e atualizando resultados

## Scripts

- `npm run dev`: inicia a aplicação Next.js
- `npm run build`: compila a aplicação
- `npm run start`: inicia a aplicação de produção
- `npm run prisma:generate`: gera o cliente Prisma
- `npm run prisma:migrate`: aplica migrações para o banco MySQL
- `npm run worker`: inicia o worker de processamento de votos

## Configuração

1. Copie `.env.example` para `.env`
2. Ajuste `DATABASE_URL` e `REDIS_URL`
3. Execute `npm install`
4. Execute `npm run prisma:generate`
5. Execute `npm run prisma:migrate`
6. Execute `npm run dev`
7. Em outro terminal, execute `npm run worker` para manter o worker de processamento de votos ativo.

## Worker

Cada voto é enviado para a fila Redis e precisa de um processo de worker separado para ser processado. Inicie-o com:

```bash
npm run worker
```

## Docker

Para iniciar o Redis via Docker Compose:

```bash
docker compose up -d
```

Isso criará o serviço Redis em `localhost:6379`.

Para parar o serviço:

```bash
docker compose down
```

## Arquitetura

- `src/app/`: frontend e rotas da API
- `src/services/`: lógica orientada a serviço
- `src/lib/`: infra de banco e Redis
- `src/workers/`: worker assíncrono
- `prisma/`: esquema de banco de dados
