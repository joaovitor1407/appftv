import { adicionarDias, horarioNaData, temConflito } from "../lib/dates";
import type { Ocupacao, PedidoReserva, Quadra, ReservaCriada } from "../types";

/** Ligue VITE_DEMO_MODE=false para consultar seu backend real. */
export const modoDemonstracao = import.meta.env.VITE_DEMO_MODE !== "false";

const QUADRAS_DEMO: Quadra[] = [
  { id: "demo-areia-01", nome: "Areia 01", tipo: "Futevôlei" },
  { id: "demo-areia-02", nome: "Areia 02", tipo: "Futevôlei" },
  { id: "demo-areia-03", nome: "Areia 03", tipo: "Futevôlei" },
];

const STORAGE_KEY = "appftv-reservas-demonstracao-v1";
let reservasDaSessao: ReservaCriada[] = [];

function reservasDeTeste(): ReservaCriada[] {
  try {
    const salvas: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(salvas)) return reservasDaSessao;

    const reservasSalvas = salvas as ReservaCriada[];
    const somenteDaSessao = reservasDaSessao.filter(
      (reserva) => !reservasSalvas.some((item) => item.id === reserva.id),
    );
    return [...reservasSalvas, ...somenteDaSessao];
  } catch {
    return reservasDaSessao;
  }
}

function salvarReservaDeTeste(reserva: ReservaCriada) {
  reservasDaSessao = [...reservasDeTeste(), reserva];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reservasDaSessao));
  } catch {
    // A demonstração continua funcionando mesmo sem acesso ao armazenamento.
  }
}

async function graphql<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const resposta = await fetch(import.meta.env.VITE_GRAPHQL_URL ?? "/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!resposta.ok) throw new Error("Não foi possível conectar ao servidor.");
  const resultado: { data?: T; errors?: { message: string }[] } = await resposta.json();
  if (resultado.errors?.length) throw new Error(resultado.errors[0].message);
  if (!resultado.data) throw new Error("O servidor retornou uma resposta vazia.");
  return resultado.data;
}

export async function buscarQuadras(): Promise<Quadra[]> {
  if (modoDemonstracao) return QUADRAS_DEMO;
  const dados = await graphql<{ getQuadrasList: Quadra[] }>(`
    query Quadras { getQuadrasList { id nome tipo } }
  `);
  return dados.getQuadrasList;
}

export async function buscarOcupacao(data: Date): Promise<Ocupacao[]> {
  const inicioDoDia = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const fimDoDia = adicionarDias(inicioDoDia, 1);

  if (modoDemonstracao) {
    // Dados fictícios e determinísticos, apenas para experimentar o protótipo.
    const dia = data.getDate();
    const horarios = [
      [9, 18, 19],
      [8, 12, 17],
      [10, 16, 20],
    ];
    const exemplos = QUADRAS_DEMO.flatMap((quadra, index) =>
      horarios[index]
        .filter((_, posicao) => (dia + index + posicao) % 4 !== 0)
        .map((hora) => ({
          quadraId: quadra.id,
          startsAt: horarioNaData(data, hora).toISOString(),
          endsAt: horarioNaData(data, hora + 1).toISOString(),
        })),
    );
    const gravadas = reservasDeTeste().filter((reserva) =>
      new Date(reserva.startsAt) < fimDoDia && new Date(reserva.endsAt) > inicioDoDia,
    );
    return [...exemplos, ...gravadas];
  }

  const dados = await graphql<{ getOcupacao: Ocupacao[] }>(`
    query Ocupacao($inicio: String!, $fim: String!) {
      getOcupacao(inicio: $inicio, fim: $fim) { quadraId startsAt endsAt }
    }
  `, { inicio: inicioDoDia.toISOString(), fim: fimDoDia.toISOString() });
  return dados.getOcupacao;
}

export async function criarReserva(pedido: PedidoReserva): Promise<ReservaCriada> {
  if (modoDemonstracao) {
    const inicio = new Date(pedido.startsAt);
    const data = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
    const ocupacoes = (await buscarOcupacao(data)).filter((item) => item.quadraId === pedido.quadraId);
    if (temConflito(ocupacoes, new Date(pedido.startsAt), new Date(pedido.endsAt))) {
      throw new Error("Esse horário acabou de ser ocupado. Escolha outro.");
    }
    const reserva: ReservaCriada = {
      id: `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      quadraId: pedido.quadraId,
      startsAt: pedido.startsAt,
      endsAt: pedido.endsAt,
    };
    salvarReservaDeTeste(reserva);
    return reserva;
  }

  const dados = await graphql<{ createAgendamento: ReservaCriada }>(`
    mutation Reservar($data: createAgendamentoInput!) {
      createAgendamento(data: $data) { id quadraId startsAt endsAt }
    }
  `, { data: pedido });
  return dados.createAgendamento;
}
