import { useEffect, useMemo, useRef, useState } from 'react'
import { bookReservation, changeReservation, deleteRoom, listReservations, listRooms, saveRoom } from './services/hotel'
import { HovaraMark, Icon } from './components/Icons'
import { money } from './format'
import { describeRoom, localDate, overlaps, previewRooms, scenes } from './catalog'
import BookingModal from './components/BookingModal'
import RoomDetails from './components/RoomDetails'
import Rooms from './components/Rooms'
import ReservationList from './components/ReservationList'
import FieldError from './components/FieldError'
import { operationError } from './feedback'
import './App.css'

const initialDates = { checkIn: localDate(1), checkOut: localDate(2) }
const sections = ['inicio', 'acomodacoes', 'experiencia', 'reservas']
const currentSection = () => sections.includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : 'inicio'

export default function App() {
  const [rooms, setRooms] = useState([])
  const [reservations, setReservations] = useState([])
  const [connected, setConnected] = useState(null)
  const [slide, setSlide] = useState(0)
  const [dates, setDates] = useState(initialDates)
  const [search, setSearch] = useState(null)
  const [guests, setGuests] = useState('2')
  const [category, setCategory] = useState('Todas')
  const [booking, setBooking] = useState(null)
  const [detail, setDetail] = useState(null)
  const [message, setMessage] = useState('')
  const [menu, setMenu] = useState(false)
  const [section, setSection] = useState(currentSection)
  const [searchError, setSearchError] = useState('')
  const [retrying, setRetrying] = useState(false)
  const menuButton = useRef(null)

  useEffect(() => {
    function onHashChange() { setSection(currentSection()); setMenu(false) }
    function onKeyDown(event) {
      if (event.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus() }
    }
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menu])

  async function refresh() {
    const [roomData, reservationData] = await Promise.all([listRooms(), listReservations()])
    setRooms(roomData)
    setReservations(reservationData)
    setConnected(true)
  }
  useEffect(() => {
    let active = true
    Promise.all([listRooms(), listReservations()]).then(([roomData, reservationData]) => {
      if (active) { setRooms(roomData); setReservations(reservationData); setConnected(true) }
    }).catch(() => { if (active) setConnected(false) })
    return () => { active = false }
  }, [])
  async function run(operation) {
    try {
      await operation()
      setMessage('Operação concluída.')
      try { await refresh() } catch { setConnected(false) }
      return true
    } catch (error) {
      setMessage(operationError(error))
      return false
    }
  }
  async function retryConnection() {
    setRetrying(true)
    try { await refresh(); setMessage('Dados atualizados.') }
    catch { setConnected(false); setMessage('O serviço continua indisponível. Tente novamente em instantes.') }
    finally { setRetrying(false) }
  }
  async function submitBooking(request) {
    try {
      await bookReservation(request)
      setMessage('Reserva confirmada.')
      try { await refresh() } catch { setConnected(false) }
      setBooking(null)
      return { ok: true }
    } catch (error) {
      return { ok: false, message: operationError(error) }
    }
  }
  const realRooms = useMemo(() => rooms.filter(room => room.available).map(describeRoom), [rooms])
  const isPreview = realRooms.length === 0
  const catalog = isPreview ? previewRooms : realRooms
  const categories = ['Todas', ...new Set(catalog.map(room => room.category))]
  const visible = catalog.filter(room => (category === 'Todas' || room.category === category)
    && (!search || (room.preview ? room.guests >= Number(search.guests) : !overlaps(room.id, search, reservations))))
  function openBooking(roomId = '') {
    setDetail(null)
    setBooking({ roomId })
    setMessage('')
    setMenu(false)
  }
  function submitSearch(event) {
    event.preventDefault()
    if (!dates.checkIn || dates.checkIn < localDate() || !dates.checkOut || dates.checkOut <= dates.checkIn) {
      setSearchError('Escolha uma entrada a partir de hoje e uma saída após a entrada.')
      document.getElementById(!dates.checkIn || dates.checkIn < localDate() ? 'search-check-in' : 'search-check-out')?.focus()
      return
    }
    setSearchError('')
    setSearch({ ...dates, guests })
    setCategory('Todas')
    const target = document.getElementById('acomodacoes')
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  function changeDate(key, value) {
    setSearchError('')
    setDates(current => ({ ...current, [key]: value,
      ...(key === 'checkIn' && current.checkOut <= value ? { checkOut: '' } : {}) }))
  }
  const navigate = () => setMenu(false)
  const changeSlide = direction => setSlide(current => (current + direction + scenes.length) % scenes.length)

  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header className="site-header" id="inicio">
      <a className="brand" href="#inicio" onClick={navigate}><HovaraMark/><span><strong>HOVARA</strong><small>HOSPITALITY TECHNOLOGY</small></span></a>
      <nav id="main-navigation" className={menu ? 'navigation open' : 'navigation'} aria-label="Navegação principal">
        {[['inicio', 'Início'], ['acomodacoes', 'Acomodações'], ['experiencia', 'Experiência'], ['reservas', 'Reservas']].map(([id, label]) =>
          <a key={id} className={section === id ? 'active' : ''} aria-current={section === id ? 'location' : undefined} href={'#' + id} onClick={navigate}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <button className="header-cta" onClick={() => openBooking()}>Fazer reserva <Icon name="arrow" size={18}/></button>
        <button ref={menuButton} className="menu-toggle" aria-label={menu ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menu} aria-controls="main-navigation" onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'}/></button>
      </div>
    </header>
    <main id="conteudo" tabIndex={-1}>
      <section className="hero" aria-label="Apresentação do hotel">
        <div className="hero-visual">
          {scenes.map((scene, index) => <img key={scene.image} className={'hero-image ' + (slide === index ? 'current' : '')} src={scene.image} alt={slide === index ? scene.label : ''} aria-hidden={slide !== index}/>)}
          <div className="slide-controls"><span>0{slide + 1} <i/> 0{scenes.length}</span>
            <button aria-label="Imagem anterior" onClick={() => changeSlide(-1)}><Icon name="left" size={17}/></button>
            <button aria-label="Próxima imagem" onClick={() => changeSlide(1)}><Icon name="arrow" size={17}/></button>
          </div>
          <span className="hero-caption" aria-live="polite">GALERIA / {scenes[slide].label}</span>
        </div>
        <div className="hero-content">
          <div className="eyebrow light"><span className="line"/> HOVARA PMS</div>
          <h1>Gestão para<br/><em>cada estadia.</em></h1>
          <p>A plataforma inteligente de gestão hoteleira. Technology behind every stay.</p>
          <a className="hero-link" href="#acomodacoes">Explorar acomodações <span><Icon name="arrow" size={18}/></span></a>
        </div>
      </section>
      <div className="planner-wrap">
        <form className="planner" onSubmit={submitSearch} noValidate aria-label="Buscar quartos">
          <div className="planner-intro"><span className="planner-icon"><Icon name="calendar" size={22}/></span><span><small>BUSCA DE QUARTOS</small><strong>Planeje sua estadia</strong></span></div>
          <label className="date-field"><span>Check-in</span><input id="search-check-in" type="date" required min={localDate()} aria-invalid={Boolean(searchError)} aria-describedby={searchError ? 'search-error' : undefined} value={dates.checkIn} onChange={e => changeDate('checkIn', e.target.value)}/></label>
          <label className="date-field"><span>Check-out</span><input id="search-check-out" type="date" required min={dates.checkIn || localDate()} aria-invalid={Boolean(searchError)} aria-describedby={searchError ? 'search-error' : undefined} value={dates.checkOut} onChange={e => changeDate('checkOut', e.target.value)}/></label>
          <label className="date-field"><span>Hóspedes</span><select value={guests} onChange={e => setGuests(e.target.value)}>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} {n === 1 ? 'hóspede' : 'hóspedes'}</option>)}</select></label>
          <button className="primary-button" type="submit">Buscar quartos <Icon name="arrow" size={19}/></button>
          {searchError && <div className="planner-error" role="alert"><FieldError id="search-error">{searchError}</FieldError></div>}
        </form>
      </div>
      <section className="section accommodations" id="acomodacoes" tabIndex={-1} aria-label="Acomodações">
        <div className="section-top"><div><div className="eyebrow"><span className="line"/> 01 / ACOMODAÇÕES</div><h2>Escolha seu <em>refúgio.</em></h2></div><p>Explore as acomodações e encontre a opção para a sua próxima estadia.</p></div>
        <div className="catalog-toolbar">
          <div className="filter-chips" aria-label="Filtrar por categoria">{categories.map(item => <button key={item} className={category === item ? 'selected' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <span className="result-count" role="status">{visible.length} {visible.length === 1 ? 'acomodação' : 'acomodações'}</span>
        </div>
        {search && <div className="search-summary">Busca de {search.checkIn.split('-').reverse().join('/')} a {search.checkOut.split('-').reverse().join('/')} · {search.guests} hóspede(s)
          <button onClick={() => { setSearch(null); setCategory('Todas') }}>Limpar busca</button></div>}
        {search && !isPreview && <p className="image-note">A capacidade dos quartos ainda não está cadastrada na API. Confirme o número de hóspedes com a recepção.</p>}
        {isPreview && <p className="preview-banner">Catálogo ilustrativo · Os exemplos abaixo não estão disponíveis para reserva.</p>}
        <div className="showcase-grid">{visible.map(room => <article className="showcase-card" key={room.id}>
          <button className="card-image" onClick={() => setDetail(room)} aria-label={'Ver detalhes de ' + room.type}>
            <img src={room.image} alt={'Ambiente ilustrativo ' + room.type} loading="lazy"/>
            <span className="image-index">{room.category}</span>
          </button>
          <div className="card-body">
            <div className="card-heading"><h3>{room.type}</h3><button aria-label={'Ver detalhes de ' + room.type} className="round-button" onClick={() => setDetail(room)}><Icon name="arrow"/></button></div>
            <p>{room.preview ? `Até ${room.guests} hóspedes · ${room.bed} · ${room.area} m²` : 'Quarto ' + room.number}</p>
            <div className="card-price"><strong>{money(room.baseRate)}</strong><span> / diária</span></div>
          </div>
        </article>)}</div>
        {!visible.length && <div className="empty-state"><div><strong>Nenhuma acomodação encontrada</strong><p>Experimente outras datas ou limpe os filtros.</p><button className="text-button" onClick={() => { setSearch(null); setCategory('Todas') }}>Limpar filtros</button></div></div>}
        <p className="image-note">Fotografias ilustrativas. A disponibilidade final é confirmada ao reservar.</p>
      </section>
      <section className="experience" id="experiencia">
        <div className="experience-inner"><div><div className="eyebrow light"><span className="line"/> 02 / EXPERIÊNCIA</div><h2>Hospitalidade em <em>cada detalhe.</em></h2></div>
          <div className="experience-items">
            <div><span>01</span><strong>Escolha com clareza</strong><p>Compare acomodações e diárias em um só lugar.</p></div>
            <div><span>02</span><strong>Planeje suas datas</strong><p>Consulte o período ideal para sua viagem.</p></div>
            <div><span>03</span><strong>Reserve sua estadia</strong><p>Informe seus dados e confirme a reserva.</p></div>
          </div>
        </div>
      </section>
      <section className="section reservations-section" id="reservas">
        <div className="eyebrow"><span className="line"/> 03 / RESERVAS</div>
        <div className="section-top compact"><h2>Gestão de <em>reservas.</em></h2><button className="primary-button" onClick={() => openBooking()}>Nova reserva <Icon name="arrow" size={18}/></button></div>
        {connected === null && <p className="notice" role="status">Carregando reservas…</p>}
        {connected === false && <div className="notice" role="status">Não foi possível carregar as reservas. <button className="text-button" disabled={retrying} onClick={retryConnection}>{retrying ? 'Tentando…' : 'Tentar novamente'}</button></div>}
        <ReservationList reservations={reservations} rooms={rooms} onChange={(id, action) => run(() => changeReservation(id, action))} onRefresh={retryConnection} refreshing={retrying}/>
        <details className="management"><summary>Gerenciar quartos</summary>
          <Rooms rooms={rooms} onSave={(room, id) => run(() => saveRoom(room, id))} onDelete={id => run(() => deleteRoom(id))}/>
        </details>
      </section>
    </main>
    <footer className="site-footer"><a className="brand" href="#inicio"><HovaraMark/><span><strong>HOVARA</strong><small>HOSPITALITY TECHNOLOGY</small></span></a><span>Technology behind every stay.</span><a href="#inicio">Voltar ao início ↑</a></footer>
    {message && <div className="toast" role="status"><span>{message}</span><button aria-label="Fechar mensagem" onClick={() => setMessage('')}><Icon name="close" size={17}/></button></div>}
    {detail && <RoomDetails room={detail} onClose={() => setDetail(null)} onBook={() => openBooking(detail.id)}/>}
    {booking && <BookingModal rooms={rooms} initialRoom={booking.roomId} dates={dates} connected={connected}
      onClose={() => setBooking(null)} onBook={submitBooking}/>}
  </>
}
