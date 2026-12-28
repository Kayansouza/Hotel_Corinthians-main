package com.kayan.hotel_corinthians_backend.controller

import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException

data class PageResponse<T>(
    val content: List<T>,
    val page: Int,
    val size: Int,
    val totalElements: Long,
    val totalPages: Int
)

fun pageRequest(page: Int, size: Int): PageRequest {
    if (page < 0 || size !in 1..100)
        throw ResponseStatusException(HttpStatus.BAD_REQUEST, "Página inválida ou tamanho fora de 1 a 100.")
    return PageRequest.of(page, size, Sort.by("id").ascending())
}

fun <T> Page<T>.toResponse() = PageResponse(content, number, size, totalElements, totalPages)