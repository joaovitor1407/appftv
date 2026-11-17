# Guia de estudos — O que mudei no Arena FTV e por quê

Este guia acompanha o código. O objetivo é mostrar **a lógica de programação por trás** das decisões, não apenas entregar uma interface pronta.

## 1. A mudança principal: da lista de tarefas para um fluxo de reserva

**Antes:** `App.tsx` guardava uma lista de tarefas (`tasks`) e mostrava botões para marcar tarefas concluídas. Não havia quadras, datas, horários ou comunicação efetiva com o sistema de reservas.

**Agora:** a tela foi organizada em uma sequência compreensível para qualquer pessoa:

1. **Dia**: hoje e os próximos 13 dias, divididos em duas semanas.
2. **Quadra**: a primeira quadra é pré-selecionada para eliminar um clique.
3. **Horário**: os horários ocupados aparecem desabilitados; só é possível escolher um livre.
4. **Confirmação**: o sistema pede nome/e-mail só depois que a pessoa escolheu o que deseja.

**Motivo de UX:** reduzir decisões e evitar etapas de cadastro antes de o usuário encontrar um horário.

**Para estudar:** UX (redução de atrito), estados e eventos em React.

## 2. Componentização: dividir para entender e manter

Antes, `Tasks.tsx` e `AddTask.tsx` existiam para outro domínio. Eles foram retirados desta versão para não misturar conceitos.

Agora temos:

- `src/App.tsx`: componente pai; coordena dados e escolhas.
- `src/components/DateStrip.tsx`: recebe `selecionada`, `semana`, `onSelecionar`, `onMudarSemana`.
- `src/components/CourtPicker.tsx`: recebe `quadras`, `selecionada` e `onSelecionar`.
- `src/components/TimeSlots.tsx`: recebe horários bloqueados (`Set<number>`), horário selecionado e callback de seleção.
- `src/components/BookingModal.tsx`: formulário final e resultado da reserva.
- `src/types.ts`: interfaces TypeScript compartilhadas.

**Por que é melhor?** Cada componente fica responsável por uma tarefa visual. Quando a seleção de dia mudar, você edita `DateStrip` sem mexer na confirmação da reserva.

**Para estudar:** componentes funcionais, interfaces TypeScript, props, callbacks e composição.

## 3. `useState`: guardar escolhas que mudam a interface

No `App.tsx`, três estados representam o agendamento:

```tsx
const [dataSelecionada, setDataSelecionada] = useState(...);
const [quadraId, setQuadraId] = useState("");
const [hora, setHora] = useState<number | null>(null);
```

Quando a pessoa clica em outro dia, `setDataSelecionada(...)` é executado. O React renderiza novamente com o dia selecionado.

Observe também:

```tsx
function escolherData(chave: string) {
  setDataSelecionada(chave);
  setHora(null);
}
```

O horário é apagado **de propósito**. Uma escolha feita no dia anterior não pode continuar selecionada depois que o dia mudou. O mesmo raciocínio vale para trocar de quadra.

**Para estudar:** `useState`, renderização, dados derivados, eventos `onClick`.

## 4. Props + callback: o filho avisa o pai

Exemplo em `App.tsx`:

```tsx
<DateStrip
  selecionada={dataSelecionada}
  semana={semana}
  onSelecionar={escolherData}
  onMudarSemana={mudarSemana}
/>
```

`DateStrip` não precisa conhecer os demais estados. Ele apenas chama `onSelecionar(chave)` quando um dia recebe um clique. **Quem decide o que fazer é o componente pai (`App`).**

**Para estudar:** fluxo unidirecional de dados, passagem de funções via props, *lifting state up*.

## 5. `useEffect`: buscar dados quando uma dependência muda

Há um efeito que consulta as quadras na inicialização. Outro carrega os horários ocupados toda vez que `data` ou `atualizacao` muda:

```tsx
useEffect(() => {
  let ativo = true;
  buscarOcupacao(data).then(lista => {
    if (ativo) setOcupacoes(lista);
  });
  return () => { ativo = false; };
}, [data, atualizacao]);
```

O código real contém `catch` para erros e `finally` para encerrar o carregamento. A variável `ativo` evita que a resposta atrasada de uma data anterior substitua os horários da nova data.

**Para estudar:** `useEffect`, dependências, promises, `async/await`, `try/catch/finally`, limpeza do efeito (*cleanup*), condições de corrida em interfaces.

## 6. `useMemo`: calcular o que está bloqueado

O sistema cria um conjunto de horários indisponíveis:

```tsx
const indisponiveis = useMemo(() => {
  const bloqueados = new Set<number>();
  // Cruza cada horário com os agendamentos da quadra...
  return bloqueados;
}, [ocupacoes, quadraId, data]);
```

Um horário é bloqueado se já passou ou se alguma reserva da quadra **se sobrepõe** a ele.

A regra de sobreposição fica em `src/lib/dates.ts`:

```ts
const seSobrepoe = novoInicio < fimOcupado && novoFim > inicioOcupado;
```

Exemplo: se uma quadra estiver reservada de 18:00 a 19:00, uma reserva de 18:30 a 19:30 conflita; já a reserva de 19:00 a 20:00 não conflita.

**Para estudar:** `useMemo`, `filter`, `map`, `some`, `Set`, comparação de datas, intervalos matemáticos.

## 7. Modo de demonstração separado do banco de dados

`src/services/reservas.ts` contém três funções de domínio:

```ts
buscarQuadras();
buscarOcupacao(data);
criarReserva(pedido);
```

A interface **não precisa saber** se elas retornam dados de demonstração ou do GraphQL. Ela apenas usa os valores retornados.

Por padrão, o frontend liga em demonstração. Quando você define `VITE_DEMO_MODE=false` no `.env.local`, as mesmas funções usam `fetch()` para consultar o backend. O `vite.config.ts` encaminha `/graphql` para `localhost:4000` durante o desenvolvimento.

**Por que não usei Apollo Client?** Seu `main.tsx` importava Apollo sem a dependência estar declarada no `package.json`. Para manter o foco nos fundamentos, usei `fetch` com um helper pequeno que compreende resposta e erros GraphQL. Isso reduz dependências e esconde menos lógica de você. Apollo pode ser reaplicado depois, quando caching e atualizações complexas forem realmente necessários.

**Para estudar:** `fetch`, HTTP, JSON, GraphQL (query, mutation, variables), funções de serviço, erros assíncronos.

## 8. Correção essencial no backend: criar reserva sem cadastro prévio

**Antes:** `createAgendamento.ts` procurava um cliente pelo e-mail e lançava erro caso ainda não existisse. Além disso, procurava a quadra pelo `nome` recebido no pedido — era fácil confundir o nome do cliente com o nome da quadra.

**Agora:** a mutation recebe dados explícitos:

```graphql
input createAgendamentoInput {
  startsAt: String!
  endsAt: String!
  quadraId: ID!
  clienteNome: String!
  clienteEmail: String!
}
```

O servidor valida nome, e-mail, horários e quadra, reutiliza o cliente se o e-mail já existir ou cria um registro automaticamente, e só então salva a reserva.

**Para estudar:** validação, argumentos e tipos GraphQL, IDs versus nomes, persistência e relacionamentos em banco.

## 9. Correção importante: reservas simultâneas

O `createAgendamento.ts` original já verificava sobreposição, mas **consultar primeiro e gravar depois**, sem coordenação, abre uma condição de corrida: duas pessoas podem tentar o mesmo horário simultaneamente e ambas lerem "livre".

Agora a consulta e gravação ocorrem em transação e com bloqueio por quadra (`pg_advisory_xact_lock`). Enquanto uma reserva está sendo confirmada para a quadra, outra solicitação para a mesma quadra aguarda a primeira terminar, então checa novamente.

**Para estudar:** transações SQL, isolamento, atomicidade, lock, concorrência, race conditions.

## 10. Consulta de ocupação mais adequada

Criei `getOcupacao(inicio, fim)` para enviar ao frontend **somente** `quadraId`, `startsAt` e `endsAt`. A tela de horários não precisa receber dados de todos os clientes.

Isso reduz a quantidade de dados e facilita uma futura política de privacidade.

**Para estudar:** GraphQL resolvers, separação entre entidades de banco e DTOs/respostas, princípio de menor acesso a dados.

## 11. Datas e fusos horários

A interface constrói datas locais com `new Date(ano, mes, dia, hora)` e converte para ISO com `toISOString()` antes de enviar ao backend.

**Atenção:** o protótipo considera o fuso local do navegador. Antes de liberar reservas para clientes de diferentes regiões, a arena deve ter um fuso fixo (por exemplo, `America/Sao_Paulo`) e o banco deve usar uma estratégia consistente com `timestamptz`. A versão original usava `timestamp` e IDs de relacionamento do tipo `varchar`. Corrigi a entidade para usar `timestamptz` e `uuid`, alinhados com ISO/UTC e com os IDs do PostgreSQL. **Se o banco já tem dados, faça backup e uma migração controlada; não aplique `synchronize` cegamente.**

**Para estudar:** `Date`, UTC vs. fuso local, ISO 8601, horários de verão e bancos de dados.

## 12. CSS responsivo e acessibilidade básica

O visual foi reconstruído com CSS, sem biblioteca de componentes:

- Cores e contrastes para destacar **ações disponíveis**.
- Layout desktop e celular com `@media`.
- Botões de horário indisponível com `disabled` real.
- Indicação visual do selecionado com `aria-pressed`.
- Campos com `label`, foco visível e erros legíveis.
- Modal com título e `role="dialog"`.

**Para estudar:** Flexbox, CSS Grid, media queries, design responsivo, semântica HTML, estados `disabled` e acessibilidade de diálogos. Para uso em produção, aperfeiçoe a armadilha de foco e o retorno do foco após fechar o modal.

## 13. Verificações feitas e limitações atuais

- Verifiquei a **sintaxe** de todos os arquivos TypeScript/TSX criados ou alterados.
- Testei a versão **HTML independente** no Chromium: 7 datas, 3 quadras, 15 faixas horárias, seleção, formulário, confirmação e retorno. No celular, a tela não apresentou rolagem horizontal a 390 px.
- Não foi possível instalar dependências npm neste ambiente (acesso ao registro indisponível). Por isso **não afirmo** que executei `npm run build` ou testei a API com PostgreSQL: esses testes ainda precisam ser feitos na sua máquina.
- O protótipo não tem pagamento, cancelamento, confirmação de e-mail, autenticação ou notificações. APIs administrativas herdadas continuam abertas, portanto **não publique em produção sem controle de acesso**.

## 14. Ordem de estudo recomendada

1. **Comece:** `App.tsx`, `useState`, `onClick` e fluxo de seleção.
2. **Depois:** `DateStrip.tsx` e `CourtPicker.tsx` para compreender `props` e callbacks.
3. **Em seguida:** `TimeSlots.tsx` + `lib/dates.ts` para aprender arrays, `Set`, `map` e validação de conflito.
4. **Avance:** `BookingModal.tsx` para formulários controlados, `useRef` e eventos.
5. **Depois:** `useEffect`, `useMemo` e `useCallback` no `App.tsx`.
6. **Por fim:** `services/reservas.ts` e a mutation GraphQL do backend.

**Exercício 1 — fácil:** mude a duração de uma reserva de 1 hora para 2 horas **somente na interface de teste**. O que precisa acontecer com horários ocupados no meio do período?

**Exercício 2 — intermediário:** adicione uma nova quadra no array de demonstração e mostre um ícone diferente de acordo com `tipo`.

**Exercício 3 — intermediário:** ao escolher outro dia, preserve a quadra, mas desmarque o horário. Explique por que um `useEffect` para desmarcar o horário seria menos direto do que fazer isso no handler `escolherData`.

**Exercício 4 — avançado:** escreva três testes para `temConflito`: horário totalmente livre, horário idêntico ao ocupado e horário que toca apenas na borda final de outra reserva.
