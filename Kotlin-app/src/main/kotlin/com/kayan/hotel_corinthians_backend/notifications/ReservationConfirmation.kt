package com.kayan.hotel_corinthians_backend.notifications

import org.slf4j.LoggerFactory
import org.springframework.beans.factory.ObjectProvider
import org.springframework.beans.factory.annotation.Value
import org.springframework.mail.MailException
import org.springframework.mail.SimpleMailMessage
import org.springframework.mail.javamail.JavaMailSender
import org.springframework.scheduling.annotation.Async
import org.springframework.stereotype.Component
import org.springframework.transaction.event.TransactionPhase
import org.springframework.transaction.event.TransactionalEventListener
import java.math.BigDecimal
import java.text.NumberFormat
import java.time.LocalDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale

data class ReservationConfirmed(
    val id: Long,
    val guestName: String,
    val guestEmail: String,
    val roomNumber: String,
    val checkIn: LocalDateTime,
    val checkOut: LocalDateTime,
    val price: BigDecimal
)

fun confirmationText(reservation: ReservationConfirmed): String {
    val date = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
    val price = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("pt-BR")).format(reservation.price)
    return """
        Olá, ${reservation.guestName}!

        Sua reserva foi confirmada.
        Reserva: #${reservation.id}
        Quarto: ${reservation.roomNumber}
        Check-in: ${reservation.checkIn.format(date)}
        Check-out: ${reservation.checkOut.format(date)}
        Valor total: $price

        Até breve,
        HOVARA PMS
    """.trimIndent()
}

@Component
class ReservationConfirmationListener(
    private val senders: ObjectProvider<JavaMailSender>,
    @Value("\${hotel.mail.from:}") private val from: String
) {
    private val log = LoggerFactory.getLogger(javaClass)

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    fun onConfirmed(reservation: ReservationConfirmed) {
        val sender = senders.ifAvailable
        if (sender == null || from.isBlank()) {
            log.info("E-mail não configurado para a reserva {}", reservation.id)
            return
        }
        val message = SimpleMailMessage().apply {
            setFrom(this@ReservationConfirmationListener.from)
            setTo(reservation.guestEmail)
            subject = "HOVARA PMS — reserva #${reservation.id} confirmada"
            text = confirmationText(reservation)
        }
        try {
            sender.send(message)
            log.info("Confirmação enviada ao serviço de e-mail para a reserva {}", reservation.id)
        } catch (exception: MailException) {
            log.warn("Falha no envio da confirmação da reserva {} ({})", reservation.id, exception.javaClass.simpleName)
        }
    }
}
