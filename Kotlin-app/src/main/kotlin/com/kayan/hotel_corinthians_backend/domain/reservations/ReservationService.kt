package com.kayan.hotel_corinthians_backend.domain.reservations

import com.kayan.hotel_corinthians_backend.domain.pricing.PricingService
import com.kayan.hotel_corinthians_backend.security.service.SmartRoomIoTService
import com.kayan.hotel_corinthians_backend.dto.ReservationRequest
import com.kayan.hotel_corinthians_backend.model.Reservation
import com.kayan.hotel_corinthians_backend.model.ReservationStatus
import com.kayan.hotel_corinthians_backend.repository.ReservationRepository
import com.kayan.hotel_corinthians_backend.repository.RoomRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import org.springframework.http.HttpStatus
import org.springframework.context.ApplicationEventPublisher
import com.kayan.hotel_corinthians_backend.notifications.ReservationConfirmed
import com.kayan.hotel_corinthians_backend.model.Room


@Service
class ReservationService(
    private val repository: ReservationRepository,
    private val rooms: RoomRepository,
    private val pricing: PricingService,
    private val ioTService: SmartRoomIoTService,
    private val events: ApplicationEventPublisher? = null
) {
    private fun lockRoom(roomId: Long): Room {
        return rooms.findForUpdate(roomId)
            ?: throw ResponseStatusException(
                HttpStatus.NOT_FOUND, "Quarto não encontrado."
            )
    }

    @Transactional
    fun createReservation(request: ReservationRequest): Reservation {
        require(request.checkOut.isAfter(request.checkIn)) { "Check-out deve ser posterior ao check-in." }
        require(request.currency == "BRL") { "A tarifa do quarto é em BRL." }
        val room = lockRoom(request.roomId)
        if (!room.available) throw ResponseStatusException(HttpStatus.CONFLICT, "Quarto indisponível.")
        if (repository.countOverlapping(request.roomId, request.checkIn, request.checkOut) > 0)
            throw ResponseStatusException(HttpStatus.CONFLICT, "Quarto já reservado para este período.")
        val totalRooms = rooms.countByAvailableTrue()
        val occupied = repository.countOccupiedRooms(request.checkIn, request.checkOut)
        val occupancy = if (totalRooms == 0L) 0.0 else occupied.toDouble() / totalRooms
        val price = pricing.calculateTotal(room, occupancy, request.isNearEvent, request.checkIn, request.checkOut)
        val reservation = repository.save(Reservation(
            roomId = request.roomId, guestName = request.guestName, guestEmail = request.guestEmail,
            checkIn = request.checkIn, checkOut = request.checkOut, finalPrice = price
        ))
        events?.publishEvent(ReservationConfirmed(
            reservation.id!!, reservation.guestName, reservation.guestEmail, room.number,
            reservation.checkIn, reservation.checkOut, reservation.finalPrice
        ))
        return reservation
    }

    @Transactional
    fun changeStatus(id: Long, target: ReservationStatus): Reservation {
        val roomId = repository.findRoomIdById(id)
            ?: throw ResponseStatusException(
                HttpStatus.NOT_FOUND, "Reserva não encontrada."
            )

        lockRoom(roomId)

        val reservation = repository.findById(id).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva não encontrada.")
        }

        val allowed = when (target) {
            ReservationStatus.CANCELLED,
            ReservationStatus.CHECKED_IN ->
                reservation.status == ReservationStatus.CONFIRMED

            ReservationStatus.CHECKED_OUT ->
                reservation.status == ReservationStatus.CHECKED_IN

            else -> false
        }

        if (!allowed) throw ResponseStatusException(
            HttpStatus.CONFLICT, "Transição de reserva inválida."
        )

        reservation.status = target
        reservation.isActive = target == ReservationStatus.CHECKED_IN

        if (target == ReservationStatus.CHECKED_IN)
            ioTService.prepareRoom(reservation.roomId)

        return repository.save(reservation)
    }
}
