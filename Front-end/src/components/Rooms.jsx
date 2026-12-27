import { useState } from 'react'
import { money } from '../format'

const emptyRoom = { number: '', type: '', baseRate: '', available: true }

export default function Rooms({ rooms, onSave, onDelete }) {
  const [form, setForm] = useState(emptyRoom)
  const [editing, setEditing] = useState(null)
  async function submit(event) {
    event.preventDefault()
    if (await onSave({ ...form, baseRate: Number(form.baseRate) }, editing)) {
      setForm(emptyRoom)
      setEditing(null)
    }
  }
  function edit(room) {
    setEditing(room.id)
    setForm({ number: room.number, type: room.type, baseRate: room.baseRate, available: room.available })
  }
  return <section>
    <h2>Quartos</h2>
    <div className="cards">{rooms.map(room => <article key={room.id}>
      <strong>Quarto {room.number}</strong><p>{room.type} · {money(room.baseRate)} / diária</p>
      <small>{room.available ? 'Habilitado' : 'Indisponível'}</small>
      <div className="actions">
        <button onClick={() => edit(room)}>Editar</button>
        <button onClick={() => { if (window.confirm('Excluir este quarto?')) onDelete(room.id) }}>Excluir</button>
      </div>
    </article>)}</div>
    <h3>{editing ? 'Editar quarto' : 'Novo quarto'}</h3>
    <form onSubmit={submit}>
      <label>Número<input required value={form.number} onChange={e => setForm({ ...form, number: e.target.value })} /></label>
      <label>Tipo<input required value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} /></label>
      <label>Diária (R$)<input required type="number" min="0.01" step="0.01" value={form.baseRate} onChange={e => setForm({ ...form, baseRate: e.target.value })} /></label>
      <label><span><input type="checkbox" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })} /> Habilitado</span></label>
      <button>Salvar</button>
      {editing && <button type="button" onClick={() => { setEditing(null); setForm(emptyRoom) }}>Cancelar edição</button>}
    </form>
  </section>
}
