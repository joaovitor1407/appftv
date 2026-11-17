# Arena FTV — Front-end React + TypeScript

Protótipo mobile-first de agendamento de quadras criado a partir do `appftv-web` enviado. O projeto original exibia um gerenciador de tarefas; esta versão possui interface de reservas.

## Iniciar em modo demonstração (sem banco ou servidor)

**Requer Node.js 22+ e npm.** No terminal, a partir desta pasta:

```bash
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite (normalmente http://localhost:5173). Não precisa criar `.env`; por padrão a demonstração fica ativa. Se quiser, copie `.env.example` para `.env`.

Nesse modo, três quadras e algumas reservas **fictícias** aparecem na tela. As reservas criadas são salvas no `localStorage` **deste navegador**, não no PostgreSQL. O formulário recebe nome/e-mail, mas **não persiste esses dados no modo demonstração**. Para reiniciar, remova a chave `arena-ftv-demo-bookings-v1` do armazenamento local.

## Usar o backend GraphQL real

1. Prepare o PostgreSQL e execute o backend conforme `../README.md`.
2. Crie `appftv-web/.env` contendo `VITE_DATA_SOURCE=api`.
3. Execute `npm run dev` nesta pasta. O Vite redireciona `/graphql` para `http://localhost:4000`.
4. Cadastre pelo menos uma quadra via mutation `createQuadra` no GraphQL (a API ainda não tem interface administrativa).

Exemplo de mutation para cadastro de quadra:

```graphql
mutation {
  createQuadra(nome: "Quadra 01", tipo: "Futevôlei") { id nome tipo }
}
```

Ao escolher quadra, data e horário e informar nome/e-mail, o Front chama `createAgendamento`. O Back cria o cliente se ele ainda não existir e verifica conflitos dentro de uma transação.

> **Importante:** foi alterado o contrato GraphQL de `createAgendamentoInput` em `../src/schema/typeDefs.ts`. Execute **o Front e o Back desta entrega juntos**. A versão antiga do backend esperava o nome da quadra e exigia cliente já cadastrado.

## Validar

```bash
npm run test   # regras de datas, horários e conflito
npm run lint   # qualidade do TypeScript/React
npm run build  # valida tipos e produz dist/
```

## Onde estudar cada parte

```text
src/
  App.tsx                         estado da escolha e fluxo de reserva
  components/                     componentes visuais + props
    CourtPicker.tsx               renderização de lista + seleção controlada
    DayPicker.tsx                 lista dos próximos dias + input date
    TimeSlots.tsx                 renderização condicional de disponibilidade
    BookingSummary.tsx            dados derivados: quadra + data + hora
    ReservationModal.tsx          formulário controlado e validação HTML
    Header.tsx, Hero.tsx          apresentação visual
    SuccessNotice.tsx             feedback de sucesso
  config/booking.ts               expediente e duração (PROVISÓRIOS)
  hooks/useBookings.ts            useState + useEffect + regras assíncronas
  lib/dates.ts                    funções puras de data/fuso/conflitos
  services/demoBookingService.ts  simulação persistida com localStorage
  services/graphqlBookingService.ts chamadas fetch + GraphQL
  services/index.ts               troca de fonte de dados
  types/booking.ts                interfaces e contrato do repositório
  index.css                       estilos responsivos e estados interativos
  main.tsx                        ponto de montagem do React

tests/booking.test.mjs            testes das funções puras
```

## Decisões do protótipo

- **Sem login nem cadastro prévio:** apenas nome/e-mail na confirmação.
- **Três passos:** escolha de quadra → dia → horário. Confirmação só ao final.
- **Um horário de cada vez:** evita seleções contraditórias e facilita a leitura.
- **Sem novas bibliotecas complexas:** React, TypeScript, lucide-react e CSS; o acesso à API usa `fetch` nativo.
- **Fuso horário:** os dias são escolhidos no fuso do navegador, e os intervalos são enviados em ISO UTC.
- **Horários de 07h às 22h e sessões de 60 min são exemplos de configuração**, pois o backend original não informa expediente/duração.
- **Sem exibição de preço**: o modelo de dados original não possui preços nem pagamentos.

## O que ainda é necessário para produção

Autenticação e autorização, política de cancelamento, regras reais de expediente/preço/duração por quadra, testes ponta a ponta, controle de spam, gestão de usuários e quadras, revisão de privacidade/LGPD, tratamento de fusos do banco (preferir `timestamptz` com migração planejada) e bloqueio de horários antigos/fora do expediente também no backend. A validação transacional da reserva ajuda com concorrência, mas não substitui esses itens.
