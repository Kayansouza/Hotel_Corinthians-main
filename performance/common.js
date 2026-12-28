import http from 'k6/http'
import { check } from 'k6'

export const base = __ENV.BASE_URL || 'http://127.0.0.1:18080'
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(base)) {
  throw new Error('Os testes desta pasta aceitam apenas um backend HTTP local.')
}
export function requireWrites() {
  if (__ENV.ALLOW_LOCAL_WRITES !== '1') throw new Error('Defina ALLOW_LOCAL_WRITES=1 para criar dados sintéticos no banco local descartável.')
}
export function createRoom(number) {
  const response = http.post(base + '/rooms', JSON.stringify({
    number, type: 'Baseline', baseRate: 200, available: true,
  }), { headers: { 'Content-Type': 'application/json' }, tags: { name: 'POST /rooms' } })
  if (response.status !== 201) throw new Error('Falha ao criar quarto sintético: HTTP ' + response.status)
  return response.json('id')
}
export function booking(roomId, day = 0, acceptConflict = false) {
  const date = new Date(Date.UTC(2090, 0, 1 + day * 3)).toISOString().slice(0, 10)
  const end = new Date(Date.UTC(2090, 0, 3 + day * 3)).toISOString().slice(0, 10)
  return http.post(base + '/reservations/book', JSON.stringify({
    roomId, guestName: 'Teste de desempenho', guestEmail: 'teste@example.com',
    checkIn: date + 'T14:00:00', checkOut: end + 'T12:00:00', currency: 'BRL',
  }), { headers: { 'Content-Type': 'application/json' }, tags: { name: 'POST /reservations/book' }, responseCallback: acceptConflict ? http.expectedStatuses(200, 409) : http.expectedStatuses(200) })
}
export function read(path) {
  const response = http.get(base + path, { tags: { name: 'GET ' + path } })
  check(response, { 'leitura HTTP 200': r => r.status === 200 })
}
