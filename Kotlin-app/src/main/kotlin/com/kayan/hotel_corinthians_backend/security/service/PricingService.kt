package com.kayan.hotel_corinthians_backend.security.service

import com.kayan.hotel_corinthians_backend.model.Room
import org.springframework.stereotype.Service
import java.math.BigDecimal
import java.math.RoundingMode
import java.time.LocalDateTime
import java.time.temporal.ChronoUnit

@Service
class PricingService(private val engine: DynamicPricingEngine) {
    fun calculateTotal(room: Room, occupancy: Double, nearEvent: Boolean,
                       checkIn: LocalDateTime, checkOut: LocalDateTime): BigDecimal {
        require(checkOut.isAfter(checkIn)) { "Check-out deve ser posterior ao check-in." }
        val nights = ChronoUnit.DAYS.between(checkIn.toLocalDate(), checkOut.toLocalDate()).coerceAtLeast(1)
        return engine.calculate(room.baseRate, occupancy, nearEvent)
            .multiply(BigDecimal.valueOf(nights)).setScale(2, RoundingMode.HALF_UP)
    }
}
