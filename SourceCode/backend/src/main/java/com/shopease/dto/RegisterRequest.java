package com.shopease.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Ad soyad gerekli")
        @Size(max = 100, message = "Ad soyad en fazla 100 karakter olabilir")
        String fullName,

        @NotBlank(message = "E-posta gerekli")
        @Email(message = "E-posta biçimi geçersiz")
        String email,

        @NotBlank(message = "Şifre gerekli")
        @Size(min = 6, max = 72, message = "Şifre 6 ile 72 karakter arasında olmalı")
        String password
) {
}
