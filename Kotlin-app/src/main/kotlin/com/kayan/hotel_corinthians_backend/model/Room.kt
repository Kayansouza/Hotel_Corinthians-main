package com.kayan.hotel_corinthians_backend.model

import jakarta.persistence.*
import java.math.BigDecimal

@Entity
@Table(name = "rooms", uniqueConstraints = [UniqueConstraint(columnNames = ["number"])])
class Room(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,
    @Column(nullable = false)
    var number: String,
    @Column(nullable = false)
    var type: String,
    @Column(name = "base_rate", nullable = false, precision = 10, scale = 2)
    var baseRate: BigDecimal,
    @Column(nullable = false)
    var available: Boolean = true
)
