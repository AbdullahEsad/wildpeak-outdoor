package com.shopease.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record QuestionRequest(
        @NotBlank(message = "Soru boş olamaz")
        @Size(max = 1000, message = "Soru en fazla 1000 karakter olabilir")
        String questionText
) {
}
