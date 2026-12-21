package com.shopease.dto;

import jakarta.validation.constraints.Min;

public record StockUpdateRequest(
        @Min(value = 0, message = "Stok negatif olamaz") int stockQuantity
) {
}
