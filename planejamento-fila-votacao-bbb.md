# Planejamento: Sistema de Filas para Votação estilo BBB

## 1. Objetivo

Criar um sistema de votação onde o usuário registra o voto rapidamente e um worker processa esse voto de forma assíncrona, simulando um cenário de alta demanda como em uma votação de reality show.

## 2. Requisitos principais

- Receber votos de forma rápida e segura
- Enfileirar cada voto para processamento posterior
- Consumir a fila com workers para persistir e contabilizar
- Permitir consulta de resultados parciais/atualizados
- Manter consistência e evitar duplicação de votos

## 3. Arquitetura proposta

1. Frontend / cliente
   - Formulário para escolher participante e enviar voto
   - Pode ser uma página simples ou app mobile

2. API de recepção
   - Endpoint `POST /votos`
   - Valida o voto
   - Cria job na fila

3. Fila / Broker
   - Redis + BullMQ (Node.js)
   - Jobs com dados do voto: participante, origem, timestamp, id de transação

4. Worker
   - Consome jobs da fila
   - Atualiza contagem no banco
   - Gera logs / métricas
   - Pode disparar eventos extras (por exemplo, notificações)

5. Banco de dados
   - PostgreSQL / MySQL / MongoDB
   - Tabelas: `participantes`, `votos`, `resultados`, `jobs` (opcional)
   - Pode usar Redis para cache de resultados e contagem rápida

## 4. Modelo de dados sugerido

- `Participante`
  - id
  - nome
  - imagem
  - status

- `Voto`
  - id
  - participante_id
  - origem (ip, sessão, dispositivo)
  - timestamp
  - status (`pendente`, `processado`, `falha`)

- `Resultado`
  - participante_id
  - total_votos
  - atualizado_em

## 5. Fluxo de processamento

1. Usuário envia voto
2. API valida e cria job na fila
3. Job fica em Redis
4. Worker consome o job
5. Worker atualiza contador e grava o voto
6. API ou dashboard lê resultados do banco/cache

## 6. Ferramentas comuns

- BullMQ + Redis
- Node.js / NestJS / Express
- PostgreSQL ou MySQL
- Dashboard de monitoramento de filas (Bull Board / Arena)

## 7. Critérios de sucesso para MVP

- Receber votos e retornar confirmação imediata
- Processar votos de forma assíncrona sem perda
- Mostrar resultado parcial em tempo real
- Tratar falhas de job e retry automático
- Escalar com múltiplos workers

## 8. Riscos e pontos críticos

- Duplicação de votos: definir regra de validação
- Consistência eventual: resultados podem demorar poucos segundos
- Latência da fila: processar muitos votos rapidamente
- Resiliência: jobs falham e precisam retry + dead-letter

## 9. Próximos passos

1. Definir stack exata (Node.js + BullMQ + Redis + banco)
2. Escrever diagrama de fluxo básico
3. Listar endpoints e contratos da API
4. Projetar modelo de dados
5. Criar protótipo do producer + worker
6. Validar com testes de carga

## 10. Perguntas para alinhar

- Quer implementar em Node.js com Bull/BullMQ?
- O sistema precisa impedir voto duplicado por usuário/IP?
- Quer resultados em “quase tempo real” (cache Redis) ou somente via DB?
- Haverá autenticação de votantes ou será voto aberto?
