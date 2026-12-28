package com.kayan.hotel_corinthians_backend.controller

import com.kayan.hotel_corinthians_backend.dto.ReservationRequest
import com.kayan.hotel_corinthians_backend.model.ReservationStatus
import com.kayan.hotel_corinthians_backend.repository.ReservationRepository
import com.kayan.hotel_corinthians_backend.domain.reservations.ReservationService
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*
import java.math.BigDecimal
import java.time.LocalDateTime

data class ReservationSummary(
    val id: Long?, val roomId: Long, val guestName: String,
    val checkIn: LocalDateTime, val checkOut: LocalDateTime,
    val finalPrice: BigDecimal, val currency: String, val status: ReservationStatus
)

@RestController
@RequestMapping("/reservations")
class ReservationController(private val service: ReservationService, private val repository: ReservationRepository) {
    @GetMapping
    fun list() = repository.findAll().map {
        ReservationSummary(it.id, it.roomId, it.guestName, it.checkIn, it.checkOut, it.finalPrice, it.currency, it.status)
    }

    @GetMapping("/page")
    fun listPage(@RequestParam(defaultValue = "0") page: Int,
                 @RequestParam(defaultValue = "25") size: Int) =
        repository.findAll(pageRequest(page, size)).map {
            ReservationSummary(it.id, it.roomId, it.guestName, it.checkIn, it.checkOut, it.finalPrice, it.currency, it.status)
        }.toResponse()

    @PostMapping("/book")
    fun create(@Valid @RequestBody request: ReservationRequest) = service.createReservation(request)

    @PostMapping("/{id}/cancel")
    fun cancel(@PathVariable id: Long) = service.changeStatus(id, ReservationStatus.CANCELLED)

    @PostMapping("/{id}/check-in")
    fun checkIn(@PathVariable id: Long) = service.changeStatus(id, ReservationStatus.CHECKED_IN)

    @PostMapping("/{id}/check-out")
    fun checkOut(@PathVariable id: Long) = service.changeStatus(id, ReservationStatus.CHECKED_OUT)
}
