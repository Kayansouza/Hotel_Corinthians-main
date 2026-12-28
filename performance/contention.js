import { Counter } from 'k6/metrics'
import { check } from 'k6'
import { base, requireWrites, createRoom, booking } from './common.js'
import http from 'k6/http'

const accepted = new Counter('accepted_bookings')
const conflicts = new Counter('expected_conflicts')
const unexpected = new Counter('unexpected_responses')
export const options = {
  scenarios: { simultaneous: { executor: 'per-vu-iterations', vus: Number(__ENV.VUS || 20), iterations: 1, maxDuration: '30s' } },
  thresholds: { unexpected_responses: ['count==0'], accepted_bookings: ['count==1'] },
}
export function setup() {
  requireWrites()
  return { roomId: createRoom('contencao-' + Date.now()) }
}
export default function (data) {
  accepted.add(0); conflicts.add(0); unexpected.add(0)
  const response = booking(data.roomId, 0, true)
  if (response.status === 200) accepted.add(1)
  else if (response.status === 409) conflicts.add(1)
  else unexpected.add(1)
  check(response, { 'resultado esperado': r => r.status === 200 || r.status === 409 })
}
export function teardown(data) {
  const response = http.get(base + '/reservations', { tags: { name: 'GET /reservations' } })
  if (response.status !== 200) throw new Error('Falha ao conferir reservas persistidas.')
  const matches = response.json().filter(r => r.roomId === data.roomId && r.status === 'CONFIRMED')
  if (matches.length !== 1) throw new Error('Esperada uma reserva persistida, encontradas ' + matches.length)
}
