package com.kayan.hotel_corinthians_backend

import com.kayan.hotel_corinthians_backend.domain.reservations.ReservationService
import com.kayan.hotel_corinthians_backend.dto.ReservationRequest
import com.kayan.hotel_corinthians_backend.model.Room
import com.kayan.hotel_corinthians_backend.repository.RoomRepository
import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Test
import org.mockito.ArgumentCaptor
import org.mockito.Mockito.timeout
import org.mockito.Mockito.verify
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.mock.mockito.MockBean
import org.springframework.mail.SimpleMailMessage
import org.springframework.mail.javamail.JavaMailSender
import java.math.BigDecimal
import java.time.LocalDateTime

@SpringBootTest(properties = [
    "hotel.mail.from=hotel@example.com",
    "spring.datasource.url=jdbc:h2:mem:reservation-mail-test;DB_CLOSE_DELAY=-1",
    "spring.jpa.hibernate.ddl-auto=create-drop"
])
class ReservationMailIntegrationTest {
    @Autowired lateinit var service: ReservationService
    @Autowired lateinit var rooms: RoomRepository
    @MockBean lateinit var sender: JavaMailSender

    @Test
    fun `sends confirmation after reservation commits`() {
        val room = rooms.saveAndFlush(Room(number = "MAIL-101", type = "Casal", baseRate = BigDecimal("250.00")))
        val start = LocalDateTime.of(2028, 1, 10, 14, 0)
        service.createReservation(ReservationRequest(
            roomId = room.id!!, guestName = "Ana", guestEmail = "ana@example.com",
            checkIn = start, checkOut = start.plusDays(2)
        ))
        val message = ArgumentCaptor.forClass(SimpleMailMessage::class.java)
        verify(sender, timeout(5000)).send(message.capture())
        assertEquals("ana@example.com", message.value.to!!.first())
        assertEquals("hotel@example.com", message.value.from)
    }
}
