# AppFTV — Protótipo refatorado de agendamento de quadras

O arquivo original continha um front de lista de tarefas e uma API GraphQL de agendamentos. Esta entrega mantém a estrutura `appftv/` e traz um novo frontend React/TypeScript em `appftv-web/`, além de ajustar a mutation de reserva no backend.

## Mais fácil: testar a interface sem banco

```bash
cd appftv-web
npm install
npm run dev
```

O modo demonstração é o padrão. Veja `appftv-web/README.md` para a arquitetura, testes e a integração real.

## Subir o backend (opcional para o modo demo)

```bash
# na pasta appftv/
cp .env.example .env
docker compose up -d
npm install
npm run dev
```

No modo real, em outro terminal:

```bash
cd appftv-web
printf 'VITE_DATA_SOURCE=api\n' > .env
npm run dev
```

A API usa PostgreSQL na porta 5432 e GraphQL na porta 4000. Os valores em `.env.example` são apenas exemplos locais; ajuste no seu ambiente. O banco ainda utiliza `synchronize: true` e a entidade original usa `timestamp` sem fuso: **não trate esta configuração como pronta para produção**.

## Alterações relevantes na API

- `createAgendamentoInput`: substituiu `nome` da quadra por `quadraId`, acrescentou `clienteNome` para identificar quem está agendando.
- O resolver localiza ou cria um cliente a partir do e-mail, eliminando o cadastro manual anterior.
- O resolver valida horário, impede reservas passadas e faz a verificação de conflitos e inserção dentro de uma transação que bloqueia a linha da quadra.
- Removido o `console.log(DATABASE_URL)` que exibia credenciais do banco no terminal.

**Aviso:** este backend é um protótipo educacional, sem autenticação/controle de permissões. Não publique essa API diretamente na internet nem utilize dados pessoais reais sem as proteções adequadas.
