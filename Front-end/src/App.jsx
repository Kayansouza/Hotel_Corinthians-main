import { useEffect, useState } from 'react'
import { bookReservation, changeReservation, deleteRoom, listReservations, listRooms, saveRoom } from './services/hotel'
import { Crest, Icon } from './components/Icons'
import { money } from './format'
import BookingModal from './components/BookingModal'
import Rooms from './components/Rooms'
import ReservationList from './components/ReservationList'
import hero from './assets/hotel-lobby.jpg'
import classic from './assets/room-classic.jpg'
import suite from './assets/room-suite.jpg'
import './App.css'

const scenes = [
  { image: hero, title: 'Interior do hotel', label: '01 / Interior' },
  { image: classic, title: 'Acomodação contemporânea', label: '02 / Acomodação' },
  { image: suite, title: 'Ambiente de suíte', label: '03 / Suíte' },
]
const showcases = [
  { image: classic, title: 'Essencial', description: 'Conforto e praticidade para cada estadia.' },
  { image: suite, title: 'Superior', description: 'Mais espaço para relaxar e descansar.' },
  { image: hero, title: 'Suíte', description: 'Uma experiência de hospedagem especial.' },
]
const blankDates = { checkIn: '', checkOut: '' }
const errorMessage = error => error.response?.data?.error || 'Não foi possível conectar à API. Tente novamente.'

export default function App() {
  const [rooms, setRooms] = useState([])
  const [reservations, setReservations] = useState([])
  const [connected, setConnected] = useState(null)
  const [slide, setSlide] = useState(0)
  const [dates, setDates] = useState(blankDates)
  const [booking, setBooking] = useState(null)
  const [message, setMessage] = useState('')
  const [menu, setMenu] = useState(false)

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
      setMessage(errorMessage(error))
      return false
    }
  }
  const gallery = rooms.filter(room => room.available).map((room, index) => ({
    image: [classic, suite, hero][index % 3], title: room.type, roomId: room.id,
    description: 'Quarto ' + room.number + ' · ' + money(room.baseRate) + ' / diária',
  }))
  function openBooking(roomId = '') { setBooking({ roomId }); setMessage(''); setMenu(false) }
  function nextSlide(direction) { setSlide(current => (current + direction + scenes.length) % scenes.length) }
  function navigate() { setMenu(false) }

  return <>
    <header className="site-header" id="inicio">
      <a className="brand" href="#inicio" onClick={navigate}><Crest/><span><small>HOTEL</small><strong>CORINTHIANS</strong></span></a>
      <button className="menu-toggle" aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name={menu ? 'close' : 'menu'}/></button>
      <nav className={menu ? 'navigation open' : 'navigation'} aria-label="Navegação principal">
        <a href="#inicio" onClick={navigate}>Início</a>
        <a href="#acomodacoes" onClick={navigate}>Acomodações</a>
        <a href="#reservas" onClick={navigate}>Reservas</a>
      </nav>
      <button className="header-cta" onClick={() => openBooking()}>Fazer reserva <Icon name="arrow" size={18}/></button>
    </header>
    <main>
      <section className="hero" aria-label="Apresentação do hotel">
        {scenes.map((scene, index) => <img key={scene.image} className={'hero-image ' + (slide === index ? 'current' : '')} src={scene.image} alt={slide === index ? scene.title : ''} aria-hidden={slide !== index}/>)}
        <div className="hero-shade"/>
        <div className="hero-content">
          <div className="eyebrow light"><span className="line"/> HOSPITALIDADE CORINTHIANS</div>
          <h1>Uma estadia<br/><em>à altura.</em></h1>
          <p>Conforto, personalidade e uma experiência de hospedagem para lembrar.</p>
          <a className="hero-link" href="#acomodacoes">Explorar acomodações <span><Icon name="arrow" size={18}/></span></a>
        </div>
        <div className="slide-controls">
          <span className="slide-count">0{slide + 1} <i/> 0{scenes.length}</span>
          <button aria-label="Imagem anterior" onClick={() => nextSlide(-1)}><Icon name="left" size={18}/></button>
          <button aria-label="Próxima imagem" onClick={() => nextSlide(1)}><Icon name="arrow" size={18}/></button>
        </div>
        <span className="hero-caption">{scenes[slide].label}</span>
      </section>
      <div className="planner-wrap">
        <form className="planner" onSubmit={event => { event.preventDefault(); openBooking() }}>
          <div className="planner-intro"><span className="planner-icon"><Icon name="calendar" size={23}/></span><span><small>PLANEJE SUA ESTADIA</small><strong>Datas da viagem</strong></span></div>
          <label className="date-field"><span>Check-in</span><input type="date" aria-label="Data de check-in" value={dates.checkIn} onChange={e => setDates({ ...dates, checkIn: e.target.value, checkOut: dates.checkOut && dates.checkOut <= e.target.value ? '' : dates.checkOut })}/></label>
          <label className="date-field"><span>Check-out</span><input type="date" aria-label="Data de check-out" min={dates.checkIn || undefined} value={dates.checkOut} onChange={e => setDates({ ...dates, checkOut: e.target.value })}/></label>
          <button className="primary-button" type="submit">Planejar estadia <Icon name="arrow" size={19}/></button>
        </form>
      </div>
      <section className="section accommodations" id="acomodacoes">
        <div className="section-top"><div><div className="eyebrow"><span className="line"/> 01 / ACOMODAÇÕES</div><h2>Escolha seu <em>refúgio.</em></h2></div><p>Conheça as possibilidades de hospedagem e consulte os quartos para sua viagem.</p></div>
        <div className="showcase-grid">{(gallery.length ? gallery : showcases).map((item, index) => <article className="showcase-card" key={item.roomId || item.title}>
          <div className="card-image"><img src={item.image} alt={'Ambiente ilustrativo ' + item.title} loading="lazy"/><span className="image-index">0{index + 1}</span></div>
          <div className="card-heading"><h3>{item.title}</h3><button aria-label={'Consultar quartos para ' + item.title} className="round-button" onClick={() => openBooking(item.roomId || '')}><Icon name="arrow"/></button></div>
          <p>{item.description}</p>
        </article>)}</div>
        <p className="image-note">Imagens ilustrativas. Os quartos e valores são consultados na reserva.</p>
      </section>
      <section className="section reservations-section" id="reservas">
        <div className="eyebrow"><span className="line"/> 02 / RESERVAS</div>
        <div className="section-top compact"><h2>Suas <em>reservas.</em></h2><button className="primary-button" onClick={() => openBooking()}>Nova reserva <Icon name="arrow" size={18}/></button></div>
        {connected === false && <p className="notice">API indisponível. Inicie o backend para consultar os dados.</p>}
        <ReservationList reservations={reservations} rooms={rooms} onChange={(id, action) => run(() => changeReservation(id, action))}/>
        <details className="management"><summary>Gerenciar quartos</summary>
          <Rooms rooms={rooms} onSave={(room, id) => run(() => saveRoom(room, id))} onDelete={id => run(() => deleteRoom(id))}/>
        </details>
      </section>
    </main>
    <footer className="site-footer"><a className="brand" href="#inicio"><Crest/><span><small>HOTEL</small><strong>CORINTHIANS</strong></span></a><span>Hospitalidade Corinthians</span><a href="#inicio">Voltar ao início ↑</a></footer>
    {message && <div className="toast" role="status"><span>{message}</span><button aria-label="Fechar mensagem" onClick={() => setMessage('')}><Icon name="close" size={17}/></button></div>}
    {booking && <BookingModal rooms={rooms} initialRoom={booking.roomId} dates={dates} connected={connected}
      onClose={() => setBooking(null)} onBook={async request => {
        const ok = await run(() => bookReservation(request))
        if (ok) setBooking(null)
        return ok
      }}/>}
  </>
}
