package com.kayan.hotel_corinthians_backend.security.service

import org.springframework.stereotype.Component
import java.math.BigDecimal

@Component
class DynamicPricingEngine {
    fun calculate(baseRate: BigDecimal, occupancyRate: Double, isEventProximity: Boolean): BigDecimal {
        val occupancyModifier = if (occupancyRate > 0.8) BigDecimal("0.20") else BigDecimal.ZERO
        val demandFactor = if (isEventProximity) BigDecimal("0.15") else BigDecimal.ZERO
        return baseRate.multiply(BigDecimal.ONE + occupancyModifier + demandFactor)
    }
}
