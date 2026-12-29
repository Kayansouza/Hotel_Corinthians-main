package com.kayan.hotel_corinthians_backend

import com.kayan.hotel_corinthians_backend.notifications.ReservationConfirmed
import com.kayan.hotel_corinthians_backend.notifications.confirmationText
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import java.math.BigDecimal
import java.time.LocalDateTime

class ReservationConfirmationTest {
    @Test
    fun `confirmation contains reservation details`() {
        val text = confirmationText(ReservationConfirmed(
            42L, "Ana", "ana@example.com", "101",
            LocalDateTime.of(2027, 1, 10, 14, 0),
            LocalDateTime.of(2027, 1, 12, 12, 0), BigDecimal("500.00")
        ))
        assertTrue(text.contains("Olá, Ana!"))
        assertTrue(text.contains("#42"))
        assertTrue(text.contains("Quarto: 101"))
        assertTrue(text.contains("10/01/2027 14:00"))
        assertTrue(text.contains("12/01/2027 12:00"))
    }
}
