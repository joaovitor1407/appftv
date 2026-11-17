# GUIA DE ESTUDOS — Arena FTV (React + TypeScript)

Este guia acompanha **o projeto que você enviou**. É uma explicação de como a refatoração funciona, de por que as mudanças foram feitas e do que estudar para conseguir evoluí-la sozinho.

## 1. Diagnóstico do seu projeto original

No arquivo original, `appftv-web/src/App.tsx` tinha o estado `tasks`, duas tarefas pré-preenchidas e o componente `Tasks`. Portanto, **não era um front de reserva de quadras**: era um exercício de lista de tarefas reutilizado na pasta do aplicativo.

O servidor já tinha `Quadra`, `Cliente`, `Agendamento`, consultas GraphQL e validação de sobreposição. Existiam, porém, problemas no caminho para o usuário:

- O `main.tsx` importava `@apollo/client`, mas **esse pacote não estava declarado no `package.json` do front**. O import precisaria ser corrigido ou a dependência instalada.
- O Front tinha uma consulta `GET_QUADRAS`, mas não a utilizava para mostrar opções reais.
- A mutation original `createAgendamento` precisava de um cliente existente e recebia `nome` como **nome da quadra**, o que confundia a coleta de informações.
- A validação de conflito ocorria antes de `saveAgendamentoData`, sem um bloqueio transacional da quadra; duas requisições simultâneas podiam passar pela verificação.
- O `data-source.ts` imprimia `DATABASE_URL` no terminal, o que pode expor credenciais.

Não foi necessário introduzir Redux, React Router, formulário de 10 campos ou uma biblioteca inteira de UI. Para este estágio, isso adicionaria complexidade sem melhorar a experiência.

## 2. Nova jornada do usuário

1. **Quadra:** o usuário vê as quadras e escolhe uma.
2. **Dia:** seleciona um dos próximos sete dias ou usa o calendário para outra data.
3. **Horário:** vê visualmente os intervalos livres, ocupados ou já encerrados.
4. **Conferência:** o resumo atualiza automaticamente. O botão só é habilitado com uma seleção válida.
5. **Confirmação:** informa nome e e-mail uma vez. A interface mostra sucesso ou erro.

A escolha de cada novo dia/quadra **limpa o horário anterior**. Isso evita que alguém confirme acidentalmente uma opção que pertencia a outra data ou outra quadra. Esse é um exemplo de prevenção de erro por design, e não apenas de validação no final.

### Decisões de UX aplicadas

| Decisão | Por que foi feita |
| --- | --- |
| Grade de botões para horários | É mais rápido tocar em uma opção disponível do que digitar um horário |
| Horários ocupados desativados | O usuário não perde tempo tentando confirmar algo impossível |
| Apenas três escolhas na tela | Reduz decisões antes do próximo passo |
| Nome e e-mail só no final | Não exige cadastro antes de a pessoa saber se há horários |
| Resumo sempre visível no desktop | Evita confundir quadra, data ou hora |
| Botão fixo no celular ao escolher horário | Não obriga a rolar até o resumo para avançar |
| Feedback de carregamento/erro/sucesso | O usuário sabe o resultado de cada ação |
| Sem preço fictício | A API original não fornecia preços; não inventamos informação |

O expediente **07h–22h** e a duração **60 minutos** são escolhas de **protótipo**. Não vieram do seu banco: estão em `src/config/booking.ts` e precisam virar regras de negócio reais, validadas também pelo servidor.

## 3. Arquitetura: quem faz o quê?

```text
App.tsx              -> Coordena a seleção e a confirmação
   |
   +-- components/    -> Mostram dados e emitem eventos por props
   |
   +-- hooks/         -> Controlam carregamento e gravação assíncronos
   |     +-- useBookings.ts
   |
   +-- lib/           -> Regras puras: datas, horários, sobreposição
   |     +-- dates.ts
   |
   +-- services/      -> De onde vêm os dados: demo ou GraphQL
   |     +-- demoBookingService.ts
   |     +-- graphqlBookingService.ts
   |
   +-- types/         -> Tipos/contratos compartilhados
         +-- booking.ts
```

### Por que modularizar assim?

- **Componente** responde: “como isso aparece na tela?”
- **Hook** responde: “como este estado React é carregado e atualizado?”
- **Service** responde: “como buscar/gravar esses dados?”
- **Função de utilidade** responde: “qual é o resultado desta regra?”
- **Tipo** responde: “qual formato de dado é aceito?”

Essa divisão facilita substituir o backend, testar conflitos sem abrir um navegador e mudar o visual sem reescrever a regra de agendamento.

## 4. Entendendo `useState` dentro de `App.tsx`

```tsx
const [selectedCourtId, setSelectedCourtId] = useState<string | null>(null);
const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
const [selectedHour, setSelectedHour] = useState<number | null>(null);
```

Os estados representam **as escolhas do usuário**. `selectedDate` começa hoje, calculado uma única vez na inicialização.

Já a quadra escolhida **não precisa ser armazenada como um segundo objeto**:

```tsx
const court = courts.find(
  item => item.id === (selectedCourtId ?? courts[0]?.id)
) ?? null;
```

Se a lista `courts` mudar, o objeto `court` é recalculado automaticamente. Isso é **estado derivado**: não copie para outro `useState` algo que você já consegue calcular. Reduz inconsistências. [Documentação oficial: Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure).

### O que acontece ao clicar em outra quadra?

```tsx
function selectCourt(id: string) {
  setSelectedCourtId(id);
  setSelectedHour(null);
  setSuccessMessage('');
  setBookingError('');
}
```

1. O clique entrega o ID.
2. O setter registra a nova escolha.
3. O horário anterior é zerado porque ainda não foi escolhido para a nova quadra.
4. O React renderiza os componentes com as novas props.

**Estude:** `useState`, callbacks, funções, `null`, operador `??`, `.find()` e renderização condicional.

## 5. Props: como um filho conversa com o pai

O componente visual `CourtPicker` **não sabe** como consultar a API nem como atualizar outros componentes. Ele recebe valores e uma função:

```tsx
interface Props {
  courts: Court[];
  selectedCourtId: string | null;
  onSelect: (courtId: string) => void;
}
```

Ao clicar:

```tsx
<button onClick={() => onSelect(court.id)}>
  {court.name}
</button>
```

O pai `App` fornece `onSelect={selectCourt}` e guarda a escolha. Isso é **elevar o estado para um ancestral comum** (*lifting state up*). O pai é a fonte da verdade; os filhos recebem dados e comunicam eventos. [Documentação oficial: Sharing State Between Components](https://react.dev/learn/sharing-state-between-components).

**Estude:** props, interfaces TypeScript, função callback, `.map()`, `key` e `aria-pressed`.

## 6. `useEffect`: quando precisamos do mundo externo

No `hooks/useBookings.ts`:

```tsx
useEffect(() => {
  let active = true;

  bookingService.load()
    .then(data => {
      if (!active) return;
      setCourts(data.courts);
      setBookings(data.bookings);
      setStatus('ready');
    });

  return () => { active = false; };
}, [reloadKey]);
```

O componente precisa **sincronizar dados externos com React** quando a página inicia ou `reloadKey` muda. O `cleanup` (`return () => ...`) impede o resultado atrasado da requisição de atualizar um componente que já saiu da tela. O código completo também trata os erros.

O `refresh` usa o setter funcional:

```tsx
setReloadKey(value => value + 1);
```

Isso recebe o estado anterior mais recente, uma escolha segura quando o novo valor depende do anterior.

**Estude:** `useEffect`, array de dependências, limpeza de efeitos, Promises, `async/await`, `.then()`, `.catch()`, tratamento de erros, estados `loading/ready/error` e Strict Mode.

## 7. `useRef` e `useCallback`: só onde são úteis

O `ReservationModal` usa `useRef<HTMLInputElement>` para **focar** o campo nome quando o formulário abre. O modal também trata Escape, navegação Tab e devolve o foco ao elemento anterior quando é fechado.

O `App` usa:

```tsx
const closeModal = useCallback(() => setIsConfirming(false), []);
```

Aqui, `useCallback` evita recriar o callback de fechar a cada render, estabilizando o efeito de teclado do modal. Não usamos `useCallback` em todos os lugares “porque é mais profissional”: o benefício deve ser claro.

**Estude:** referência ao DOM, ciclo de vida do efeito, dependências, gerenciamento de foco e acessibilidade de diálogos.

## 8. Formulários controlados e validação

O modal tem:

```tsx
const [name, setName] = useState('');
const [email, setEmail] = useState('');
```

Os campos usam `value`, `onChange`, `required`, `type="email"`, `autoComplete` e `maxLength`. Esse modelo é chamado de **formulário controlado**.

Em `handleSubmit`, usamos `event.preventDefault()` para não recarregar a página, validamos valores, normalizamos o e-mail e chamamos o callback que realiza a reserva. Enquanto a requisição é enviada, desabilitamos o botão para evitar duplo clique.

**Estude:** formulários, `onSubmit`, eventos, `preventDefault()`, inputs controlados, HTML semântico e validação no cliente **e** no servidor.

## 9. Regras de horário: por que separar da interface?

Em `lib/dates.ts`, uma função pura determina conflito:

```ts
return Date.parse(first.startsAt) < Date.parse(second.endsAt)
  && Date.parse(first.endsAt) > Date.parse(second.startsAt);
```

Dois intervalos se sobrepõem quando o primeiro começa **antes de o segundo terminar** e termina **depois de o segundo começar**. Repare no `<` e `>`: uma reserva que termina às 19h não conflita com outra que começa exatamente às 19h.

A função `isSlotUnavailable(...)` também bloqueia horários no passado e só considera reservas com **o mesmo `courtId`**.

Para gerar as datas, calculamos primeiro `YYYY-MM-DD` no fuso do navegador. Usar `new Date().toISOString().slice(0, 10)` pode mostrar o **dia UTC**, diferente do dia local. Já o intervalo enviado à API usa instantes ISO (`toISOString`) para comparar tempos de forma precisa.

**Estude:** funções puras, `Date`, timestamps, intervalos, fuso horário, `some`, `filter`, `map` e testes de unidades.

## 10. TypeScript: os tipos têm propósito

`types/booking.ts` contém tipos como:

```ts
interface Booking {
  id: string;
  courtId: string;
  startsAt: string;
  endsAt: string;
}
```

E o contrato:

```ts
interface BookingRepository {
  load(): Promise<BookingSnapshot>;
  reserve(details: NewBooking): Promise<Booking>;
}
```

Tanto `demoBookingService` quanto `graphqlBookingService` cumprem o **mesmo contrato**. O `App` não precisa saber se os dados vêm do `localStorage` ou de GraphQL.

Isso é uma aplicação simples de **separação de responsabilidades** e de **inversão de dependência por contrato**, sem complicar a aplicação com classes desnecessárias.

**Estude:** `interface`, `type`, `Promise<T>`, `import type`, union types, tipagem estrutural e separação de responsabilidades.

## 11. API real: o que mudou no backend?

O Front real envia a mutation GraphQL `createAgendamento` com:

```graphql
mutation ReservarQuadra($data: createAgendamentoInput!) {
  createAgendamento(data: $data) {
    id
    quadraId
    startsAt
    endsAt
  }
}
```

O objeto `data` inclui `quadraId`, `startsAt`, `endsAt`, `clienteNome` e `email`.

O resolver em `src/Mutations/createAgendamento.ts`:

1. Valida os dados e o intervalo.
2. Inicia uma **transação** no PostgreSQL.
3. Bloqueia a linha da quadra com `pessimistic_write`.
4. Confere se existe reserva sobreposta.
5. Reutiliza ou cadastra o cliente por e-mail.
6. Salva a reserva e conclui a transação.

O bloqueio em transação melhora a confiabilidade em **requisições simultâneas**, quando duas pessoas tentam reservar o mesmo horário quase ao mesmo tempo. A API anterior verificava conflitos sem essa proteção. Esta mudança não substitui testes concorrentes no banco nem autenticação.

**Atenção à compatibilidade:** o contrato de `createAgendamentoInput` mudou; use os dois diretórios entregues juntos. Não misture o novo Front com o backend antigo.

## 12. Por que usar `fetch` em vez de Apollo Client agora?

O projeto original tinha `ApolloProvider` importado e dependência ausente no `package.json`. Como o protótipo tem só duas operações relevantes (listar e reservar), usei `fetch` nativo encapsulado em `graphqlBookingService.ts`.

Isso **não significa que Apollo é ruim**. Se o projeto crescer com caches compartilhados, paginação, muitas queries e mutations, Apollo ou outra biblioteca de dados pode valer a pena. Agora, uma função `request<T>` resolve o problema com menos configuração.

**Estude:** HTTP, `POST`, JSON, GraphQL, query, mutation, variables, status HTTP, serialização e erros do servidor.

## 13. Responsividade, usabilidade e acessibilidade

A interface usa CSS com media queries. No desktop, o resumo fica ao lado; no celular, a leitura se torna uma coluna, e um botão fixo aparece ao escolher um horário.

Botões reais têm `type="button"`, controles selecionados usam `aria-pressed`, horários indisponíveis usam `disabled`, o formulário usa `label`, erros usam `role="alert"` e sucesso usa `role="status"`. O modal contém foco inicial, navegação por teclado e Escape.

O CSS respeita `prefers-reduced-motion`. Isso mostra a ideia de **acessibilidade como parte da implementação**, não como pintura feita no final. Ainda faltam auditoria completa e testes com leitores de tela antes de produção.

**Estude:** Flexbox, Grid, media queries, elementos semânticos, foco visível, teclado, contraste, acessibilidade de formulários e diálogos.

## 14. Como executar, testar e estudar

No terminal:

```bash
cd appftv/appftv-web
node -v          # utilize Node 22+
npm install
npm run dev
```

Abra a URL mostrada pelo Vite, normalmente `http://localhost:5173`.

Em modo demonstração, o sistema funciona **sem PostgreSQL**, usando exemplos e `localStorage`. Para conectar à API, configure `VITE_DATA_SOURCE=api` no `.env` do front e inicie o backend de acordo com o `README.md` principal.

Testes incluídos:

```bash
npm run test
npm run lint
npm run build
```

Durante a preparação, **5 testes de regras puras passaram**. A instalação das dependências pela rede não terminou neste ambiente; por isso, **não foi possível confirmar localmente o lint e o build final**. Execute esses dois comandos após `npm install` no seu notebook.

A `PREVIA_INTERATIVA.html` abre **diretamente no navegador**, sem Node nem servidor. Ela serve para avaliar o fluxo visual; **não é a aplicação React** e não consulta o banco.

## 15. Exercícios progressivos para verificar se você entendeu

Faça nesta ordem e tente resolver sem pedir o código pronto:

### Nível 1 — Componentes e props

**Exercício 1:** em `CourtPicker.tsx`, adicione abaixo do nome da quadra uma descrição como “Areia preparada”. **Objetivo:** editar dados exibidos por `.map()` sem duplicar estruturas.

**Exercício 2:** mostre o dia da semana completo no resumo. **Objetivo:** criar uma função pura de formatação e usá-la num componente via prop.

### Nível 2 — Estado e eventos

**Exercício 3:** depois de selecionar um horário, adicione um botão “Limpar horário”. **Objetivo:** praticar `useState`, setter e renderização condicional.

**Exercício 4:** se o usuário selecionar uma data de outro mês, exiba “Data escolhida: ...” acima da grade. **Objetivo:** calcular dados derivados sem `useState` extra.

### Nível 3 — Hooks, dados e regras

**Exercício 5:** adicione um botão “Atualizar horários” que chame `refresh()` e exiba o feedback de carregamento. **Objetivo:** compreender `useEffect` + `reloadKey`.

**Exercício 6:** permita visualizar horários de 30 minutos (precisará mudar a forma de gerar os horários, formatar intervalos e rever as regras de validação no backend). **Objetivo:** separar configuração de regra de negócio; não basta mudar um número em `booking.ts`.

### Nível 4 — Integração e qualidade

**Exercício 7:** escreva um teste que prova que um horário parcialmente sobreposto (ex.: 18h30–19h30 contra 18h–19h) deve ser bloqueado. **Objetivo:** testar casos-limite de intervalos.

**Exercício 8:** adicione uma consulta de “Minhas reservas” com autenticação apropriada. **Objetivo:** aplicar consulta GraphQL, privacidade e segurança de acesso; não liste reservas particulares de todos os usuários.

## 16. O que falta para virar um produto de mercado

Esta versão é um **protótipo educacional funcional no modo demonstração** e com integração GraphQL preparada, não um SaaS pronto para operar. Antes de disponibilizar a clientes reais:

- Implementar autenticação e autorização (inclusive proteção de cancelamentos e consultas de clientes).
- Definir expediente por quadra, datas bloqueadas, feriados, limites e durações no **backend**, não apenas no front.
- Definir preços, pagamentos e política de cancelamento, se o negócio precisar deles.
- Tratar dados pessoais e LGPD; cadastrar consentimento/privacidade aplicável, retenção e minimização.
- Planejar migração de `timestamp` para `timestamptz` no banco; a entidade original pode interpretar fusos de forma inadequada.
- Criar testes de integração reais com PostgreSQL, concorrência e testes ponta a ponta da interface.
- Implantar CORS, HTTPS, proteção de abuso, logs sem segredos, migrações de banco e monitoramento.

## 17. Ordem recomendada de estudo

**1.** JSX + `map` + `key` + props → `CourtPicker`.

**2.** `useState` + eventos + estado derivado → `App`.

**3.** `Date` + funções puras + testes → `lib/dates.ts`.

**4.** `useEffect` + promessas + loading/erro → `useBookings`.

**5.** Formulários controlados + `useRef` → `ReservationModal`.

**6.** TypeScript + interface de repositório → `types/booking.ts` e `services`.

**7.** GraphQL + concorrência + banco → `graphqlBookingService` e mutation no backend.

Uma dica: **não estude primeiro os 228 estilos do CSS**. Primeiro descubra como uma escolha vira estado, como o estado vira prop e como a prop vira botão selecionado. Depois investigue a camada visual.
