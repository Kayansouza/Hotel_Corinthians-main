import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import FieldError from './FieldError'
import { money } from '../format'
import { localDate } from '../catalog'
import { bookingErrors } from '../feedback'

export default function BookingModal({ rooms, initialRoom, dates, connected, onClose, onBook }) {
  const [form, setForm] = useState({ guestName: '', guestEmail: '', roomId: initialRoom, ...dates })
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element.showModal()
    return () => { element.close(); previous?.focus() }
  }, [])
  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
    setError('')
  }
  const field = key => ({
    id: 'booking-' + key, value: form[key],
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? 'booking-error-' + key : undefined,
    onChange: e => update(key, e.target.value),
  })
  const feedback = key => <FieldError id={'booking-error-' + key}>{errors[key]}</FieldError>
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const nextErrors = bookingErrors(form, localDate())
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      document.getElementById('booking-' + Object.keys(nextErrors)[0])?.focus()
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await onBook({
        guestName: form.guestName.trim(), guestEmail: form.guestEmail.trim(), roomId: Number(form.roomId),
        checkIn: form.checkIn + 'T14:00:00', checkOut: form.checkOut + 'T12:00:00', currency: 'BRL',
      })
      if (!result.ok) setError(result.message)
    } finally { setBusy(false) }
  }
  return <dialog ref={dialog} className="booking-dialog" aria-labelledby="booking-title"
    onCancel={e => { e.preventDefault(); if (!busy) onClose() }}
    onClick={e => { if (e.target === e.currentTarget && !busy) onClose() }}>
    <div className="dialog-inner">
      <div className="dialog-heading"><div><div className="eyebrow"><span className="line"/> RESERVAS</div><h2 id="booking-title">Reserve sua <em>estadia.</em></h2></div>
        <button className="round-button" aria-label="Fechar reserva" disabled={busy} onClick={onClose}><Icon name="close"/></button>
      </div>
      {connected === false && <p className="notice" role="status">O serviço de reservas está indisponível. Tente novamente em instantes.</p>}
      {connected === true && !rooms.some(room => room.available) && <p className="notice">Nenhum quarto habilitado. Cadastre um quarto na seção de gestão.</p>}
      {error && <p className="notice" role="alert">{error}</p>}
      <form className="dialog-form" onSubmit={submit} noValidate aria-busy={busy}>
        <label htmlFor="booking-guestName">Nome do hóspede<input autoFocus required autoComplete="name" {...field('guestName')} placeholder="Seu nome"/>{feedback('guestName')}</label>
        <label htmlFor="booking-guestEmail">E-mail<input required type="email" autoComplete="email" {...field('guestEmail')} placeholder="nome@email.com"/>{feedback('guestEmail')}</label>
        <p className="form-hint full">A confirmação será enviada a este endereço quando o serviço de e-mail estiver configurado.</p>
        <label className="full" htmlFor="booking-roomId">Quarto<select required {...field('roomId')}><option value="">Selecione um quarto</option>
          {rooms.filter(room => room.available).map(room => <option value={room.id} key={room.id}>{room.number} · {room.type} · {money(room.baseRate)} / diária</option>)}
        </select>{feedback('roomId')}</label>
        <label htmlFor="booking-checkIn">Check-in<input type="date" required min={localDate()} {...field('checkIn')}/>{feedback('checkIn')}</label>
        <label htmlFor="booking-checkOut">Check-out<input type="date" required min={form.checkIn || localDate()} {...field('checkOut')}/>{feedback('checkOut')}</label>
        <button className="primary-button full" disabled={busy || connected !== true || !rooms.some(room => room.available)}>{busy ? 'Reservando…' : 'Confirmar reserva'} <Icon name="arrow" size={18}/></button>
      </form>
    </div>
  </dialog>
}
