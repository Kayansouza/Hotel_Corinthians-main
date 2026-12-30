package com.kayan.hotel_corinthians_backend.payment.repository

import com.kayan.hotel_corinthians_backend.payment.model.Payment
import com.kayan.hotel_corinthians_backend.payment.model.PaymentStatus
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository
import org.springframework.data.jpa.repository.Query

@Repository
interface PaymentRepository : JpaRepository<Payment, Long> {

    fun findByReservationId(reservationId: Long): List<Payment>
    fun existsByReservationIdAndStatusIn(reservationId: Long, statuses: Collection<PaymentStatus>): Boolean
    @Query("select p.reservationId from Payment p where p.id = :id")
    fun findReservationIdById(id: Long): Long?
}
