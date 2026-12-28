package com.kayan.hotel_corinthians_backend

import com.kayan.hotel_corinthians_backend.dto.ReservationRequest
import com.kayan.hotel_corinthians_backend.model.Room
import com.kayan.hotel_corinthians_backend.model.ReservationStatus
import com.kayan.hotel_corinthians_backend.repository.RoomRepository
import com.kayan.hotel_corinthians_backend.repository.ReservationRepository
import com.kayan.hotel_corinthians_backend.security.service.*
import com.kayan.hotel_corinthians_backend.domain.reservations.ReservationService
import com.kayan.hotel_corinthians_backend.domain.pricing.*
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest
import org.springframework.web.server.ResponseStatusException
import java.math.BigDecimal
import java.time.LocalDateTime

@DataJpaTest
class ReservationRulesTest @Autowired constructor(
    private val rooms: RoomRepository,
    private val reservations: ReservationRepository
) {
    private val start = LocalDateTime.of(2027, 1, 10, 14, 0)
    private fun service() = ReservationService(reservations, rooms, PricingService(DynamicPricingEngine()), SmartRoomIoTService())
    private fun room() = rooms.saveAndFlush(Room(number = "101", type = "Simples", baseRate = BigDecimal("200.00")))
    private fun request(id: Long) = ReservationRequest(id, "Ana", "ana@example.com", start, start.plusDays(3), BigDecimal.ONE)

    @Test
    fun `uses room rate and number of nights`() {
        val saved = service().createReservation(request(room().id!!))
        assertEquals(BigDecimal("600.00"), saved.finalPrice)
    }

    @Test
    fun `rejects overlapping and permits adjacent stays`() {
        val id = room().id!!
        service().createReservation(request(id))
        assertThrows(ResponseStatusException::class.java) { service().createReservation(request(id)) }
        service().createReservation(request(id).copy(checkIn = start.plusDays(3), checkOut = start.plusDays(4)))
    }

    @Test
    fun `rejects invalid dates and missing room`() {
        val id = room().id!!
        assertThrows(IllegalArgumentException::class.java) {
            service().createReservation(request(id).copy(checkOut = start))
        }
        assertThrows(ResponseStatusException::class.java) { service().createReservation(request(99999)) }
    }

    @Test
    fun `cancelled reservation releases the room`() {
        val id = room().id!!
        val booking = service().createReservation(request(id))
        service().changeStatus(booking.id!!, ReservationStatus.CANCELLED)
        service().createReservation(request(id))
        assertThrows(ResponseStatusException::class.java) {
            service().changeStatus(booking.id!!, ReservationStatus.CHECKED_IN)
        }
    }

    @Test
    fun `check out requires check in`() {
        val booking = service().createReservation(request(room().id!!))
        assertThrows(ResponseStatusException::class.java) {
            service().changeStatus(booking.id!!, ReservationStatus.CHECKED_OUT)
        }
        service().changeStatus(booking.id!!, ReservationStatus.CHECKED_IN)
        assertEquals(ReservationStatus.CHECKED_OUT, service().changeStatus(booking.id!!, ReservationStatus.CHECKED_OUT).status)
    }
    @Test
    fun `occupancy considers only the requested period`() {
        val first = room().id!!
        val second = rooms.saveAndFlush(Room(number = "102", type = "Simples", baseRate = BigDecimal("200"))).id!!
        service().createReservation(request(first).copy(checkIn = start.minusDays(10), checkOut = start.minusDays(7)))
        assertEquals(0L, reservations.countOccupiedRooms(start, start.plusDays(3)))
        service().createReservation(request(second))
        assertEquals(1L, reservations.countOccupiedRooms(start, start.plusDays(3)))
    }
}
