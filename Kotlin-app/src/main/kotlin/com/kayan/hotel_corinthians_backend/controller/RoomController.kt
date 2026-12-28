package com.kayan.hotel_corinthians_backend.controller

import com.kayan.hotel_corinthians_backend.model.Room
import com.kayan.hotel_corinthians_backend.repository.RoomRepository
import com.kayan.hotel_corinthians_backend.repository.ReservationRepository
import jakarta.validation.Valid
import jakarta.validation.constraints.*
import org.springframework.http.HttpStatus
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.math.BigDecimal

data class RoomRequest(
    @field:NotBlank val number: String,
    @field:NotBlank val type: String,
    @field:DecimalMin("0.01") val baseRate: BigDecimal,
    val available: Boolean = true
)

@RestController
@RequestMapping("/rooms")
class RoomController(private val rooms: RoomRepository, private val reservations: ReservationRepository) {
    @GetMapping
    fun list() = rooms.findAll()

    @GetMapping("/page")
    fun listPage(@RequestParam(defaultValue = "0") page: Int,
                 @RequestParam(defaultValue = "25") size: Int) =
        rooms.findAll(pageRequest(page, size)).toResponse()

    @GetMapping("/{id}")
    fun get(@PathVariable id: Long) = rooms.findById(id).orElseThrow {
        ResponseStatusException(HttpStatus.NOT_FOUND, "Quarto não encontrado.")
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(@Valid @RequestBody request: RoomRequest) =
        rooms.save(Room(number = request.number, type = request.type, baseRate = request.baseRate, available = request.available))

    @PutMapping("/{id}")
    @Transactional
    fun update(@PathVariable id: Long, @Valid @RequestBody request: RoomRequest): Room {
        val room = rooms.findForUpdate(id) ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Quarto não encontrado.")
        room.number = request.number
        room.type = request.type
        room.baseRate = request.baseRate
        room.available = request.available
        return rooms.save(room)
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    fun delete(@PathVariable id: Long) {
        val room = rooms.findForUpdate(id) ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Quarto não encontrado.")
        if (reservations.existsByRoomId(id))
            throw ResponseStatusException(HttpStatus.CONFLICT, "Quarto possui histórico de reservas. Desative sua disponibilidade.")
        rooms.delete(room)
    }
}
