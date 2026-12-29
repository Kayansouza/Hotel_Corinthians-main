import { useState } from 'react'
import { money } from '../format'
import { previewRooms } from '../catalog'
import FieldError from './FieldError'

const emptyRoom = { number: '', type: '', baseRate: '', available: true }

export default function Rooms({ rooms, onSave, onDelete }) {
  const [form, setForm] = useState(emptyRoom)
  const [editing, setEditing] = useState(null)
  const [seeding, setSeeding] = useState(false)
  const [seedMessage, setSeedMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [feedback, setFeedback] = useState('')
  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }))
    setErrors(current => ({ ...current, [key]: '' }))
  }
  async function createExamples() {
    setSeeding(true)
    let created = 0
    try {
      for (const [index, room] of previewRooms.entries()) {
        const number = String(101 + index)
        if (rooms.some(existing => String(existing.number) === number)) continue
        const ok = await onSave({ number, type: room.type, baseRate: room.baseRate, available: true })
        if (!ok) break
        created++
      }
      setSeedMessage(created ? `${created} quarto(s) cadastrado(s). Confira a lista.` : 'Nenhum quarto criado. Verifique os números existentes e a conexão com a API.')
    } finally { setSeeding(false) }
  }
  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const nextErrors = {}
    if (!form.number.trim()) nextErrors.number = 'Informe o número do quarto.'
    else if (rooms.some(room => String(room.number).trim() === form.number.trim() && room.id !== editing)) nextErrors.number = 'Este número já está cadastrado.'
    if (!form.type.trim()) nextErrors.type = 'Informe o tipo do quarto.'
    if (!Number.isFinite(Number(form.baseRate)) || Number(form.baseRate) <= 0) nextErrors.baseRate = 'Informe uma diária maior que zero.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      document.getElementById('room-' + Object.keys(nextErrors)[0])?.focus()
      return
    }
    setSaving(true)
    const ok = await onSave({ ...form, number: form.number.trim(), type: form.type.trim(), baseRate: Number(form.baseRate) }, editing)
    setSaving(false)
    setFeedback(ok ? 'Quarto salvo.' : 'Não foi possível salvar o quarto. Confira os dados e tente novamente.')
    if (ok) {
      setForm(emptyRoom)
      setEditing(null)
    }
  }
  async function remove(id) {
    setSaving(true)
    const ok = await onDelete(id)
    setSaving(false)
    setDeleting(null)
    setFeedback(ok ? 'Quarto excluído.' : 'Não foi possível excluir o quarto. Se houver reservas, desative-o na edição.')
  }
  function edit(room) {
    setEditing(room.id)
    setForm({ number: room.number, type: room.type, baseRate: room.baseRate, available: room.available })
    setErrors({})
    setFeedback('Editando o quarto ' + room.number + '.')
    document.getElementById('room-number')?.focus()
  }
  const field = key => ({
    id: 'room-' + key, value: form[key], 'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? 'room-error-' + key : undefined,
    onChange: e => update(key, e.target.value),
  })
  const error = key => <FieldError id={'room-error-' + key}>{errors[key]}</FieldError>
  return <section>
    <h2>Quartos</h2>
    <div className="seed-action">
      <button type="button" disabled={seeding} onClick={createExamples}>{seeding ? 'Cadastrando…' : 'Cadastrar quartos de demonstração'}</button>
      <small>Cria os quartos 101 a 103 se os números estiverem livres.</small>
      {seedMessage && <p role="status">{seedMessage}</p>}
    </div>
    <div className="cards">{rooms.map(room => <article key={room.id}>
      <strong>Quarto {room.number}</strong><p>{room.type} · {money(room.baseRate)} / diária</p>
      <small>{room.available ? 'Habilitado' : 'Indisponível'}</small>
      <div className="actions">
        <button onClick={() => edit(room)}>Editar</button>
        {deleting === room.id
          ? <><span>Excluir este quarto?</span><button disabled={saving} onClick={() => remove(room.id)}>Confirmar exclusão</button><button onClick={() => setDeleting(null)}>Voltar</button></>
          : <button disabled={saving} onClick={() => setDeleting(room.id)}>Excluir</button>}
      </div>
    </article>)}</div>
    <h3>{editing ? 'Editar quarto' : 'Novo quarto'}</h3>
    {feedback && <p className="inline-feedback" role="status">{feedback}</p>}
    <form onSubmit={submit} noValidate>
      <label>Número<input required {...field('number')}/>{error('number')}</label>
      <label>Tipo<input required {...field('type')}/>{error('type')}</label>
      <label>Diária (R$)<input required type="number" min="0.01" step="0.01" {...field('baseRate')}/>{error('baseRate')}</label>
      <label><span><input type="checkbox" checked={form.available} onChange={e => update('available', e.target.checked)} /> Habilitado</span></label>
      <button disabled={saving}>{saving ? 'Salvando…' : 'Salvar'}</button>
      {editing && <button type="button" onClick={() => { setEditing(null); setForm(emptyRoom); setErrors({}) }}>Cancelar edição</button>}
    </form>
  </section>
}
