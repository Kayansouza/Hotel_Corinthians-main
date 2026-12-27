import { money } from '../format'

const labels = { CONFIRMED: 'Confirmada', CHECKED_IN: 'Check-in realizado', CHECKED_OUT: 'Finalizada', CANCELLED: 'Cancelada' }
const date = value => value ? new Date(value).toLocaleDateString('pt-BR') : '—'

export default function ReservationList({ reservations, rooms, onChange }) {
  if (!reservations.length) return <div className="empty-state"><span className="empty-icon">—</span><div><strong>Nenhuma reserva registrada</strong><p>Suas reservas aparecerão aqui após a confirmação.</p></div></div>
  return <div className="reservation-list">{reservations.map(item => <article className="reservation-row" key={item.id}>
    <div><small>RESERVA #{item.id}</small><h3>{item.guestName}</h3><p>Quarto {rooms.find(room => room.id === item.roomId)?.number || item.roomId} · {date(item.checkIn)} a {date(item.checkOut)}</p></div>
    <div className="reservation-actions"><span className="status-pill">{labels[item.status] || item.status}</span><strong>{money(item.finalPrice)}</strong>
      {item.status === 'CONFIRMED' && <><button onClick={() => onChange(item.id, 'check-in')}>Check-in</button><button onClick={() => onChange(item.id, 'cancel')}>Cancelar</button></>}
      {item.status === 'CHECKED_IN' && <button onClick={() => onChange(item.id, 'check-out')}>Check-out</button>}
    </div>
  </article>)}</div>
}
