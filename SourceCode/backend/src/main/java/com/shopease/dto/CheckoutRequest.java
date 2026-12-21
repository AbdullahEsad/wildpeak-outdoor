package com.shopease.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Sipariş isteği: sepet + teslimat + ödeme tercihi.
 * Güvenlik: kart numarası, son kullanma tarihi ve CVV bu isteğe hiç dahil edilmez; sunucuya gönderilmez.
 */
public record CheckoutRequest(
        @NotEmpty(message = "Sepet boş")
        @Valid
        List<CartItem> items,

        @NotBlank(message = "Teslimat adresi gerekli")
        @Size(min = 10, max = 300, message = "Adres 10 ile 300 karakter arasında olmalı")
        String shippingAddress,

        @NotBlank(message = "Şehir gerekli")
        @Size(max = 80, message = "Şehir en fazla 80 karakter olabilir")
        String shippingCity,

        @NotBlank(message = "Telefon numarası gerekli")
        @Pattern(regexp = "^[0-9]{10,11}$", message = "Telefon 10 ya da 11 haneli rakamlardan oluşmalı")
        String phoneNumber,

        @NotBlank(message = "Ödeme yöntemi gerekli")
        @Pattern(regexp = "^(CARD|CASH_ON_DELIVERY)$", message = "Ödeme yöntemi geçersiz")
        String paymentMethod,

        /** Yalnızca kart ile ödemede anlamlı. Boşsa 1 (peşin) kabul edilir. */
        @Min(value = 1, message = "Taksit sayısı en az 1 olmalı")
        Integer installments
) {
    public record CartItem(
            @NotNull(message = "Ürün kimliği gerekli") Long productId,
            @Min(value = 1, message = "Adet en az 1 olmalı") int quantity
    ) {
    }
}
