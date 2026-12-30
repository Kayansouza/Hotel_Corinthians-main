package com.kayan.hotel_corinthians_backend.payment.service

import com.kayan.hotel_corinthians_backend.payment.dto.PaymentRequest
import com.kayan.hotel_corinthians_backend.payment.dto.PaymentResponse
import com.kayan.hotel_corinthians_backend.payment.model.Payment
import com.kayan.hotel_corinthians_backend.payment.model.PaymentStatus
import com.kayan.hotel_corinthians_backend.payment.repository.PaymentRepository
import com.kayan.hotel_corinthians_backend.model.Reservation
import com.kayan.hotel_corinthians_backend.model.ReservationStatus
import com.kayan.hotel_corinthians_backend.repository.ReservationRepository
import com.kayan.hotel_corinthians_backend.repository.RoomRepository
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.time.LocalDateTime

@Service
class PaymentService(
    private val paymentRepository: PaymentRepository,
    private val reservations: ReservationRepository,
    private val rooms: RoomRepository
) {

    // Usa a mesma trava da reserva para serializar operações do mesmo quarto.
    private fun lockReservation(id: Long): Reservation {
        val roomId = reservations.findRoomIdById(id)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva não encontrada.")
        rooms.findForUpdate(roomId)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Quarto não encontrado.")
        return reservations.findById(id).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva não encontrada.")
        }
    }

    private fun requirePayable(reservation: Reservation) {
        if (reservation.status !in setOf(ReservationStatus.CONFIRMED, ReservationStatus.CHECKED_IN))
            throw ResponseStatusException(HttpStatus.CONFLICT, "Reserva não aceita pagamento.")
    }

    @Transactional
    fun createPayment(request: PaymentRequest): PaymentResponse {
        val reservation = lockReservation(request.reservationId)
        requirePayable(reservation)
        if (request.amount.compareTo(reservation.finalPrice) != 0)
            throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Valor diferente do total da reserva.")
        if (paymentRepository.existsByReservationIdAndStatusIn(
                request.reservationId, listOf(PaymentStatus.PENDING, PaymentStatus.APPROVED)
            )) throw ResponseStatusException(HttpStatus.CONFLICT, "Reserva já possui pagamento pendente ou aprovado.")
        val payment = Payment(
            reservationId = request.reservationId,
            amount = reservation.finalPrice,
            paymentMethod = request.paymentMethod,
            status = PaymentStatus.PENDING
        )

        return toResponse(paymentRepository.save(payment))
    }

    private fun paymentForUpdate(id: Long): Payment {
        val reservationId = paymentRepository.findReservationIdById(id)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Pagamento não encontrado.")
        val reservation = lockReservation(reservationId)
        val payment = paymentRepository.findById(id).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "Pagamento não encontrado.")
        }
        if (payment.status != PaymentStatus.PENDING)
            throw ResponseStatusException(HttpStatus.CONFLICT, "Pagamento não está pendente.")
        requirePayable(reservation)
        if (payment.amount.compareTo(reservation.finalPrice) != 0)
            throw ResponseStatusException(HttpStatus.CONFLICT, "Valor do pagamento diverge da reserva.")
        return payment
    }

    @Transactional
    fun approvePayment(id: Long): PaymentResponse {
        val payment = paymentForUpdate(id)

        payment.status = PaymentStatus.APPROVED
        payment.paidAt = LocalDateTime.now()

        return toResponse(paymentRepository.save(payment))
    }

    @Transactional
    fun refusePayment(id: Long): PaymentResponse {
        val payment = paymentForUpdate(id)

        payment.status = PaymentStatus.REFUSED

        return toResponse(paymentRepository.save(payment))
    }

    fun listPayments(): List<PaymentResponse> {
        return paymentRepository.findAll().map {
            toResponse(it)
        }
    }

    fun listPaymentsByReservation(reservationId: Long): List<PaymentResponse> {
        return paymentRepository.findByReservationId(reservationId).map {
            toResponse(it)
        }
    }

    private fun toResponse(payment: Payment): PaymentResponse {
        val message = when (payment.status) {
            PaymentStatus.PENDING -> "Pagamento criado com sucesso. Aguardando confirmação."
            PaymentStatus.APPROVED -> "Pagamento aprovado com sucesso."
            PaymentStatus.REFUSED -> "Pagamento recusado. Tente outro método de pagamento."
        }

        return PaymentResponse(
            id = payment.id,
            reservationId = payment.reservationId,
            amount = payment.amount,
            paymentMethod = payment.paymentMethod.name,
            status = payment.status.name,
            message = message,
            createdAt = payment.createdAt,
            paidAt = payment.paidAt
        )
    }
}
