# AppFTV — Sistema de Agendamento de Futevôlei

Sistema para agendamento de quadras de futevôlei, desenvolvido como projeto de estudo e portfólio.

**Status:** backend completo e rodando; frontend em desenvolvimento.

## O que o backend faz

- Cadastro e gerenciamento de clientes
- Gerenciamento de quadras
- Criação de agendamentos com validação para evitar conflitos de horário
- API GraphQL com queries e mutations tipadas

## Stack

- **Backend:** TypeScript, Node.js, Express, GraphQL, PostgreSQL e TypeORM
- **Frontend (em desenvolvimento):** React, Vite e TypeScript
- **Infra local:** Docker Compose para o banco de dados

## Como rodar o backend

```bash
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

A API GraphQL sobe na porta `4000` e o PostgreSQL na porta `5432`. Os valores em `.env.example` são exemplos locais — ajuste para o seu ambiente.

## Estrutura

- `src/` — backend (API GraphQL, entidades e resolvers)
- `appftv-web/` — frontend em desenvolvimento
- `docker-compose.yml` — banco de dados local

## Autor

João Vitor Pinto Mendes — estudante de Ciência da Computação na Unileste.
[LinkedIn](https://www.linkedin.com/in/joãovitorpmendes)
