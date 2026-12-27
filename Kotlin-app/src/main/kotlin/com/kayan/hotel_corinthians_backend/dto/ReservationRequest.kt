package com.kayan.hotel_corinthians_backend.dto

import jakarta.validation.constraints.*
import java.math.BigDecimal
import java.time.LocalDateTime

data class ReservationRequest(
    @field:Positive val roomId: Long,
    @field:NotBlank val guestName: String,
    @field:NotBlank @field:Email val guestEmail: String,
    @field:NotNull val checkIn: LocalDateTime,
    @field:NotNull val checkOut: LocalDateTime,
    @Deprecated("O preço é definido pelo quarto") val baseRate: BigDecimal? = null,
    val currency: String = "BRL",
    val isNearEvent: Boolean = false
)
