import { api } from './api'

export const listRooms = () => api.get('/rooms').then(response => response.data)
export const saveRoom = (room, id) => (id ? api.put(`/rooms/${id}`, room) : api.post('/rooms', room)).then(response => response.data)
export const deleteRoom = id => api.delete(`/rooms/${id}`)
export const listReservations = () => api.get('/reservations').then(response => response.data)
export const bookReservation = reservation => api.post('/reservations/book', reservation).then(response => response.data)
export const changeReservation = (id, action) => api.post(`/reservations/${id}/${action}`).then(response => response.data)
