package com.kayan.hotel_corinthians_backend.security.service

import org.springframework.stereotype.Service
import java.math.BigDecimal
import java.math.RoundingMode

@Service
class CurrencyService(private val rates: CurrencyRateProvider) {
    fun convert(amount: BigDecimal, fromCurrency: String, toCurrency: String): BigDecimal {
        if (fromCurrency == toCurrency) return amount
        return amount.multiply(rates.rate(fromCurrency, toCurrency)).setScale(4, RoundingMode.HALF_UP)
    }
}
