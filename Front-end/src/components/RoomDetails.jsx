import { useEffect, useRef } from 'react'
import { Icon } from './Icons'
import { money } from '../format'

export default function RoomDetails({ room, onClose, onBook }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    element.showModal()
    return () => { element.close(); previous?.focus() }
  }, [])
  return <dialog ref={dialog} className="room-dialog" aria-labelledby="room-detail-title" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="room-dialog-image"><img src={room.image} alt={'Ambiente ilustrativo ' + room.type}/><button className="round-button close-detail" onClick={onClose} aria-label="Fechar detalhes"><Icon name="close"/></button></div>
    <div className="room-dialog-body">
      <div className="eyebrow"><span className="line"/> ACOMODAÇÃO {room.preview ? '· PRÉVIA' : '· QUARTO ' + room.number}</div>
      <h2 id="room-detail-title">{room.type}</h2><p>{room.description}</p>
      {room.preview && <><p className="detail-facts">Até {room.guests} hóspedes · {room.bed} · {room.area} m²</p><div className="amenities">{room.amenities.map(a => <span key={a}>{a}</span>)}</div></>}
      <div className="detail-bottom"><span><strong>{money(room.baseRate)}</strong> / diária</span>
        {room.preview ? <span className="preview-note">Exemplo ilustrativo</span> : <button className="primary-button" onClick={onBook}>Reservar quarto <Icon name="arrow" size={18}/></button>}
      </div>
      {room.preview && <p className="image-note">Cadastre quartos na gestão para habilitar reservas reais.</p>}
    </div>
  </dialog>
}
