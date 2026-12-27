package com.kayan.hotel_corinthians_backend

import com.kayan.hotel_corinthians_backend.security.service.CurrencyRateProvider
import com.kayan.hotel_corinthians_backend.security.service.CurrencyService
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import org.mockito.Mockito
import java.math.BigDecimal

class CurrencyServiceTest {
    @Test
    fun `converts each amount using the rate`() {
        val rates = Mockito.mock(CurrencyRateProvider::class.java)
        Mockito.`when`(rates.rate("USD", "BRL")).thenReturn(BigDecimal("5"))
        val service = CurrencyService(rates)
        assertEquals(BigDecimal("500.0000"), service.convert(BigDecimal("100"), "USD", "BRL"))
        assertEquals(BigDecimal("2500.0000"), service.convert(BigDecimal("500"), "USD", "BRL"))
    }
}
