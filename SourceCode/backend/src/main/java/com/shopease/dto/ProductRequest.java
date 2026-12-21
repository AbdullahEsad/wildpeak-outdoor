package com.shopease.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank(message = "Ürün adı gerekli")
        @Size(max = 150, message = "Ürün adı en fazla 150 karakter olabilir")
        String name,

        @Size(max = 2000, message = "Açıklama en fazla 2000 karakter olabilir")
        String description,

        @NotNull(message = "Fiyat gerekli")
        @DecimalMin(value = "0.01", message = "Fiyat sıfırdan büyük olmalı")
        BigDecimal price,

        @Min(value = 0, message = "Stok negatif olamaz")
        int stockQuantity,

        @Size(max = 500, message = "Görsel adresi en fazla 500 karakter olabilir")
        String imageUrl,

        @Size(max = 80, message = "Kategori en fazla 80 karakter olabilir")
        String category
) {
}
