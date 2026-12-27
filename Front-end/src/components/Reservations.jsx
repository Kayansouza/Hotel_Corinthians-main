import { useState } from 'react'
import { money } from '../format'

export default function Reservations({ rooms, reservations, onBook, onChange }) {
  const [form, setForm] = useState({ guestName: '', guestEmail: '', roomId: '', checkIn: '', checkOut: '' })
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })
  async function submit(event) {
    event.preventDefault()
    if (await onBook({ ...form, roomId: Number(form.roomId), currency: 'BRL' }))
      setForm({ guestName: '', guestEmail: '', roomId: '', checkIn: '', checkOut: '' })
  }
  return <section>
    <h2>Nova reserva</h2>
    <form onSubmit={submit}>
      <label>Hóspede<input required {...field('guestName')} /></label>
      <label>E-mail<input required type="email" {...field('guestEmail')} /></label>
      <label>Quarto<select required {...field('roomId')}><option value="">Selecione</option>
        {rooms.filter(room => room.available).map(room => <option key={room.id} value={room.id}>{room.number} · {money(room.baseRate)}</option>)}
      </select></label>
      <label>Check-in<input required type="datetime-local" {...field('checkIn')} /></label>
      <label>Check-out<input required type="datetime-local" {...field('checkOut')} /></label>
      <button>Reservar</button>
    </form>
    <h2>Reservas</h2>
    <div className="cards">{reservations.map(reservation => <article key={reservation.id}>
      <strong>Reserva #{reservation.id} · {reservation.guestName}</strong>
      <p>Quarto {rooms.find(room => room.id === reservation.roomId)?.number || reservation.roomId} · {money(reservation.finalPrice)}</p>
      <small>{reservation.status}</small>
      {reservation.status === 'CONFIRMED' && <div className="actions">
        <button onClick={() => onChange(reservation.id, 'check-in')}>Check-in</button>
        <button onClick={() => onChange(reservation.id, 'cancel')}>Cancelar</button>
      </div>}
      {reservation.status === 'CHECKED_IN' && <button onClick={() => onChange(reservation.id, 'check-out')}>Check-out</button>}
    </article>)}</div>
  </section>
}
