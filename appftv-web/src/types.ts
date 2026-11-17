export interface Quadra {
  id: string;
  nome: string;
  tipo: string;
}

export interface Ocupacao {
  quadraId: string;
  startsAt: string;
  endsAt: string;
}

export interface PedidoReserva {
  quadraId: string;
  startsAt: string;
  endsAt: string;
  clienteNome: string;
  clienteEmail: string;
}

export interface ReservaCriada extends Ocupacao {
  id: string;
}
