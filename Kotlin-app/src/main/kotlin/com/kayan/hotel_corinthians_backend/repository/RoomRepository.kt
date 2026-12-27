package com.kayan.hotel_corinthians_backend.repository

import com.kayan.hotel_corinthians_backend.model.Room
import jakarta.persistence.LockModeType
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Lock
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param

interface RoomRepository : JpaRepository<Room, Long> {
    fun countByAvailableTrue(): Long
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from Room r where r.id = :id")
    fun findForUpdate(@Param("id") id: Long): Room?
}
