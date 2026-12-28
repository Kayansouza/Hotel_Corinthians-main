package com.kayan.hotel_corinthians_backend.controller

import com.kayan.hotel_corinthians_backend.dto.ReservationRequest
import com.kayan.hotel_corinthians_backend.domain.reservations.ReservationService
import io.swagger.v3.oas.annotations.Operation
import io.swagger.v3.oas.annotations.tags.Tag
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/hotel")
@Tag(name = "Hotel")
class HotelController(private val reservationService: ReservationService) {
    @GetMapping("/boas-vindas")
    @Operation(summary = "Testar API")
    fun boasVindas() = mapOf("mensagem" to "Bem-vindo ao Hotel Corinthians! Backend online.")

    @PostMapping("/reservar")
    @Operation(summary = "Criar reserva")
    fun reservarQuarto(@Valid @RequestBody request: ReservationRequest) = reservationService.createReservation(request)
}
