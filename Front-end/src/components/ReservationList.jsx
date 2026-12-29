import { useState } from 'react'
import { money } from '../format'
import { Icon } from './Icons'

const labels = { CONFIRMED: 'Confirmada', CHECKED_IN: 'Check-in realizado', CHECKED_OUT: 'Finalizada', CANCELLED: 'Cancelada' }
const filters = [['ALL', 'Todas'], ['CONFIRMED', 'Confirmadas'], ['CHECKED_IN', 'Hospedados'], ['CHECKED_OUT', 'Finalizadas'], ['CANCELLED', 'Canceladas']]
const date = value => value ? new Date(value).toLocaleDateString('pt-BR') : '—'

export default function ReservationList({ reservations, rooms, onChange, onRefresh, refreshing }) {
  const [pending, setPending] = useState(null)
  const [confirming, setConfirming] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recent')
  const term = query.trim().toLocaleLowerCase('pt-BR')
  const roomNumber = id => rooms.find(room => room.id === id)?.number || id
  const visible = reservations.filter(item => (filter === 'ALL' || item.status === filter)
    && (!term || [item.guestName, item.id, roomNumber(item.roomId)].some(value => String(value).toLocaleLowerCase('pt-BR').includes(term))))
    .sort((a, b) => sort === 'checkin' ? a.checkIn.localeCompare(b.checkIn) : Number(b.id) - Number(a.id))

  async function change(id, action) {
    setPending(id)
    setFeedback('')
    const ok = await onChange(id, action)
    setFeedback(ok ? 'Reserva atualizada.' : 'Não foi possível atualizar a reserva. Tente novamente.')
    setPending(null)
    setConfirming(null)
  }
  return <div className="reservation-dashboard">
    <div className="reservation-stats">
      {[['Total', reservations.length], ['Confirmadas', reservations.filter(r => r.status === 'CONFIRMED').length],
        ['Hospedados', reservations.filter(r => r.status === 'CHECKED_IN').length],
        ['Finalizadas', reservations.filter(r => r.status === 'CHECKED_OUT').length]].map(([label, count]) =>
        <div className="reservation-stat" key={label}><span>{label}</span><strong>{count}</strong></div>)}
    </div>
    <div className="reservation-controls">
      <label className="reservation-search"><Icon name="search" size={19}/><input type="search" aria-label="Buscar reservas por hóspede, quarto ou número" placeholder="Buscar hóspede, quarto ou número" value={query} onChange={e => setQuery(e.target.value)}/></label>
      <label className="sort-control"><span>Ordenar</span><select value={sort} onChange={e => setSort(e.target.value)}><option value="recent">Mais recentes</option><option value="checkin">Próximo check-in</option></select></label>
      <button className="refresh-button" disabled={refreshing} onClick={onRefresh}><Icon name="refresh" size={18}/> {refreshing ? 'Atualizando…' : 'Atualizar'}</button>
    </div>
    <div className="filter-chips reservation-filters" aria-label="Filtrar reservas por estado">
      {filters.map(([value, label]) => <button key={value} className={filter === value ? 'selected' : ''} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
    </div>
    <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'reserva encontrada' : 'reservas encontradas'}</p>
    {feedback && <p className="inline-feedback" role="status">{feedback}</p>}
    {!visible.length && <div className="reservation-empty"><span className="empty-illustration"><Icon name="calendar" size={28}/></span>
      <strong>{reservations.length ? 'Nenhum resultado para estes filtros' : 'Nenhuma reserva registrada'}</strong>
      <p>{reservations.length ? 'Tente outro termo ou estado.' : 'As novas reservas aparecerão aqui após a confirmação.'}</p>
      {reservations.length > 0 && <button className="text-button" onClick={() => { setFilter('ALL'); setQuery('') }}>Limpar filtros</button>}
    </div>}
    <div className="reservation-cards">{visible.map(item => <article className="reservation-card" key={item.id}>
      <div className="reservation-card-top"><small>RESERVA #{item.id}</small><span className={'status-pill status-' + item.status.toLowerCase()}>{labels[item.status] || item.status}</span></div>
      <div className="reservation-guest"><span className="reservation-icon"><Icon name="user"/></span><div><small>HÓSPEDE</small><h3>{item.guestName}</h3></div></div>
      <div className="reservation-facts">
        <div><Icon name="bed"/><span><small>QUARTO</small><strong>{roomNumber(item.roomId)}</strong></span></div>
        <div><Icon name="calendar"/><span><small>CHECK-IN</small><strong>{date(item.checkIn)}</strong></span></div>
        <div><Icon name="calendar"/><span><small>CHECK-OUT</small><strong>{date(item.checkOut)}</strong></span></div>
      </div>
      <div className="reservation-card-bottom"><div><small>VALOR TOTAL</small><strong>{money(item.finalPrice)}</strong></div>
        <div className="reservation-actions">
          {item.status === 'CONFIRMED' && (confirming === item.id
            ? <div className="confirm-actions"><span>Cancelar reserva?</span><button disabled={pending !== null} onClick={() => change(item.id, 'cancel')}>Sim, cancelar</button><button onClick={() => setConfirming(null)}>Voltar</button></div>
            : <><button disabled={pending !== null} onClick={() => change(item.id, 'check-in')}>Check-in</button><button disabled={pending !== null} onClick={() => setConfirming(item.id)}>Cancelar</button></>)}
          {item.status === 'CHECKED_IN' && <button disabled={pending !== null} onClick={() => change(item.id, 'check-out')}>Check-out</button>}
          {pending === item.id && <span role="status">Atualizando…</span>}
        </div>
      </div>
    </article>)}</div>
  </div>
}
