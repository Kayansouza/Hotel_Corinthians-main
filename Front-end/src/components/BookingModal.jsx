import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { money } from '../format'

export default function BookingModal({ rooms, initialRoom, dates, connected, onClose, onBook }) {
  const [form, setForm] = useState({ guestName: '', guestEmail: '', roomId: initialRoom, ...dates })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element.showModal()
    return () => { element.close(); previous?.focus() }
  }, [])
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) })
  async function submit(event) {
    event.preventDefault()
    if (busy || form.checkOut <= form.checkIn) return
    setBusy(true)
    setError('')
    try {
      const ok = await onBook({
        guestName: form.guestName, guestEmail: form.guestEmail, roomId: Number(form.roomId),
        checkIn: form.checkIn + 'T14:00:00', checkOut: form.checkOut + 'T12:00:00', currency: 'BRL',
      })
      if (!ok) setError('Não foi possível confirmar a reserva. Verifique a disponibilidade e tente novamente.')
    } finally { setBusy(false) }
  }
  return <dialog ref={dialog} className="booking-dialog" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="dialog-inner">
      <div className="dialog-heading"><div><div className="eyebrow"><span className="line"/> RESERVAS</div><h2>Reserve sua <em>estadia.</em></h2></div>
        <button className="round-button" aria-label="Fechar reserva" onClick={onClose}><Icon name="close"/></button>
      </div>
      {connected === false && <p className="notice">API indisponível. Inicie o backend para reservar.</p>}
      {connected === true && !rooms.some(room => room.available) && <p className="notice">Nenhum quarto habilitado. Cadastre um quarto na seção de gestão.</p>}
      {error && <p className="notice" role="alert">{error}</p>}
      <form className="dialog-form" onSubmit={submit}>
        <label>Nome do hóspede<input autoFocus required {...field('guestName')} placeholder="Seu nome"/></label>
        <label>E-mail<input required type="email" {...field('guestEmail')} placeholder="nome@email.com"/></label>
        <label className="full">Quarto<select required {...field('roomId')}><option value="">Selecione um quarto</option>
          {rooms.filter(room => room.available).map(room => <option value={room.id} key={room.id}>{room.number} · {room.type} · {money(room.baseRate)} / diária</option>)}
        </select></label>
        <label>Check-in<input type="date" required {...field('checkIn')}/></label>
        <label>Check-out<input type="date" required min={form.checkIn || undefined} {...field('checkOut')}/></label>
        {form.checkOut && form.checkOut <= form.checkIn && <p className="notice full">O check-out deve ser após o check-in.</p>}
        <button className="primary-button full" disabled={busy || !rooms.some(room => room.available)}>{busy ? 'Reservando…' : 'Confirmar reserva'} <Icon name="arrow" size={18}/></button>
      </form>
    </div>
  </dialog>
}
