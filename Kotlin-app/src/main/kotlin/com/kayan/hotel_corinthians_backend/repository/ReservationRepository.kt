package com.kayan.hotel_corinthians_backend.repository

import com.kayan.hotel_corinthians_backend.model.Reservation
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.time.LocalDateTime

interface ReservationRepository : JpaRepository<Reservation, Long> {
    fun findByGuestName(guestName: String): List<Reservation>
    fun existsByRoomId(roomId: Long): Boolean

    @Query("""
        select count(r) from Reservation r where r.roomId = :roomId
        and r.isActive = true and r.checkIn < :checkOut and r.checkOut > :checkIn
    """)
    fun countOverlapping(roomId: Long, checkIn: LocalDateTime, checkOut: LocalDateTime): Long

    @Query("""
        select count(distinct r.roomId) from Reservation r, Room room
        where room.id = r.roomId and room.available = true and r.isActive = true
        and r.checkIn < :checkOut and r.checkOut > :checkIn
    """)
    fun countOccupiedRooms(checkIn: LocalDateTime, checkOut: LocalDateTime): Long

    @Query("select r.roomId from Reservation r where r.id = :id")
    fun findRoomIdById(id: Long): Long?
}
