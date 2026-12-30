package com.kayan.hotel_corinthians_backend

import com.kayan.hotel_corinthians_backend.domain.pricing.DynamicPricingEngine
import com.kayan.hotel_corinthians_backend.domain.pricing.PricingService
import com.kayan.hotel_corinthians_backend.domain.reservations.ReservationService
import com.kayan.hotel_corinthians_backend.dto.ReservationRequest
import com.kayan.hotel_corinthians_backend.model.ReservationStatus
import com.kayan.hotel_corinthians_backend.model.Room
import com.kayan.hotel_corinthians_backend.payment.dto.PaymentRequest
import com.kayan.hotel_corinthians_backend.payment.model.PaymentMethod
import com.kayan.hotel_corinthians_backend.payment.repository.PaymentRepository
import com.kayan.hotel_corinthians_backend.payment.service.PaymentService
import com.kayan.hotel_corinthians_backend.repository.ReservationRepository
import com.kayan.hotel_corinthians_backend.repository.RoomRepository
import com.kayan.hotel_corinthians_backend.security.service.SmartRoomIoTService
import org.junit.jupiter.api.AfterEach
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest
import org.springframework.context.annotation.Import
import org.springframework.http.HttpStatus
import org.springframework.transaction.annotation.Propagation
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.math.BigDecimal
import java.time.LocalDateTime
import java.util.concurrent.CyclicBarrier
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

@DataJpaTest
@Import(ReservationService::class, PricingService::class, DynamicPricingEngine::class,
    SmartRoomIoTService::class, PaymentService::class)
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class ReservationPaymentIntegrationTest @Autowired constructor(
    private val rooms: RoomRepository,
    private val reservations: ReservationRepository,
    private val payments: PaymentRepository,
    private val bookingService: ReservationService,
    private val paymentService: PaymentService
) {
    private fun request(): ReservationRequest {
        val room = rooms.saveAndFlush(Room(number = "101", type = "Simples", baseRate = BigDecimal("200.00")))
        val start = LocalDateTime.of(2028, 1, 10, 14, 0)
        return ReservationRequest(room.id!!, "Ana", "ana@example.com", start, start.plusDays(3))
    }

    @AfterEach
    fun clean() {
        payments.deleteAll()
        reservations.deleteAll()
        rooms.deleteAll()
    }

    private fun simultaneous(operation: () -> Unit): List<Int> {
        val barrier = CyclicBarrier(2)
        val executor = Executors.newFixedThreadPool(2)
        return try {
            val futures = (1..2).map {
                executor.submit<Int> {
                    barrier.await(10, TimeUnit.SECONDS)
                    try {
                        operation()
                        200
                    } catch (exception: ResponseStatusException) {
                        exception.statusCode.value()
                    }
                }
            }
            futures.map { it.get(20, TimeUnit.SECONDS) }.sorted()
        } finally {
            executor.shutdownNow()
        }
    }

    @Test
    fun `only one simultaneous booking succeeds`() {
        val request = request()
        assertEquals(listOf(200, 409), simultaneous { bookingService.createReservation(request) })
        assertEquals(1L, reservations.count())
    }

    @Test
    fun `payment requires an existing reservation and matching total`() {
        val booking = bookingService.createReservation(request())
        val payment = PaymentRequest(booking.id!!, BigDecimal("600.00"), PaymentMethod.PIX)
        assertEquals(HttpStatus.NOT_FOUND, assertThrows(ResponseStatusException::class.java) {
            paymentService.createPayment(payment.copy(reservationId = 99999))
        }.statusCode)
        assertEquals(HttpStatus.BAD_REQUEST, assertThrows(ResponseStatusException::class.java) {
            paymentService.createPayment(payment.copy(amount = BigDecimal.ONE))
        }.statusCode)
        val saved = paymentService.createPayment(payment)
        assertEquals(0, saved.amount.compareTo(booking.finalPrice))
        assertEquals("APPROVED", paymentService.approvePayment(saved.id!!).status)
        assertThrows(ResponseStatusException::class.java) { paymentService.approvePayment(saved.id!!) }
    }

    @Test
    fun `cancelled reservation cannot be paid`() {
        val booking = bookingService.createReservation(request())
        val payment = paymentService.createPayment(PaymentRequest(booking.id!!, booking.finalPrice, PaymentMethod.PIX))
        bookingService.changeStatus(booking.id!!, ReservationStatus.CANCELLED)
        assertEquals(HttpStatus.CONFLICT, assertThrows(ResponseStatusException::class.java) {
            paymentService.approvePayment(payment.id!!)
        }.statusCode)
    }

    @Test
    fun `simultaneous payment requests do not create duplicates`() {
        val booking = bookingService.createReservation(request())
        val request = PaymentRequest(booking.id!!, booking.finalPrice, PaymentMethod.PIX)
        assertEquals(listOf(200, 409), simultaneous { paymentService.createPayment(request) })
        assertEquals(1L, payments.count())
    }
}
