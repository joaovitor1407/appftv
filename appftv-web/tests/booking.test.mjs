import test from 'node:test';
import assert from 'node:assert/strict';
import { toDateKey, toSlotInterval, overlaps, isSlotUnavailable, getHours } from '../src/lib/dates.ts';

test('a chave do dia usa a data local (não o dia UTC)', () => {
  assert.equal(toDateKey(new Date(2026, 10, 16, 12, 0)), '2026-11-16');
});

test('bloqueia horários com sobreposição parcial ou total', () => {
  const first = { startsAt: '2026-11-17T18:00:00.000Z', endsAt: '2026-11-17T19:00:00.000Z' };
  assert.equal(overlaps(first, { startsAt: '2026-11-17T18:30:00.000Z', endsAt: '2026-11-17T19:30:00.000Z' }), true);
  assert.equal(overlaps(first, { startsAt: '2026-11-17T19:00:00.000Z', endsAt: '2026-11-17T20:00:00.000Z' }), false);
});

test('não permite agendar uma data no passado', () => {
  assert.equal(isSlotUnavailable([], 'c1', '2020-01-01', 12, new Date('2026-11-16T12:00:00.000Z')), true);
});

test('um agendamento impede apenas a própria quadra', () => {
  const dayKey = '2030-08-11';
  const interval = toSlotInterval(dayKey, 10);
  const bookings = [{ id: 'a', courtId: 'c1', ...interval }];
  const now = new Date('2029-01-01T00:00:00.000Z');
  assert.equal(isSlotUnavailable(bookings, 'c1', dayKey, 10, now), true);
  assert.equal(isSlotUnavailable(bookings, 'c2', dayKey, 10, now), false);
});

test('gera horários dentro do expediente configurado', () => {
  assert.equal(getHours()[0], 7);
  assert.equal(getHours().at(-1), 21);
});
