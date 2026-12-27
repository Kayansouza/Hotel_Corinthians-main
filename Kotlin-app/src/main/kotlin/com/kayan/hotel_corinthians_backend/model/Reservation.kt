package com.kayan.hotel_corinthians_backend.model

import jakarta.persistence.*
import java.time.LocalDateTime
import java.math.BigDecimal

enum class ReservationStatus { CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED }

@Entity
@Table(name = "reservations")
class Reservation(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,
    @Column(nullable = false)
    val roomId: Long,
    @Column(nullable = false)
    val guestName: String,
    val guestEmail: String,
    @Column(nullable = false)
    val checkIn: LocalDateTime,
    @Column(nullable = false)
    val checkOut: LocalDateTime,
    @Column(nullable = false, precision = 10, scale = 2)
    var finalPrice: BigDecimal,
    @Column(nullable = false, length = 3)
    var currency: String = "BRL",
    @Column(nullable = false)
    var isActive: Boolean = true,
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: ReservationStatus = ReservationStatus.CONFIRMED,
    @Version
    val version: Long? = null
)
