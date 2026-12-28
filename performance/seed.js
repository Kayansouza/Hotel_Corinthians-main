import { requireWrites, createRoom, booking } from './common.js'

export const options = { vus: 1, iterations: 1 }
export default function () {
  requireWrites()
  const prefix = 'baseline-' + Date.now()
  const rooms = Number(__ENV.ROOM_COUNT || 20)
  const stays = Number(__ENV.STAYS_PER_ROOM || 10)
  for (let i = 0; i < rooms; i++) {
    const id = createRoom(prefix + '-' + i)
    for (let j = 0; j < stays; j++) {
      const response = booking(id, j)
      if (response.status !== 200) throw new Error('Falha ao criar reserva sintética: HTTP ' + response.status)
    }
  }
  console.log('Criados ' + rooms + ' quartos e ' + rooms * stays + ' reservas sintéticas.')
}
