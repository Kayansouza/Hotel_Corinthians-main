import test from 'node:test'
import assert from 'node:assert/strict'
import { bookingErrors, operationError } from '../src/feedback.js'

const valid = {
  guestName: 'Maria Silva', guestEmail: 'maria@example.com', roomId: '1',
  checkIn: '2026-12-30', checkOut: '2026-12-31',
}

test('aceita uma reserva com dados completos e datas em ordem', () => {
  assert.deepEqual(bookingErrors(valid, '2026-12-29'), {})
})

test('indica campos ausentes, e-mail inválido e saída na mesma data', () => {
  const errors = bookingErrors({ ...valid, guestName: ' ', guestEmail: 'invalido', roomId: '', checkOut: valid.checkIn }, '2026-12-29')
  assert.deepEqual(Object.keys(errors), ['guestName', 'guestEmail', 'roomId', 'checkOut'])
})

test('indica entrada no passado', () => {
  assert.ok(bookingErrors(valid, '2027-01-01').checkIn)
})

test('traduz falhas de conexão e conflito em mensagens legíveis', () => {
  assert.match(operationError({}), /conectar/)
  assert.match(operationError({ response: { status: 409 } }), /conflita/)
})
