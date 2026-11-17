import db from '../DataBase/data-source.js';
import { Agendamento } from '../Entities/Agendamento.js';
import { Cliente } from '../Entities/Cliente.js';
import { Quadra } from '../Entities/Quadra.js';

type CreateAgendamentoArgs = {
  data: {
    quadraId: string;
    startsAt: string;
    endsAt: string;
    clienteNome: string;
    email: string;
  };
};

/** A transação bloqueia a quadra enquanto verifica conflitos e grava a reserva. */
export async function createAgendamento(
  _parent: unknown,
  { data }: CreateAgendamentoArgs,
): Promise<Agendamento> {
  const { quadraId, startsAt, endsAt } = data;
  const clienteNome = data.clienteNome?.trim();
  const email = data.email?.trim().toLowerCase();
  const start = new Date(startsAt);
  const end = new Date(endsAt);

  if (!quadraId || !clienteNome || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe quadra, nome e e-mail válidos.');
  }
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) {
    throw new Error('Horário inválido.');
  }
  if (start.getTime() <= Date.now()) {
    throw new Error('Não é possível reservar um horário que já passou.');
  }

  return db.transaction(async manager => {
    // Linha da quadra = ponto comum de bloqueio para agendamentos simultâneos.
    const quadra = await manager.getRepository(Quadra).findOne({
      where: { id: quadraId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!quadra) throw new Error('Quadra não encontrada.');

    const conflicting = await manager.getRepository(Agendamento)
      .createQueryBuilder('booking')
      .where('booking.quadraId = :quadraId', { quadraId })
      .andWhere('booking.startsAt < :end', { end })
      .andWhere('booking.endsAt > :start', { start })
      .getOne();

    if (conflicting) throw new Error('Horário já ocupado. Escolha outro horário.');

    const clienteRepo = manager.getRepository(Cliente);
    let cliente = await clienteRepo.findOneBy({ email });
    if (!cliente) {
      cliente = await clienteRepo.save(clienteRepo.create({ nome: clienteNome, email }));
    }

    const repo = manager.getRepository(Agendamento);
    const booking = repo.create({
      quadraId: quadra.id,
      clienteId: cliente.id,
      startsAt: start,
      endsAt: end,
    });

    return repo.save(booking);
  });
}
