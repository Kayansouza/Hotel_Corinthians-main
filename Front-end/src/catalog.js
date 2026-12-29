import classic from './assets/room-classic.jpg'
import suite from './assets/room-suite.jpg'
import interior from './assets/hotel-lobby.jpg'

export const scenes = [
  { image: interior, label: 'Interior acolhedor' },
  { image: classic, label: 'Acomodação clássica' },
  { image: suite, label: 'Suíte com luz natural' },
]

// Catálogo de apresentação. Quartos reais continuam vindo da API.
export const previewRooms = [
  { id: 'preview-classic', type: 'Clássico Casal', category: 'Clássico', image: classic, guests: 2, bed: 'Cama de casal', area: 22, baseRate: 249, description: 'Uma acomodação confortável para duas pessoas, com ambiente tranquilo e iluminação suave.', amenities: ['Wi-Fi', 'Ar-condicionado', 'Cama de casal'], preview: true },
  { id: 'preview-superior', type: 'Superior Vista', category: 'Superior', image: suite, guests: 3, bed: 'Cama queen', area: 30, baseRate: 349, description: 'Mais espaço para descansar, com luz natural e uma área para leitura.', amenities: ['Wi-Fi', 'Ar-condicionado', 'Área de leitura'], preview: true },
  { id: 'preview-suite', type: 'Suíte Premium', category: 'Suíte', image: interior, guests: 2, bed: 'Cama king', area: 42, baseRate: 499, description: 'Um refúgio espaçoso com detalhes de madeira e uma atmosfera intimista.', amenities: ['Wi-Fi', 'Ar-condicionado', 'Banheiro privativo'], preview: true },
]

export function describeRoom(room) {
  const type = (room.type || '').toLocaleLowerCase('pt-BR')
  const template = type.includes('suíte') || type.includes('suite') ? previewRooms[2]
    : type.includes('superior') ? previewRooms[1] : previewRooms[0]
  return {
    ...room, image: template.image, category: room.type || 'Acomodação',
    description: `Acomodação ${room.type} · Quarto ${room.number}. Consulte as datas para reservar.`,
    amenities: [],
  }
}

export function localDate(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function overlaps(roomId, dates, reservations) {
  if (!dates.checkIn || !dates.checkOut) return false
  const start = `${dates.checkIn}T14:00:00`
  const end = `${dates.checkOut}T12:00:00`
  return reservations.some(item => Number(item.roomId) === Number(roomId)
    && ['CONFIRMED', 'CHECKED_IN'].includes(item.status)
    && item.checkIn < end && item.checkOut > start)
}
