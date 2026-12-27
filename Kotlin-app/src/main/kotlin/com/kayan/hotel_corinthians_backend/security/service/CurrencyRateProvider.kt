package com.kayan.hotel_corinthians_backend.security.service

import org.springframework.beans.factory.annotation.Value
import org.springframework.cache.annotation.Cacheable
import org.springframework.stereotype.Service
import org.springframework.web.client.RestTemplate
import java.math.BigDecimal

@Service
class CurrencyRateProvider(
    @Value("\${currency.api.key:test}") private val apiKey: String,
    private val restTemplate: RestTemplate
) {
    @Cacheable(value = ["currencyCache"], key = "#fromCurrency + '-' + #toCurrency")
    fun rate(fromCurrency: String, toCurrency: String): BigDecimal {
        val url = "https://v6.exchangerate-api.com/v6/$apiKey/latest/$fromCurrency"
        val response = restTemplate.getForObject(url, CurrencyResponse::class.java)
            ?: throw IllegalStateException("Falha ao obter taxas de câmbio")
        return response.rates[toCurrency]?.toBigDecimal()
            ?: throw IllegalArgumentException("Moeda de destino não suportada")
    }
}
