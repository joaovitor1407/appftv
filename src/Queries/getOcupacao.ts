import db from "../DataBase/data-source.js";
import { Agendamento } from "../Entities/Agendamento.js";

type Args = { inicio: string; fim: string };

export async function getOcupacao(_parent: unknown, args: Args) {
  const inicio = new Date(args.inicio);
  const fim = new Date(args.fim);
  if (
    !Number.isFinite(inicio.getTime()) ||
    !Number.isFinite(fim.getTime()) ||
    fim <= inicio ||
    fim.getTime() - inicio.getTime() > 48 * 60 * 60 * 1000
  ) {
    throw new Error("Intervalo de consulta inválido.");
  }

  // Retorna somente horários, sem revelar o nome ou e-mail dos clientes.
  const ocupacoes = await db.getRepository(Agendamento)
    .createQueryBuilder("reserva")
    .where('reserva."startsAt" < :fim', { fim })
    .andWhere('reserva."endsAt" > :inicio', { inicio })
    .orderBy('reserva."startsAt"', "ASC")
    .getMany();

  return ocupacoes.map(({ quadraId, startsAt, endsAt }) => ({
    quadraId,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
  }));
}
